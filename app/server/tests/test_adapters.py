"""知乎与 OpenAI 兼容适配器测试，使用 httpx.MockTransport。"""
import asyncio
import json

import httpx
import pytest

from bridge.adapters.llm_openai import LLMError, OpenAICompatibleLLM
from bridge.adapters.zhihu import ZhihuClient, ZhihuError
from bridge.core.store import Store

SEARCH_OK = {
    "Code": 0,
    "Message": "success",
    "Data": {
        "HasMore": False,
        "Items": [
            {
                "Title": "修真小说设定知识点随笔 - 知乎",
                "Headline": "h",
                "ContentType": "Article",
                "AuthorSignature": "x",
                "CreateTime": 1,
                "ContentText": "渡得过就活，渡不过就灭。",
                "Url": "https://zhuanlan.zhihu.com/p/721900687?utm_medium=openapi_platform",
                "AuthorName": "",
            },
            {
                "Title": "第1章 渡劫失败后我重生了 - 知乎",
                "ContentType": "Article",
                "ContentText": "小说正文",
                "Url": "https://zhuanlan.zhihu.com/p/1",
                "AuthorName": "某作者",
            },
        ],
    },
}


def zsettings(make_settings, **kw):
    return make_settings(ZHIHU_LIVE_ENABLED="true", ZHIHU_ACCESS_SECRET="test-secret-not-real", **kw)


def client(settings, handler, tmp_path):
    return ZhihuClient(settings, Store(tmp_path / "z.sqlite3"), transport=httpx.MockTransport(handler))


async def test_zhihu_disabled_by_default(make_settings, tmp_path):
    c = client(make_settings(), lambda r: httpx.Response(500), tmp_path)
    try:
        with pytest.raises(ZhihuError) as e:
            await c.search("q")
        assert e.value.kind == "disabled"
    finally:
        await c.close()
        c.store.close()


async def test_zhihu_search_parses_real_shaped_payload(make_settings, tmp_path):
    seen = []

    def handler(req: httpx.Request):
        seen.append(req)
        return httpx.Response(200, json=SEARCH_OK)

    c = client(zsettings(make_settings), handler, tmp_path)
    try:
        items, src = await c.search("雷劫 渡劫")
        assert src == "zhihu_live" and len(items) == 1  # “第1章”正文噪音被过滤
        assert items[0]["AuthorName"] is None and items[0]["CommentInfoList"] == []
        h = seen[0].headers
        assert h["Authorization"] == "Bearer test-secret-not-real" and h["X-Request-Timestamp"].isdigit()  # scan:allow-fake
        assert seen[0].url.params["Query"] == "雷劫 渡劫" and seen[0].url.params["Count"] == "10"
        # 第二次同查询命中缓存，不再请求
        items2, src2 = await c.search(" 雷劫　渡劫 ")
        assert src2 == "cache" and len(seen) == 1 and len(items2) == 1
    finally:
        await c.close()
        c.store.close()


async def test_openai_compatible_json_task(make_settings):
    settings = make_settings(
        LLM_BASE_URL="https://llm.example/v1",
        LLM_API_KEY="test-key",  # scan:allow-fake
        LLM_MAIN_MODEL="text-model",
    )

    def handler(request):
        assert request.url == "https://llm.example/v1/chat/completions"
        assert request.headers["Authorization"] == "Bearer test-key"
        body = json.loads(request.content)
        assert body["model"] == "text-model"
        assert body["response_format"] == {"type": "json_object"}
        return httpx.Response(200, json={"choices": [{"message": {"content": '```json\n{"ok": true}\n```'}}]})

    llm = OpenAICompatibleLLM(settings, transport=httpx.MockTransport(handler))
    try:
        assert await llm.task_json("Return a JSON object.", "Test input.") == {"ok": True}
    finally:
        await llm.close()


async def test_openai_compatible_reports_rate_limit(make_settings):
    settings = make_settings(
        LLM_BASE_URL="https://llm.example/v1",
        LLM_API_KEY="test-key",  # scan:allow-fake
        LLM_MAIN_MODEL="text-model",
    )
    transport = httpx.MockTransport(lambda request: httpx.Response(429, headers={"Retry-After": "12"}))
    llm = OpenAICompatibleLLM(settings, transport=transport)
    try:
        with pytest.raises(LLMError) as caught:
            await llm.task_json("Return a JSON object.", "Test input.")
        assert (caught.value.kind, caught.value.retry_after) == ("rate_limit", 12)
    finally:
        await llm.close()


@pytest.mark.parametrize(
    "code,kind",
    [(30001, "rate_limit"), (30003, "rate_limit"), (20001, "auth"), (10001, "bad_request"), (90001, "upstream")],
)
async def test_zhihu_error_codes(make_settings, tmp_path, code, kind):
    c = client(zsettings(make_settings), lambda r: httpx.Response(200, json={"Code": code, "Message": "m"}), tmp_path)
    try:
        with pytest.raises(ZhihuError) as e:
            await c.search("q")
        assert e.value.kind == kind and e.value.code == code
        assert c.store.used("zhihu_search") == 1  # 失败也计数
    finally:
        await c.close()
        c.store.close()


async def test_zhihu_timeout_and_budget(make_settings, tmp_path):
    def handler(req):
        raise httpx.ReadTimeout("t", request=req)

    c = client(zsettings(make_settings, BUDGET_ZHIHU_SEARCH_PUBLIC_CAP="2"), handler, tmp_path)
    try:
        for q in ("a", "b"):
            with pytest.raises(ZhihuError) as e:
                await c.search(q)
            assert e.value.kind == "timeout"
        with pytest.raises(ZhihuError) as e:
            await c.search("c")
        assert e.value.kind == "budget"
    finally:
        await c.close()
        c.store.close()


async def test_zhihu_inflight_requests_merged(make_settings, tmp_path):
    calls = []

    async def slow(req):
        calls.append(1)
        await asyncio.sleep(0.05)
        return httpx.Response(
            200,
            json={"Code": 0, "Data": {"Items": [{"Title": "t - 知乎", "Url": "https://www.zhihu.com/question/1"}]}},
        )

    c = client(zsettings(make_settings), slow, tmp_path)
    try:
        r = await asyncio.gather(c.question_recommendations("同一个查询"), c.question_recommendations("同一个查询"))
        assert len(calls) == 1
        assert r[0][0] == [{"title": "t", "url": "https://www.zhihu.com/question/1"}]
    finally:
        await c.close()
        c.store.close()
