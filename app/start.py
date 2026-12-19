#!/usr/bin/env python3
"""Zhihu Bridge 本地启动器（Windows / Linux / macOS 通用，仅用 Python 标准库）。

职责（全部限定在本目录内）：
  1. 在 app/.venv（Windows 为 app/.venv-win）创建或复用虚拟环境；
  2. 按 server/requirements.txt 安装依赖，版本受 server/requirements.lock.txt 约束（未变更时跳过）；
  3. 若 web/dist 不存在（或指定 --rebuild-web），用 npm 构建前端；
  4. 用 uvicorn 启动后端（bridge.api.app:get_app --factory），仅绑定 127.0.0.1 并托管 web/dist。

用法：
  python start.py                 启动（默认端口 8787）
  python start.py --port 9000
  python start.py --smoke         启动 → 自动检查关键接口 → 关闭（验收用）
  python start.py --rebuild-web   重新构建前端（需要 Node.js / npm）
  python start.py --with-dev      额外安装测试依赖（pytest 等）
  python start.py --skip-install  跳过依赖检查
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

APP = Path(__file__).resolve().parent
SERVER = APP / "server"
WEB = APP / "web"
DIST = Path(os.environ.get("WEB_DIST") or WEB / "dist").resolve()
HOST = "127.0.0.1"  # 只绑定本机回环地址
IS_WIN = os.name == "nt"
DEFAULT_VENV = APP / (".venv-win" if IS_WIN else ".venv")
REQ = SERVER / "requirements.txt"
REQ_DEV = SERVER / "requirements-dev.txt"
LOCK = SERVER / "requirements.lock.txt"
FACTORY = "bridge.api.app:get_app"


def say(msg: str) -> None:
    print(f"[zhihu-bridge] {msg}", flush=True)


def fail(msg: str, code: int = 1) -> "NoReturn":  # type: ignore[name-defined]
    print(f"[zhihu-bridge] 错误：{msg}", file=sys.stderr, flush=True)
    sys.exit(code)


def venv_python(venv_dir: Path) -> Path:
    return venv_dir / ("Scripts/python.exe" if IS_WIN else "bin/python")


def ensure_venv(venv_dir: Path) -> Path:
    py = venv_python(venv_dir)
    if py.exists():
        return py
    if venv_dir.exists() and any(venv_dir.iterdir()):
        fail(
            f"{venv_dir} 已存在但不是当前系统可用的虚拟环境（缺少 {py.relative_to(venv_dir)}）。"
            f"请换一个目录：python start.py --venv <新目录>"
        )
    say(f"创建虚拟环境：{venv_dir}")
    r = subprocess.run([sys.executable, "-m", "venv", str(venv_dir)])
    if r.returncode != 0 or not py.exists():
        fail("创建虚拟环境失败。Debian/Ubuntu 可能缺少 python3-venv。")
    return py


def ensure_deps(py: Path, venv_dir: Path, with_dev: bool) -> None:
    files = [REQ, LOCK] + ([REQ_DEV] if with_dev else [])
    digest = hashlib.sha256(b"".join(f.read_bytes() for f in files) + sys.version.encode()).hexdigest()
    marker = venv_dir / ".zb-deps.sha256"
    if marker.exists() and marker.read_text().strip() == digest:
        say("依赖已是最新（跳过安装）")
        return
    cmd = [str(py), "-m", "pip", "install", "--disable-pip-version-check", "-r", str(REQ)]
    if with_dev:
        cmd += ["-r", str(REQ_DEV)]
    cmd += ["-c", str(LOCK)]
    say("安装依赖：" + " ".join(Path(c).name if os.sep in c else c for c in cmd[1:]))
    if subprocess.run(cmd).returncode != 0:
        fail("pip 安装依赖失败（检查网络或 pip 源）。")
    marker.write_text(digest)


def ensure_web(rebuild: bool) -> None:
    if (DIST / "index.html").exists() and not rebuild:
        return
    npm = shutil.which("npm")
    if not npm:
        fail("web/dist 不存在且找不到 npm。请安装 Node.js 18+ 后重试，或使用随附的 web/dist。")
    for args in (["ci", "--no-fund", "--no-audit"], ["run", "build", "--", "--outDir", str(DIST)]):
        say("npm " + " ".join(args))
        if subprocess.run([npm, *args], cwd=WEB).returncode != 0:
            fail(f"npm {' '.join(args)} 失败")


LOCAL_ENV = APP / "var" / "local.env"  # 本机私有密钥（var/ 已被 git 忽略，也不在凭证扫描范围）


def local_env() -> dict:
    """读取 var/local.env 中的 KEY=VALUE；已在环境变量中设置的键以环境变量为准。"""
    values: dict[str, str] = {}
    if LOCAL_ENV.is_file():
        for line in LOCAL_ENV.read_text(encoding="utf-8").splitlines():
            key, sep, value = line.strip().partition("=")
            if sep and key and not key.startswith("#"):
                values[key.strip()] = value.strip()
    return values


def server_env() -> dict:
    env = {**local_env(), **os.environ}
    env.setdefault("LLM_PROVIDER", "disabled")
    env.setdefault("ZHIHU_LIVE_ENABLED", "false")
    env.setdefault("BRIDGE_RUNTIME_MODE", "offline")
    env["PYTHONPATH"] = str(SERVER) + (os.pathsep + env["PYTHONPATH"] if env.get("PYTHONPATH") else "")
    return env


def backend_cmd(py: Path, port: int) -> list[str]:
    return [str(py), "-m", "uvicorn", FACTORY, "--factory", "--app-dir", str(SERVER), "--host", HOST, "--port", str(port)]


# ---------------- 冒烟检查 ----------------
_OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))  # 本机请求不走代理


def http(method: str, url: str, body: dict | None = None, timeout: float = 30) -> tuple[int, str]:
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={"Content-Type": "application/json"} if data else {})
    try:
        with _OPENER.open(req, timeout=timeout) as r:
            return r.status, r.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")


def wait_up(url: str, proc: subprocess.Popen, seconds: float = 40) -> None:
    end = time.time() + seconds
    while time.time() < end:
        if proc.poll() is not None:
            fail(f"服务进程提前退出（退出码 {proc.returncode}）")
        try:
            _OPENER.open(url, timeout=2).read()
            return
        except urllib.error.HTTPError:
            return
        except Exception:  # noqa: BLE001
            time.sleep(0.4)
    fail("服务在限定时间内没有就绪")


def smoke_backend(base: str) -> list[tuple[str, bool, str]]:
    out: list[tuple[str, bool, str]] = []

    def check(name: str, fn) -> None:
        try:
            detail = fn() or ""
            out.append((name, True, str(detail)))
        except Exception as exc:  # noqa: BLE001
            out.append((name, False, f"{exc.__class__.__name__}: {exc}"))

    def health():
        s, t = http("GET", f"{base}/api/health")
        h = json.loads(t)
        assert s == 200 and h.get("ok") is True and h.get("status") == "ok", t
        return f"llmProvider={h['llmProvider']} zhihuLive={h['zhihuLive']}"

    def zhihu_search():
        s, t = http("POST", f"{base}/api/zhihu-search", {"query": "硬件众筹"})
        r = json.loads(t)
        assert s == 200 and r.get("ok") is True and len(r.get("items", [])) >= 1, t[:200]
        return f"mode={r['mode']} items={len(r['items'])}"

    def parse_files():
        sample = APP.parent / "product_materials" / "PulseRing_X1" / "PulseRing_X1_认证清单.pdf"
        if sample.is_file():
            raw = sample.read_bytes()
            name = sample.name
            expected = "海外认证与测试进度清单"
        else:
            raw = "机身重量：3.6 g".encode("utf-8")
            name = "smoke.md"
            expected = "3.6 g"
        payload = {"files": [{"name": name, "content_b64": base64.b64encode(raw).decode("ascii")}]}
        s, t = http("POST", f"{base}/api/product/parse-files", payload)
        r = json.loads(t)
        assert s == 200 and r.get("ok") is True, t[:200]
        item = r["files"][0]
        assert item["status"] == "parsed" and expected in item["content"], item
        return f"file={item['name']} status={item['status']}"

    def index():
        s, t = http("GET", f"{base}/")
        assert s == 200 and 'id="main-view"' in t, f"HTTP {s}"
        return "web/dist 由后端托管"

    for name, fn in [
        ("GET /api/health", health),
        ("POST /api/zhihu-search", zhihu_search),
        ("POST /api/product/parse-files", parse_files),
        ("GET / 前端页面", index),
    ]:
        check(name, fn)
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description="Zhihu Bridge 本地启动器（只绑定 127.0.0.1）")
    ap.add_argument("--port", type=int, default=8787)
    ap.add_argument("--smoke", action="store_true", help="启动后自动检查关键接口，然后关闭")
    ap.add_argument("--rebuild-web", action="store_true", help="重新构建前端（需要 npm）")
    ap.add_argument("--with-dev", action="store_true", help="额外安装测试依赖")
    ap.add_argument("--skip-install", action="store_true", help="跳过依赖检查")
    ap.add_argument("--venv", type=Path, default=DEFAULT_VENV, help=f"虚拟环境目录（默认 {DEFAULT_VENV.name}）")
    a = ap.parse_args()

    if sys.version_info < (3, 10):
        fail(f"需要 Python 3.10+，当前为 {sys.version.split()[0]}")
    if not 1 <= a.port <= 65535:
        ap.error("--port 必须在 1–65535 之间")

    venv_dir = a.venv.resolve()
    py = ensure_venv(venv_dir)
    if not a.skip_install:
        ensure_deps(py, venv_dir, a.with_dev)
    ensure_web(a.rebuild_web)

    cmd = backend_cmd(py, a.port)
    base = f"http://{HOST}:{a.port}"
    say(f"后端 + 前端：{base}/")
    env = server_env()
    if a.smoke:
        (APP / "var").mkdir(exist_ok=True)
        env.update(
            LLM_PROVIDER="disabled",
            ZHIHU_LIVE_ENABLED="false",
            DB_PATH=str(APP / "var" / f"smoke-{int(time.time())}.sqlite3"),
        )
    say(
        "模式：BRIDGE_RUNTIME_MODE="
        + env["BRIDGE_RUNTIME_MODE"]
        + "，LLM_PROVIDER="
        + env["LLM_PROVIDER"]
        + "，ZHIHU_LIVE_ENABLED="
        + env["ZHIHU_LIVE_ENABLED"]
    )
    say("命令：" + " ".join(cmd))

    if not a.smoke:
        try:
            return subprocess.run(cmd, cwd=APP, env=env).returncode
        except KeyboardInterrupt:
            say("已停止")
            return 0

    proc = subprocess.Popen(cmd, cwd=APP, env=env)
    try:
        wait_up(base + "/", proc)
        results = smoke_backend(base)
    finally:
        if proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
    for name, ok, detail in results:
        print(f"{'PASS' if ok else 'FAIL'}  {name}  {detail}")
    failed = sum(1 for _, ok, _ in results if not ok)
    say(f"冒烟 {len(results) - failed}/{len(results)} 通过；服务已关闭")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
