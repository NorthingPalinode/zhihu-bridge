"""知乎 OAuth：未配置时不暴露入口；配置后完成 code → token → 用户信息 → 会话 的完整流程（外部请求用 MockTransport）。"""
import httpx
from fastapi.testclient import TestClient

from bridge.api.app import create_app
from bridge.workbench import zhihu_oauth


def test_parse_user_keeps_int64_uid():
    raw = '{"code": 20000, "data": {"uid": 1234567890123456789, "fullname": "看山", "avatar_path": "https://pic.zhimg.com/a.jpg"}}'
    user = zhihu_oauth.parse_user(raw)
    assert user["uid"] == "1234567890123456789"
    assert user["name"] == "看山"
    assert user["avatar"].startswith("https://")


def test_not_configured_hides_login(make_settings, monkeypatch):
    for k in ("ZHIHU_OAUTH_APP_ID", "ZHIHU_OAUTH_APP_KEY", "ZHIHU_OAUTH_REDIRECT_URI"):
        monkeypatch.delenv(k, raising=False)
    with TestClient(create_app(make_settings())) as client:
        assert client.get("/api/auth/me").json() == {"configured": False, "loggedIn": False, "user": None}
        assert client.get("/api/auth/zhihu/login", follow_redirects=False).status_code == 503
        assert client.get("/api/health").json()["zhihuOauthConfigured"] is False


def test_full_login_flow(make_settings, monkeypatch):
    monkeypatch.setenv("ZHIHU_OAUTH_APP_ID", "app1")
    monkeypatch.setenv("ZHIHU_OAUTH_APP_KEY", "key1")
    monkeypatch.setenv("ZHIHU_OAUTH_REDIRECT_URI", "https://bridge.example/api/auth/zhihu/callback")
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.path == "/access_token":
            seen["form"] = request.content.decode()
            return httpx.Response(200, json={"access_token": "tok-1", "token_type": "Bearer", "expires_in": 3600})
        if request.url.path == "/user":
            seen["auth"] = request.headers["authorization"]
            return httpx.Response(200, text='{"code": 20000, "data": {"uid": 9007199254740993, "fullname": "知友"}}')
        return httpx.Response(404)

    monkeypatch.setattr(zhihu_oauth, "TRANSPORT", httpx.MockTransport(handler))
    with TestClient(create_app(make_settings())) as client:
        login = client.get("/api/auth/zhihu/login", follow_redirects=False)
        assert login.status_code == 302
        assert login.headers["location"].startswith("https://openapi.zhihu.com/authorize?")
        assert "app_id=app1" in login.headers["location"]
        # 回调不带 state 也接受（实测场景），靠签名 Cookie 防 CSRF
        cb = client.get("/api/auth/zhihu/callback?authorization_code=abc", follow_redirects=False)
        assert cb.status_code == 302 and "zhihu_login=ok" in cb.headers["location"]
        assert "code=abc" in seen["form"] and "app_key=key1" in seen["form"]
        assert seen["auth"] == "Bearer tok-1"
        me = client.get("/api/auth/me").json()
        assert me["loggedIn"] is True and me["user"]["uid"] == "9007199254740993" and me["user"]["name"] == "知友"
        assert "tok-1" not in str(me)
        client.post("/api/auth/logout")
        assert client.get("/api/auth/me").json()["loggedIn"] is False


def test_callback_without_login_intent_is_rejected(make_settings, monkeypatch):
    monkeypatch.setenv("ZHIHU_OAUTH_APP_ID", "app1")
    monkeypatch.setenv("ZHIHU_OAUTH_APP_KEY", "key1")
    monkeypatch.setenv("ZHIHU_OAUTH_REDIRECT_URI", "https://bridge.example/cb")
    with TestClient(create_app(make_settings())) as client:
        cb = client.get("/api/auth/zhihu/callback?code=abc", follow_redirects=False)
        assert cb.status_code == 302 and "zhihu_login=expired" in cb.headers["location"]


def test_homepage_with_code_forwards_to_callback(make_settings, tmp_path):
    dist = tmp_path / "dist"
    dist.mkdir()
    (dist / "index.html").write_text("<html></html>", encoding="utf-8")
    with TestClient(create_app(make_settings(WEB_DIST=str(dist)))) as client:
        r = client.get("/?authorization_code=abc", follow_redirects=False)
        assert r.status_code == 302 and r.headers["location"] == "/api/auth/zhihu/callback?authorization_code=abc"
        assert client.get("/").status_code == 200
