"""双模运行控制面（offline / online）、全路由硬离线守卫与短剧 ZIP 解包测试。"""
from __future__ import annotations

import io
import zipfile

import httpx
import pytest
from fastapi.testclient import TestClient

from bridge.adapters.siliconflow import SiliconFlowError
from bridge.adapters.volcengine import ArkError
from bridge.adapters.zhihu import ZhihuError
from bridge.api.app import build_deps, create_app
from bridge.config import Settings


def _forbid_http(request: httpx.Request) -> httpx.Response:
    raise AssertionError(f"离线模式严禁发出任何外部 HTTP 请求，但拦截到: {request.method} {request.url}")


def test_settings_runtime_mode_default_resolution(monkeypatch, tmp_path):
    monkeypatch.setenv("DB_PATH", str(tmp_path / "bridge.sqlite3"))
    for key in ("BRIDGE_RUNTIME_MODE", "SILICONFLOW_API_KEY", "ARK_API_KEY", "ZHIHU_LIVE_ENABLED"):
        monkeypatch.delenv(key, raising=False)

    # 无任何外部凭据且未显式指定时默认 offline
    assert Settings().runtime_mode_default == "offline"

    # 未显式指定 BRIDGE_RUNTIME_MODE 时，即便存在外部 API 凭据也默认 offline
    monkeypatch.setenv("SILICONFLOW_API_KEY", "fake-sf")
    assert Settings().runtime_mode_default == "offline"
    monkeypatch.delenv("SILICONFLOW_API_KEY")

    monkeypatch.setenv("ARK_API_KEY", "fake-ark")
    assert Settings().runtime_mode_default == "offline"
    monkeypatch.delenv("ARK_API_KEY")

    monkeypatch.setenv("ZHIHU_LIVE_ENABLED", "true")
    assert Settings().runtime_mode_default == "offline"

    # 显式 BRIDGE_RUNTIME_MODE 优先级最高
    monkeypatch.setenv("SILICONFLOW_API_KEY", "fake-sf")
    monkeypatch.setenv("BRIDGE_RUNTIME_MODE", "offline")
    assert Settings().runtime_mode_default == "offline"

    monkeypatch.delenv("SILICONFLOW_API_KEY")
    monkeypatch.delenv("ZHIHU_LIVE_ENABLED")
    monkeypatch.setenv("BRIDGE_RUNTIME_MODE", "online")
    assert Settings().runtime_mode_default == "online"


def test_runtime_config_mode_switch_and_sqlite_persistence(make_settings):
    settings = make_settings(
        BRIDGE_RUNTIME_MODE="offline",
        SILICONFLOW_API_KEY="fake-sf-secret",  # scan:allow-fake
        ARK_API_KEY="fake-ark-secret",  # scan:allow-fake
        ZHIHU_LIVE_ENABLED="true",
        ZHIHU_ACCESS_SECRET="fake-zh-secret",  # scan:allow-fake
    )
    deps = build_deps(
        settings,
        zhihu_transport=httpx.MockTransport(_forbid_http),
        siliconflow_transport=httpx.MockTransport(_forbid_http),
        ark_transport=httpx.MockTransport(_forbid_http),
    )
    try:
        with TestClient(create_app(deps=deps)) as client:
            cfg = client.get("/api/runtime/config").json()
            assert cfg["ok"] is True
            assert cfg["runtimeMode"] == "offline"
            assert cfg["siliconflowConfigured"] is True
            assert cfg["siliconflowLive"] is False
            assert cfg["arkPosterConfigured"] is True
            assert cfg["zhihuLive"] is False
            assert cfg["zhihuSecretConfigured"] is True
            assert "fake-sf-secret" not in str(cfg)
            assert "fake-ark-secret" not in str(cfg)
            assert "fake-zh-secret" not in str(cfg)

            health = client.get("/api/health").json()
            assert health["runtimeMode"] == "offline"
            assert health["siliconflowConfigured"] is True
            assert health["siliconflowLive"] is False
            assert health["zhihuLive"] is False

            # 非法模式值应拒绝
            assert client.post("/api/runtime/mode", json={"mode": "invalid"}).status_code == 422

            # 切换为 online 并持久化到 SQLite
            switched = client.post("/api/runtime/mode", json={"mode": "online"}).json()
            assert switched["ok"] is True
            assert switched["runtimeMode"] == "online"
            assert switched["siliconflowLive"] is True
            assert switched["zhihuLive"] is True
            assert deps.store.get_setting("runtime_mode") == "online"

            health_on = client.get("/api/health").json()
            assert health_on["runtimeMode"] == "online"
            assert health_on["siliconflowLive"] is True
            assert health_on["zhihuLive"] is True
    finally:
        deps.store.close()

    # 模拟服务重启（新 build_deps 复用同一 SQLite 文件，环境变量仍为 offline）
    restarted = build_deps(settings)
    try:
        assert restarted.get_runtime_mode() == "online"
        assert restarted.set_runtime_mode("offline") == "offline"
        assert restarted.is_offline() is True
    finally:
        restarted.store.close()


async def test_offline_mode_hard_blocks_all_external_routes_and_adapters(make_settings):
    """即便配置全部假凭据，offline 模式下所有外部路由与适配器均零 HTTP 调用。"""
    settings = make_settings(
        BRIDGE_RUNTIME_MODE="offline",
        SILICONFLOW_API_KEY="fake-sf-key",  # scan:allow-fake
        ARK_API_KEY="fake-ark-key",  # scan:allow-fake
        ZHIHU_LIVE_ENABLED="true",
        ZHIHU_ACCESS_SECRET="fake-zh-secret",  # scan:allow-fake
    )
    forbid = httpx.MockTransport(_forbid_http)
    deps = build_deps(
        settings,
        zhihu_transport=forbid,
        siliconflow_transport=forbid,
        ark_transport=forbid,
    )
    try:
        # 底层适配器 .enabled 必须为 False，且直接调用必须抛 disabled
        assert deps.siliconflow.enabled is False
        assert deps.ark.enabled is False
        assert deps.zhihu.enabled is False
        assert deps.siliconflow.with_key("override-key").enabled is False
        assert deps.zhihu.personal("override-secret").enabled is False

        with pytest.raises(SiliconFlowError) as sf_exc:
            await deps.siliconflow.chat_text("sys", "hi")
        assert sf_exc.value.kind == "disabled"

        with pytest.raises(ArkError) as ark_exc:
            await deps.ark.generate("poster prompt")
        assert ark_exc.value.kind == "disabled"

        with pytest.raises(ZhihuError) as zh_exc:
            await deps.zhihu.search("硬件众筹")
        assert zh_exc.value.kind == "disabled"

        with TestClient(create_app(deps=deps)) as client:
            # 1. /api/runtime/test
            rt = client.post("/api/runtime/test").json()
            assert rt["ok"] is True and rt["mode"] == "offline"
            assert rt["checks"]["localServer"]["ok"] is True
            assert rt["checks"]["llm"]["skipped"] is True
            assert rt["checks"]["zhihu"]["skipped"] is True
            assert rt["checks"]["image"]["skipped"] is True

            # 2. /api/ai/chat
            chat = client.post(
                "/api/ai/chat",
                json={"systemPrompt": "s", "userPrompt": "hello", "apiKey": "user-key"},
            )
            assert chat.status_code == 200
            chat_data = chat.json()
            assert chat_data["ok"] is False and chat_data["mode"] == "offline" and chat_data["kind"] == "offline"

            # 3. /api/ai/config/test
            cfg_test = client.post("/api/ai/config/test", json={"apiKey": "k", "zhihuSecret": "z"}).json()
            assert cfg_test["ok"] is True and cfg_test["mode"] == "offline"
            assert cfg_test["siliconflow"]["skipped"] is True
            assert cfg_test["zhihu"]["skipped"] is True

            # 4. /api/product/generate-hero
            hero = client.post(
                "/api/product/generate-hero",
                json={"projectId": "p1", "productName": "PulseRing X1", "facts": ["3.6 g"], "apiKey": "k"},
            ).json()
            assert hero["ok"] is False and hero["mode"] == "offline"

            # 5. /api/drama/zhida
            zhida = client.post(
                "/api/drama/zhida",
                json={"market": "US", "source": "走后门", "target": "Use the back door.", "function": "逐客"},
            ).json()
            assert zhida["ok"] is True and zhida["mode"] == "offline" and zhida["offline"] is True
            assert zhida["answer"]
            assert all(zhida["advice"].get(k) for k in ("reading", "risk", "suggestion"))

            # 6. /api/drama/questions
            dq = client.post("/api/drama/questions").json()
            assert dq["ok"] is True and dq["mode"] == "offline" and len(dq["questions"]) >= 1
            assert dq["questions"][0]["url"].startswith("https://www.zhihu.com/question/")

            # 7. /api/product/zhihu-consensus
            cons = client.post(
                "/api/product/zhihu-consensus",
                json={
                    "projectId": "p1",
                    "productName": "PulseRing X1",
                    "market": "US",
                    "terms": [{"id": "t1", "term": "高密度堆料", "literal": "Stacked", "localized": "6-layer PCB"}],
                    "apiKey": "k",
                    "zhihuSecret": "z",
                },
            ).json()
            assert cons["ok"] is True and cons["mode"] == "offline" and len(cons["items"]) == 1

            # 8. /api/product/redteam
            redteam = client.post(
                "/api/product/redteam",
                json={
                    "projectId": "p1",
                    "productName": "PulseRing X1",
                    "market": "US",
                    "copy": {"headline": "Precision Ring", "bullets": ["3.6 g titanium"]},
                    "facts": ["3.6 g"],
                    "apiKey": "k",
                },
            ).json()
            assert redteam["ok"] is True and redteam["mode"] == "offline" and len(redteam["reviews"]) == 3

            # 9. /api/product/zhihu-feedback
            fb = client.post(
                "/api/product/zhihu-feedback",
                json={
                    "projectId": "p1",
                    "productName": "PulseRing X1",
                    "market": "US",
                    "decisions": ["重量 3.6 g"],
                    "apiKey": "k",
                    "zhihuSecret": "z",
                },
            ).json()
            assert fb["ok"] is True and fb["mode"] == "offline" and fb["draft"] and len(fb["questions"]) >= 1

            # 10. /api/regulator-sources
            reg = client.post("/api/regulator-sources", json={"query": "California Penal Code 632"}).json()
            assert reg["ok"] is True and reg["mode"] == "offline" and len(reg["items"]) >= 1
            assert "632" in reg["items"][0]["title"]
            assert reg["items"][0]["tier"] == "official"

            # 11. /api/zhihu-search
            zs = client.post("/api/zhihu-search", json={"query": "硬件众筹", "accessSecret": "z"}).json()
            assert zs["ok"] is True and zs["mode"] == "offline" and len(zs["items"]) == 1
            assert zs["items"][0]["url"].startswith("https://www.zhihu.com/search?")

            # 12. /api/product/ai-poster
            poster = client.post(
                "/api/product/ai-poster",
                json={
                    "projectId": "p1",
                    "template": "spotlight",
                    "ratio": "portrait",
                    "subject": "ring",
                    "productName": "PulseRing X1",
                    "headline": "Built light",
                },
            )
            assert poster.status_code == 200
            poster_data = poster.json()
            assert poster_data["ok"] is False and poster_data["mode"] == "offline" and poster_data["kind"] == "offline"

            # 13. /api/drama/scene-previews
            scenes = client.post(
                "/api/drama/scene-previews",
                json={
                    "projectId": "drama-1",
                    "title": "《白塔暗流》第1集",
                    "market": "JP",
                    "count": 4,
                    "cues": [{"index": 1, "speaker": "院长", "zh": "今天的院务会开始。"}],
                },
            ).json()
            assert scenes["ok"] is True and scenes["mode"] == "offline"
            assert scenes["generatedCount"] == 0 and len(scenes["scenes"]) == 4
            assert scenes["scenes"][0]["src"].startswith("/assets/drama/")
    finally:
        deps.store.close()


def test_online_runtime_test_and_deepseek_hero_guard(make_settings):
    sf_paths: list[str] = []

    def sf_handler(req: httpx.Request) -> httpx.Response:
        sf_paths.append(req.url.path)
        if req.url.path.endswith("/models"):
            return httpx.Response(200, json={"data": [{"id": "deepseek-chat"}]})
        if req.url.path.endswith("/chat/completions"):
            return httpx.Response(200, json={"choices": [{"message": {"content": "OK"}}]})
        return httpx.Response(404)

    def zh_handler(req: httpx.Request) -> httpx.Response:
        if req.url.path.endswith("/api/v1/quota"):
            return httpx.Response(
                200,
                json={"Code": 0, "Data": [{"APIID": "zhihu_search", "RemainingQuota": 50}]},
            )
        return httpx.Response(404)

    settings = make_settings(
        BRIDGE_RUNTIME_MODE="online",
        SILICONFLOW_API_KEY="fake-ds-key",  # scan:allow-fake
        SILICONFLOW_BASE_URL="https://api.deepseek.com/v1",
        SILICONFLOW_MODEL="deepseek-chat",
        ZHIHU_LIVE_ENABLED="true",
        ZHIHU_ACCESS_SECRET="fake-zh-key",  # scan:allow-fake
    )
    deps = build_deps(
        settings,
        siliconflow_transport=httpx.MockTransport(sf_handler),
        zhihu_transport=httpx.MockTransport(zh_handler),
    )
    try:
        with TestClient(create_app(deps=deps)) as client:
            res = client.post("/api/runtime/test").json()
            assert res["ok"] is True and res["mode"] == "online"
            assert res["checks"]["localServer"]["ok"] is True
            assert res["checks"]["llm"]["ok"] is True
            assert isinstance(res["checks"]["llm"]["latencyMs"], int)
            assert res["checks"]["zhihu"]["ok"] is True
            assert res["checks"]["zhihu"]["quota"] == {"zhihu_search": 50}
            assert "deepseek.com" in res["checks"]["image"]["detail"]
            assert any(p.endswith("/models") for p in sf_paths)
            assert any(p.endswith("/chat/completions") for p in sf_paths)

            # lastDiagnostics 已写入 runtime/config
            cfg = client.get("/api/runtime/config").json()
            assert cfg["lastDiagnostics"]["llm"]["ok"] is True
            assert cfg["lastDiagnostics"]["zhihu"]["ok"] is True

            # deepseek.com 在线调用 generate-hero 应返回清晰中文提示而非 upstream 报错
            hero = client.post(
                "/api/product/generate-hero",
                json={"projectId": "p-ds", "productName": "PulseRing X1", "facts": ["3.6 g"]},
            )
            assert hero.status_code == 400
            assert "deepseek.com" in hero.json()["detail"]
    finally:
        deps.store.close()


def test_online_runtime_test_reports_llm_auth_failure(make_settings):
    def sf_401(_req: httpx.Request) -> httpx.Response:
        return httpx.Response(401, json={"error": {"message": "invalid api key"}})

    settings = make_settings(
        BRIDGE_RUNTIME_MODE="online",
        SILICONFLOW_API_KEY="bad-key",  # scan:allow-fake
    )
    deps = build_deps(settings, siliconflow_transport=httpx.MockTransport(sf_401))
    try:
        with TestClient(create_app(deps=deps)) as client:
            res = client.post("/api/runtime/test").json()
            assert res["ok"] is False and res["mode"] == "online"
            assert res["checks"]["llm"]["ok"] is False
            assert res["checks"]["llm"]["kind"] == "auth"
            assert "鉴权" in res["checks"]["llm"]["detail"]
    finally:
        deps.store.close()


def test_public_guard_runtime_routes(make_settings):
    deps = build_deps(
        make_settings(
            PUBLIC_MODE="true",
            BRIDGE_RUNTIME_MODE="offline",
            PUBLIC_RATE_CONFIG_PER_HOUR=2,
        )
    )
    try:
        with TestClient(create_app(deps=deps)) as client:
            # GET /api/runtime/config 不限流
            for _ in range(5):
                assert client.get("/api/runtime/config").status_code == 200
            # POST /api/runtime/mode 与 /api/runtime/test 受 config 限流
            assert client.post("/api/runtime/mode", json={"mode": "offline"}).status_code == 200
            assert client.post("/api/runtime/test").status_code == 200
            assert client.post("/api/runtime/test").status_code == 429
    finally:
        deps.store.close()


def test_drama_parse_zip_basic(deps):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(
            "豪门归来_完整原始素材包/第01集.srt",
            "1\n00:00:01,000 --> 00:00:03,000\n林家的大门，今天我回来了。\n",
        )
        zf.writestr("豪门归来_完整原始素材包/人物设定.md", "# 主角\n林晚：隐忍归来的继承人")
        zf.writestr("豪门归来_完整原始素材包/林晚.png", b"\x89PNG\r\n\x1a\nfake-png")
        zf.writestr("豪门归来_完整原始素材包/第01集_无字幕干净轨.mp4", b"\x00\x00\x00\x18ftypmp42")
        zf.writestr("__MACOSX/._junk.srt", "ignored")

    with TestClient(create_app(deps=deps)) as client:
        ok_res = client.post(
            "/api/drama/parse-zip?filename=heir_pack.zip",
            content=buf.getvalue(),
            headers={"Content-Type": "application/zip"},
        )
        assert ok_res.status_code == 200
        data = ok_res.json()
        assert data["ok"] is True
        assert data["suggestedName"] == "豪门归来"
        assert data["summary"] == {"textCount": 2, "hasSrt": True, "portraitCount": 1, "videoCount": 1}
        assert data["files"][0]["category"] == "subtitle"
        assert data["files"][1]["category"] == "characters"
        assert data["primaryVideoUrl"].startswith("/var-assets/uploads/")
        assert data["portraits"][0]["url"].startswith("/var-assets/uploads/")

        # 空包与损坏包返回 400
        assert client.post("/api/drama/parse-zip", content=b"").status_code == 400
        assert client.post("/api/drama/parse-zip", content=b"not-a-zip").status_code == 400
