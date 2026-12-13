import json

import httpx
from fastapi.testclient import TestClient

from bridge.api.app import build_deps, create_app

SCENE = {"market": "US", "source": "走后门", "target": "Use the back door.", "function": "逐客"}
VISITOR = {"X-Bridge-Visitor": "drama-visitor-000001"}
PATH = "/api/drama/zhida"


def test_disabled_and_restricted(deps):
    with TestClient(create_app(deps=deps)) as client:
        assert client.post(PATH, json=SCENE).json()["kind"] == "disabled"
        for extra in ({"model": "other"}, {"target": "x"*801}, {"source": " "}, {"apiKey": "x"}):
            assert client.post(PATH, json={**SCENE, **extra}).status_code == 422


def test_zhida_public_guard_and_response(make_settings):
    calls = []
    advice = {"reading": "测试理解", "risk": "测试风险", "suggestion": "测试建议"}

    def upstream(request):
        body = json.loads(request.content)
        calls.append(body)
        assert body["model"] == "zhida-fast-1p5" and body["stream"] is False
        assert all(x in body["messages"][-1]["content"] for x in SCENE.values())
        if len(calls) == 3:
            return httpx.Response(429)
        text = f"好的，分析如下：\n```json\n{json.dumps({**advice, 'extra': 'ignored'})}\n```\n供参考。" if len(calls) == 1 else "{}"
        return httpx.Response(200, json={"choices": [{"message": {"content": text, "reasoning_content": "private"}}]})

    deps = build_deps(make_settings(PUBLIC_MODE="true", PUBLIC_RATE_ZHIHU_PER_HOUR=3,
                                    ZHIHU_ACCESS_SECRET="fixture", ZHIHU_LIVE_ENABLED="true"),
                      zhihu_transport=httpx.MockTransport(upstream))
    try:
        with TestClient(create_app(deps=deps)) as client:
            assert client.post(PATH, json=SCENE).status_code == 400
            res = client.post(PATH, headers=VISITOR, json=SCENE)
            assert res.json()["advice"] == advice and "private" not in res.text
            assert client.post(PATH, headers=VISITOR, json=SCENE).json()["kind"] == "bad_response"
            assert client.post(PATH, headers=VISITOR, json=SCENE).json()["kind"] == "rate_limit"
            assert client.post(PATH, headers=VISITOR, json=SCENE).status_code == 429
            assert len(calls) == 3
    finally:
        deps.store.close()


def test_questions_filter(make_settings, monkeypatch):
    async def recommend(query, count):
        assert "短剧出海" in query and count == 3
        return [{"title": "fixture", "url": url} for url in
                ["https://www.zhihu.com/question/123", "https://example.org/question/456"]], "cache", None

    deps = build_deps(make_settings(ZHIHU_ACCESS_SECRET="fixture", ZHIHU_LIVE_ENABLED="true"))
    monkeypatch.setattr(deps.zhihu, "question_recommendations", recommend)
    try:
        with TestClient(create_app(deps=deps)) as client:
            res = client.post("/api/drama/questions").json()
            assert res["mode"] == "cache" and len(res["questions"]) == 1
    finally:
        deps.store.close()
