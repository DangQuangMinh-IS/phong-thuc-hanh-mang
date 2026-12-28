"""Phòng thực hành HTTP. Một web server và ba API server, chỉ trên loopback."""
import argparse
from contextlib import ExitStack, contextmanager
from http.client import HTTPConnection, HTTPException
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Lock, Thread
import time
from urllib.parse import urlsplit
import webbrowser
from phien import IdentityLab

BASE = Path(__file__).resolve().parent / "web"
FILES = {
    "/dang-nhap": ("dang-nhap.html", "text/html; charset=utf-8"),
    "/dang-nhap.js": ("dang-nhap.js", "text/javascript; charset=utf-8"),
    "/dang-nhap.css": ("dang-nhap.css", "text/css; charset=utf-8"),
    "/bai-hoc.css": (None, "text/css; charset=utf-8"),
    "/": ("index.html", "text/html; charset=utf-8"),
    "/quan.css": ("quan.css", "text/css; charset=utf-8"),
    "/quan.js": ("quan.js", "text/javascript; charset=utf-8"),
    "/ly.svg": ("ly.svg", "image/svg+xml"),
}
LOOP = "127.0.0.1"
NAMES = "ABC"


def reply(code, obj=None, **headers):
    data = b"" if obj is None else json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()
    if data:
        headers["Content-Type"] = "application/json; charset=utf-8"
    return code, data, headers


class Store:
    """Kho trong bộ nhớ chung cho A, B, C. Không chạm dữ liệu ngoài bài tập."""
    def __init__(self):
        self.identity = IdentityLab()
        self.lock = Lock()
        self.rows = {}
        self.counter = 0

    def request(self, method, path, body):
        if path == "/api/mon":
            if method in ("GET", "HEAD"):
                return reply(200, {"ten": "Cà phê sữa", "gia": 35000})
            if method == "OPTIONS":
                return reply(204, Allow="GET, HEAD, OPTIONS")
            return reply(405, {"loi": "Chỉ đọc thực đơn"}, Allow="GET, HEAD, OPTIONS")
        if path == "/api/don":
            allowed = "GET, HEAD, POST, OPTIONS"
            if method in ("GET", "HEAD"):
                return reply(200, list(self.rows.values()))
            if method == "OPTIONS":
                return reply(204, Allow=allowed)
            if method != "POST":
                return reply(405, {"loi": "Sai phương thức"}, Allow=allowed)
            if not self.valid(body, True):
                return reply(400, {"loi": "Cần mon, soLy từ 1 đến 9 và da"})
            self.counter += 1
            if len(self.rows) >= 100:
                del self.rows[next(iter(self.rows))]
            row = {"id": self.counter, **body}
            self.rows[self.counter] = row
            return reply(201, row, Location=f"/api/don/{self.counter}")
        prefix = "/api/don/"
        tail = path.removeprefix(prefix)
        if not (path.startswith(prefix) and tail.isascii() and tail.isdigit() and len(tail) <= 9):
            return reply(404, {"loi": "Không có đường dẫn này"})
        key = int(tail)
        allowed = "GET, HEAD, PUT, PATCH, DELETE, OPTIONS"
        if method == "OPTIONS":
            return reply(204, Allow=allowed)
        if method not in allowed.split(", "):
            return reply(405, {"loi": "Sai phương thức"}, Allow=allowed)
        if key not in self.rows:
            return reply(404, {"loi": "Không tìm thấy đơn"})
        if method == "DELETE":
            del self.rows[key]
            return reply(204)
        if method in ("PUT", "PATCH"):
            if not self.valid(body, method == "PUT"):
                return reply(400, {"loi": "Kiểm tra món, số ly và đá"})
            self.rows[key] = {"id": key, **({} if method == "PUT" else self.rows[key]), **body}
        return reply(200, self.rows[key])

    @staticmethod
    def valid(obj, complete):
        keys = {"mon", "soLy", "da"}
        return (isinstance(obj, dict) and bool(obj) and set(obj) <= keys
                and (not complete or set(obj) == keys)
                and obj.get("mon", "ca-phe-sua") == "ca-phe-sua"
                and type(obj.get("soLy", 1)) is int and 1 <= obj.get("soLy", 1) <= 9
                and obj.get("da", "vua") in ("it", "vua", "nhieu"))


class Pool:
    def __init__(self, nodes):
        self.nodes = nodes
        self.active = [True] * len(nodes)
        self.cursor = 0
        self.lock = Lock()

    def route(self, method, path, data, target=None, extra=None):
        with self.lock:
            if target is not None:
                # Trong bài đăng nhập, người học chọn đích để quan sát từng nút.
                i = NAMES.index(target)
                if not self.active[i]:
                    return reply(503, {"ketQua": f"Nút {target} đang nghỉ trong bài chia tải"})
            else:
                for _ in self.nodes:
                    i = self.cursor
                    self.cursor = (i + 1) % len(self.nodes)
                    if self.active[i]:
                        break
                else:
                    return reply(503, {"loi": "Không còn nút API đang nhận việc"})
        port = self.nodes[i].server_port
        conn = HTTPConnection(LOOP, port, timeout=3)
        try:
            conn.request(method, path, body=data, headers={"Content-Type": "application/json", **(extra or {})})
            res = conn.getresponse()
            headers = {k: res.getheader(k) for k in ("Content-Type", "Allow", "Location", "Set-Cookie", "WWW-Authenticate")
                       if res.getheader(k)}
            headers.update({"X-Node": NAMES[i], "X-Backend-Port": str(port)})
            if method == "HEAD" and res.getheader("Content-Length"):
                headers["Content-Length"] = res.getheader("Content-Length")
            return res.status, res.read(), headers
        except (OSError, HTTPException):
            return reply(502, {"loi": "Không liên lạc được với nút API"})
        finally:
            conn.close()


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def setup(self):
        super().setup()
        self.connection.settimeout(8)

    def log_message(self, fmt, *args):
        pass

    def run_request(self):
        self.close_connection = True
        try:
            status, data, headers = self.dispatch()
        except (ValueError, UnicodeError, RecursionError):
            status, data, headers = reply(400, {"loi": "Dữ liệu không hợp lệ"})
        self.send_response(status)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        if status != 204:
            headers.setdefault("Content-Length", str(len(data)))
        for key, value in headers.items():
            self.send_header(key, value)
        self.end_headers()
        if self.command != "HEAD" and data:
            self.wfile.write(data)
        if self.server.label == "Web":
            path = urlsplit(self.path).path.replace(self.server.store.identity.prefix, "/_phien/")
            print(f"{self.command:7} {path[:64]:21} {status}   "
                  f"{headers.get('X-Node', 'Web')}  {headers.get('X-Backend-Port','')}", flush=True)

    def dispatch(self):
        origin = f"http://{LOOP}:{self.server.server_port}"
        if (self.headers.get("Host") != origin[7:]
                or self.headers.get("Origin", origin) != origin
                or self.headers.get("Sec-Fetch-Site") not in (None, "same-origin", "none")):
            return reply(403, {"loi": "Chỉ dùng trong phòng thực hành"})
        method, path = self.command, urlsplit(self.path).path
        length = int(self.headers.get("Content-Length", "0"))
        if not 0 <= length <= 4096 or "Transfer-Encoding" in self.headers:
            return reply(413, {"loi": "Yêu cầu quá dài"})
        if method in ("POST", "PATCH", "PUT") and self.headers.get_content_type() != "application/json":
            return reply(415, {"loi": "Cần application/json"})
        raw = self.rfile.read(length)
        lab = self.server.store.identity
        route = lab.parse_path(path)
        if self.server.label != "Web":
            obj = json.loads(raw) if raw else None
            with self.server.store.lock:
                if route:
                    if route[1] != self.server.label:
                        return reply(404)
                    code, data, headers = lab.request(route, method, self.headers, obj)
                    return reply(code, data, **headers)
                return self.server.store.request(method, path, obj)
        self.server.last_hit = time.monotonic()
        if route:
            forwarded = lab.relay_headers(route[0], self.headers)
            code, data, headers = self.server.pool.route(method, path, raw, route[1], forwarded)
            headers["X-Lab-Credential"] = next(iter(forwarded), "none")
            return code, data, headers
        if path in FILES:
            if method not in ("GET", "HEAD"):
                return reply(405, Allow="GET, HEAD")
            filename, kind = FILES[path]
            data = (BASE / filename if filename else BASE.parent / "bai-hoc.css").read_bytes()
            if path == "/dang-nhap":
                data = data.replace(b"__PREFIX__", lab.prefix.encode())
            if path == "/":
                with self.server.pool.lock:
                    pattern = "".join(str(int(a)) for a in self.server.pool.active)
                data = data.replace(b"<body data-quan>", f'<body data-quan data-nodes="{pattern}">'.encode(), 1)
            return 200, data, {"Content-Type": kind}
        if path == "/_lab/noi-nhan" and method == "PUT":
            active = json.loads(raw)
            if not (isinstance(active, list) and len(active) == 3 and all(type(a) is bool for a in active)):
                return reply(400)
            with self.server.pool.lock:
                self.server.pool.active = active
            return reply(200, active)
        if path.startswith("/api/"):
            return self.server.pool.route(method, path, raw)
        return reply(404, {"loi": "Không tìm thấy tài nguyên"})

    do_GET = do_HEAD = do_POST = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = run_request


@contextmanager
def start_lab():
    store = Store()
    with ExitStack() as stack:
        def listen(label, pool=None):
            srv = stack.enter_context(ThreadingHTTPServer((LOOP, 0), Handler))
            srv.label, srv.store, srv.pool = label, store, pool
            srv.last_hit = time.monotonic()
            Thread(target=srv.serve_forever, args=(0.1,), daemon=True).start()
            stack.callback(srv.shutdown)
            return srv
        nodes = [listen(n) for n in NAMES]
        yield listen("Web", Pool(nodes))


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--mo", action="store_true", help="Mở trình duyệt")
    args.add_argument("--phien", action="store_true", help="Bắt đầu ở bài đăng nhập")
    options = args.parse_args()
    with start_lab() as web:
        url = f"http://{LOOP}:{web.server_port}/" + ("dang-nhap" if options.phien else "")
        print(f"Mở {url} rồi bấm F12 → Network → Ctrl + R.", flush=True)
        print("Ctrl + C để dừng. Tự đóng sau 20 phút không có yêu cầu.")
        print("API", ", ".join(f"{s.label} trên cổng {s.server_port}" for s in web.pool.nodes))
        if options.mo:
            webbrowser.open(url)
        try:
            while time.monotonic() - web.last_hit < 1200:
                time.sleep(1)
        except KeyboardInterrupt:
            pass
        print("Đã đóng phòng thực hành. Đơn thử chỉ nằm trong bộ nhớ.")
