"""Build a loopback-only rehearsal kit from the web build. No pip packages."""
from __future__ import annotations

import argparse
import json
import mimetypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit
import webbrowser
from zipfile import ZipFile, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
FILES = {".js", ".css", ".html", ".jpg", ".png", ".mp4", ".webp", ".gif", ".srt", ".svg", ".woff2"}
MIME = {".js": "text/javascript", ".mp4": "video/mp4", ".webp": "image/webp", ".srt": "application/x-subrip"}
HELP = """ZhihuBridge | 断网排练
解压整个文件夹，再双击 Start.cmd。需要 Python 3.9 或更高版本，无需安装第三方包。
macOS / Linux 在解压目录运行 python3 offline.py。使用结束后关闭命令行窗口，或按 Ctrl+C。
仅监听本机回环地址，端口自动分配。启动时打开一个新浏览器页面。下载文件仍由浏览器保存。

1. 首页点「体验剧本改编」。选择「只留认亲」，查看知乎创作经验，试改成「保留逼选」。点连看三句。
2. 第 28 句「她给了我一个家」进入投放海报。点幕后访谈，分别查看发行条件和产品原件。
3. 剧宣按发行条件改成前 2 集免费，产品按原件改成连续录音 45 小时。切回访谈，下载概念样张。
4. 首页「伏笔与反转」可换成合影，允许补拍后导出改编单和 46 句英文审片字幕。
5. 自带双语练习 name-tag.srt 可上传。上传后点海外翻拍，打开试映室，试删第一句的 name tag。

包含预置对照、原帖短摘、手改、浏览器本地保存、双片、时码和本地交付。
不包含实时模型、联网搜索、登录、服务端同步、云端生图、数据库或任何本机密钥。
请勿在离线版配置密钥、填入真实客户材料或开启云端同步。外部原帖链接需联网。
同一浏览器保存的项目按端口隔离，重开端口可能改变，需要保留的结果请在离开前导出。
素材仅供内部排练。录音卡与剧组同框为非官方创意样张，不代表商业合作。
"""
CMD = r"""@echo off
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
  python offline.py
) else (
  py -3 offline.py
)
if errorlevel 1 pause
"""


def assets(root: Path):
    root = root.resolve()
    for item in sorted(root.rglob("*")):
        name = item.relative_to(root).as_posix()
        if not item.is_file() or not item.resolve().is_relative_to(root):
            continue
        if name != "index.html" and not name.startswith("assets/"):
            continue
        if item.suffix.lower() in FILES and all(not x.startswith(".") for x in item.relative_to(root).parts):
            yield "/" + name, item


def build(dest: Path) -> None:
    root = HERE.parent / "dist"
    files = dict(assets(root))
    for filename in ("cn.mp4", "us.mp4", "cn-clean.mp4", "us-clean.mp4"):
        if "/assets/drama/remake/films/" + filename not in files:
            raise SystemExit("Missing rehearsal film. Run npm run build first.")
    if "/index.html" not in files:
        raise SystemExit("Missing index.html")
    dest.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(dest, "w", ZIP_DEFLATED, compresslevel=3) as z:
        for name, path in files.items():
            z.write(path, "site" + name)
        z.writestr("Start.cmd", CMD.replace("\n", "\r\n"))
        z.writestr("使用说明.txt", HELP.encode("utf-8-sig"))
        z.write(HERE.parents[2] / "sample_inputs" / "name-tag.srt", "name-tag.srt")
        z.write(__file__, "offline.py")
    with ZipFile(dest) as z:
        if z.testzip():
            raise SystemExit("Corrupt package")
    print(f"Packaged {len(files)} public assets. ZIP integrity OK.")


def byte_range(value: str, size: int):
    parts = re.fullmatch(r"bytes=(\d*)-(\d*)", value.strip())
    if not parts or not any(parts.groups()):
        return None
    a, b = parts.groups()
    start = int(a) if a else max(0, size - int(b))
    end = min(size - 1, int(b)) if a and b else size - 1
    return (start, end) if 0 <= start <= end < size else None


class Rehearsal(BaseHTTPRequestHandler):
    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        if self.headers.get("Host") not in (f"127.0.0.1:{self.server.server_port}", f"localhost:{self.server.server_port}"):
            return self.send_error(400)
        path = unquote(urlsplit(self.path).path)
        if path in ("/api/health", "/api/auth/me", "/api/projects"):
            data = {
                "/api/health": dict(ok=True, offline=True, zhihuLive=False, siliconflowConfigured=False,
                                    arkPosterConfigured=False, zhihuSecretConfigured=False),
                "/api/auth/me": dict(enabled=False, user=None),
                "/api/projects": dict(ok=False, projects=[], offline=True)
            }[path]
            payload = json.dumps(data).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(payload)
            return
        file = self.server.files.get("/index.html" if path == "/" else path)
        if not file:
            return self.send_error(404, "Unavailable in offline rehearsal")
        size = file.stat().st_size
        start, end = 0, size - 1
        request_range = self.headers.get("Range")
        if request_range:
            result = byte_range(request_range, size)
            if not result:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.end_headers()
                return
            start, end = result
        self.send_response(206 if request_range else 200)
        if request_range:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Type", MIME.get(file.suffix) or mimetypes.guess_type(str(file))[0] or "application/octet-stream")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Content-Security-Policy", "connect-src 'self' blob: data:; img-src 'self' blob: data:; media-src 'self' blob: data:; frame-ancestors 'none'")
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if self.command == "HEAD":
            return
        try:
            with file.open("rb") as source:
                source.seek(start)
                remaining = end - start + 1
                while remaining:
                    chunk = source.read(min(remaining, 128 * 1024))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    remaining -= len(chunk)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass  # The player aborted a previous seek.

    def log_message(self, *_):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build", type=Path)
    parser.add_argument("--port", type=int, default=0)
    parser.add_argument("--no-open", action="store_true")
    args = parser.parse_args()
    if args.build:
        return build(args.build)
    files = dict(assets(HERE / "site"))
    if "/index.html" not in files:
        raise SystemExit("Extract the entire rehearsal ZIP before starting.")
    with ThreadingHTTPServer(("127.0.0.1", args.port), Rehearsal) as httpd:
        httpd.files = files
        url = f"http://127.0.0.1:{httpd.server_port}/#/landing"
        print(url, flush=True)
        print("Offline rehearsal only. AI, search and server storage are disabled. Ctrl+C to exit.", flush=True)
        if not args.no_open:
            webbrowser.open_new_tab(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    if sys.version_info < (3, 9):
        sys.exit("Python 3.9+ required")
    main()
