"""V2.0 项目持久化、AI 双模态适配与自动抠图测试（全部离线 MockTransport）。"""
from __future__ import annotations

import base64
import json
from io import BytesIO

import httpx
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from bridge.api.app import build_deps, create_app
from bridge.workbench.image_cutout import remove_studio_background


def _make_studio_ring_png() -> bytes:
    """生成一张白底蓝灰环形棚拍测试图（含外部白底和内环白洞）。"""
    img = Image.new("RGB", (240, 240), (255, 255, 255))
    draw = ImageDraw.Draw(img)
    draw.ellipse((40, 40, 200, 200), fill=(52, 74, 108))
    draw.ellipse((86, 86, 154, 154), fill=(255, 255, 255))
    buf = BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_studio_cutout_removes_outer_and_inner_ring_hole():
    raw = _make_studio_ring_png()
    out_bytes = remove_studio_background(raw, max_dim=320)
    out = Image.open(BytesIO(out_bytes)).convert("RGBA")
    w, h = out.size
    # 四角和内环中心应透明，环体应保持不透明
    assert out.getpixel((2, 2))[3] == 0
    assert out.getpixel((w - 3, h - 3))[3] == 0
    assert out.getpixel((w // 2, h // 2))[3] == 0
    assert out.getpixel((w // 2, int(h * 0.22)))[3] > 200


def test_projects_sqlite_crud(deps):
    with TestClient(create_app(deps=deps)) as client:
        assert client.get("/api/projects").json() == {"ok": True, "projects": []}

        proj = {
            "id": "p-demo-1",
            "name": "PulseRing X1",
            "scenario": "product",
            "market": "US",
            "facts": [{"id": "f1", "label": "重量", "value": "3.6 g"}],
        }
        put = client.put("/api/projects/p-demo-1", json={"project": proj})
        assert put.status_code == 200 and put.json()["ok"] is True

        listed = client.get("/api/projects").json()
        assert len(listed["projects"]) == 1
        assert listed["projects"][0]["name"] == "PulseRing X1"

        deleted = client.delete("/api/projects/p-demo-1").json()
        assert deleted["ok"] is True and deleted["deleted"] is True
        assert client.get("/api/projects").json()["projects"] == []


def test_chat_keeps_length_stop_even_for_valid_empty_json(make_settings):
    def handler(req: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"choices": [{"message": {"content": "[]"}, "finish_reason": "length"}]})

    settings = make_settings(SILICONFLOW_API_KEY="offline-fixture")
    deps = build_deps(settings, siliconflow_transport=httpx.MockTransport(handler))
    with TestClient(create_app(deps=deps)) as client:
        chat = client.post("/api/ai/chat", json={"systemPrompt": "s", "userPrompt": "u"}).json()
        assert chat["content"] == "[]" and chat["mode"] == "truncated"


def test_siliconflow_chat_hero_generation_cache_and_cutout(make_settings):
    ring_bytes = _make_studio_ring_png()
    calls: list[str] = []

    def handler(req: httpx.Request) -> httpx.Response:
        calls.append(f"{req.method} {req.url.path}")
        if req.url.path.endswith("/models"):
            assert req.headers["Authorization"] == "Bearer test-sf-key"  # scan:allow-fake
            return httpx.Response(200, json={"data": [{"id": "deepseek-ai/DeepSeek-V3"}]})
        if req.url.path.endswith("/chat/completions"):
            body = json.loads(req.content)
            assert body["model"] == "deepseek-ai/DeepSeek-V3"
            if body.get("response_format") == {"type": "json_object"}:
                return httpx.Response(
                    200,
                    json={
                        "choices": [
                            {
                                "message": {
                                    "content": json.dumps(
                                        {
                                            "prompt": "Brushed titanium smart ring floating at 3/4 angle, isolated on pure solid #FFFFFF studio white background, no text"
                                        }
                                    )
                                }
                            }
                        ]
                    },
                )
            return httpx.Response(200, json={"choices": [{"message": {"content": "Polished English copy."}}]})
        if req.url.path.endswith("/images/generations"):
            return httpx.Response(
                200,
                json={"images": [{"url": "https://cdn.siliconflow.example/temp-ring.png"}]},
            )
        if str(req.url) == "https://cdn.siliconflow.example/temp-ring.png":
            return httpx.Response(200, content=ring_bytes, headers={"Content-Type": "image/png"})
        return httpx.Response(404)

    settings = make_settings(SILICONFLOW_API_KEY="test-sf-key")
    deps = build_deps(settings, siliconflow_transport=httpx.MockTransport(handler))
    try:
        with TestClient(create_app(deps=deps)) as client:
            # 1. 连通性测试
            cfg = client.post("/api/ai/config/test", json={}).json()
            assert cfg["ok"] is True
            assert cfg["siliconflow"]["textModel"] == "deepseek-ai/DeepSeek-V3"

            # 2. 对话代理
            chat = client.post("/api/ai/chat", json={"systemPrompt": "s", "userPrompt": "u"}).json()
            assert chat["ok"] is True and chat["content"] == "Polished English copy."

            # 3. 首次生图（live + 自动去背 + 落盘）
            hero1 = client.post(
                "/api/product/generate-hero",
                json={
                    "projectId": "p-ring",
                    "productName": "PulseRing X1 智能戒指",
                    "facts": ["钛合金机身", "3.6 g"],
                },
            ).json()
            assert hero1["ok"] is True and hero1["mode"] == "live"
            assert hero1["dataUrl"].startswith("data:image/png;base64,")
            asset = client.get(hero1["assetUrl"])
            assert asset.status_code == 200 and asset.headers["content-type"] == "image/png"

            # 4. 同参数二次请求应命中 SQLite 缓存，不再触发模型调用
            before_calls = len(calls)
            hero2 = client.post(
                "/api/product/generate-hero",
                json={
                    "projectId": "p-ring",
                    "productName": "PulseRing X1 智能戒指",
                    "facts": ["钛合金机身", "3.6 g"],
                },
            ).json()
            assert hero2["ok"] is True and hero2["mode"] == "cache"
            assert len(calls) == before_calls

            # 5. 上传白底图一键抠图接口
            raw_b64 = "data:image/png;base64," + base64.b64encode(ring_bytes).decode("ascii")
            cut = client.post("/api/product/cutout-image", json={"imageDataUrl": raw_b64}).json()
            assert cut["ok"] is True and cut["dataUrl"].startswith("data:image/png;base64,")
            cut_img = Image.open(BytesIO(base64.b64decode(cut["dataUrl"].split(",")[1])))
            assert cut_img.getpixel((1, 1))[3] == 0
    finally:
        deps.store.close()


def test_sprint2_zhihu_consensus_redteam_and_feedback(make_settings):
    def sf_handler(req: httpx.Request) -> httpx.Response:
        if req.url.path.endswith("/chat/completions"):
            body = json.loads(req.content)
            sys_msg = body["messages"][0]["content"]
            if "Red-Team review panel" in sys_msg:
                return httpx.Response(
                    200,
                    json={
                        "choices": [
                            {
                                "message": {
                                    "content": json.dumps(
                                        {
                                            "overallScore": 88,
                                            "summary": "整体事实严谨，但副标题略偏工程化。",
                                            "reviews": [
                                                {
                                                    "id": "rt-1",
                                                    "persona": "Kickstarter 极客",
                                                    "roleTag": "技术与工程核验",
                                                    "riskLevel": "medium",
                                                    "misreading": "未写明机身尺寸基准，极客会追问重量是几号戒圈。",
                                                    "targetField": "bullet:2",
                                                    "excerpt": "3.6 g titanium body",
                                                    "suggestedFix": "3.6 g (0.13 oz) titanium shell (size 9)",
                                                    "zhihuTopic": "硬件众筹参数表怎么写才不会被老外质疑造假？",
                                                }
                                            ],
                                        }
                                    )
                                }
                            }
                        ]
                    },
                )
            if "cross-cultural brand localization strategist" in sys_msg:
                return httpx.Response(
                    200,
                    json={
                        "choices": [
                            {
                                "message": {
                                    "content": json.dumps(
                                        {
                                            "consensusSummary": "北美硬件众筹受众更信赖具体结构与可验证规格，避免空泛堆料词。",
                                            "items": [
                                                {
                                                    "id": "i1",
                                                    "term": "高密度堆料主板",
                                                    "localized": "Custom 6-layer PCB with curated components",
                                                    "reason": "海外众筹忌空泛堆料词，具体层数更有工程说服力。",
                                                }
                                            ],
                                        }
                                    )
                                }
                            }
                        ]
                    },
                )
            return httpx.Response(
                200,
                json={"choices": [{"message": {"content": "# 实操复盘：PulseRing X1 出海避坑\n\n| 直译 | 终稿 |\n|---|---|\n| 堆料 | Custom 6-layer PCB |"}}]},
            )
        return httpx.Response(404)

    def zh_handler(req: httpx.Request) -> httpx.Response:
        if req.url.path.endswith("/zhihu_search"):
            return httpx.Response(
                200,
                json={
                    "Code": 0,
                    "Data": {
                        "Items": [
                            {
                                "Title": "Kickstarter 硬件众筹文案避坑实录 - 知乎",
                                "Url": "https://www.zhihu.com/question/660654857/answer/1",
                                "ContentText": "海外众筹不吃堆料那套，要写清层数与架构。",
                            }
                        ]
                    },
                },
            )
        if req.url.path.endswith("/question_recommendations"):
            return httpx.Response(
                200,
                json={
                    "Code": 0,
                    "Data": {
                        "Items": [
                            {"Title": "中国智能硬件出海众筹文案怎么写才不像吹牛？ - 知乎", "Url": "https://www.zhihu.com/question/999001"}
                        ]
                    },
                },
            )
        return httpx.Response(404)

    settings = make_settings(
        SILICONFLOW_API_KEY="test-sf-key",  # scan:allow-fake
        ZHIHU_LIVE_ENABLED="true",
        ZHIHU_ACCESS_SECRET="test-zh-secret",  # scan:allow-fake
    )
    deps = build_deps(
        settings,
        zhihu_transport=httpx.MockTransport(zh_handler),
        siliconflow_transport=httpx.MockTransport(sf_handler),
    )
    try:
        with TestClient(create_app(deps=deps)) as client:
            # 1. 知乎社区共识 Grounding
            c_res = client.post(
                "/api/product/zhihu-consensus",
                json={
                    "projectId": "p-ring",
                    "productName": "PulseRing X1",
                    "market": "US",
                    "terms": [{"id": "i1", "term": "高密度堆料主板", "literal": "Stacked PCB", "localized": "6-layer PCB"}],
                },
            ).json()
            assert c_res["ok"] is True and c_res["mode"] == "live"
            assert c_res["items"][0]["zhihuUrl"].startswith("https://www.zhihu.com/question/")
            assert c_res["items"][0]["sourceMode"] == "live"

            # 2. 海外受众 AI 压力测试 Red-Team + 缓存
            rt_req = {
                "projectId": "p-ring",
                "productName": "PulseRing X1",
                "market": "US",
                "tone": "克制专业",
                "copy": {"headline": "Precision Wellness", "bullets": ["6-layer PCB", "5 ATM", "3.6 g titanium body"]},
                "facts": ["机身重量: 3.6 g (9号戒圈)"],
            }
            rt1 = client.post("/api/product/redteam", json=rt_req).json()
            assert rt1["ok"] is True and rt1["mode"] == "live" and rt1["overallScore"] == 88
            assert rt1["reviews"][0]["targetField"] == "bullet:2"
            rt2 = client.post("/api/product/redteam", json=rt_req).json()
            assert rt2["mode"] == "cache"

            # 3. 回流知乎真实相关问题发现 + 复盘长文
            fb = client.post(
                "/api/product/zhihu-feedback",
                json={
                    "projectId": "p-ring",
                    "productName": "PulseRing X1",
                    "market": "US",
                    "decisions": ["机身重量拍板 3.6 g"],
                    "insights": ["高密度堆料主板 -> Custom 6-layer PCB"],
                    "complianceFixes": ["移除医疗级宣称并注入 FDA 免责脚注"],
                    "redteamFindings": ["补充 9 号戒圈重量基准"],
                },
            ).json()
            assert fb["ok"] is True and fb["mode"] == "live"
            assert fb["questions"][0]["url"] == "https://www.zhihu.com/question/999001"
            assert "PulseRing X1" in fb["draft"]
    finally:
        deps.store.close()
