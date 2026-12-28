"""Chạy từ thư mục khóa học bằng python -X utf8 lab/socket_lab.py."""
from concurrent.futures import ThreadPoolExecutor
import argparse
import socket
import struct

LOOP = '127.0.0.1'
LIMIT = 4096


def send_parts(conn, data, step):
    """send() có quyền chỉ nhận một phần bộ đệm."""
    left = memoryview(data)
    while left:
        written = conn.send(left[:step])
        if not written:
            raise ConnectionError('Bên kia đã đóng khi gửi')
        left = left[written:]


def read_exact(conn, size, step):
    """TCP là luồng byte. Đọc đủ đúng số byte, hoặc báo EOF."""
    if not 0 <= size <= LIMIT:
        raise ValueError('Thông điệp quá dài')
    buf = bytearray()
    reads = []
    while len(buf) < size:
        chunk = conn.recv(min(size - len(buf), step))
        if not chunk:
            raise EOFError(f'Chỉ có {len(buf)}/{size} byte')
        buf.extend(chunk)
        reads.append(len(chunk))
    return bytes(buf), reads


def parse_http(data):
    """Bài chỉ đọc GET ASCII HTTP/1.1 không body do client bên dưới tạo."""
    header, mark, body = data.partition(b'\r\n\r\n')
    if not mark or body:
        raise ValueError('Cần dòng trống cuối header, không nhận body')
    top, *headers = header.decode('ascii').split('\r\n')
    method, path, version = top.split(' ')
    if method != 'GET' or not path.startswith('/') or version != 'HTTP/1.1':
        raise ValueError('Mẫu chỉ đọc GET HTTP/1.1')
    result = {}
    for row in headers:
        k, colon, v = row.partition(':')
        if not colon or not k or k.lower() in result:
            raise ValueError('Header sai hoặc trùng')
        result[k.lower()] = v.strip()
    if not result.get('host'):
        raise ValueError('Thiếu Host')
    return path, result


def serve_echo(listener, step):
    conn, peer = listener.accept()
    with conn:
        conn.settimeout(3)
        header, _ = read_exact(conn, 2, step)
        size, = struct.unpack('!H', header)  # network byte order
        data, reads = read_exact(conn, size, step)
        send_parts(conn, header + data, step)
        if conn.recv(1):  # chờ FIN của client, giúp nhận ra gửi dư
            raise ValueError('Dư dữ liệu sau thông điệp')
        return peer, reads


def tcp_echo(text, step=3, backlog=5):
    data = text.encode('utf8')
    if len(data) > LIMIT:
        raise ValueError('Tối đa 4096 byte UTF-8')
    wire = struct.pack('!H', len(data)) + data
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
        listener.bind((LOOP, 0))  # cổng trống được hệ điều hành cấp
        listener.settimeout(4)
        listener.listen(backlog)
        target = listener.getsockname()
        print(f'1. bind {target}, listen backlog={backlog}')
        with ThreadPoolExecutor(1) as pool:
            future = pool.submit(serve_echo, listener, step)
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as client:
                client.settimeout(4)
                client.connect(target)
                print('2. connect', client.getsockname(), '→', target)
                send_parts(client, wire, step)
                client.shutdown(socket.SHUT_WR)
                size, = struct.unpack('!H', read_exact(client, 2, step)[0])
                answer, _ = read_exact(client, size, step)
                if client.recv(1):
                    raise ValueError('Dư byte trong phản hồi')
            peer, reads = future.result()
    print('3. accept từ', peer, '· độ dài big endian', wire[:2].hex(' '))
    print('4. Số byte từng recv của server', reads[:60], '· tổng', sum(reads))
    print('5. Echo', answer.decode('utf8'))
    if answer != data:
        raise ValueError('Không khớp dữ liệu')
    return answer


def dns_query():
    header = struct.pack('!6H', 0x2A17, 0x0100, 1, 0, 0, 0)
    return header + b'\x03may\x04test\x00' + struct.pack('!HH', 1, 1)


def parse_question(data):
    """Một câu hỏi A IN không nén. Không phải resolver đầy đủ."""
    if len(data) < 17:
        raise ValueError('Thiếu header / question')
    tx, flags, qd, an, ns, ar = struct.unpack_from('!6H', data)
    if (flags, qd, an, ns, ar) != (0x100, 1, 0, 0, 0):
        raise ValueError('Bài chỉ nhận một câu hỏi chuẩn')
    pos, labels = 12, []
    while pos < len(data):
        size = data[pos]
        pos += 1
        if not size:
            break
        if size > 63 or pos + size > len(data):
            raise ValueError('Nhãn DNS không hợp lệ')
        labels.append(data[pos:pos + size].decode('ascii'))
        pos += size
    else:
        raise ValueError('Thiếu byte kết thúc tên')
    if len(data) != pos + 4 or struct.unpack_from('!HH', data, pos) != (1, 1):
        raise ValueError('Chỉ nhận A IN')
    return tx, '.'.join(labels)


def udp_roundtrip():
    """Một datagram là một thông điệp. Chỉ hỏi máy DNS giả trên loopback."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as server, \
            socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as client:
        server.bind((LOOP, 0))
        client.settimeout(3)
        server.settimeout(3)
        client.sendto(dns_query(), server.getsockname())
        question, peer = server.recvfrom(512)
        tx, name = parse_question(question)
        if name != 'may.test':
            raise ValueError('Chỉ có may.test')
        record = struct.pack('!HHHIH', 0xC00C, 1, 1, 60, 4)
        response = (struct.pack('!6H', tx, 0x8180, 1, 1, 0, 0)
                    + question[12:] + record + socket.inet_aton('192.168.1.2'))
        server.sendto(response, peer)
        result, src = client.recvfrom(512)
        if src != server.getsockname() or result != response:
            raise ValueError('Sai nguồn hoặc dữ liệu trả về')
    print('DNS / UDP cổng tạm', question.hex(' '))
    print('ID', hex(tx), name, '→', socket.inet_ntoa(result[-4:]))
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--text', default='Xin chào từ PC1')
    parser.add_argument('--step', type=int, default=3)
    parser.add_argument('--backlog', type=int, default=5)
    args = parser.parse_args()
    if not 1 <= args.step <= 4096 or not 1 <= args.backlog <= 128:
        parser.error('step từ 1–4096, backlog từ 1–128')
    tcp_echo(args.text, args.step, args.backlog)
    udp_roundtrip()
    demo = b'GET /menu HTTP/1.1\r\nHost: may.test\r\n\r\n'
    print('HTTP parser', parse_http(demo))
    try:
        parse_http(demo.replace(b'Host: may.test\r\n', b''))
    except ValueError as exc:
        print('Ca lỗi dự kiến · 400 ·', exc)


if __name__ == '__main__':
    main()
