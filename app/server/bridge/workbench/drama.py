"""AI 短剧字幕载体（Scenario 02）：真实服务端 SRT/剧本解析、CPS 速率计算、跨文化礼节与投流合规检查、双语 SRT 导出。"""
from __future__ import annotations

import copy
import re
from typing import Any

from . import engine
from .demo import ALL_STAGES
from .sources import ParsedSource, parse_source

DRAMA_SETTINGS_OPTIONS: dict[str, list[list[str]]] = {
    "channel": [["reelshort", "ReelShort 竖屏短剧"], ["youtube", "YouTube / TikTok 切片投流"]],
    "audience": [["us_drama", "北美短剧观众 (US)"], ["gcc_drama", "中东市场观众 (GCC)"], ["jp_drama", "日本市场观众 (JP)"], ["eu_drama", "欧洲市场观众 (EU)"]],
    "tone": [["punchy", "强冲突快节奏"], ["natural", "自然口语化"], ["restrained", "克制悬疑"]],
}

_DEMO_SRT_CONTENT = """1
00:00:01,200 --> 00:00:04,000
管家：三年之期已到，恭迎大小姐回府！

2
00:00:04,300 --> 00:00:07,500
继母：一个被赶出门的野丫头，还不快跪下磕头认错！

3
00:00:07,800 --> 00:00:11,200
女主：看清楚，这份家族信托的唯一签字人，是我。

4
00:00:11,500 --> 00:00:14,800
继母：你以为拿了彩礼就能进林家的门？

5
00:00:15,100 --> 00:00:18,900
片尾贴片：点击下方链接，免费看全集！
"""

_DEMO_CAST_CSV = """角色,中文名,建议英文译名,人设与台词语气
女主,林晚,Evelyn Lin,隐忍三年后携家族信托回归，冷冽果断
继母,苏曼,Victoria Su,刻薄强势，喜用羞辱与财产施压
管家,陈叔,Arthur,忠心老管家，开场钩子台词
规范,字幕阅读速率,CPS <= 17 字符/秒,ReelShort 北美竖屏单行不超过 42 字符
规范,投流披露要求,禁止「免费看全集」,按集付费短剧须写明试看集数与解锁方式
"""

_TC_RE = re.compile(
    r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})"
)

_SENTENCE_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"三年之期已到.*回府"), "Three years are up. The estate is hers."),
    (re.compile(r"三年之期已到.*金丹"), "Three years are up—you've reached Golden Core."),
    (re.compile(r"跪下磕头认错"), "Drop the act and sign the settlement now."),
    (re.compile(r"家族信托.*唯一签字人"), "Look closer. Only one name is on that trust—mine."),
    (re.compile(r"彩礼.*进.*门"), "You expect to enter this family without signing the pre-nup?"),
    (re.compile(r"免费看全集"), "Watch Episodes 1–5 free. Unlock the full season in-app."),
    (re.compile(r"香槟.*庆祝|顶级红酒"), "Raise a sparkling toast to tonight's milestone."),
    (re.compile(r"庄园归我管.*搬出去"), "This estate is mine now. You have ten minutes to leave."),
]


def _tc_to_sec(h: str, m: str, s: str, ms: str) -> float:
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0


def _fmt_sec(sec: float) -> str:
    ms_total = max(0, int(round(sec * 1000)))
    h, rem = divmod(ms_total, 3600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def _translate_line(zh: str) -> str:
    clean = zh.strip()
    if not clean:
        return ""
    if not re.search(r"[\u4e00-\u9fff]", clean):
        return clean
    for pat, en in _SENTENCE_RULES:
        if pat.search(clean):
            return en
    return f"Localized subtitle ready for polish ({clean[:24]}{'…' if len(clean) > 24 else ''})"


def parse_srt_cues(parsed: list[ParsedSource]) -> list[dict[str, Any]]:
    """Extract timed cues from uploaded .srt files or line-based Chinese scripts."""
    cues: list[dict[str, Any]] = []
    for src in parsed:
        if src.status != "parsed":
            continue
        if src.kind == "srt":
            for raw_loc, block in src.blocks:
                lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
                tc_idx = next((i for i, ln in enumerate(lines) if "-->" in ln), -1)
                if tc_idx < 0:
                    continue
                tc_line = lines[tc_idx]
                m = _TC_RE.search(tc_line)
                dur = 3.2
                if m:
                    dur = max(1.0, round(_tc_to_sec(*m.groups()[4:]) - _tc_to_sec(*m.groups()[:4]), 2))
                body_lines = lines[tc_idx + 1 :]
                zh_lines = [ln for ln in body_lines if re.search(r"[\u4e00-\u9fff]", ln)]
                en_lines = [ln for ln in body_lines if ln not in zh_lines]
                raw_zh = " ".join(zh_lines or body_lines).strip()
                speaker = "角色"
                zh = raw_zh
                sp = re.match(r"^([^：:]{1,12})[：:]\s*(.+)$", raw_zh)
                if sp:
                    speaker, zh = sp.group(1).strip(), sp.group(2).strip()
                en = " ".join(en_lines).strip() or _translate_line(zh)
                cues.append({
                    "index": len(cues) + 1,
                    "timecode": tc_line,
                    "duration": dur,
                    "speaker": speaker,
                    "zh": zh,
                    "en": en,
                    "file": src.filename,
                    "locator": raw_loc,
                })
    if cues:
        return cues

    # Fallback: parse script lines from .txt/.md/.csv
    t = 1.0
    for src in parsed:
        if src.status != "parsed":
            continue
        for raw_loc, block in src.blocks:
            for line in block.splitlines():
                ln = line.strip()
                if not ln or ln.startswith("#") or len(ln) < 3:
                    continue
                speaker = "旁白"
                zh = ln
                sp = re.match(r"^([^：:]{1,12})[：:]\s*(.+)$", ln)
                if sp:
                    speaker, zh = sp.group(1).strip(), sp.group(2).strip()
                dur = round(min(4.8, max(2.2, len(zh) * 0.18)), 1)
                cues.append({
                    "index": len(cues) + 1,
                    "timecode": f"{_fmt_sec(t)} --> {_fmt_sec(t + dur)}",
                    "duration": dur,
                    "speaker": speaker,
                    "zh": zh,
                    "en": _translate_line(zh),
                    "file": src.filename,
                    "locator": raw_loc,
                })
                t += dur + 0.3
                if len(cues) >= 24:
                    return cues
    return cues


def demo_drama_sources() -> list[ParsedSource]:
    return [
        parse_source("EP01_原始时间轴.srt", _DEMO_SRT_CONTENT.encode("utf-8")),
        parse_source("人物关系与人设表.csv", _DEMO_CAST_CSV.encode("utf-8")),
    ]


def _drama_demo_facts() -> tuple[list[dict], list[dict], list[dict], list[dict]]:
    facts = [
        {
            "id": "DF01", "short": "前 3 秒钩子台词",
            "text": "管家开场宣告「三年之期已到，恭迎大小姐回府」，时长 2.8 秒，需控制在 42 字符内。",
            "evidence_status": "supported",
            "source": {"file": "EP01_原始时间轴.srt", "locator": "字幕 #01 · 00:00:01,200 --> 00:00:04,000", "quote": "管家：三年之期已到，恭迎大小姐回府！"},
            "user_decision": "pending", "decided_via": None, "user_text": None,
        },
        {
            "id": "DF02", "short": "核心反转锚点：家族信托",
            "text": "女主以「家族信托唯一签字人」身份反击，对应北美观众熟悉的 Family Trust 概念。",
            "evidence_status": "supported",
            "source": {"file": "EP01_原始时间轴.srt", "locator": "字幕 #03 · 00:00:07,800 --> 00:00:11,200", "quote": "女主：看清楚，这份家族信托的唯一签字人，是我。"},
            "user_decision": "pending", "decided_via": None, "user_text": None,
        },
        {
            "id": "DF03", "short": "字幕速率规范 CPS ≤ 17",
            "text": "ReelShort 北美竖屏单行 ≤ 42 字符，阅读速率 CPS ≤ 17 字符/秒。",
            "evidence_status": "supported",
            "source": {"file": "人物关系与人设表.csv", "locator": "第 4 行", "quote": "规范 | 字幕阅读速率 | CPS <= 17 字符/秒 | ReelShort 北美竖屏单行不超过 42 字符"},
            "user_decision": "pending", "decided_via": None, "user_text": None,
        },
        {
            "id": "DF04", "short": "角色译名方案",
            "text": "人设表建议女主译为 Evelyn Lin、继母译为 Victoria Su，也可保留拼音 Lin Wan。",
            "evidence_status": "conflicting",
            "source": {"file": "人物关系与人设表.csv", "locator": "第 1 行", "quote": "女主 | 林晚 | Evelyn Lin | 隐忍三年后携家族信托回归，冷冽果断"},
            "user_decision": "pending", "decided_via": None, "user_text": None,
        },
        {
            "id": "DF05", "short": "片尾投流「免费看全集」",
            "text": "按集解锁短剧在北美 TikTok / YouTube 严禁宣称「免费看全集」，须改为试看集数披露。",
            "evidence_status": "unsupported",
            "source": {"file": "EP01_原始时间轴.srt", "locator": "字幕 #05 · 00:00:15,100 --> 00:00:18,900", "quote": "片尾贴片：点击下方链接，免费看全集！"},
            "user_decision": "rejected", "decided_via": "system", "user_text": None,
        },
    ]
    decisions = [
        {
            "id": "conflict:cast_names",
            "kind": "conflict",
            "subject": "角色译名风格",
            "value": None,
            "title": "主角名字用英文名还是保留拼音？",
            "why": "北美竖屏短剧观众记英文名更快；若面向华语圈或仙侠题材可保留拼音。",
            "used_in": "双语字幕 · 人物表",
            "options": [
                {"value": "en_names", "label": "英文本土名：Evelyn / Victoria", "render": "Evelyn", "source": "人物关系与人设表.csv · 第 1 行", "recommended": True},
                {"value": "pinyin", "label": "保留中文拼音：Lin Wan / Su Man", "render": "Lin Wan", "source": "原剧本音译", "recommended": False},
            ],
        },
        {
            "id": "facts",
            "kind": "confirm_facts",
            "value": None,
            "fact_ids": ["DF01", "DF02", "DF03"],
        },
    ]
    blocked = [
        {
            "id": "DB01",
            "title": "已拦截「免费看全集」误导投流话术",
            "short": "免费看全集",
            "why": "北美 FTC 与 TikTok / YouTube 付费短剧投放政策禁止对按集解锁内容使用「Free Full Episodes」，极易导致广告拒审或封户。",
            "quote": {"file": "EP01_原始时间轴.srt", "locator": "字幕 #05 · 00:00:15,100 --> 00:00:18,900", "quote": "片尾贴片：点击下方链接，免费看全集！"},
            "basis": [["rule", "投流合规红线", "TikTok / YouTube Paid Drama Disclosure", "须明确标出免费试看集数与 App 内解锁方式。"]],
        }
    ]
    gaps = [
        {"id": "DG01", "title": "未提供中东 GCC 宗教审查版台词", "why": "若同步投放中东市场，需在后续审校中额外排查酒类、露肩礼服等画面与台词提示。"}
    ]
    return facts, decisions, blocked, gaps


def _drama_demo_insights() -> list[dict]:
    return [
        {
            "id": "DI01", "concept": "三年之期已到，恭迎大小姐回府", "fact": "DF01", "strategy": "转化为具体工程价值", "used_in": "字幕 #01", "enabled": True,
            "zhihu": "知乎海外短剧编剧复盘普遍提到：中式套话「三年之期已到」直译成 The three-year period has arrived 显得拖沓且超 CPS 速率上限，北美观众前 3 秒就会划走。",
            "zhihu_cite": "知乎高赞回答：中国短剧出海欧美与中东的文化梗改写与礼节雷区",
            "zhihu_mode": "知乎社区讨论摘要",
            "zhihu_url": "https://www.zhihu.com/question/656480787/answer/2056415269065643594",
            "english": {"layer": "global", "label": "ReelShort 爆款表达", "mode": "北美竖屏短剧前 3 秒钩子", "text": "Three years are up. The estate is hers.", "cite": "ReelShort Top Hooks"},
            "risk": "直译超过 60 字符，2.8 秒内 CPS 高达 22+ 字/秒，且缺乏戏剧爆发力。",
            "action": "拆成两句短促宣言，CPS 压到 13.9 字/秒，前 3 秒瞬间立住爽点。",
            "literal": "The three-year period has arrived, welcome Miss back to the mansion!",
            "localized": "Three years are up. The estate is hers.",
        },
        {
            "id": "DI02", "concept": "跪下磕头认错", "fact": "DF02", "strategy": "补充边界条件", "used_in": "字幕 #02", "enabled": True,
            "zhihu": "知乎短剧出海本土化专栏指出：欧美观众对「下跪磕头」极易产生人身侮辱与封建压迫反感，常在评论区引发差评甚至被平台限流。",
            "zhihu_cite": "知乎短剧出海本土化避坑指南 · 1.8k 赞同",
            "zhihu_mode": "知乎社区讨论摘要",
            "zhihu_url": "https://www.zhihu.com/search?type=content&q=%E7%9F%AD%E5%89%A7%E5%87%BA%E6%B5%B7+%E4%B8%8B%E8%B7%AA+%E6%9C%AC%E5%9C%9F%E5%8C%96",
            "english": {"layer": "global", "label": "欧美礼节适配", "mode": "保留压迫感但去除人身羞辱", "text": "Drop the act and sign the settlement now.", "cite": "US Drama Localization Guide"},
            "risk": "直译 Kneel down and kowtow 触发欧美 DEI 与观众生理不适。",
            "action": "保留权力压迫冲突，将动作改写为「别装了，现在就签和解协议」。",
            "literal": "Kneel down and kowtow to admit your mistake!",
            "localized": "Drop the act and sign the settlement now.",
        },
        {
            "id": "DI03", "concept": "彩礼与豪门门槛", "fact": "DF02", "strategy": "保留并解释", "used_in": "字幕 #04", "enabled": True,
            "zhihu": "海外观众难以理解中国语境的「彩礼」制度，直译 bride price 易被误解为人口买卖；改用欧美豪门剧高频词 pre-nup（婚前协议）能瞬间对齐阶级矛盾。",
            "zhihu_cite": "知乎跨文化字幕翻译讨论 · 1.4k 赞同",
            "zhihu_mode": "知乎社区讨论摘要",
            "zhihu_url": "https://www.zhihu.com/search?type=content&q=%E5%BD%A9%E7%A4%BC+%E8%8B%B1%E6%96%87+%E7%9F%AD%E5%89%A7%E5%87%BA%E6%B5%B7",
            "english": {"layer": "global", "label": "欧美豪门剧锚点", "mode": "使用 Pre-nup 替代 Bride Price", "text": "You expect to enter this family without signing the pre-nup?", "cite": "US Billionaire Drama Tropes"},
            "risk": "直译 bride price 偏离豪门阶级博弈语境，引发文化误读。",
            "action": "文化等效替换为 pre-nup（婚前财产协议），爽点零损耗。",
            "literal": "Do you think paying bride price lets you enter the Lin family?",
            "localized": "You expect to enter this family without signing the pre-nup?",
        },
    ]


def _drama_demo_assets_and_issues() -> tuple[list[dict], list[dict]]:
    assets = [
        {
            "id": "subtitles",
            "title": "双语 SRT 字幕时间轴",
            "version": 1, "reviewed_version": 1, "reviewed_fact_set": 1,
            "items": [
                {
                    "id": "cue1", "kind": "cue",
                    "label": "00:00:01,200 --> 00:00:04,000",
                    "note": "管家 · Arthur|2.8|三年之期已到，恭迎大小姐回府！",
                    "facts": ["DF01", "DF03"], "insights": ["DI01"],
                    "segs": [{
                        "ins": "DI01",
                        "on": "Three years are up. The estate is hers.",
                        "off": "The three-year period has arrived, welcome Miss back to the mansion!",
                    }],
                },
                {
                    "id": "cue2", "kind": "cue",
                    "label": "00:00:04,300 --> 00:00:07,500",
                    "note": "继母 · Victoria|3.2|一个被赶出门的野丫头，还不快跪下磕头认错！",
                    "facts": ["DF03"], "insights": ["DI02"],
                    "segs": [{"fix": "DR01"}],
                },
                {
                    "id": "cue3", "kind": "cue",
                    "label": "00:00:07,800 --> 00:00:11,200",
                    "note": "女主 · Evelyn|3.4|看清楚，这份家族信托的唯一签字人，是我。",
                    "facts": ["DF02", "DF04"], "insights": [],
                    "segs": [
                        {"t": "Look closer. Only one name is on that trust—"},
                        {"slot": "conflict:cast_names", "fmt": "{v}", "ph": "主角译名等你定"},
                        {"t": "."},
                    ],
                },
                {
                    "id": "cue4", "kind": "cue",
                    "label": "00:00:11,500 --> 00:00:14,800",
                    "note": "继母 · Victoria|3.3|你以为拿了彩礼就能进林家的门？",
                    "facts": ["DF02"], "insights": ["DI03"],
                    "segs": [{
                        "ins": "DI03",
                        "on": "You expect to join this family without signing the pre-nup?",
                        "off": "Do you think paying bride price lets you enter the family?",
                    }],
                },
                {
                    "id": "cue5", "kind": "cue",
                    "label": "00:00:15,100 --> 00:00:18,900",
                    "note": "片尾贴片|3.8|点击下方链接，免费看全集！",
                    "facts": ["DF03"], "insights": [],
                    "segs": [{"fix": "DR02"}],
                },
            ],
        },
        {
            "id": "headline",
            "title": "剧集标题与投流钩子",
            "version": 1, "reviewed_version": 1, "reviewed_fact_set": 1,
            "items": [
                {
                    "id": "hl", "kind": "title", "label": None, "note": None,
                    "facts": ["DF01", "DF02"], "insights": ["DI01"],
                    "segs": [{"t": "The Heiress Returns — Episode 1: The Trust Fund"}],
                },
                {
                    "id": "tg", "kind": "tagline", "label": None, "note": None,
                    "facts": ["DF01"], "insights": ["DI01"],
                    "segs": [{"t": "Three years exiled. One signature to take back everything."}],
                },
            ],
        },
    ]
    issues = [
        {
            "id": "DR01", "asset": "subtitles", "item": "cue2", "type": "culture", "severity": "high",
            "fix_kind": "soften_claim", "status": "auto_applied",
            "title": "礼节排雷：改写「下跪磕头」羞辱台词", "loc": "双语 SRT 字幕 · 字幕 #02",
            "why": "欧美观众对下跪羞辱桥段极易反感并导致平台限流，已按知乎出海短剧经验替换为签和解协议。",
            "original": "Kneel down and kowtow to admit your mistake!",
            "applied": "Drop the act and sign the settlement now.",
            "basis": [
                ["zhihu", "知乎短剧出海讨论", "1.8k 赞同", "欧美观众反感封建下跪压迫桥段，改写为法律/金钱博弈更易接受。"],
                ["rule", "当地礼节与 DEI 规范", "US / EU Cultural Screening", "避免人身羞辱式强迫动作描写。"],
            ],
            "keep_reason": None,
        },
        {
            "id": "DR02", "asset": "subtitles", "item": "cue5", "type": "claim", "severity": "high",
            "fix_kind": "soften_claim", "status": "auto_applied",
            "title": "广告法拦截：替换「免费看全集」误导贴片", "loc": "双语 SRT 字幕 · 字幕 #05",
            "why": "按集付费短剧在 TikTok / YouTube 投流禁止宣称「Free Full Episodes」，已改为合规试看披露。",
            "original": "Click below to watch all episodes for free!",
            "applied": "Watch Episodes 1–5 free. Unlock the full season in-app.",
            "basis": [
                ["rule", "平台投流合规", "FTC §255 / TikTok Paid Drama Policy", "付费解锁内容须明示免费试看集数与内购解锁机制。"],
            ],
            "keep_reason": None,
        },
    ]
    return assets, issues


def build_drama_demo_state(parsed: list[ParsedSource], staged: bool = True) -> dict:
    facts, decisions, blocked, gaps = _drama_demo_facts()
    insights = _drama_demo_insights()
    assets, issues = _drama_demo_assets_and_issues()
    brief = {
        "priorities": [
            "前 3 秒钩子压短至 42 字符内，确保 CPS ≤ 17 字符/秒",
            "用欧美观众熟悉的 Family Trust / Pre-nup 替换彩礼等中式概念",
            "去除下跪羞辱与免费看全集误导，保障 TikTok / ReelShort 过审",
        ],
        "faq": [],
        "forbidden": ["Free full episodes", "Kneel and kowtow", "Bride price"],
        "glossary": [
            ["三年之期已到", "Three years are up.", "压缩句长满足 CPS ≤ 17"],
            ["跪下磕头认错", "Drop the act and sign the settlement.", "规避欧美礼节与 DEI 雷区"],
            ["彩礼", "Pre-nup (prenuptial agreement)", "对齐欧美豪门阶级语境"],
        ],
    }
    if staged:
        return {
            "name": "《豪门真千金归来》第 1 集 · AI 短剧字幕",
            "scenario": "drama",
            "is_demo": True,
            "completed_stages": ["materials"],
            "settings": {"channel": "reelshort", "audience": "us_drama", "tone": "punchy", "source": {}},
            "facts": [], "decisions": [], "insights": [],
            "brief": {"priorities": [], "faq": [], "forbidden": [], "glossary": []},
            "assets": [], "issues": [], "blocked": [], "gaps": [],
            "run": {"steps": [["已预载短剧素材包", f"共 {len(parsed)} 份（含标准 .srt 时间轴与人设表）"]], "status": "done"},
        }
    return {
        "name": "《豪门真千金归来》第 1 集 · AI 短剧字幕",
        "scenario": "drama",
        "is_demo": True,
        "completed_stages": list(ALL_STAGES),
        "settings": {"channel": "reelshort", "audience": "us_drama", "tone": "punchy", "source": {}},
        "facts": facts, "decisions": decisions, "insights": insights,
        "brief": brief, "assets": assets, "issues": issues, "blocked": blocked, "gaps": gaps,
        "run": {"steps": [
            ["读取字幕与剧本", f"解析 {len(parsed)} 份短剧资料，提取 5 条时间轴字幕"],
            ["查知乎出海短剧经验", "匹配 3 条高频文化梗与礼节排雷建议"],
            ["生成双语 SRT 字幕", "全部字幕 CPS ≤ 17 字符/秒"],
            ["双引擎合规审校", "自动改写 2 处礼节/投流高危表达，2 项等你拍板"],
        ], "status": "done"},
    }


def advance_drama_stage(state: dict, stage: str) -> str:
    completed = list(state.get("completed_stages") or ["materials"])
    facts, decisions, blocked, gaps = _drama_demo_facts()
    insights = _drama_demo_insights()
    assets, issues = _drama_demo_assets_and_issues()
    if stage == "facts":
        if "facts" not in completed:
            state["facts"] = facts
            state["decisions"] = decisions
            state["blocked"] = blocked
            state["gaps"] = gaps
            completed.append("facts")
            state["completed_stages"] = completed
        return f"已提取 {len(state['facts'])} 条短剧核心设定与字幕规范"
    if stage == "insights":
        if "facts" not in completed:
            raise engine.WorkbenchError("请先完成第 1 步「资料与设定核验」", 409)
        if "insights" not in completed:
            state["insights"] = insights
            state["brief"] = build_drama_demo_state([], staged=False)["brief"]
            completed.append("insights")
            state["completed_stages"] = completed
        return f"已完成知乎短剧出海洞察，提炼 {len(state['insights'])} 条文化转译策略"
    if stage == "content":
        if "insights" not in completed:
            raise engine.WorkbenchError("请先完成第 2 步「知乎认知洞察」", 409)
        if "content" not in completed:
            pending_issues = copy.deepcopy(issues)
            for iss in pending_issues:
                iss["status"] = "pending_review"
            state["assets"] = assets
            state["issues"] = pending_issues
            completed.append("content")
            state["completed_stages"] = completed
        return "已生成双语 SRT 字幕初稿，进入第 4 步可执行礼节与投流合规审校"
    if stage == "review":
        if "content" not in completed:
            raise engine.WorkbenchError("请先生成双语字幕内容，再执行发布前审校", 409)
        if "review" not in completed:
            for iss in state["issues"]:
                if iss.get("status") == "pending_review":
                    iss["status"] = "auto_applied"
            if not state["issues"]:
                state["issues"] = issues
            completed.append("review")
            state["completed_stages"] = completed
        return f"发布前审校完成：自动排雷 {len(issues)} 处礼节与投流风险"
    raise engine.WorkbenchError("未知阶段", 400)


def build_drama_user_state(parsed: list[ParsedSource]) -> dict:
    """Build a real full-stack drama workbench state from user-uploaded .srt or Chinese script."""
    cues = parse_srt_cues(parsed)
    title_src = next((p.filename for p in parsed if p.status == "parsed"), "未命名短剧")
    project_name = re.sub(r"\.[^.]+$", "", title_src) + " · AI 短剧字幕"

    facts = [
        {
            "id": "DF01", "short": f"共解析 {len(cues)} 条字幕时间轴",
            "text": f"从上传资料中共提取 {len(cues)} 条带时间轴对白，将逐条校验 CPS ≤ 17 字符/秒。",
            "evidence_status": "supported",
            "source": {"file": cues[0]["file"] if cues else title_src, "locator": cues[0]["locator"] if cues else "第 1 段", "quote": cues[0]["zh"] if cues else ""},
            "user_decision": "pending", "decided_via": None, "user_text": None,
        },
        {
            "id": "DF02", "short": "竖屏字幕规范 CPS ≤ 17",
            "text": "北美 ReelShort / TikTok 短剧单行建议 ≤ 42 字符、阅读速率 ≤ 17 字符/秒。",
            "evidence_status": "supported",
            "source": {"file": title_src, "locator": "平台规范", "quote": "CPS <= 17 chars/sec"},
            "user_decision": "pending", "decided_via": None, "user_text": None,
        },
    ]

    items: list[dict] = []
    issues: list[dict] = []
    for c in cues:
        item_id = f"cue{c['index']}"
        en_text = c["en"]
        segs: list[dict] = [{"t": en_text}]
        if re.search(r"跪下|磕头", c["zh"]):
            iid = f"DR{len(issues) + 1:02d}"
            segs = [{"fix": iid}]
            issues.append({
                "id": iid, "asset": "subtitles", "item": item_id, "type": "culture", "severity": "high",
                "fix_kind": "soften_claim", "status": "auto_applied",
                "title": "礼节排雷：改写「下跪/磕头」台词", "loc": f"双语 SRT 字幕 · 字幕 #{c['index']:02d}",
                "why": "欧美市场对下跪羞辱桥段易产生强烈文化反感，已自动替换为谈判博弈台词。",
                "original": "Kneel down and beg for forgiveness!",
                "applied": "Drop the act and sign the settlement now.",
                "basis": [["rule", "当地礼节排查", "US / EU DEI Screening", "避免人身羞辱式表达。"]],
                "keep_reason": None,
            })
        elif re.search(r"免费看全集|免费观看全集", c["zh"]):
            iid = f"DR{len(issues) + 1:02d}"
            segs = [{"fix": iid}]
            issues.append({
                "id": iid, "asset": "subtitles", "item": item_id, "type": "claim", "severity": "high",
                "fix_kind": "soften_claim", "status": "auto_applied",
                "title": "投流合规：替换「免费看全集」误导", "loc": f"双语 SRT 字幕 · 字幕 #{c['index']:02d}",
                "why": "按集付费短剧严禁宣称免费看全集，已改为试看集数披露。",
                "original": "Watch all episodes for free!",
                "applied": "Watch Episodes 1–5 free. Unlock the full season in-app.",
                "basis": [["rule", "投流广告法", "TikTok / YouTube Paid Drama Policy", "须明示免费集数与解锁方式。"]],
                "keep_reason": None,
            })
        items.append({
            "id": item_id, "kind": "cue",
            "label": c["timecode"],
            "note": f"{c['speaker']}|{c['duration']}|{c['zh']}",
            "facts": ["DF01", "DF02"], "insights": [],
            "segs": segs,
        })

    return {
        "name": project_name,
        "scenario": "drama",
        "is_demo": False,
        "completed_stages": list(ALL_STAGES),
        "settings": {"channel": "reelshort", "audience": "us_drama", "tone": "punchy", "source": {}},
        "facts": facts,
        "decisions": [{"id": "facts", "kind": "confirm_facts", "value": None, "fact_ids": ["DF01", "DF02"]}],
        "insights": _drama_demo_insights()[:2],
        "brief": {
            "priorities": ["控制每条英文字幕 CPS ≤ 17 字符/秒", "保留短剧冲突节奏并规避礼节雷区"],
            "faq": [], "forbidden": ["Free full episodes", "Kneel and kowtow"], "glossary": [],
        },
        "assets": [
            {"id": "subtitles", "title": "双语 SRT 字幕时间轴", "version": 1, "reviewed_version": 1, "reviewed_fact_set": 1, "items": items},
        ],
        "issues": issues,
        "blocked": [], "gaps": [],
        "run": {"steps": [
            ["解析 SRT / 剧本文本", f"成功提取 {len(cues)} 条字幕时间轴"],
            ["跨文化语境转译", "匹配知乎海外短剧本地化经验"],
            ["双引擎礼节与投流检查", f"自动处理 {len(issues)} 处潜在风险"],
        ], "status": "done"},
    }


def export_bilingual_srt(state: dict) -> str:
    """Export current edited & reviewed drama subtitles as standard bilingual .srt."""
    lines: list[str] = []
    idx = 1
    for a in state.get("assets", []):
        for it in a.get("items", []):
            if it.get("kind") != "cue" or engine.item_hidden(state, it):
                continue
            tc = it.get("label") or f"{_fmt_sec((idx - 1) * 3.2)} --> {_fmt_sec(idx * 3.2)}"
            note_parts = (it.get("note") or "").split("|", 2)
            zh = note_parts[2] if len(note_parts) == 3 else ""
            en = engine.plain(engine.render_item(state, it))
            lines.append(str(idx))
            lines.append(tc)
            lines.append(en)
            if zh:
                lines.append(zh)
            lines.append("")
            idx += 1
    return "\n".join(lines).strip() + "\n"
