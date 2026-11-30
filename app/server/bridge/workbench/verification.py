"""Deterministic checks for measurable product claims and planned capabilities."""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass
from decimal import Decimal

_UNITS = {
    "layer": ("层", "layer", "layers"),
    "h": ("小时", "h", "hr", "hrs", "hour", "hours"),
    "day": ("天", "日", "day", "days"),
    "min": ("分钟", "min", "mins", "minute", "minutes"),
    "g": ("克", "g", "gram", "grams"),
    "kg": ("千克", "公斤", "kg"),
    "mm": ("毫米", "mm"),
    "cm": ("厘米", "cm"),
    "in": ("英寸", "inch", "inches", "in"),
    "m": ("米", "meter", "meters", "metre", "metres", "m"),
    "atm": ("atm",),
    "mah": ("mah", "毫安时"),
    "mw": ("mw", "毫瓦"),
    "w": ("w", "瓦"),
    "v": ("v", "伏"),
    "wh": ("wh", "瓦时"),
    "%": ("%", "percent"),
    "size": ("号指围", "号指圈", "号尺寸"),
}
_UNIT = {name: canonical for canonical, names in _UNITS.items() for name in names}
_UNIT_RE = "|".join(map(re.escape, sorted(_UNIT, key=len, reverse=True)))
_WORDS = dict(zip("zero one two three four five six seven eight nine ten eleven twelve".split(), range(13)))
_NUMBER_RE = re.compile(
    rf"(?<![a-z0-9.])(?P<number>\d+(?:\.\d+)?|{'|'.join(_WORDS)}(?=[\s-]+(?:{_UNIT_RE})(?![a-z])))"
    rf"(?:(?:\s*[-‐‑–]\s*|\s*)(?P<unit>{_UNIT_RE})(?![a-z]))?(?![a-z0-9]|\.\d)",
    re.I,
)
_SIZE_RE = re.compile(r"\bsize[- ]+(\d+(?:\.\d+)?)\b", re.I)
_CONDITIONS = (
    (re.compile(r"设计目标|目标值|\bdesign target\b|\btarget(?:ed)?\b", re.I), "设计目标"),
    (re.compile(r"浅水|shallow water|swimming pool|泳池", re.I), "浅水场景"),
)
_RUNTIME = re.compile(r"续航|battery life|runtime|battery lasts|battery duration", re.I)
_COMPETITOR = re.compile(r"竞品|同类|同级|其他品牌|参考品牌|竞对|competitor|comparable product", re.I)
_UNMEASURED = re.compile(r"实测中|待(?:实验室)?测试|未实测|待实测|未发布|尚未|不(?:得|能)承诺|testing in progress|not (?:yet )?(?:tested|measured)|pending verification", re.I)
_FUTURE = re.compile(r"计划|尚未上线|待上线|后续 OTA|planned|not yet|roadmap|future|post[- ]launch|not (?:currently )?available", re.I)
_FEATURES = (("apple health",), ("睡眠分析", "sleep analysis"), ("双向同步", "two-way sync", "bidirectional sync"))


@dataclass(frozen=True)
class Quantity:
    value: Decimal
    unit: str
    start: int
    end: int


def quantities(text: str) -> list[Quantity]:
    chars = [unicodedata.normalize("NFKC", char) for char in text]
    normalized = "".join(chars)
    offsets = [index for index, part in enumerate(chars) for _ in part]
    size_spans = {m.start(1): m for m in _SIZE_RE.finditer(normalized)}
    result = []
    for match in _NUMBER_RE.finditer(normalized):
        value = match["number"].lower()
        number = Decimal(_WORDS[value]) if value in _WORDS else Decimal(value)
        size = size_spans.get(match.start())
        unit = "size" if size else _UNIT.get((match["unit"] or "").lower(), "")
        if size or unit or value[0].isdigit():
            start = size.start() if size else match.start()
            result.append(Quantity(number, unit, offsets[start], offsets[match.end() - 1] + 1))
    return result


def fact_matches_quote(statement: str, quote: str) -> bool:
    values = {(q.value, q.unit) for q in quantities(quote)}
    return all((q.value, q.unit) in values for q in quantities(statement))


def _details(facts: list[dict]) -> str:
    return "；".join(
        f"{f['source']['file']} · {f['source']['locator']}：「{f['source']['quote']}」"
        for f in facts[:3] if f.get("source")
    )


def _supports_quantity(text: str, quantity: Quantity, facts: list[dict]) -> bool:
    for fact in facts:
        if fact.get("evidence_status") not in {"supported", "needs_confirmation", "conflicting"}:
            continue
        quote = fact.get("source", {}).get("quote", "")
        if not quote or _COMPETITOR.search(quote) or _UNMEASURED.search(quote):
            continue
        if _RUNTIME.search(text) and quantity.unit in {"h", "day", "min"} and not _RUNTIME.search(quote):
            continue
        if any(pattern.search(quote) and not pattern.search(text) for pattern, _ in _CONDITIONS):
            continue
        values = quantities(quote)
        sizes = {q.value for q in values if q.unit == "size"}
        if quantity.unit in {"g", "kg"} and sizes - {q.value for q in quantities(text) if q.unit == "size"}:
            continue
        if any((q.value, q.unit) == (quantity.value, quantity.unit) for q in values):
            return True
    return False


def claim_problems(text: str, cited: list[dict], roadmap: list[dict], label: str = "") -> list[dict]:
    """Find unsupported claims in a single item, reporting spans in the original text."""
    checked = f"{label} {text}".strip()
    for fact in roadmap:
        source = f"{fact.get('text', '')} {fact.get('source', {}).get('quote', '')}".lower()
        for terms in _FEATURES:
            if any(term in source for term in terms) and any(term in checked.lower() for term in terms) and not _FUTURE.search(checked):
                return [{"term": text, "why": "资料显示这项功能仍在计划中。" + _details([fact]), "category": "roadmap"}]
    # A leading version/product token attached to letters is excluded by the tokenizer.
    # Conflict slots are placeholders until the editor has selected a source.
    cleaned = re.sub(r"\{\{[A-Za-z0-9_]+\}\}", lambda m: " " * len(m[0]), text)
    findings = []
    for q in quantities(cleaned):
        if not _supports_quantity(checked, q, cited):
            detail = _details(cited)
            findings.append({"term": text[q.start:q.end],
                             "why": "这项数值、单位或适用条件未得到该句所引资料的支持。" + detail,
                             "category": "quantity"})
    return findings
