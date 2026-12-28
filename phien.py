"""Phiên giả của Quán Mây. Không nhập hoặc xác thực tài khoản ngoài bài học."""
from http.cookies import SimpleCookie, CookieError
from pathlib import Path
import secrets
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parent / "vendor"))
import jwt


class IdentityLab:
    def __init__(self):
        # Một miền tin cậy trong bộ nhớ. Mỗi lần mở phòng có khóa và đường dẫn riêng.
        self.key = secrets.token_bytes(32)
        self.prefix = "/_phien/" + secrets.token_hex(8) + "/"
        self.issuer = "quan-may-lab"
        self.audience = "quan-may-api"
        self.shared = {}
        self.separate = {label: {} for label in "ABC"}

    def parse_path(self, path):
        parts = path.removeprefix(self.prefix).split("/")
        if not path.startswith(self.prefix) or len(parts) != 3:
            return None
        mode, node, op = parts
        if (mode not in ("local", "shared", "jwt") or node not in ("A", "B", "C")
                or op not in ("login", "me", "admin", "logout")):
            return None
        return mode, node, op

    def relay_headers(self, mode, headers):
        # Chỉ chuyển cookie học tập đúng tên, không chuyển cookie khác trên loopback.
        if mode == "jwt":
            token = headers.get("Authorization", "")
            return {"Authorization": token} if token.startswith("Bearer ") and len(token) < 1600 else {}
        sid = self.sid(headers.get("Cookie", ""))
        return {"Cookie": "may_sid=" + sid} if sid else {}

    @staticmethod
    def sid(raw):
        try:
            jar = SimpleCookie()
            jar.load(raw)
            value = jar["may_sid"].value
            if len(value) == 43 and value.isascii() and all(c.isalnum() or c in "_-" for c in value):
                return value
        except (KeyError, CookieError):
            pass
        return ""

    def request(self, route, method, headers, body):
        """Chạy trong khóa của Store. Chỉ dùng danh tính mẫu và TTL cố định."""
        mode, node, op = route
        required = "POST" if op in ("login", "logout") else "GET"
        if method != required:
            return 405, {"ketQua": "Sai phương thức"}, {"Allow": required}
        now = int(time.time())
        book = self.shared if mode == "shared" else self.separate[node]
        for sid in [sid for sid, row in book.items() if row["exp"] <= now]:
            del book[sid]
        is_token = mode == "jwt"
        sid = self.sid(headers.get("Cookie", "")) if not is_token else ""
        attrs = f"Path={self.prefix}{mode}/; HttpOnly; SameSite=Strict"
        if op == "login":
            if node != "A" or not isinstance(body, dict) or body.get("demo") != "an":
                return 400, {"ketQua": "Chỉ dùng hồ sơ mẫu tại A"}, {}
            ttl = 10 if body.get("short") is True else 300
            claims = {"sub": "demo-an", "role": "student", "iat": now, "exp": now+ttl,
                      "iss": self.issuer, "aud": self.audience, "jti": secrets.token_hex(12)}
            if is_token:
                token = jwt.encode(claims, self.key, algorithm="HS256")
                return 200, {"ten": "An", "ttl": ttl, "access_token": token, "token_type": "Bearer"}, {}
            book.pop(sid, None)
            if len(book) >= 128:
                del book[next(iter(book))]
            sid = secrets.token_urlsafe(32)
            book[sid] = claims
            return 200, {"ten": "An", "ttl": ttl}, {
                "Set-Cookie": f"may_sid={sid}; Max-Age={ttl}; {attrs}"}
        if op == "logout":
            if is_token:
                return 200, {"ketQua": "Ứng dụng sẽ bỏ JWT trong RAM"}, {}
            book.pop(sid, None)
            return 200, {"ketQua": "Đã kết thúc phiên tại A"}, {
                "Set-Cookie": f"may_sid=; Max-Age=0; {attrs}"}
        claims = None
        cause = "Không có cookie" if not sid else "Không có phiên hợp lệ tại nút này"
        if is_token:
            bearer = headers.get("Authorization", "")
            cause = "Không có Bearer token"
            if bearer.startswith("Bearer ") and len(bearer) < 1600:
                try:
                    claims = jwt.decode(
                        bearer[7:], self.key, algorithms=["HS256"], issuer=self.issuer,
                        audience=self.audience, options={"require": ["iss", "aud", "sub", "exp", "iat", "jti", "role"]})
                except jwt.ExpiredSignatureError:
                    cause = "JWT hết hạn"
                except jwt.InvalidTokenError:
                    cause = "JWT không hợp lệ"
        else:
            claims = book.get(sid)
        if not claims or claims.get("sub") != "demo-an":
            challenge = 'Bearer realm="may"' if is_token else 'Session realm="may"'
            return 401, {"ketQua": cause}, {"WWW-Authenticate": challenge}
        if op == "admin" and claims["role"] != "admin":
            return 403, {"ketQua": "Đã nhận ra An, thiếu quyền quản trị"}, {}
        info = {"ten": "An", "sub": claims["sub"], "role": claims["role"],
                "exp": claims["exp"], "via": mode}
        if is_token:
            # Chỉ trả các trường mẫu sau khi xác minh, không trả lại JWT hoặc mã phiên.
            info["verified"] = {k: claims[k] for k in ("iss", "aud", "sub", "iat", "exp", "role")}
        return 200, info, {}
