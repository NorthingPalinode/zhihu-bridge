from fastapi.testclient import TestClient

from bridge.api.app import build_deps, create_app

VISITOR_A = {"X-Bridge-Visitor": "visitor-aaaaaaaaaaaaaaaa"}
VISITOR_B = {"X-Bridge-Visitor": "visitor-bbbbbbbbbbbbbbbb"}


def make_client(make_settings, **env):
    deps = build_deps(make_settings(PUBLIC_MODE="true", **env))
    return deps, TestClient(create_app(deps=deps))


def project(name: str) -> dict:
    return {"project": {"name": name, "scenario": "product", "market": "US"}}


def test_projects_are_isolated_per_visitor(make_settings):
    deps, client = make_client(make_settings)
    try:
        with client:
            assert client.put("/api/projects/dji-action-5-pro", json=project("A 改过的示例"), headers=VISITOR_A).status_code == 200
            mine = client.get("/api/projects", headers=VISITOR_A).json()["projects"]
            assert [p["name"] for p in mine] == ["A 改过的示例"]
            assert mine[0]["id"] == "dji-action-5-pro"
            assert client.get("/api/projects", headers=VISITOR_B).json()["projects"] == []
            assert client.get("/api/projects").json()["projects"] == []
            assert client.delete("/api/projects/dji-action-5-pro", headers=VISITOR_B).json()["deleted"] is False
            assert client.delete("/api/projects/dji-action-5-pro", headers=VISITOR_A).json()["deleted"] is True
    finally:
        deps.store.close()


def test_writes_without_visitor_are_rejected(make_settings):
    deps, client = make_client(make_settings)
    try:
        with client:
            resp = client.put("/api/projects/p1", json=project("x"))
            assert resp.status_code == 400
            assert resp.json()["kind"] == "visitor"
    finally:
        deps.store.close()


def test_per_visitor_project_cap(make_settings):
    deps, client = make_client(make_settings, PUBLIC_MAX_PROJECTS_PER_VISITOR=2)
    try:
        with client:
            assert client.put("/api/projects/p1", json=project("1"), headers=VISITOR_A).status_code == 200
            assert client.put("/api/projects/p2", json=project("2"), headers=VISITOR_A).status_code == 200
            assert client.put("/api/projects/p2", json=project("2 改"), headers=VISITOR_A).status_code == 200
            assert client.put("/api/projects/p3", json=project("3"), headers=VISITOR_A).status_code == 429
            assert client.put("/api/projects/p3", json=project("3"), headers=VISITOR_B).status_code == 200
    finally:
        deps.store.close()


def test_hourly_rate_limit_returns_friendly_429(make_settings):
    deps, client = make_client(make_settings, PUBLIC_RATE_CONFIG_PER_HOUR=2)
    try:
        with client:
            codes = [client.post("/api/ai/config/test", json={}).status_code for _ in range(3)]
            assert codes[:2] == [200, 200]
            assert codes[2] == 429
            body = client.post("/api/ai/config/test", json={}).json()
            assert body["kind"] == "rate_limit" and "稍后" in body["detail"]
    finally:
        deps.store.close()


def test_rate_limit_uses_rightmost_forwarded_ip(make_settings):
    deps, client = make_client(make_settings, PUBLIC_RATE_CONFIG_PER_HOUR=1)
    try:
        with client:
            spoof = lambda fake: {"X-Forwarded-For": f"{fake}, 203.0.113.9"}
            assert client.post("/api/ai/config/test", json={}, headers=spoof("1.1.1.1")).status_code == 200
            assert client.post("/api/ai/config/test", json={}, headers=spoof("2.2.2.2")).status_code == 429
            assert client.post("/api/ai/config/test", json={}, headers={"X-Forwarded-For": "203.0.113.10"}).status_code == 200
    finally:
        deps.store.close()


def test_daily_cap_is_shared_across_ips(make_settings):
    deps, client = make_client(make_settings, PUBLIC_DAILY_LLM_CAP=1)
    try:
        with client:
            first = client.post("/api/ai/chat", json={"userPrompt": "hi"}, headers={"X-Forwarded-For": "198.51.100.1"})
            assert first.status_code != 429
            second = client.post("/api/ai/chat", json={"userPrompt": "hi"}, headers={"X-Forwarded-For": "198.51.100.2"})
            assert second.status_code == 429
            assert "今日" in second.json()["detail"]
    finally:
        deps.store.close()


def test_oversized_body_is_rejected(make_settings):
    deps, client = make_client(make_settings, PUBLIC_MAX_BODY_MB=1)
    try:
        with client:
            big = {"project": {"name": "x", "blob": "a" * (1024 * 1024 + 10)}}
            resp = client.put("/api/projects/p1", json=big, headers=VISITOR_A)
            assert resp.status_code == 413
    finally:
        deps.store.close()


def test_chat_clamps_model_and_tokens_in_public_mode(make_settings, monkeypatch):
    deps, client = make_client(make_settings, SILICONFLOW_API_KEY="sk-test", SILICONFLOW_MODEL="deepseek-ai/DeepSeek-V3")
    seen = {}

    async def fake_chat_text(system, user, *, model=None, max_tokens=600, temperature=0.3, json_mode=False):
        seen.update(model=model, max_tokens=max_tokens)
        return "ok", "live"

    monkeypatch.setattr(deps.siliconflow, "chat_text", fake_chat_text)
    try:
        with client:
            body = {"userPrompt": "hi", "model": "some/expensive-model", "maxTokens": 4096}
            data = client.post("/api/ai/chat", json=body).json()
            assert data["ok"] is True
            assert seen == {"model": None, "max_tokens": 1500}
            assert data["model"] == "deepseek-ai/DeepSeek-V3"
    finally:
        deps.store.close()


def test_local_mode_is_unchanged(deps):
    with TestClient(create_app(deps=deps)) as client:
        assert client.put("/api/projects/p1", json=project("本机")).status_code == 200
        assert [p["name"] for p in client.get("/api/projects").json()["projects"]] == ["本机"]
        assert client.get("/api/health").json()["publicMode"] is False
