"""知乎 OAuth 2.0 一键登录（Authorization Code Flow）。

文档：https://developer.zhihu.com/docs?key=zhihu_oauth_integrated
- 授权页：https://openapi.zhihu.com/authorize?redirect_uri=…&app_id=…&response_type=code
- 回调：{redirect_uri}?authorization_code=…（实测部分环境回调参数名为 code，两者都接受）
- 换取令牌：POST https://openapi.zhihu.com/access_token（表单：app_id, app_key, grant_type, redirect_uri, code）
- 用户信息：GET https://openapi.zhihu.com/user（Authorization: Bearer <access_token>；成功码 20000）

app_id / app_key 需向 openplatform@zhihu.com 申请，经环境变量 ZHIHU_OAUTH_APP_ID / ZHIHU_OAUTH_APP_KEY /
ZHIHU_OAUTH_REDIRECT_URI 注入；未配置时 /api/auth/me 返回 configured=false，前端不显示登录入口。
令牌只保存在服务端 SQLite，浏览器只拿到随机会话号（HttpOnly Cookie）。
"""
from __future__ import annotations

import hashlib
import hmac
import json
import logging
import os
import re
import secrets
import time
from typing import Any, Optional
from urllib.parse import urlencode

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, RedirectResponse

log = logging.getLogger("bridge.zhihu_oauth")

AUTHORIZE_URL = "https://openapi.zhihu.com/authorize"
TOKEN_URL = "https://openapi.zhihu.com/access_token"
USER_URL = "https://openapi.zhihu.com/user"
SESSION_COOKIE = "zb_zhihu_session"
STATE_COOKIE = "zb_zhihu_state"
STATE_TTL = 600
SESSION_TTL = 7 * 86400
# Tests swap in an httpx.MockTransport here.
TRANSPORT: Optional[httpx.AsyncBaseTransport] = None


def _cfg() -> dict[str, str]:
    return {
        "app_id": os.environ.get("ZHIHU_OAUTH_APP_ID", "").strip(),
        "app_key": os.environ.get("ZHIHU_OAUTH_APP_KEY", "").strip(),
        "redirect_uri": os.environ.get("ZHIHU_OAUTH_REDIRECT_URI", "").strip(),
    }


def oauth_configured() -> bool:
    c = _cfg()
    return bool(c["app_id"] and c["app_key"] and c["redirect_uri"])


def _signing_key() -> bytes:
    raw = os.environ.get("SESSION_SECRET") or os.environ.get("ZHIHU_OAUTH_APP_KEY") or "zb-dev-only"
    return hashlib.sha256(raw.encode()).digest()


def _sign(value: str) -> str:
    mac = hmac.new(_signing_key(), value.encode(), hashlib.sha256).hexdigest()[:32]
    return f"{value}.{mac}"


def _unsign(signed: str) -> Optional[str]:
    value, _, mac = signed.rpartition(".")
    if not value or not hmac.compare_digest(_sign(value).rpartition(".")[2], mac):
        return None
    return value


def _pick(data: dict[str, Any], *keys: str) -> str:
    for key in keys:
        val = data.get(key)
        if isinstance(val, (str, int)) and str(val).strip():
            return str(val).strip()
    return ""


def parse_user(raw_text: str) -> dict[str, str]:
    """Reads the user payload from raw text so a 64-bit uid keeps every digit."""
    uid_match = re.search(r'"(?:uid|id|user_id)"\s*:\s*"?(\d{1,32})"?', raw_text)
    data = json.loads(raw_text)
    body = data.get("data") if isinstance(data.get("data"), dict) else data
    return {
        "uid": uid_match.group(1) if uid_match else _pick(body, "uid", "id", "user_id", "url_token"),
        "name": _pick(body, "fullname", "name", "nickname", "screen_name") or "知乎用户",
        "avatar": _pick(body, "avatar_path", "avatar_url", "avatar", "headimgurl"),
        "headline": _pick(body, "headline", "description", "bio"),
    }


def register_zhihu_oauth(app: FastAPI) -> None:
    deps = app.state.deps
    store = deps.store
    with store._lock:
        store._conn.execute(
            """CREATE TABLE IF NOT EXISTS zhihu_sessions(
                 sid TEXT PRIMARY KEY, uid TEXT NOT NULL, profile TEXT NOT NULL,
                 token TEXT NOT NULL, expires_at REAL NOT NULL)"""
        )

    def secure(request: Request) -> bool:
        return request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"

    def session_of(request: Request) -> Optional[dict[str, Any]]:
        sid = _unsign(request.cookies.get(SESSION_COOKIE, ""))
        if not sid:
            return None
        with store._lock:
            row = store._conn.execute(
                "SELECT uid, profile, token, expires_at FROM zhihu_sessions WHERE sid=?", (sid,)
            ).fetchone()
        if not row or row[3] < time.time():
            return None
        return {"sid": sid, "uid": row[0], "profile": json.loads(row[1]), "token": row[2]}

    @app.get("/api/auth/me")
    def auth_me(request: Request) -> dict:
        sess = session_of(request)
        return {
            "configured": oauth_configured(),
            "loggedIn": bool(sess),
            "user": sess["profile"] if sess else None,
        }

    @app.get("/api/auth/zhihu/login")
    def auth_login(request: Request, next: str = "/"):
        if not oauth_configured():
            return JSONResponse({"ok": False, "detail": "知乎登录尚未开通"}, status_code=503)
        c = _cfg()
        nonce = secrets.token_urlsafe(16)
        back = next if next.startswith("/") and not next.startswith("//") else "/"
        state = _sign(f"{nonce}|{int(time.time())}|{back}")
        url = f"{AUTHORIZE_URL}?{urlencode({'redirect_uri': c['redirect_uri'], 'app_id': c['app_id'], 'response_type': 'code', 'state': nonce})}"
        resp = RedirectResponse(url, status_code=302)
        # 实测回调可能不带 state，所以用一次性签名 Cookie 记住这次登录意图（10 分钟有效）防 CSRF。
        resp.set_cookie(STATE_COOKIE, state, max_age=STATE_TTL, httponly=True, samesite="lax", secure=secure(request))
        return resp

    @app.get("/api/auth/zhihu/callback")
    async def auth_callback(request: Request):
        q = request.query_params
        code = q.get("authorization_code") or q.get("code") or ""
        intent = _unsign(request.cookies.get(STATE_COOKIE, ""))
        fail = lambda reason: RedirectResponse(f"/#/landing?zhihu_login={reason}", status_code=302)  # noqa: E731
        if not oauth_configured() or not code:
            return fail("missing")
        if not intent:
            return fail("expired")
        nonce, issued, back = (intent.split("|", 2) + ["", "/"])[:3]
        if time.time() - int(issued or 0) > STATE_TTL or (q.get("state") and q.get("state") != nonce):
            return fail("expired")
        c = _cfg()
        try:
            async with httpx.AsyncClient(timeout=12, transport=TRANSPORT) as client:
                tok = await client.post(TOKEN_URL, data={
                    "app_id": c["app_id"], "app_key": c["app_key"], "grant_type": "authorization_code",
                    "redirect_uri": c["redirect_uri"], "code": code,
                })
                tok_json = tok.json()
                token = tok_json.get("access_token") or (tok_json.get("data") or {}).get("access_token")
                if not token:
                    log.warning("zhihu oauth token exchange failed: status=%s", tok.status_code)
                    return fail("token")
                user_resp = await client.get(USER_URL, headers={"Authorization": f"Bearer {token}"})
                raw = user_resp.text
                payload = json.loads(raw)
                if payload.get("code") not in (None, 0, 20000):
                    log.warning("zhihu oauth user info failed: code=%s", payload.get("code"))
                    return fail("user")
                profile = parse_user(raw)
        except (httpx.HTTPError, ValueError) as exc:
            log.warning("zhihu oauth error: %s", type(exc).__name__)
            return fail("network")
        sid = secrets.token_urlsafe(24)
        expires = time.time() + min(SESSION_TTL, float(tok_json.get("expires_in") or SESSION_TTL))
        with store._lock:
            store._conn.execute(
                "INSERT OR REPLACE INTO zhihu_sessions(sid, uid, profile, token, expires_at) VALUES(?,?,?,?,?)",
                (sid, profile["uid"] or "unknown", json.dumps(profile, ensure_ascii=False), token, expires),
            )
        resp = RedirectResponse(f"{back}{'&' if '?' in back else '?'}zhihu_login=ok" if back != "/" else "/#/landing?zhihu_login=ok", status_code=302)
        resp.set_cookie(SESSION_COOKIE, _sign(sid), max_age=SESSION_TTL, httponly=True, samesite="lax", secure=secure(request))
        resp.delete_cookie(STATE_COOKIE)
        return resp

    @app.post("/api/auth/logout")
    def auth_logout(request: Request):
        sess = session_of(request)
        if sess:
            with store._lock:
                store._conn.execute("DELETE FROM zhihu_sessions WHERE sid=?", (sess["sid"],))
        resp = JSONResponse({"ok": True})
        resp.delete_cookie(SESSION_COOKIE)
        return resp

    app.state.zhihu_session_of = session_of
