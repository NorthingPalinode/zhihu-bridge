"""资料包解析和知乎检索，供产品工作台使用。"""
from __future__ import annotations

import base64
import binascii
import re
from urllib.parse import urlencode, urlsplit

from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field, ValidationError
from starlette.concurrency import run_in_threadpool

from ..adapters.zhihu import ZhihuError, strip_html_text
from .sources import parse_source

MAX_FILES = 10
MAX_BYTES = 20 * 1024 * 1024
MAX_ENCODED_BYTES = 4 * ((MAX_BYTES + 2) // 3)
MAX_BODY_BYTES = MAX_ENCODED_BYTES + 64 * 1024


class UploadFile(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    content_b64: str


class ParseRequest(BaseModel):
    files: list[UploadFile] = Field(min_length=1, max_length=MAX_FILES)


class SearchRequest(BaseModel):
    query: str = Field(max_length=300)
    accessSecret: str = Field(default="", max_length=4096)


def parse_files(body: ParseRequest) -> dict:
    results = []
    total_bytes = 0
    for item in body.files:
        kind = item.name.strip().rpartition(".")[2].upper() if "." in item.name else "OTHER"
        try:
            raw = base64.b64decode(item.content_b64, validate=True)
        except (ValueError, binascii.Error):
            results.append({
                "name": item.name, "type": kind, "size": 0, "status": "failed",
                "note": "文件编码损坏，请重新选择文件", "content": "",
            })
            continue

        total_bytes += len(raw)
        if total_bytes > MAX_BYTES:
            raise HTTPException(413, "文件总大小超过 20 MiB")

        parsed = parse_source(item.name, raw, max_bytes=MAX_BYTES)
        status, note, content = parsed.status, parsed.note, parsed.text
        if status == "parsed" and re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]", content):
            status, note = "failed", "文件含有无法读取的字符，请检查格式或另存为 UTF-8"
        elif status == "parsed" and not content.strip():
            status, note = "unsupported", "文件里没有读到文字，请粘贴补录"
        results.append({
            "name": parsed.filename, "type": kind, "size": len(raw), "status": status,
            "note": note, "content": content if status == "parsed" else "",
        })
    return {"ok": True, "files": results}


def zhihu_link(url: str) -> bool:
    try:
        parsed = urlsplit(url)
    except ValueError:
        return False
    host = parsed.hostname or ""
    return parsed.scheme == "https" and (host == "zhihu.com" or host.endswith(".zhihu.com"))


OFFICIAL_HOST = re.compile(
    r"(?:^|\.)(?:[a-z0-9-]+\.)*(?:gov|gov\.uk|gc\.ca|gov\.au|go\.jp|gov\.cn|mil)$"
    r"|(?:^|\.)europa\.eu$|(?:^|\.)legislature\.ca\.gov$|(?:^|\.)nyc\.gov$|(?:^|\.)eur-lex\.europa\.eu$"
)
LEGAL_HOSTS = {
    "natlawreview.com", "jdsupra.com", "lexology.com", "law.cornell.edu", "reedsmith.com", "dwt.com",
    "venable.com", "kslaw.com", "hunton.com", "fisherphillips.com", "littler.com", "ogletree.com",
    "jacksonlewis.com", "bakermckenzie.com", "mayerbrown.com", "dlapiper.com", "lw.com", "iapp.org",
}


def source_tier(host: str) -> str:
    """官方监管原文 > 律所/法律专业解读；其他站点（营销软文、开发者博客）不作为法规依据。"""
    host = (host or "").lower().removeprefix("www.")
    if OFFICIAL_HOST.search(host):
        return "official"
    if host in LEGAL_HOSTS or any(host.endswith("." + item) for item in LEGAL_HOSTS):
        return "legal"
    return ""


OFFLINE_REGULATOR_SOURCES: list[dict[str, object]] = [
    {
        "title": "California Penal Code § 632 — Eavesdropping on Confidential Communications (Two-Party Consent)",
        "url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=PEN&sectionNum=632.",
        "host": "leginfo.legislature.ca.gov",
        "tier": "official",
        "keywords": ("632", "california", "penal", "cipa", "record", "consent", "录音", "加州"),
    },
    {
        "title": "FTC Endorsement Guides (16 CFR Part 255) & Advertising Substantiation",
        "url": "https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking",
        "host": "www.ftc.gov",
        "tier": "official",
        "keywords": ("ftc", "255", "endorsement", "testimonial", "substantiation", "广告", "代言", "背书"),
    },
    {
        "title": "EU Declaration of Conformity (DoC) & CE Marking — Directive 2014/53/EU",
        "url": "https://europa.eu/youreurope/business/product-requirements/compliance/technical-documentation-conformity/index_en.htm",
        "host": "europa.eu",
        "tier": "official",
        "keywords": ("eu", "doc", "ce", "2014/53", "conformity", "europa", "欧盟", "合规声明"),
    },
    {
        "title": "FDA General Wellness: Policy for Low Risk Devices — Guidance",
        "url": "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices",
        "host": "www.fda.gov",
        "tier": "official",
        "keywords": ("fda", "wellness", "510k", "medical", "health", "医疗", "睡眠", "健康"),
    },
    {
        "title": "Japan Consumer Affairs Agency — Act against Unjustifiable Premiums and Misleading Representations (景品表示法)",
        "url": "https://www.caa.go.jp/en/policy/representation/",
        "host": "www.caa.go.jp",
        "tier": "official",
        "keywords": ("jp", "japan", "caa", "景品", "药机", "日本", "优良误认"),
    },
]


def _offline_regulator_items(query: str) -> list[dict[str, str]]:
    low = query.lower()

    def _score(entry: dict[str, object]) -> int:
        kws = entry.get("keywords") or ()
        return sum(1 for kw in kws if str(kw) in low)

    ranked = sorted(
        enumerate(OFFLINE_REGULATOR_SOURCES),
        key=lambda pair: (-_score(pair[1]), pair[0]),
    )
    return [
        {
            "title": str(item["title"]),
            "url": str(item["url"]),
            "host": str(item["host"]),
            "tier": str(item["tier"]),
        }
        for _, item in ranked[:3]
    ]


def register_product_api(app: FastAPI) -> None:
    deps = app.state.deps

    @app.post("/api/product/parse-files")
    async def parse_product_files(request: Request):
        data = bytearray()
        async for chunk in request.stream():
            if len(data) + len(chunk) > MAX_BODY_BYTES:
                raise HTTPException(413, "文件总大小超过 20 MiB")
            data.extend(chunk)
        try:
            body = ParseRequest.model_validate_json(data)
        except ValidationError as exc:
            if any(error["type"] == "too_long" for error in exc.errors(include_input=False)):
                raise HTTPException(422, "一次最多上传 10 份文件") from exc
            raise HTTPException(422, "请提供文件名和 Base64 文件内容") from exc
        # Reject oversized batches before handing any file to a document parser.
        estimated = sum(
            len(item.content_b64) // 4 * 3
            - (2 if item.content_b64.endswith("==") else int(item.content_b64.endswith("=")))
            for item in body.files
        )
        if estimated > MAX_BYTES:
            raise HTTPException(413, "文件总大小超过 20 MiB")
        return await run_in_threadpool(parse_files, body)

    @app.post("/api/regulator-sources")
    async def regulator_sources(body: SearchRequest):
        """用知乎开放平台 global_search 找监管原文与律所解读，按来源可信度分级，营销站点一律丢弃。"""
        query = body.query.strip()
        if not query:
            raise HTTPException(422, "请输入检索关键词")
        if deps.is_offline():
            return {
                "ok": True,
                "mode": "offline",
                "items": _offline_regulator_items(query),
                "note": "当前处于离线模式，已返回内置权威监管条文参考",
            }
        if not deps.zhihu.enabled or deps.zhihu_auth_failed:
            return {"ok": True, "mode": "disabled", "items": [], "note": "全网检索未启用"}
        try:
            hits, source = await deps.zhihu.global_search(query, count=8)
        except ZhihuError as exc:
            return {"ok": True, "mode": "error", "items": [], "note": f"全网检索暂不可用（{exc.kind}）"}
        items = []
        for hit in hits:
            tier = source_tier(hit.get("host", ""))
            if tier:
                items.append({"title": hit["title"], "url": hit["url"], "host": hit["host"], "tier": tier})
        items.sort(key=lambda item: 0 if item["tier"] == "official" else 1)
        return {"ok": True, "mode": "cache" if source == "cache" else "live", "items": items[:3]}

    @app.post("/api/zhihu-search")
    async def zhihu_search(body: SearchRequest):
        query = body.query.strip()
        if not query:
            raise HTTPException(422, "请输入知乎检索关键词")
        if deps.is_offline():
            note = "当前处于离线模式，已返回本地知乎检索入口"
            return {
                "ok": True,
                "mode": "offline",
                "note": note,
                "items": [{
                    "title": f"在知乎站内检索「{query[:24]}」",
                    "url": "https://www.zhihu.com/search?" + urlencode({"type": "content", "q": query}),
                    "excerpt": note,
                    "source": "zhihu_search_link",
                }],
            }

        secret = body.accessSecret.strip()
        personal = deps.zhihu.personal(secret) if secret else None
        client = personal or deps.zhihu
        note = "知乎实时检索未启用，可打开知乎继续搜索"
        try:
            if client.enabled and (personal or not deps.zhihu_auth_failed):
                hits, source = await client.search(query, count=3)
                mode = "cache" if source == "cache" else "live"
                items = [
                    {
                        "title": strip_html_text(hit["Title"]) or f"知乎搜索：{query}",
                        "url": hit["Url"],
                        "excerpt": strip_html_text(hit["ContentText"])[:120],
                        "source": "zhihu_cache" if mode == "cache" else "zhihu_open_api",
                    }
                    for hit in hits if zhihu_link(hit["Url"])
                ][:3]
                if items:
                    return {"ok": True, "mode": mode, "items": items}
                note = "知乎实时检索暂无可用结果，可打开知乎继续搜索"
        except ZhihuError:
            note = "知乎检索暂不可用，可打开知乎继续搜索"
        finally:
            if personal:
                await personal.close()

        return {
            "ok": True, "mode": "seed", "note": note,
            "items": [{
                "title": f"在知乎站内检索「{query[:24]}」",
                "url": "https://www.zhihu.com/search?" + urlencode({"type": "content", "q": query}),
                "excerpt": note,
                "source": "zhihu_search_link",
            }],
        }
