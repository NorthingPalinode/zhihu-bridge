"""真实流水线（PR-03 / PR-04 / PR-05）：知乎直答提取事实与生成英文页，知乎搜索 + 全网搜索提供语境。

模型输出一律不直接信任：
- 事实的原文摘录必须能在已读取的资料里找到，否则丢弃（定位由解析器给出）；
- 知乎与英文引用只能指向接口真实返回的结果（按编号引用），模型给不出就标“AI 推断 · 待验证”；
- 英文全网结果只保留英文正文，并排除电商、中文站与知乎本站（G0 实测结论）；
- 生成文本里的风险说法由规则自动弱化（保守修订，留痕可撤销）；
- 冲突取值与计划功能的写法只做占位，等用户决定。
每个项目约 3 次模型调用、最多 6 次知乎检索。
"""
from __future__ import annotations

import asyncio
import hashlib
import re
import time
from typing import Any, Awaitable, Callable, Optional
from urllib.parse import urlsplit

from .demo import SETTINGS_OPTIONS, T
from .engine import plain, render_item, select_rules
from .sources import ParsedSource
from .verification import claim_problems, fact_matches_quote

Progress = Callable[[str, str], Awaitable[None]]
Publish = Callable[[str, dict], Awaitable[None]]
Stream = Callable[[str, str, int, Callable[[dict], Awaitable[None]]], Awaitable[dict]]
SEARCH_TIMEOUT = 8
SEARCH_CONCURRENCY = 3

EXCLUDED_HOST = re.compile(r"(taobao|tmall|jd\.com|alibaba|1688|accio|aliexpress|amazon\.|ebay\.|zhihu\.com|baidu|csdn|\.cn$|huanqiu|sohu|163\.com|qq\.com|bilibili|weibo)", re.I)
CJK = re.compile(r"[一-鿿]")
TOKEN = re.compile(r"\{\{([A-Za-z0-9_]+)\}\}")


class LiveError(Exception):
    pass


def english_ok(item: dict) -> bool:
    text = f"{item.get('title', '')} {item.get('contentText', '')}"
    letters = len(re.findall(r"[A-Za-z]", text))
    host = urlsplit(item.get("url", "")).hostname or ""
    return letters > 40 and len(CJK.findall(text)) < letters / 10 and not EXCLUDED_HOST.search(host)


def _clip(s: Any, n: int) -> str:
    return re.sub(r"\s+", " ", str(s or "")).strip()[:n]


EXTRACT_SYSTEM = """你是硬件出海内容团队的资料分析员。只根据用户给出的企业资料提取产品事实，绝不补充资料里没有的参数、认证或测试结果。
输出 JSON：
{"product_name": "产品名（中文资料里的叫法）",
 "channel": "ks 或 site（资料提到众筹/Kickstarter 用 ks，否则 site）",
 "audience": "geek 或 everyday", "tone": "pro 或 plain",
 "facts": [{"short": "不超过 14 字的短名", "text": "事实陈述（中文）", "quote": "从资料中逐字复制的原文片段，8-40 字，必须能在资料里原样找到",
            "file": "来源文件名", "status": "supported | needs_confirmation | conflicting | unsupported",
            "group": "冲突组名（如 W1；同一属性在不同资料里数值不同时，两条都标 conflicting 并用同一组名），否则空字符串",
            "value": "冲突组里本条的取值（如 3.6 g），否则空字符串", "roadmap": true/false（计划中、尚未上线的功能）}],
 "gaps": [{"title": "缺什么", "why": "为什么不能写"}],
 "concepts": [{"zh": "资料里出现的中文工程黑话或卖点说法（直译会被误读）", "fact": 对应 facts 的下标, "zh_query": "知乎检索词", "en_query": "英文检索词（同类产品怎么说）"}]}
规则：只在营销文案里出现、资料没有证明的认证/医疗/续航/排名类声称标 unsupported；roadmap 只用于产品功能“现在还没有、计划上市后才有”，发布计划、渠道、营销安排都不算；facts 最多 12 条；concepts 最多 3 个。"""

INSIGHT_SYSTEM = """你是跨文化本地化顾问。根据给出的知乎搜索结果（中文语境）和英文搜索结果（英文同类产品表达），为每个中文概念写一张洞察卡。
只能引用给出的结果编号；结果里没有能用的内容时，对应 ref 填 -1，绝不编造出处。
输出 JSON：{"insights": [{"concept": "中文概念", "strategy": "转化为具体工程价值 | 补充边界条件 | 保留并解释 | 删除夸张说法",
  "zhihu": "知乎上这个说法的真实含义与争议（中文，60-120 字）", "zhihu_ref": 知乎结果编号或 -1,
  "english": "英文同类产品常见的说法（英文短语）", "english_ref": 英文结果编号或 -1,
  "risk": "直译可能引起的误解（中文）", "action": "系统应该怎么写（中文）",
  "literal": "字面直译（英文）", "localized": "推荐的英文写法（只用资料里的事实）"}]}"""

GENERATE_SYSTEM = """你是美国众筹页文案写手。只用给出的产品事实写英文新品页，不得添加任何资料之外的参数、认证、续航时长、排名或医疗声称。
采纳给出的本地化写法，不要直译中文黑话。冲突未决定的数值用占位符 {{组名}} 原样写出（例如 {{W1}}），不要自己选。
计划功能不要写进正文，只放进 roadmap。
输出 JSON：
{"headline": "主标题", "tagline": "一句话介绍",
 "headline_facts": [事实编号], "tagline_facts": [事实编号],
 "features": [{"text": "使用建议的卖点", "ordinary": "只根据同一组事实写成的普通英文完整句子", "facts": [事实编号], "insights": ["一条洞察 ID 或中文概念"]}],
 "story": [{"text": "段落", "facts": [事实编号]}],
 "specs": [{"label": "参数名", "value": "参数值（缺数据写 Testing in progress）", "facts": [事实编号]}],
 "faq": [{"q": "问题", "a": "回答", "facts": [事实编号], "concern": "匹配下面同类讨论的证据 ID，否则留空"}],
 "roadmap": [{"fact": 事实编号, "feature": "照实写的卖点（说明上市时的状态与计划）", "faq_q": "问题", "faq_a": "回答"}],
 "brief": {"priorities": ["美国读者最关心的点"], "faq": ["必须回答的质疑"], "forbidden": ["不该出现的英文说法"], "glossary": [["中文说法", "对外英文说法", "不要说"]]}}
features 3-5 条，story 2 段，specs 4-8 行，faq 3-5 问。没有使用洞察的条目 ordinary 留空。两种写法沿用同一组事实、数字、单位和适用范围。"""

REVIEW_SYSTEM = """你是跨文化编辑。对每个概念的两种写法采用相同标准，各自指出需要修订的具体短语，并仅对英文卖点给出一次保守的改稿建议。
检查分类：accuracy, fluency, terminology, style, locale, literal_misread, exaggeration, unsupported, inconsistency。
例：stacking materials 属于 literal_misread，可解释为 carefully selected components，但不得添加材料等级。
例：protocol debugging 无法推出 open firmware，归为 unsupported。
例：power optimization 无法推出 all-day runtime，归为 unsupported。
仅引用对应写法中的原样短语，严重度为 major 或 minor。修订只能使用提供的事实，保留全部数值、单位、适用范围及计划状态。
输出 JSON：{"assessments":[{"id":"LI1","literal":[{"span":"原样短语","severity":"major","category":"literal_misread","why_us_reader":"中文原因","fix":"建议"}],"localized":[]}],
"revisions":[{"index":0,"text":"保守修订后的完整英文卖点","reason":"中文原因"}]}。无问题返回空数组。"""


async def review_copy(gen: dict, insights: list[dict], facts: list[dict], llm_json) -> dict:
    features = [f for f in gen.get("features") or [] if isinstance(f, dict) and f.get("text")][:5]
    if not features or not insights:
        return gen
    import json

    content = json.dumps({"facts": [f["text"] for f in facts], "features": features,
                          "comparisons": [{"id": i["id"], "literal": i["literal"], "localized": i["localized"]} for i in insights]},
                         ensure_ascii=False)
    try:
        review = await asyncio.wait_for(llm_json(REVIEW_SYSTEM, content, 1500), timeout=20)
    except Exception:
        return gen
    by_id = {i["id"]: i for i in insights}
    for assessment in review.get("assessments") or []:
        if not isinstance(assessment, dict) or (insight := by_id.get(str(assessment.get("id")))) is None:
            continue
        annotated = {}
        for version in ("literal", "localized"):
            raw = assessment.get(version)
            if not isinstance(raw, list):
                continue
            annotated[version] = [
                {"span": f["span"], "severity": f["severity"], "category": _clip(f.get("category"), 40),
                 "why": _clip(f.get("why_us_reader"), 180), "fix": _clip(f.get("fix"), 100)}
                for f in raw[:8] if isinstance(f, dict) and isinstance(f.get("span"), str) and f["span"]
                and f["span"] in insight[version] and f.get("severity") in ("minor", "major")
            ]
        if annotated:
            insight["assessment"] = annotated
    revisions = [(r, _int(r.get("index"))) for r in review.get("revisions") or [] if isinstance(r, dict)]
    draft = [dict(f) for f in features]
    for revision, index in revisions:
        if not 0 <= index < len(draft):
            continue
        feature = draft[index]
        original, revised = feature["text"], _clip(revision.get("text"), 600)
        if revised and revised != original and fact_matches_quote(revised, original) and fact_matches_quote(original, revised):
            feature.update(text=revised, reviewed_from=original, review_reason=_clip(revision.get("reason"), 120))
    return {**gen, "features": draft}

async def build_live_state(parsed: list[ParsedSource], llm_json: Callable[[str, str, int], Awaitable[dict]],
                           zhihu: Any, rules: list[dict], progress: Progress, zh_claims: Optional[list[dict]] = None,
                           publish: Optional[Publish] = None, stream: Optional[Stream] = None) -> dict:
    started = time.monotonic()
    readable = [p for p in parsed if p.status == "parsed"]
    if not readable:
        raise LiveError("没有可读的资料")
    await progress("读取资料", f"读到 {len(readable)} 份资料" + (f"；{len(parsed) - len(readable)} 份读不出文字，不影响继续" if len(parsed) > len(readable) else ""))

    # ---------- 1. 事实（模型提取 + 原文核对） ----------
    corpus = "\n\n".join(f"=== 文件：{p.filename} ===\n{p.text[:3500]}" for p in readable)[:10000]
    ex = await llm_json(EXTRACT_SYSTEM, corpus, 2200)
    facts, raw_index = _verified_facts(ex.get("facts") or [], readable)
    dropped = sum(1 for f in ex.get("facts") or [] if isinstance(f, dict)) - len(facts)
    _merge_conflicts(facts, detect_conflicts(readable))
    _merge_claims(facts, detect_claims(readable, zh_claims or []))
    groups: dict[str, list[dict]] = {}
    for f in facts:
        if f["evidence_status"] == "conflicting":
            groups.setdefault(f["group"], []).append(f)
    for g, fs in list(groups.items()):
        if len(fs) < 2:  # 另一边没核对上：不能算冲突
            for f in fs:
                f.update(evidence_status="needs_confirmation", group=None)
            groups.pop(g)
    first_fact_ms = round((time.monotonic() - started) * 1000) if facts else None
    if publish:
        for fact in facts:
            await publish("fact.added", {"key": fact["id"], "fact": fact})
    await progress("找出产品事实", f"{len(facts)} 条事实" + (f"；{len(groups)} 处资料互相矛盾，留给你定" if groups else "")
                   + (f"；{dropped} 条在资料里找不到原文或与原文不一致，已丢弃" if dropped > 0 else ""))

    # ---------- 2. 知乎洞察（真实检索 + 编号引用） ----------
    concepts = [c for c in (ex.get("concepts") or []) if isinstance(c, dict) and c.get("zh")][:3]
    retrieval_started = time.monotonic()
    search_slots = asyncio.Semaphore(SEARCH_CONCURRENCY)
    (insights, retrieval_mode), concerns = await asyncio.gather(
        _insights(concepts, facts, raw_index, llm_json, zhihu, publish, search_slots),
        _public_questions(concepts, zhihu, search_slots),
    )
    retrieval_ms = round((time.monotonic() - retrieval_started) * 1000)
    await progress("查知乎上的行业说法", f"整理了 {len(insights)} 条写法建议" if insights else "本次没有可用的写法建议")

    # ---------- 3. 英文页 ----------
    usable = [f for f in facts if f["evidence_status"] in ("supported", "needs_confirmation") and not f.get("roadmap")]
    roadmap = [f for f in facts if f.get("roadmap") and f["evidence_status"] != "unsupported"]
    ref = {i: f for i, f in enumerate(usable + roadmap)}
    lines = [f"[{i}] {f['text']}" for i, f in enumerate(usable)]
    lines += [f"[{len(usable) + j}] （计划功能）{f['text']}" for j, f in enumerate(roadmap)]
    conflict_lines = [f"{{{{{g}}}}}：{fs[0]['short']}，两份资料分别写 " + " / ".join(x['value'] for x in fs) for g, fs in groups.items()]
    ins_lines = [f"{i['id']} {i['concept']} → {i['localized']}" for i in insights]
    settings = {"channel": _pick(ex.get("channel"), "channel", "ks"), "audience": _pick(ex.get("audience"), "audience", "geek"), "tone": _pick(ex.get("tone"), "tone", "pro")}
    user = (f"产品：{ex.get('product_name') or readable[0].filename}\n渠道：{dict(SETTINGS_OPTIONS['channel'])[settings['channel']]}；受众：{dict(SETTINGS_OPTIONS['audience'])[settings['audience']]}；语气：{dict(SETTINGS_OPTIONS['tone'])[settings['tone']]}\n\n"
            "产品事实：\n" + "\n".join(lines) + "\n\n冲突占位符：\n" + ("\n".join(conflict_lines) or "无") + "\n\n本地化写法：\n" + ("\n".join(ins_lines) or "无")
            + "\n\n同类产品公开讨论（用作 FAQ 选题，不证明本产品能力）：\n"
            + ("\n".join(f"{e['id']} {e['title']}｜{e['excerpt']}" for e in concerns) or "无"))
    applicable_rules = select_rules(rules, str(ex.get("product_name") or "") + " " + corpus, settings["channel"])
    first_page_ms = None
    shown: dict[str, dict] = {}

    async def show_page(assets: list[dict], issues: list[dict]):
        nonlocal first_page_ms
        if not publish:
            return
        context = {"issues": issues, "insights": insights, "decisions": _decisions(facts, groups), "settings": settings}
        for asset in assets:
            sample = " ".join(plain(render_item(context, item)) for item in asset["items"][:2]).strip()
            if not sample:
                continue
            card = {"key": asset["id"], "title": asset["title"], "count": len(asset["items"]), "preview": sample}
            if card != shown.get(asset["id"]):
                shown[asset["id"]] = card
                await publish("page.snapshot", card)
            if first_page_ms is None and sample.replace("[待确认]", "").strip():
                first_page_ms = round((time.monotonic() - started) * 1000)

    async def partial_page(partial: dict):
        # The last parsed element can still be open. Publish only complete preceding elements.
        stable = {key: value[:-1] for key, value in partial.items()
                  if key in {"features", "story", "specs", "faq"} and isinstance(value, list) and len(value) > 1}
        if stable:
            try:
                assets, issues = _assets(stable, ref, groups, applicable_rules, [dict(i) for i in insights], concerns)
            except LiveError:
                return
            await show_page(assets, issues)

    gen = await stream(GENERATE_SYSTEM, user, 3200, partial_page) if stream else await llm_json(GENERATE_SYSTEM, user, 3200)
    assets, issues = _assets(gen, ref, groups, applicable_rules, insights, concerns)
    await show_page(assets, issues)
    await progress("写英文页", "标题、卖点、详细介绍、技术参数、FAQ")
    reviewed = await review_copy(gen, insights, usable, llm_json)
    if reviewed is not gen:
        revised_assets, revised_issues = _assets(reviewed, ref, groups, applicable_rules, insights, concerns)
        if not any(i.get("requires_evidence") and i["asset"] == "features" for i in revised_issues):
            assets, issues = revised_assets, revised_issues
            await show_page(assets, issues)
    await progress("发布前检查", f"替你改掉 {len(issues)} 处风险说法" + (f"，挡下 {sum(1 for f in facts if f['evidence_status'] == 'unsupported')} 处无依据声称" if any(f['evidence_status'] == 'unsupported' for f in facts) else ""))

    decisions = _decisions(facts, groups)
    blocked = [{"id": f["id"], "title": f"没有写“{f['short']}”", "short": f["short"], "quote": f["source"],
                "why": "资料里没有任何证明，英文页不会出现这类说法。",
                "basis": [["company", "你的资料", f"{len(readable)} 份资料", "没有找到对应的证书、检测报告或实测数据。"]]}
               for f in facts if f["evidence_status"] == "unsupported"]
    brief = gen.get("brief") if isinstance(gen.get("brief"), dict) else {}
    return {
        "name": _clip(ex.get("product_name"), 40) or readable[0].filename.rsplit(".", 1)[0], "is_demo": False,
        "llm_mode": "live", "retrieval_mode": retrieval_mode,
        "timings": {"first_fact_ms": first_fact_ms, "retrieval_ms": retrieval_ms, "first_page_ms": first_page_ms,
                    "total_ms": round((time.monotonic() - started) * 1000)},
        "facts": facts, "decisions": decisions, "insights": insights,
        "brief": {"priorities": [_clip(x, 40) for x in brief.get("priorities") or []][:6], "faq": [_clip(x, 120) for x in brief.get("faq") or []][:6],
                  "forbidden": [_clip(x, 40) for x in brief.get("forbidden") or []][:10],
                  "glossary": [[_clip(a, 30), _clip(b, 80), _clip(c, 40)] for a, b, c in (g for g in brief.get("glossary") or [] if isinstance(g, list) and len(g) == 3)][:8]},
        "assets": assets, "issues": issues, "blocked": blocked,
        "gaps": [{"id": f"gap{i}", "title": _clip(g.get("title"), 30), "why": _clip(g.get("why"), 120)} for i, g in enumerate(ex.get("gaps") or []) if isinstance(g, dict) and g.get("title")][:4],
        "settings": {**settings, "source": {k: "inferred" for k in settings}},
    }


def _pick(v: Any, key: str, default: str) -> str:
    return v if v in {o[0] for o in SETTINGS_OPTIONS[key]} else default


def _verified_facts(raw: list, readable: list[ParsedSource]) -> tuple[list[dict], dict[int, str]]:
    facts, index = [], {}
    for i, f in enumerate(raw):
        if not isinstance(f, dict):
            continue
        quote = _clip(f.get("quote"), 80)
        if len(quote) < 4:
            continue
        order = sorted(readable, key=lambda p: p.filename != f.get("file"))
        for p in order:
            match = p.match_quote(quote, approximate=True)
            if match:
                status = f.get("status") if f.get("status") in ("supported", "needs_confirmation", "conflicting", "unsupported") else "needs_confirmation"
                statement = _clip(f.get("text"), 120) or quote
                value = _clip(f.get("value"), 20) or None
                if status != "unsupported" and (not fact_matches_quote(statement, match.quote) or
                                                  (value and not fact_matches_quote(value, match.quote))):
                    continue
                if match.alignment == "approximate" and status == "supported":
                    status = "needs_confirmation"
                fid = f"L{len(facts) + 1:02d}"
                index[i] = fid
                short = _clip(f.get("short"), 16)
                facts.append({"id": fid, "short": short if short and fact_matches_quote(short, quote) else quote[:14], "text": statement,
                              "evidence_status": status, "group": _clip(f.get("group"), 8) or None, "value": value,
                              "render": value, "roadmap": f.get("roadmap") is True,
                              "source": {"file": p.filename, "locator": match.locator, "quote": match.quote,
                                         "alignment": match.alignment, "start": match.start, "end": match.end},
                              "user_decision": "pending", "decided_via": None, "user_text": None})
                break
    return facts, index


def _evidence(raw: dict, source: str, lane: str) -> dict | None:
    zh = lane == "zhihu"
    url = str(raw.get("Url" if zh else "url") or "")
    try:
        parsed = urlsplit(url)
        if parsed.scheme not in {"http", "https"} or not parsed.hostname or parsed.username or parsed.password:
            return None
    except ValueError:
        return None
    excerpt = _clip(raw.get("ContentText" if zh else "contentText"), 220)
    if not excerpt:
        return None
    title = _clip(raw.get("Title" if zh else "title"), 80) or parsed.hostname
    identity = hashlib.sha256(f"{url}\n{excerpt}".encode()).hexdigest()[:20]
    return {"id": f"ev-{identity}", "title": title, "url": url, "excerpt": excerpt,
            "mode": "缓存" if source == "cache" else "实时检索"}


async def _public_questions(concepts: list[dict], zhihu, limit: asyncio.Semaphore) -> list[dict]:
    if not concepts or not zhihu or not zhihu.enabled:
        return []
    keyword = _clip(concepts[0].get("en_query"), 50)
    if not keyword:
        return []
    try:
        async with limit:
            rows, mode = await asyncio.wait_for(
                zhihu.global_search(f"{keyword} product buyer questions Kickstarter reddit", 6), SEARCH_TIMEOUT,
            )
    except Exception:
        return []
    public = []
    for row in rows:
        evidence = _evidence(row, mode, "global") if isinstance(row, dict) else None
        if not evidence:
            continue
        host = (urlsplit(evidence["url"]).hostname or "").lower()
        if any(host == domain or host.endswith("." + domain) for domain in ("reddit.com", "kickstarter.com")):
            public.append(evidence)
    return public[:3]


async def _insights(concepts: list[dict], facts: list[dict], raw_index: dict[int, str], llm_json, zhihu,
                    publish: Optional[Publish], limit: asyncio.Semaphore) -> tuple[list[dict], str]:
    if not concepts or zhihu is None or not zhihu.enabled:
        return [], "none"

    async def search(ci: int, concept: dict, lane: str) -> list[dict]:
        zh = lane == "zhihu"
        query = _clip(concept.get("zh_query" if zh else "en_query") or concept["zh"], 40 if zh else 60)
        card = {"key": f"{ci}:{lane}", "lane": lane, "concept": _clip(concept["zh"], 16), "query": query}
        if publish:
            await publish("search.started", card)
        kept, results, error = [], [], ""
        try:
            async with limit:
                call = zhihu.search(query, 6) if zh else zhihu.global_search(query, 8)
                items, source = await asyncio.wait_for(call, SEARCH_TIMEOUT)
            for raw in items:
                item = _evidence(raw, source, lane) if isinstance(raw, dict) else None
                if not item:
                    continue
                eligible = zh or english_ok(raw)
                if eligible and len(kept) < 4:
                    kept.append(item)
                    results.append({**item, "kept": True})
                else:
                    reason = "超过本轮采用条数" if eligible else "来源为购物站或英文内容不足"
                    results.append({**item, "kept": False, "reason": reason})
        except Exception:
            error = "这一路暂时无法返回结果"
        if publish:
            await publish("search.result", {**card, "results": results, "error": error})
        return kept

    rows = await asyncio.gather(*(search(ci, c, lane) for ci, c in enumerate(concepts) for lane in ("zhihu", "global")))
    blocks = []
    for ci, c in enumerate(concepts):
        zh_items, en_items = rows[ci * 2:ci * 2 + 2]
        blocks.append(f"## 概念 {ci}：{c['zh']}\n知乎结果：\n" + ("\n".join(f"Z{j}. {x['title']}｜{x['excerpt']}" for j, x in enumerate(zh_items)) or "（无）")
                      + "\n英文结果：\n" + ("\n".join(f"E{j}. {x['title']}｜{x['excerpt']}" for j, x in enumerate(en_items)) or "（无）"))
    out = await llm_json(INSIGHT_SYSTEM + "\n引用编号只写数字（Z2 写 2，E0 写 0）。concept 用上面原有的中文概念。", "\n\n".join(blocks), 2200)
    eligible_facts = {f["id"] for f in facts if f["evidence_status"] != "unsupported"}
    by_concept = {_clip(ins.get("concept"), 16): ins for ins in out.get("insights") or [] if isinstance(ins, dict)}
    insights = []
    for ci, c in enumerate(concepts):
        concept = _clip(c["zh"], 16)
        ins = by_concept.get(concept)
        if not ins:
            continue
        zi, ei = _int(ins.get("zhihu_ref")), _int(ins.get("english_ref"))
        zh_items, en_items = rows[ci * 2:ci * 2 + 2]
        z = zh_items[zi] if 0 <= zi < len(zh_items) else None
        e = en_items[ei] if 0 <= ei < len(en_items) else None
        fid = raw_index.get(_int(c.get("fact")))
        insights.append({
            "id": f"LI{ci + 1}", "concept": concept, "fact": fid if fid in eligible_facts else None,
            "strategy": _clip(ins.get("strategy"), 16) or "补充边界条件", "used_in": "", "enabled": True,
            "zhihu": _clip(ins.get("zhihu"), 240), "zhihu_mode": z["mode"] if z else "AI 推断 · 待核对",
            "zhihu_cite": f"{z['title']} · 知乎" if z else "没有找到可用的知乎讨论",
            "zhihu_url": z["url"] if z else None, "zhihu_evidence": z,
            "english": {"layer": "global" if e else "ai", "label": "英文同类产品" if e else "AI 推断 · 待核对",
                        "mode": e["mode"] if e else "没有找到英文资料", "text": _clip(ins.get("english"), 200),
                        "cite": e["title"] if e else "全网搜索没有返回可用的英文结果。",
                        "url": e["url"] if e else None, "evidence": e},
            "risk": _clip(ins.get("risk"), 160), "action": _clip(ins.get("action"), 160),
            "literal": _clip(ins.get("literal"), 120), "localized": _clip(ins.get("localized"), 160),
        })
    modes = {e["mode"] for insight in insights for e in (insight["zhihu_evidence"], insight["english"]["evidence"]) if e}
    mode = {frozenset({"缓存"}): "cache", frozenset({"实时检索"}): "live",
            frozenset({"缓存", "实时检索"}): "mixed"}.get(frozenset(modes), "none")
    return insights, mode


def _int(v: Any) -> int:
    try:
        return int(str(v).strip().lstrip("ZEze"))
    except (TypeError, ValueError):
        return -1


def _decisions(facts: list[dict], groups: dict[str, list[dict]]) -> list[dict]:
    plain = [f["id"] for f in facts if f["evidence_status"] in ("supported", "needs_confirmation") and not f.get("roadmap")]
    out = [{"id": "facts", "kind": "confirm_facts", "fact_ids": plain, "value": None}] if plain else []
    for g, fs in groups.items():
        subject = re.sub(r"[\s\d.]+[a-zA-Z%]*$", "", fs[0]["short"]).strip() or fs[0]["short"]
        out.append({"id": f"conflict:{g}", "kind": "conflict", "subject": subject, "title": f"{subject}写多少？",
                    "why": "几份资料写得不一样，系统不替你选。请按量产口径选一个，或者自己填写。", "used_in": "英文页里用到这个数值的地方",
                    "allow_custom": True, "value": None, "custom": None,
                    "options": [{"value": f["value"] or f["id"], "label": f["value"] or f["text"], "render": f["value"] or f["text"],
                                 "source": f"{f['source']['file']} · {f['source']['locator']}", "recommended": False, "fact": f["id"]} for f in fs]})
    for f in facts:
        if f.get("roadmap") and f["evidence_status"] != "unsupported":
            out.append({"id": f"roadmap:{f['id']}", "kind": "roadmap_wording", "subject": f["short"], "title": f"“{f['short']}”还没上线，怎么写？",
                        "why": f"资料写明：{f['text']}", "used_in": "核心卖点 · FAQ", "value": None,
                        "options": [{"value": "mention", "label": "照实写：说明上市时的状态和计划", "recommended": True, "fact": f["id"]},
                                    {"value": "omit", "label": "先不提这个功能", "note": "卖点和 FAQ 里相关的一条会去掉", "recommended": False}]})
    return out


def _segs(text: str, groups: dict[str, list[dict]], rules: list[dict], issues: list[dict], asset: str, item: str, loc: str) -> list[dict]:
    """把一句话切成片段：{{组名}} → 冲突占位；风险说法 → 保守修订（留原句）。"""
    segs: list[dict] = []
    for g, fs in groups.items():  # 守卫：模型若把冲突的数值直接写进正文，一律换成占位，等用户决定
        vals = [re.escape(_norm_value(f["value"] or "")) for f in fs if f.get("value")]
        if vals and re.search("|".join(vals), _norm_value(text)):
            if asset == "specs":
                text = "{{" + g + "}}"
            else:
                for f in fs:
                    text = re.sub(_value_regex(f["value"]), "{{" + g + "}}", text)
                text = re.sub(r"(\{\{" + g + r"\}\})(?:[^{}.]{0,60}?\{\{" + g + r"\}\})+", r"\1", text)
    for i, chunk in enumerate(TOKEN.split(text)):
        if i % 2 == 1:
            if chunk in groups:
                segs.append({"slot": f"conflict:{chunk}", "fmt": "{v}", "ph": f"{groups[chunk][0]['short'].split(' ')[0]}等你决定"})
            continue
        rest = chunk
        while rest:
            hit = None
            for r in rules:
                m = re.search(r["pattern"], rest, flags=re.I)
                if m and (hit is None or m.start() < hit[0].start()):
                    hit = (m, r)
            if not hit:
                segs.append(T(rest))
                break
            m, r = hit
            if m.start():
                segs.append(T(rest[:m.start()]))
            iid = f"R{len(issues) + 1:02d}"
            issues.append({"id": iid, "asset": asset, "item": item, "type": "claim", "severity": r.get("severity", "high"), "rule_source": r.get("source"),
                           "fix_kind": r.get("fix_kind", "soften_claim"), "status": "auto_applied", "keep_reason": None,
                           "title": f"把 “{m.group(0)}” 改成了 “{r['suggestion']}”", "loc": loc, "why": r["why"] + "。",
                           "original": m.group(0), "applied": r["suggestion"],
                           "basis": [["rule", "规则检查", "Zhihu Bridge 声称规则", f"{r['why']}；系统只做弱化，不添加新事实。"]]})
            segs.append({"fix": iid})
            rest = rest[m.end():]
    return segs or [T("")]


def _assets(gen: dict, ref: dict[int, dict], groups: dict, rules: list[dict],
            insights: list[dict], concerns: list[dict]) -> tuple[list[dict], list[dict]]:
    issues: list[dict] = []
    insight_ids = {key: i["id"] for i in insights for key in (i["id"], i["concept"])}
    road_facts = [f for f in ref.values() if f.get("roadmap")]
    by_id = {f["id"]: f for f in ref.values()}

    def cited(indices) -> list[str]:
        return list(dict.fromkeys(ref[i]["id"] for i in (indices if isinstance(indices, list) else [])
                                  if type(i) is int and i in ref and not ref[i].get("roadmap")))

    def item(aid, iid, kind, text, loc, *, refs=None, related=None, ordinary=None, label=None, review=None):
        text = _clip(text, 600)
        ids = cited(refs)
        linked = list(dict.fromkeys(insight_ids[k] for k in (related if isinstance(related, list) else [])
                                    if isinstance(k, str) and k in insight_ids))
        basis = [by_id[k] for k in ids]

        def checked_segments(value: str) -> list[dict]:
            start = len(issues)
            segs = _segs(value, groups, rules, issues, aid, iid, loc)
            safe = {i["id"]: i["applied"] for i in issues[start:]}
            rendered = "".join(seg.get("t", safe.get(seg.get("fix"), " ")) for seg in segs)
            problems = claim_problems(rendered.strip(), basis, road_facts, label or "")
            if rendered.strip() and isinstance(refs, list):
                planned = next((ref[n] for n in refs if type(n) is int and n in ref and ref[n].get("roadmap")), None)
                if planned:
                    problems.append({"category": "roadmap", "why": f"「{planned['short']}」仍是计划功能，请先决定是否写进英文页。"})
            if not problems:
                return segs
            problem = problems[0]
            del issues[start:]
            issue_id = f"R{start + 1:02d}"
            issues.append({"id": issue_id, "asset": aid, "item": iid, "type": problem["category"],
                           "severity": "high", "fix_kind": "user_introduced", "status": "open",
                           "term": value, "requires_evidence": True, "suggestion": "[待确认]",
                           "title": "这句话需要补充依据", "why": problem["why"], "loc": loc})
            return [{"verify": issue_id}]

        segs = checked_segments(text)
        ordinary = _clip(ordinary, 600)
        variants = {}
        if len(linked) == 1 and ordinary and ordinary != text:
            variants[linked[0]] = checked_segments(ordinary)
        return {"id": iid, "kind": kind, "label": label, "segs": segs, "facts": ids,
                "insights": linked, **({"alternatives": variants} if variants else {}), **({"model_review": review} if review else {})}

    feats = [item("features", f"f{i}", "li", f["text"], f"核心卖点 · 第 {i} 条",
                  refs=f.get("facts"), related=f.get("insights"), ordinary=f.get("ordinary"),
                  review={"before": f["reviewed_from"], "reason": f.get("review_reason", "")} if f.get("reviewed_from") else None)
             for i, f in enumerate((x for x in gen.get("features") or [] if isinstance(x, dict) and x.get("text")), 1)][:5]
    concerns_by_id = {e["id"]: e for e in concerns}
    faq = []
    for i, q in enumerate((x for x in gen.get("faq") or [] if isinstance(x, dict) and x.get("q")), 1):
        entry = item("faq", f"q{i}", "qa", q.get("a"), f"FAQ · 第 {i} 问", refs=q.get("facts"), label=_clip(q.get("q"), 160))
        if concern := concerns_by_id.get(str(q.get("concern") or "")):
            entry["concern"] = concern
        faq.append(entry)
        if i == 5:
            break
    for j, r in enumerate(gen.get("roadmap") or [], 1):
        if not isinstance(r, dict) or type(r.get("fact")) is not int or r["fact"] not in ref or not ref[r["fact"]].get("roadmap"):
            continue
        fact = ref[r["fact"]]
        did = f"roadmap:{fact['id']}"

        def planned(raw, max_length):
            wording = _clip(raw, max_length)
            if not wording or claim_problems(wording, [fact], [fact]) or not _planned_wording(wording):
                return "Planned for a future release."
            return wording

        feats.append({"id": f"fr{j}", "kind": "li", "facts": [fact["id"]], "insights": [], "hide_if": [did, "omit"],
                      "segs": [{"slot": did, "map": {"mention": planned(r.get("feature"), 300)}, "ph": "计划功能怎么写？等你决定"}]})
        if r.get("faq_q"):
            faq.append({"id": f"qr{j}", "kind": "qa", "label": _clip(r["faq_q"], 160), "hide_if": [did, "omit"],
                        "segs": [{"slot": did, "map": {"mention": planned(r.get("faq_a"), 400)}, "ph": "等你决定"}]})
    story = [p if isinstance(p, dict) else {"text": p} for p in gen.get("story") or [] if p]
    assets = [
        {"id": "headline", "title": "标题与宣传语", "items": [
            item("headline", "hl", "title", gen.get("headline"), "标题", refs=gen.get("headline_facts")),
            item("headline", "tg", "tagline", gen.get("tagline"), "一句话介绍", refs=gen.get("tagline_facts"))]},
        {"id": "features", "title": "核心卖点", "items": feats},
        {"id": "story", "title": "详细介绍", "items": [item("story", f"s{i}", "p", p.get("text"), f"详细介绍 · 第 {i} 段", refs=p.get("facts"))
                                                           for i, p in enumerate(story, 1)][:3]},
        {"id": "specs", "title": "技术参数", "items": [item("specs", f"p{i}", "row", s.get("value"), f"技术参数 · {_clip(s.get('label'), 30)}",
                                                          refs=s.get("facts"), label=_clip(s.get("label"), 40))
                    for i, s in enumerate((x for x in gen.get("specs") or [] if isinstance(x, dict) and x.get("label")), 1)][:8]},
        {"id": "faq", "title": "FAQ", "items": faq},
    ]
    if not any(a["items"] for a in assets[1:]):
        raise LiveError("模型没有写出英文页内容")
    for insight in insights:
        insight["used_in"] = " · ".join(a["title"] for a in assets if any(insight["id"] in it.get("insights", []) for it in a["items"]))
    return assets, issues


def _planned_wording(text: str) -> bool:
    return bool(re.search(r"\b(?:planned|coming later|not yet|future|post[- ]launch)\b", text, re.I))


_VALUE = r"(\d+(?:\.\d+)?)\s*(g|kg|mm|cm|mAh|Wh|ATM|m|小时|天|h|W|V|克|毫米|英寸)"


def _norm_value(v: str) -> str:
    return re.sub(r"\s+", "", v or "").lower()


def _value_regex(v: str) -> str:
    m = re.match(_VALUE, v or "")
    if not m:
        return re.escape(v or "") or r"(?!x)x"
    return re.escape(m.group(1)) + r"\s*" + re.escape(m.group(2))


def detect_conflicts(readable: list[ParsedSource]) -> dict[str, list[dict]]:
    """同一参数名在不同文件里写了不同的数值 → 冲突。只看“参数名 + 数值单位”这种明确的写法。"""
    seen: dict[str, list[dict]] = {}
    pat = re.compile(r"([一-鿿A-Za-z]{2,8})\s*[:：,，为是]?\s*" + _VALUE)
    for p in readable:
        for loc, block in p.blocks:
            for m in pat.finditer(block):
                label = m.group(1)
                value = f"{m.group(2)} {m.group(3)}"
                quote = m.group(0)
                entry = seen.setdefault(label, [])
                if not any(e["file"] == p.filename and _norm_value(e["value"]) == _norm_value(value) for e in entry):
                    entry.append({"file": p.filename, "locator": loc, "value": value, "quote": quote, "block": block})
    out = {}
    for label, entries in seen.items():
        values = {_norm_value(e["value"]) for e in entries}
        files = {e["file"] for e in entries}
        if len(values) >= 2 and len(files) >= 2:
            out[label] = entries
    return out


def detect_claims(readable: list[ParsedSource], zh_claims: list[dict]) -> list[dict]:
    out = []
    for c in zh_claims:
        for p in readable:
            for loc, block in p.blocks:
                m = re.search(c["cue"], block)
                if m:
                    sent = next((s for s in re.split(r"[。！!；;\n]", block) if m.group(0) in s), m.group(0)).strip()
                    out.append({"short": c["short"], "why": c["why"], "term": m.group(0), "file": p.filename, "locator": loc, "quote": sent[:60] or m.group(0)})
                    break
            else:
                continue
            break
    return out


def _merge_conflicts(facts: list[dict], conflicts: dict[str, list[dict]]) -> None:
    for gi, (label, entries) in enumerate(conflicts.items(), 1):
        group = f"C{gi}"
        # 去掉模型给出的同一参数的事实，改由系统按资料原文建冲突组
        facts[:] = [f for f in facts if not (label in f["source"]["quote"] or label in f["text"])]
        for e in entries:
            facts.append({"id": f"L{len(facts) + 1:02d}c", "short": f"{label} {e['value']}", "text": f"{label} {e['value']}",
                          "evidence_status": "conflicting", "group": group, "value": e["value"], "render": e["value"], "roadmap": False,
                          "source": {"file": e["file"], "locator": e["locator"], "quote": e["quote"]},
                          "user_decision": "pending", "decided_via": None, "user_text": None})


def _merge_claims(facts: list[dict], claims: list[dict]) -> None:
    for c in claims:
        if any(f["evidence_status"] == "unsupported" and (c["term"] in f["text"] or c["term"] in f["source"]["quote"]) for f in facts):
            continue
        facts.append({"id": f"L{len(facts) + 1:02d}u", "short": c["short"], "text": f"{c['short']}（{c['why']}）",
                      "evidence_status": "unsupported", "group": None, "value": None, "render": None, "roadmap": False,
                      "source": {"file": c["file"], "locator": c["locator"], "quote": c["quote"]},
                      "user_decision": "pending", "decided_via": None, "user_text": None})
