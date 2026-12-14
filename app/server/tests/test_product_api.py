import base64
from io import BytesIO
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from PIL import Image
from pypdf import PageObject

from bridge.adapters.zhihu import ZhihuClient
from bridge.api.app import build_deps, create_app

MATERIALS = Path(__file__).resolve().parents[3] / "product_materials" / "PulseRing_X1"


def upload(name: str, raw: bytes) -> dict:
    return {"name": name, "content_b64": base64.b64encode(raw).decode("ascii")}


def test_health_and_spa_fallback(make_settings, tmp_path):
    dist = tmp_path / "dist"
    (dist / "assets").mkdir(parents=True)
    (dist / "index.html").write_text('<!doctype html><div id="app">ok</div>', encoding="utf-8")
    (dist / "assets" / "app.js").write_text("console.log('ok');", encoding="utf-8")
    deps = build_deps(make_settings(WEB_DIST=str(dist)))
    try:
        with TestClient(create_app(deps=deps)) as client:
            health = client.get("/api/health")
            assert health.status_code == 200
            body = health.json()
            assert body["ok"] is True
            assert body["status"] == "ok"
            assert body["zhihuLive"] is False
            assert body["llmProvider"] == "disabled"

            root = client.get("/")
            assert root.status_code == 200
            assert '<div id="app">ok</div>' in root.text

            fallback = client.get("/workbench/demo")
            assert fallback.status_code == 200
            assert fallback.content == root.content
            for response in (root, fallback, client.get("/index.html")):
                assert response.headers["cache-control"] == "no-cache, must-revalidate"

            asset = client.get("/assets/app.js")
            assert asset.status_code == 200
            assert "console.log('ok')" in asset.text
    finally:
        deps.store.close()


def test_parse_real_product_materials(deps):
    expected = {
        ".md": "机身重量 3.2 g",
        ".csv": "机身重量,3.6 g",
        ".txt": "支持底层协议调试",
        ".docx": "医疗级睡眠监测",
        ".pdf": "海外认证与测试进度清单",
    }
    paths = sorted(path for path in MATERIALS.iterdir() if path.suffix in expected and path.name != "README.md")
    with TestClient(create_app(deps=deps)) as client:
        response = client.post("/api/product/parse-files", json={"files": [upload(p.name, p.read_bytes()) for p in paths]})

    assert response.status_code == 200
    assert response.json()["ok"]
    assert len(response.json()["files"]) == 5
    for path, item in zip(paths, response.json()["files"], strict=True):
        assert item["name"] == path.name
        assert item["type"] == path.suffix[1:].upper()
        assert item["size"] == path.stat().st_size
        assert item["status"] == "parsed"
        assert expected[path.suffix] in item["content"]
        assert "\ufffd" not in item["content"]


def test_parse_real_world_ringconn_and_shokz_materials(deps):
    base = MATERIALS.parent
    cases = [
        (
            base / "DJI_Osmo_Action_5_Pro",
            {
                "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf": "裸机防水深度最大为 20 米",
                "DJI_Osmo_Action_多功能充电手柄_官方中文指南.pdf": "产品不防水，请勿在水下使用",
                "DJI_Osmo_Action_5_Pro_官方中文发布记录.pdf": "DJI Osmo Action 5 Pro",
                "【模拟待审广告初稿】北美运动相机推广文案_非官方原件.docx": "960fps",
            },
        ),
        (
            base / "Shokz_OpenFit_2",
            {
                "Shokz_OpenFit_2_T921_官方中文用户指南.pdf": "仅适用于耳机机身，不适用于充电盒部分",
                "Shokz_OpenFit_2_T921_EU_Declaration_of_Conformity_Official.pdf": "SHOKZ T921",
                "【模拟待审广告初稿】欧美开放式耳机推广文案_非官方原件.docx": "杜比音效",
            },
        ),
        (
            base / "RingConn_Gen2",
            {
                "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf": "Shenzhen Ninenovo Technology Limited",
                "RingConn_Official_Regulatory_Compliance.pdf": "Directive 2014/53/EU",
                "【模拟待审广告初稿】出海预热营销文案_非官方原件.docx": "K260490",
            },
        ),
    ]
    with TestClient(create_app(deps=deps)) as client:
        for folder, expected in cases:
            paths = [folder / name for name in expected]
            resp = client.post("/api/product/parse-files", json={"files": [upload(p.name, p.read_bytes()) for p in paths]})
            assert resp.status_code == 200 and resp.json()["ok"]
            assert len(resp.json()["files"]) == len(expected)
            for path, item in zip(paths, resp.json()["files"], strict=True):
                assert item["status"] == "parsed", (path.name, item)
                assert expected[path.name] in item["content"], (path.name, expected[path.name])
                assert "\ufffd" not in item["content"]


@pytest.mark.parametrize("primary_text", ["", "F C C", "页", "\ufffd (cid:12)"])
def test_pdfplumber_recovers_real_pdf_body_and_table(deps, monkeypatch, primary_text):
    path = next(MATERIALS.glob("*.pdf"))
    monkeypatch.setattr(PageObject, "extract_text", lambda self: primary_text)
    with TestClient(create_app(deps=deps)) as client:
        response = client.post("/api/product/parse-files", json={"files": [upload(path.name, path.read_bytes())]})
    assert response.status_code == 200
    item = response.json()["files"][0]
    assert item["status"] == "parsed"
    assert "海外认证与测试进度清单" in item["content"]
    assert "未获得 FDA 认证或批准" in item["content"]
    assert "测试 / 认证项目，当前状态，说明与对外口径边界" in item["content"]
    assert "标准工况续航测试，实验室排期中" in item["content"]


def test_image_only_pdf_is_unsupported(deps):
    raw = BytesIO()
    Image.new("RGB", (120, 120), (245, 245, 245)).save(raw, format="PDF")
    with TestClient(create_app(deps=deps)) as client:
        response = client.post(
            "/api/product/parse-files",
            json={"files": [upload("PulseRing_X1_认证清单.pdf", raw.getvalue())]},
        )
    assert response.status_code == 200
    item = response.json()["files"][0]
    assert item["status"] == "unsupported"
    assert "扫描件" in item["note"]
    assert item["content"] == ""


def test_broken_files_are_reported_separately(deps):
    with TestClient(create_app(deps=deps)) as client:
        response = client.post(
            "/api/product/parse-files",
            json={
                "files": [
                    upload("损坏.docx", b"PK\x03\x04"),
                    upload("损坏.pdf", b"not a pdf"),
                    upload("乱码.txt", b"\x00\xff\x05"),
                    {"name": "错误.md", "content_b64": "***"},
                    upload("正常.md", "重量：3.6 克".encode()),
                ]
            },
        )

    assert response.status_code == 200
    results = response.json()["files"]
    assert [item["status"] for item in results] == ["failed"] * 4 + ["parsed"]
    assert all(item["content"] == "" and item["note"] for item in results[:4])
    assert results[-1]["content"] == "重量：3.6 克"


def test_product_upload_bounds(deps):
    item = upload("资料.txt", b"Data")
    large = upload("测试.pdf", b"A" * (11 * 1024 * 1024))
    with TestClient(create_app(deps=deps)) as client:
        assert client.post("/api/product/parse-files", json={"files": [item] * 11}).status_code == 422
        assert client.post("/api/product/parse-files", json={"files": [large, large]}).status_code == 413


def test_search_without_credentials_returns_search_link(deps):
    with TestClient(create_app(deps=deps)) as client:
        response = client.post("/api/zhihu-search", json={"query": "硬件众筹"})
    assert response.status_code == 200
    result = response.json()
    assert result["ok"] and result["mode"] == "seed" and result["note"]
    assert result["items"][0]["url"].startswith("https://www.zhihu.com/search?")


@pytest.mark.parametrize("personal", [True, False], ids=["request-secret", "shared-config"])
def test_search_adapter_maps_live_cache_and_failure(deps, personal):
    calls = 0
    if not personal:
        deps.settings.zhihu_access_secret = "fixture-secret"
        deps.settings.zhihu_live_enabled = True

    def handle(request):
        nonlocal calls
        calls += 1
        assert request.headers["authorization"] == "Bearer fixture-secret"
        assert request.url.path.endswith("/zhihu_search")
        if request.url.params["Query"] == "失败":
            return httpx.Response(503)
        return httpx.Response(
            200,
            json={
                "Code": 0,
                "Data": {
                    "Items": [
                        {"Title": "<b>硬件经验</b>", "Url": "https://www.zhihu.com/question/660654857", "ContentText": "示例摘要"},
                        {"Title": "外部跳转", "Url": "https://zhihu.com.example.org/path"},
                    ]
                },
            },
        )

    deps.zhihu = ZhihuClient(deps.settings, deps.store, transport=httpx.MockTransport(handle))
    body = {"query": "硬件众筹", **({"accessSecret": "fixture-secret"} if personal else {})}
    with TestClient(create_app(deps=deps)) as client:
        live = client.post("/api/zhihu-search", json=body).json()
        cached = client.post("/api/zhihu-search", json=body).json()
        fallback = client.post("/api/zhihu-search", json={**body, "query": "失败"}).json()
    assert live["mode"] == "live"
    assert [item["title"] for item in live["items"]] == ["硬件经验"]
    assert cached["mode"] == "cache" and cached["items"][0]["source"] == "zhihu_cache"
    assert fallback["mode"] == "seed" and fallback["note"]
    assert calls == 2


def test_regulator_sources_keep_only_official_and_legal(make_settings, monkeypatch):
    deps = build_deps(make_settings(ZHIHU_LIVE_ENABLED="true", ZHIHU_ACCESS_SECRET="test-secret"))

    async def fake_global_search(query, count=6, **_):
        return [
            {"title": "Recording laws by state", "url": "https://murf.ai/x", "host": "murf.ai"},
            {"title": "CIPA update", "url": "https://natlawreview.com/a", "host": "natlawreview.com"},
            {"title": "Penal Code 632", "url": "https://leginfo.legislature.ca.gov/b", "host": "leginfo.legislature.ca.gov"},
            {"title": "Dev blog", "url": "https://dev.to/c", "host": "dev.to"},
        ], "zhihu_live"

    monkeypatch.setattr(deps.zhihu, "global_search", fake_global_search)
    try:
        with TestClient(create_app(deps=deps)) as client:
            data = client.post("/api/regulator-sources", json={"query": "California Penal Code 632"}).json()
            assert data["mode"] == "live"
            assert [(i["host"], i["tier"]) for i in data["items"]] == [
                ("leginfo.legislature.ca.gov", "official"),
                ("natlawreview.com", "legal"),
            ]
    finally:
        deps.store.close()


def test_regulator_sources_disabled_without_zhihu(deps):
    with TestClient(create_app(deps=deps)) as client:
        data = client.post("/api/regulator-sources", json={"query": "FTC"}).json()
        assert data == {"ok": True, "mode": "disabled", "items": [], "note": "全网检索未启用"}
