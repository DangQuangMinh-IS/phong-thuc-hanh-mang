"""Đối chiếu kết quả sau khi sửa bài. Tất cả kết nối ở 127.0.0.1."""
from http.client import HTTPConnection
from pathlib import Path
import struct
import unittest

from origin import App, Proxy, LOOP, running
from socket_lab import tcp_echo, udp_roundtrip, parse_http, parse_question, dns_query


def sum16(data):
    """Cộng từng từ 16 bit, cuộn phần nhớ. Tổng hợp lệ kể cả checksum là ffff."""
    if len(data) % 2:
        data += b'\0'
    total = sum(v for v, in struct.iter_unpack('!H', data))
    while total >> 16:
        total = (total & 65535) + (total >> 16)
    return total


class BaiTap(unittest.TestCase):
    def test_tcp(self):
        text = 'Xin chào'
        self.assertEqual(tcp_echo(text, step=1, backlog=2), text.encode())

    def test_dns(self):
        self.assertEqual(parse_question(dns_query()), (0x2A17, 'may.test'))
        self.assertEqual(udp_roundtrip()[-4:], bytes([192, 168, 1, 2]))
        with self.assertRaises(ValueError):
            parse_question(dns_query()[:-1])

    def test_http(self):
        req = b'GET /menu HTTP/1.1\r\nHost: may.test\r\n\r\n'
        path, headers = parse_http(req)
        self.assertEqual((path, headers['host']), ('/menu', 'may.test'))
        for bad in (req[:-1], b'GET /menu HTTP/1.1\r\n\r\n'):
            with self.assertRaises(ValueError):
                parse_http(bad)

    def test_proxy(self):
        def read(port, path, expected):
            conn = HTTPConnection(LOOP, port, timeout=6)
            try:
                conn.request('GET', path)
                res = conn.getresponse()
                data = res.read()
                self.assertEqual(res.status, expected, path)
                self.assertTrue(res.getheader('X-Lab-ID').startswith('lab-'))
                self.assertEqual(len(data), int(res.getheader('Content-Length')))
                if expected == 302:
                    self.assertEqual(res.getheader('Location'), '/menu')
                return data
            finally:
                conn.close()

        with running(App) as app, running(Proxy, app) as proxy:
            for path, expected in [('/', 200), ('/old', 302), ('/private', 401),
                                   ('/denied', 403), ('/missing', 404), ('/error', 500),
                                   ('/maintenance', 503), ('/slow', 504)]:
                with self.subTest(path=path):
                    read(proxy, path, expected)
            self.assertEqual(read(app, '/slow', 200), read(proxy, '/menu', 200))

    def test_pcap(self):
        # Chỉ kiểm tra tệp mẫu của bài. Cố định Ethernet, IP không có option.
        buf = Path(__file__).with_name('may-lab.pcap').read_bytes()
        self.assertEqual(buf[:4], b'\xd4\xc3\xb2\xa1')
        pos, frames = 24, []
        while pos < len(buf):
            size = struct.unpack_from('<I', buf, pos + 8)[0]
            pos += 16
            frame = buf[pos:pos + size]
            pos += size
            frames.append(frame)
            self.assertEqual(len(frame), size)
            if frame[12:14] == b'\x08\x06':
                continue  # ARP
            if frame[12:14] == b'\x81\x00':
                ip = frame[18:]  # VLAN, IPv6
                proto, length = ip[6], int.from_bytes(ip[4:6], 'big')
                segment = ip[40:40 + length]
                pseudo = ip[8:40] + struct.pack('!I3xB', length, proto)
            else:
                ip = frame[14:]
                self.assertEqual(sum16(ip[:20]), 65535, 'Checksum IPv4')
                proto, length = ip[9], int.from_bytes(ip[2:4], 'big') - 20
                segment = ip[20:20 + length]
                pseudo = ip[12:20] + struct.pack('!xBH', proto, length)
            self.assertEqual(len(segment), length)
            self.assertEqual(sum16(pseudo + segment), 65535, f'Khung {len(frames)}')
        self.assertEqual(len(frames), 17)
        self.assertEqual(frames[7][34:], frames[8][34:], 'Cùng segment GET')
        self.assertEqual(parse_http(frames[7][54:])[0], '/menu')
        self.assertEqual(struct.unpack_from('!I', frames[9], 42)[0], 1058)


if __name__ == '__main__':
    unittest.main(verbosity=2)
