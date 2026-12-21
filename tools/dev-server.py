"""Chạy thử app trên máy.

  python tools/dev-server.py          → chỉ máy tính này: http://127.0.0.1:5173
  python tools/dev-server.py --lan    → cho cả điện thoại cùng mạng wifi mở được

Không lưu bộ nhớ đệm, để mỗi lần tải lại trang là thấy code mới."""
import http.server, functools, os, socket, sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')  # in được tiếng Việt trên mọi cửa sổ lệnh

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
LAN = '--lan' in sys.argv
PORT = int(args[0]) if args else 5173


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def lan_ip():
    # Hỏi hệ điều hành xem ra mạng bằng địa chỉ nào (không gửi dữ liệu đi đâu)
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


host = '0.0.0.0' if LAN else '127.0.0.1'
print(f'Máy tính này:  http://127.0.0.1:{PORT}')
if LAN:
    ip = lan_ip()
    print(f'Điện thoại:    http://{ip}:{PORT}' if ip else 'Không tìm thấy địa chỉ wifi của máy tính.')
    print('(Điện thoại phải dùng chung mạng wifi với máy tính. Nếu Windows hỏi, hãy cho phép Python trên mạng Riêng tư/Private.)')
print('Bấm Ctrl+C để dừng.')
http.server.ThreadingHTTPServer((host, PORT), functools.partial(Handler, directory=ROOT)).serve_forever()
