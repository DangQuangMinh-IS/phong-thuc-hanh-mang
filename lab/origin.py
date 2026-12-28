"""Server HTTP của lớp học. Mặc định chỉ bind vào loopback và tự dừng."""
import argparse
from contextlib import contextmanager, ExitStack
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from itertools import count
import json
import threading
import time
from urllib.parse import urlsplit
import sys
from pathlib import Path

LOOP = '127.0.0.1'
IDS = count(1)
MENU = {'menu': ['Trà', 'Cà phê']}
INDEX = """<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quán Mây · HTTP thật</title>
<style>body{font:17px/1.6 system-ui;max-width:850px;margin:5vh auto;padding:20px;color:#133e42}
button{font:inherit;padding:8px 12px;border:1px solid #bbd4cd;color:#075c4c;background:#eef8f6;border-radius:9px;margin:4px;cursor:pointer}
pre{background:#10353c;color:#cdf3e8;padding:18px;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:12px}</style>
<h1>Quán Mây · HTTP thật</h1>
<p>Mở F12 → Network rồi chọn một đường dẫn. Đối chiếu X-Lab-ID của phản hồi với log terminal. Trình duyệt tự theo chuyển hướng 302.</p>
<div id="links"></div><pre id="info">Chọn /menu để bắt đầu.</pre>
<script>
for(const path of ['/menu','/old','/private','/denied','/missing','/error','/maintenance','/slow']){
 const b=document.createElement('button'); b.textContent=path;
 b.onclick=async()=>{const el=document.getElementById('info');el.textContent='Đang chờ…';
 try{const r=await fetch(path,{cache:'no-store'});el.textContent=r.status+' '+r.statusText+' · '+r.url+'\\n'+[...r.headers].map(x=>x.join(': ')).join('\\n')+'\\n\\n'+await r.text()}
 catch{el.textContent='Không kết nối được. Kiểm tra server trong terminal.'}};
 document.getElementById('links').append(b)
}
</script></html>"""


class HTTP(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    server_version = 'MayLab/1'

    def setup(self):
        super().setup()
        self.connection.settimeout(5)

    def log_message(self, *args):
        pass

    def reply(self, status, obj, trace, extra=None, media='application/json; charset=utf-8'):
        body = obj if isinstance(obj, bytes) else json.dumps(obj, ensure_ascii=False).encode()
        print(time.strftime('%H:%M:%S'), type(self).__name__, trace, repr(self.path[:100]), status, flush=True)
        try:
            self.send_response(status)
            self.send_header('X-Lab-ID', trace)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Content-Type', media)
            self.send_header('Connection', 'close')
            self.send_header('Cache-Control', 'no-store')
            for name, value in (extra or {}).items():
                self.send_header(name, value)
            self.end_headers()
            self.wfile.write(body)
        except (TimeoutError, ConnectionError):
            print('Peer closed', trace, flush=True)
        self.close_connection = True


class App(HTTP):
    def do_GET(self):
        trace = self.headers.get('X-Lab-ID', '')
        if not (trace.startswith('lab-') and trace[4:].isascii() and trace[4:].isdigit() and len(trace) < 18):
            trace = 'lab-' + str(next(IDS))
        routes = {
            '/menu': (200, MENU, {}),
            '/old': (302, {'next': '/menu'}, {'Location': '/menu'}),
            '/private': (401, {'error': 'login required'}, {'WWW-Authenticate': 'Bearer'}),
            '/denied': (403, {'error': 'access denied'}, {}),
            '/error': (500, {'error': 'simulated application failure'}, {}),
            '/maintenance': (503, {'error': 'maintenance'}, {'Retry-After': '30'}),
        }
        path = urlsplit(self.path).path
        if path == '/':
            return self.reply(200, INDEX.encode(), trace, media='text/html; charset=utf-8')
        if path == '/slow':
            time.sleep(2)
            return self.reply(200, MENU, trace)
        status, obj, head = routes.get(path, (404, {'error': 'not found'}, {}))
        self.reply(status, obj, trace, head)


class Proxy(HTTP):
    def do_GET(self):
        trace = 'lab-' + str(next(IDS))
        path = urlsplit(self.path).path
        if path not in ['/', '/old', '/menu', '/error', '/private', '/denied', '/missing', '/maintenance', '/slow']:
            return self.reply(404, {'error': 'unknown path'}, trace)
        up = HTTPConnection(LOOP, self.server.backend, timeout=1)
        try:
            up.request('GET', path, headers={'Host': 'may.test', 'X-Lab-ID': trace})
            res = up.getresponse()
            data = res.read(65536)
            head = {k: res.getheader(k) for k in ('Location', 'Retry-After', 'WWW-Authenticate') if res.getheader(k)}
            media = res.getheader('Content-Type', 'text/plain')
            self.reply(res.status, data, trace, head, media)
        except TimeoutError:
            self.reply(504, {'error': 'proxy timeout after 1 second'}, trace)
        except ConnectionError:
            self.reply(502, {'error': 'app unavailable'}, trace)
        finally:
            up.close()


@contextmanager
def running(handler, backend=None):
    with ThreadingHTTPServer((LOOP, 0), handler) as server:
        server.backend = backend
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield server.server_port
        finally:
            server.shutdown()
            thread.join()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--docker-origin', action='store_true')
    parser.add_argument('--seconds', type=int, default=900)
    args = parser.parse_args()
    if args.docker_origin:
        if not Path('/.dockerenv').is_file():
            sys.exit('Tùy chọn dành riêng cho container bài học.')
        with ThreadingHTTPServer(('0.0.0.0', 9000), App) as app:
            app.serve_forever()
        return
    with ExitStack() as stack:
        origin = stack.enter_context(running(App))
        proxy = stack.enter_context(running(Proxy, origin))
        print(f'App trực tiếp http://{LOOP}:{origin}/')
        print(f'Qua proxy     http://{LOOP}:{proxy}/', flush=True)
        print('Mở từng URL trong trình duyệt. Ctrl+C để dừng, tự tắt sau thời gian bài học.')
        time.sleep(min(3600, max(1, args.seconds)))


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print('Đã dừng phòng lab.')
