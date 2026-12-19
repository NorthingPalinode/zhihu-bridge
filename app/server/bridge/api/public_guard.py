"""公网部署防护：按 IP 限流、全站日预算、请求体上限、访客隔离。

只在 PUBLIC_MODE=true 时挂载。本机开发和测试不受影响。
"""
from __future__ import annotations

import re
from typing import Optional

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

VISITOR_HEADER = "x-bridge-visitor"
VISITOR_RE = re.compile(r"^[A-Za-z0-9-]{16,64}$")

# 路径 → 资源类别。只统计会写入或花钱的请求方法。
_POLICY: list[tuple[str, str, str]] = [
    ("POST", "/api/ai/chat", "llm"),
    ("POST", "/api/product/redteam", "llm"),
    ("POST", "/api/product/zhihu-consensus", "zhihu"),
    ("POST", "/api/product/zhihu-feedback", "zhihu"),
    ("POST", "/api/drama/zhida", "zhihu"),
    ("POST", "/api/drama/questions", "zhihu"),
    ("POST", "/api/zhihu-search", "zhihu"),
    ("POST", "/api/regulator-sources", "zhihu"),
    ("POST", "/api/product/generate-hero", "image"),
    ("POST", "/api/product/ai-poster", "image"),
    ("POST", "/api/drama/scene-previews", "image"),
    ("POST", "/api/product/cutout-image", "cpu"),
    ("POST", "/api/product/parse-files", "cpu"),
    ("POST", "/api/ai/config/test", "config"),
    ("POST", "/api/runtime/mode", "config"),
    ("POST", "/api/runtime/test", "config"),
    ("PUT", "/api/projects/", "write"),
    ("DELETE", "/api/projects/", "write"),
]

_MESSAGES = {
    "llm": "AI 调用太频繁，已自动改用本地规则引擎，稍后再试即可。",
    "zhihu": "知乎检索太频繁，已先展示缓存与本地结果，稍后再试即可。",
    "image": "生图次数已达上限，可先使用矢量版式海报，稍后再试。",
    "cpu": "操作太频繁，请稍后再试。",
    "config": "连通性检测太频繁，请稍后再试。",
    "write": "保存太频繁，请稍后再试。",
}


def classify(method: str, path: str) -> Optional[str]:
    for verb, prefix, kind in _POLICY:
        if method == verb and (path == prefix or (prefix.endswith("/") and path.startswith(prefix))):
            return kind
    return None


def client_ip(request: Request, trust_hops: int) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    hops = [part.strip() for part in forwarded.split(",") if part.strip()]
    if trust_hops > 0 and hops:
        # 由最右侧（离我们最近的可信代理写入）向左取，避免客户端伪造最左侧地址
        return hops[-min(trust_hops, len(hops))]
    return request.client.host if request.client else "unknown"


def visitor_id(request: Request) -> Optional[str]:
    raw = request.headers.get(VISITOR_HEADER, "").strip()
    return raw if VISITOR_RE.match(raw) else None


def _reject(status: int, kind: str, detail: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"ok": False, "kind": kind, "detail": detail})


def install_public_guard(app: FastAPI) -> None:
    deps = app.state.deps
    settings = deps.settings
    max_body = max(1, settings.max_body_mb) * 1024 * 1024

    @app.middleware("http")
    async def public_guard(request: Request, call_next):
        path = request.url.path
        if not path.startswith("/api/"):
            return await call_next(request)

        length = request.headers.get("content-length")
        if length and length.isdigit() and int(length) > max_body:
            return _reject(413, "too_large", f"单次上传不能超过 {settings.max_body_mb} MB，请压缩或拆分后再试。")

        kind = classify(request.method, path)
        if kind is None:
            return await call_next(request)

        if (kind == "write" or path in {"/api/drama/zhida", "/api/drama/questions"}) and visitor_id(request) is None:
            return _reject(400, "visitor", "缺少访客标识，请刷新页面后再试。")

        ip = client_ip(request, settings.trust_proxy_hops)
        if not deps.store.rate_hit(ip, kind, int(settings.public_rate_per_hour.get(kind, 0))):
            return _reject(429, "rate_limit", _MESSAGES[kind])
        cap = int(settings.public_daily_cap.get(kind, 0))
        if cap > 0 and not deps.store.try_consume(f"public_{kind}", cap):
            return _reject(429, "rate_limit", "今日公共演示额度已用完，核心流程仍可用本地规则引擎完整体验。")
        return await call_next(request)
