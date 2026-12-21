#!/usr/bin/env python3
"""Cập nhật sw.js: danh sách tệp cần lưu để app chạy khi không có mạng, và VERSION (để máy tải bản mới).

Chạy mỗi khi thêm / bớt / sửa tệp (hình thẻ, js, css) trước khi commit:
    python tools/build-sw.py
"""
import datetime
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SW = ROOT / 'sw.js'


def rel(paths):
    return sorted(p.relative_to(ROOT).as_posix() for p in paths if p.is_file())


def all_files():
    files = ['./', 'index.html', 'manifest.webmanifest']
    files += rel((ROOT / 'css').glob('*.css'))
    files += rel(p for p in (ROOT / 'img').glob('*') if p.suffix in ('.png', '.svg', '.webp'))
    files += rel((ROOT / 'img' / 'cards').glob('*.webp'))
    files += rel((ROOT / 'js').glob('*.js'))
    files += rel((ROOT / 'js' / 'views').glob('*.js'))
    files += rel((ROOT / 'audio' / 'vi').glob('*.json'))
    files += rel((ROOT / 'audio' / 'vi').glob('*.mp3'))
    return files


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    raw = SW.read_bytes().decode('utf-8')
    nl = '\r\n' if '\r\n' in raw else '\n'
    text = raw.replace('\r\n', '\n')
    version = datetime.datetime.now().strftime('%Y%m%d-%H%M')
    files = all_files()
    listing = 'const FILES = [\n' + ''.join(f"  '{f}',\n" for f in files) + '];'
    text, n1 = re.subn(r"const VERSION = '[^']*';", f"const VERSION = '{version}';", text, count=1)
    text, n2 = re.subn(r'const FILES = \[.*?\];', lambda _: listing, text, count=1, flags=re.S)
    if n1 != 1 or n2 != 1:
        raise SystemExit('Không tìm thấy VERSION hoặc FILES trong sw.js')
    SW.write_bytes(text.replace('\n', nl).encode('utf-8'))
    print(f'sw.js: VERSION {version}, {len(files)} tệp')


if __name__ == '__main__':
    main()
