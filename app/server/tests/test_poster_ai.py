"""AI 商业海报：Seedream 适配、提示词与接口测试（全部离线 MockTransport，不消耗真实额度）。"""
from __future__ import annotations

import base64
import json

import httpx
from fastapi.testclient import TestClient

from bridge.api.app import build_deps, create_app
from bridge.workbench.poster_ai import TEMPLATES, AiPosterBody, build_prompt

FAKE_JPEG = b"\xff\xd8\xff\xe0" + b"poster-bytes" * 20
REF = "data:image/png;base64," + base64.b64encode(b"\x89PNG\r\n\x1a\nref").decode()
BODY = {
    "projectId": "dji-action-5-pro", "template": "spotlight", "ratio": "portrait", "subject": "camera",
    "productName": "DJI OSMO ACTION 5 PRO", "headline": "Built for the deep end",
    "badges": ["20 m · water-resistant", "960 fps slow motion"], "cta": "Explore product details",
    "disclaimer": "Specifications per DJI official user manual v1.0.", "referenceImages": [REF],
}


def _ark_transport(calls: list, status: int = 200, payload: dict | None = None):
    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(request)
        body = payload if payload is not None else {
            "model": "doubao-seedream-5-5-261028",
            "data": [{"b64_json": base64.b64encode(FAKE_JPEG).decode(), "size": "2048x2560", "output_format": "jpeg"}],
            "usage": {"generated_images": 1},
        }
        return httpx.Response(status, json=body)
    return httpx.MockTransport(handler)


def test_every_template_covers_every_subject_and_quotes_copy_verbatim():
    for key, tpl in TEMPLATES.items():
        assert set(tpl["scene"]) == {"camera", "audio", "ring", "watch", "generic"}, key
        prompt = build_prompt(AiPosterBody(**{**BODY, "template": key}), has_reference=True)
        for text in ('"DJI OSMO ACTION 5 PRO"', '"Built for the deep end"', '"960 fps slow motion"', '"Explore product details"', 'large "20 m" with small caption "water-resistant"'):
            assert text in prompt, (key, text)
        assert "reference image as the exact product" in prompt
        assert len(prompt.split()) < 600  # Seedream English prompt limit


def test_quotes_inside_copy_cannot_break_the_prompt():
    prompt = build_prompt(AiPosterBody(**{**BODY, "headline": 'The "best" camera'}), has_reference=False)
    assert '"The \'best\' camera"' in prompt
    assert "without any brand logos" in prompt


def test_generate_poster_calls_ark_saves_jpeg_and_reuses_cache(make_settings):
    calls: list[httpx.Request] = []
    deps = build_deps(make_settings(ARK_API_KEY="ark-test-key"), ark_transport=_ark_transport(calls))  # scan:allow-fake
    try:
        with TestClient(create_app(deps=deps)) as client:
            templates = client.get("/api/product/ai-poster/templates").json()
            assert templates["configured"] is True and len(templates["templates"]) == len(TEMPLATES)

            first = client.post("/api/product/ai-poster", json=BODY).json()
            assert first["ok"] is True and first["mode"] == "live"
            assert first["texts"][:2] == ["DJI OSMO ACTION 5 PRO", "Built for the deep end"]
            sent = json.loads(calls[0].content)
            assert sent["model"] == "doubao-seedream-5-5-261028" and sent["size"] == "2048x2560"
            assert sent["watermark"] is False and sent["response_format"] == "b64_json" and sent["image"] == REF
            assert calls[0].headers["authorization"] == "Bearer ark-test-key"  # scan:allow-fake
            asset = client.get(first["assetUrl"])
            assert asset.status_code == 200 and asset.content == FAKE_JPEG

            again = client.post("/api/product/ai-poster", json=BODY).json()
            assert again["mode"] == "cache" and again["assetUrl"] == first["assetUrl"] and len(calls) == 1
            fresh = client.post("/api/product/ai-poster", json={**BODY, "regenerate": True}).json()
            assert fresh["mode"] == "live" and len(calls) == 2
    finally:
        deps.store.close()


def test_errors_are_reported_in_plain_chinese(make_settings):
    deps = build_deps(make_settings(), ark_transport=_ark_transport([]))
    try:
        with TestClient(create_app(deps=deps)) as client:
            disabled = client.post("/api/product/ai-poster", json=BODY)
            assert disabled.status_code == 503 and "ARK_API_KEY" in disabled.json()["detail"]
            assert client.post("/api/product/ai-poster", json={**BODY, "template": "nope"}).status_code == 422
            assert client.post("/api/product/ai-poster", json={**BODY, "referenceImages": ["https://x/y.png"]}).status_code == 422
    finally:
        deps.store.close()

    moderation = {"error": {"code": "OutputImageSensitiveContentDetected", "message": "sensitive"}}
    deps = build_deps(make_settings(ARK_API_KEY="ark-test-key"), ark_transport=_ark_transport([], 400, moderation))  # scan:allow-fake
    try:
        with TestClient(create_app(deps=deps)) as client:
            res = client.post("/api/product/ai-poster", json=BODY)
            assert res.status_code == 422 and res.json()["kind"] == "moderation"
    finally:
        deps.store.close()
