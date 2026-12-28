"""Hai giao dịch HTTP/1.1 chỉ trên 127.0.0.1. Không cần quyền quản trị."""
import argparse
import datetime as dt
import json
from pathlib import Path
import re
import socket
import ssl
import tempfile
from concurrent.futures import ThreadPoolExecutor

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID, ExtendedKeyUsageOID


def contexts():
    """Chứng chỉ tạm chỉ được client của bài thực hành tin cậy."""
    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "localhost")])
    now = dt.datetime.now(dt.timezone.utc)
    cert = (x509.CertificateBuilder()
            .subject_name(name).issuer_name(name).public_key(key.public_key())
            .serial_number(x509.random_serial_number())
            .not_valid_before(now - dt.timedelta(minutes=1))
            .not_valid_after(now + dt.timedelta(hours=1))
            .add_extension(x509.SubjectAlternativeName([x509.DNSName("localhost")]), False)
            .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), False)
            .sign(key, hashes.SHA256()))
    pem = cert.public_bytes(serialization.Encoding.PEM)
    server = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    client = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    client.load_verify_locations(cadata=pem.decode("ascii"))
    for ctx in (client, server):
        ctx.minimum_version = ctx.maximum_version = ssl.TLSVersion.TLSv1_3
    with tempfile.TemporaryDirectory() as folder:
        bundle = Path(folder) / "localhost.pem"
        bundle.write_bytes(pem + key.private_bytes(
            serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
            serialization.NoEncryption()))
        server.load_cert_chain(bundle)
    return server, client


def serve(listener, ctx, request, response):
    conn, peer = listener.accept()
    with conn:
        conn.settimeout(5)
        with (ctx.wrap_socket(conn, server_side=True) if ctx else conn) as stream:
            received = bytearray()
            while len(received) < len(request):
                part = stream.recv(len(request) - len(received))
                if not part:
                    raise EOFError("Client đóng kết nối sớm")
                received.extend(part)
            if received != request:
                raise ValueError("Yêu cầu không khớp bài thử")
            stream.sendall(response)
            if ctx:
                stream.unwrap().close()
            return received.decode("ascii"), peer[1]


def transact(listener, path, server=None, client=None):
    port = listener.getsockname()[1]
    request = (f"GET /{path} HTTP/1.1\r\nHost: localhost:{port}\r\n"
               "Connection: close\r\n\r\n").encode("ascii")
    body = f"Máy chủ đã nhận /{path}".encode("utf8")
    response = (b"HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\n"
                + f"Content-Length: {len(body)}\r\nConnection: close\r\n\r\n".encode("ascii") + body)
    with ThreadPoolExecutor(1) as pool:
        result = pool.submit(serve, listener, server, request, response)
        with socket.create_connection(("127.0.0.1", port), timeout=5) as tcp:
            sent = bytearray()
            incoming, outgoing = ssl.MemoryBIO(), ssl.MemoryBIO()

            def flush():
                data = outgoing.read()
                if data:
                    tcp.sendall(data)
                    sent.extend(data)

            def pump(action):
                while True:
                    try:
                        value = action()
                        flush()
                        return value
                    except ssl.SSLWantReadError:
                        flush()
                        data = tcp.recv(16384)
                        if not data:
                            raise EOFError("Không đủ dữ liệu TLS")
                        incoming.write(data)

            if client:
                tls = client.wrap_bio(incoming, outgoing, server_hostname="localhost")
                pump(tls.do_handshake)
                sent.clear()  # Chỉ giữ bản ghi mang yêu cầu, tách khỏi phần bắt tay.
                count = pump(lambda: tls.write(request))
                if count != len(request):
                    raise IOError("Gửi chưa hết yêu cầu")
            else:
                tcp.sendall(request)
                sent.extend(request)
            wire = bytes(sent)
            reply = bytearray()
            while len(reply) < len(response):
                chunk = pump(tls.read) if client else tcp.recv(4096)
                if not chunk:
                    raise EOFError("Phản hồi chưa đủ")
                reply.extend(chunk)
            if client:
                pump(tls.unwrap)
            plain, src = result.result()
            if reply != response or src != tcp.getsockname()[1]:
                raise ValueError("Kết quả không khớp")
            return dict(src=src, dst=port, wire=wire.hex(), request=plain,
                        response=reply.decode("utf8"), tls=tls.version() if client else None)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", nargs="?", default="xin-chao")
    parser.add_argument("--doi", action="store_true", help="Dừng để đặt bộ lọc Wireshark")
    parser.add_argument("--nhap", action="store_true")
    parser.add_argument("--mo", action="store_true", help="Mở mục Thực hành khi chạy xong")
    args = parser.parse_args()
    if args.nhap:
        args.path = input("Tên đường dẫn, ví dụ con-meo (Enter để dùng xin-chao) > ").strip() or "xin-chao"
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,32}", args.path):
        parser.error("Dùng 1–32 chữ cái không dấu, số, dấu - hoặc _")
    server, client = contexts()
    with socket.socket() as a, socket.socket() as b:
        for listener in (a, b):
            listener.bind(("127.0.0.1", 0))
            listener.listen(1)
            listener.settimeout(6)
        if args.doi:
            print("Bộ lọc bắt gói trên loopback")
            print(f"tcp port {a.getsockname()[1]} or tcp port {b.getsockname()[1]}")
            input("Nhấn Enter sau khi bắt đầu ghi > ")
        report = dict(date=dt.datetime.now().astimezone().isoformat(timespec="seconds"),
                      http=transact(a, args.path), https=transact(b, args.path, server, client))
    for protocol in ("http", "https"):
        entry = report[protocol]
        print(protocol.upper(), "127.0.0.1", entry["src"], "→", entry["dst"])
        print("Byte gửi xuống TCP", bytes.fromhex(entry["wire"]).hex(" "))
        print("Ứng dụng máy chủ đọc được", entry["request"].splitlines()[0])
        print("Ứng dụng máy khách nhận được", entry["response"].splitlines()[-1])
    # Không ghi khóa, chứng chỉ hoặc lưu lượng của ứng dụng khác.
    target = Path(__file__).with_name("ket-qua.js")
    target.write_text("window.lanThu = " + json.dumps(report, ensure_ascii=True) + ";\n", encoding="ascii")
    print("Xem lại ở mục Thực hành trong index.html (tải lại nếu đang mở).")
    if args.mo:
        import webbrowser
        webbrowser.open(target.resolve().with_name("index.html").as_uri() + "#thu")


if __name__ == "__main__":
    main()
