import { isPlaceholder } from "../adaptation/model";
import { contains, type Draft } from "./model";

export type Echo = { phrase: string; from: number; to: number; kind?: "en" | "cn" | "num" };

const common = new Set(
  "a an the this that those these what who how where when which he she they you i me him her it we them our his your my its us their to of at with by and or but for is am was were are be do did does have has had just now then so not will can would if please here there no yes very like get got want go let look come tell say know see going i'm you're it's don't".split(
    " "
  )
);

const cnStop = new Set([
  "我们", "你们", "他们", "她们", "自己", "什么", "怎么", "为什么", "不是", "没有", "不要", "不能",
  "可以", "已经", "现在", "刚才", "以后", "今天", "明天", "这里", "那里", "这样", "那样", "一个",
  "一下", "一点", "知道", "觉得", "以为", "如果", "但是", "因为", "所以", "还是", "或者", "就是",
  "真的", "根本", "直接", "马上", "立刻", "赶紧", "回来", "出去", "进去", "过来", "过去", "说话",
  "看看", "听见", "告诉", "答应", "愿意", "需要", "应该", "必须", "其实", "本来", "居然", "竟然",
]);

function phrases(text: string): Set<string> {
  const out = new Set<string>();
  if (isPlaceholder(text)) return out;
  for (const part of text.normalize("NFKC").toLowerCase().split(/[^\sa-z0-9'-]/)) {
    const words = part.split(/[\s-]+/).filter(Boolean);
    for (let j = 0; j < words.length; j++) {
      for (let n = 2; n <= 4 && n <= words.length - j; n++) {
        const span = words.slice(j, j + n);
        if (common.has(span.at(-1)!) || !span.some((w) => w.length >= 3 && !common.has(w))) continue;
        const term = span.join(" ");
        if (term.length <= 48) out.add(term);
      }
    }
  }
  return out;
}

/** Extract meaningful 2-3 char Chinese recurring terms/props from a source cue. */
function cnTerms(text: string): Set<string> {
  const out = new Set<string>();
  // Strip optional speaker prefix like "林晚　..." or "继母：..."
  const clean = text.replace(/^[\u4e00-\u9fff]{1,4}[\u3000\s:：]/, "");
  for (const seg of clean.split(/[^\u4e00-\u9fff]+/)) {
    if (seg.length < 2) continue;
    for (let n = 3; n >= 2; n--) {
      for (let j = 0; j + n <= seg.length; j++) {
        const term = seg.slice(j, j + n);
        if (cnStop.has(term)) continue;
        if (/^[的了在是我你他她它这那就有都不把被让给和跟对从向到说看去来]$/.test(term[0])) continue;
        if (/^[的了呢吗吧啊呀哦哈嘛啦着过]$/.test(term.at(-1)!)) continue;
        out.add(term);
      }
    }
  }
  return out;
}

/** Extract numeric + unit tokens across CN/EN text to catch inconsistent figures/promises. */
function numericTokens(text: string): Set<string> {
  const out = new Set<string>();
  const matches =
    text.match(
      /(?:\$|¥|€|£)?\d+(?:[.,]\d+)?\s*(?:million|billion|thousand|k|m|b|%|hours?|hrs?|days?|years?|episodes?|集|万|亿|年|小时|天|元|美元)/gi
    ) ?? [];
  for (const m of matches) {
    out.add(m.trim().toLowerCase().replace(/\s+/g, " "));
  }
  return out;
}

export function echoes(d: Draft, i: number): Echo[] {
  if (d.demo) return [];
  const candidates = phrases(d.beats[i].literal || d.beats[i].target);
  if (!candidates.size) return [];
  const pairs: Echo[] = [];
  d.beats.forEach((b, j) => {
    if (i === j) return;
    const ref = b.literal || b.target;
    if (!ref) return;
    for (const phrase of phrases(ref)) {
      if (candidates.has(phrase)) {
        pairs.push({ phrase, from: Math.min(i, j), to: Math.max(i, j), kind: "en" });
      }
    }
  });
  return pairs
    .sort((a, b) => b.phrase.length - a.phrase.length || b.to - b.from - (a.to - a.from))
    .filter((pair, k, all) => k === all.findIndex((x) => x.from === pair.from && x.to === pair.to));
}

export function cnEchoes(d: Draft, i: number): Echo[] {
  if (d.demo) return [];
  const mine = cnTerms(d.beats[i].source);
  if (!mine.size) return [];
  const pairs: Echo[] = [];
  d.beats.forEach((b, j) => {
    if (i === j || !b.source) return;
    const other = cnTerms(b.source);
    let best = "";
    for (const term of mine) {
      if (other.has(term) && term.length > best.length) best = term;
    }
    if (best) pairs.push({ phrase: best, from: Math.min(i, j), to: Math.max(i, j), kind: "cn" });
  });
  return pairs
    .sort((a, b) => b.phrase.length - a.phrase.length || b.to - b.from - (a.to - a.from))
    .filter((pair, k, all) => k === all.findIndex((x) => x.from === pair.from && x.to === pair.to));
}

export function numericEchoes(d: Draft, i: number): Echo[] {
  if (d.demo) return [];
  const mine = numericTokens(d.beats[i].source + " " + d.beats[i].target + " " + d.beats[i].literal);
  if (!mine.size) return [];
  const pairs: Echo[] = [];
  d.beats.forEach((b, j) => {
    if (i === j) return;
    const other = numericTokens(b.source + " " + b.target + " " + b.literal);
    for (const tok of mine) {
      if (other.has(tok)) {
        pairs.push({ phrase: tok, from: Math.min(i, j), to: Math.max(i, j), kind: "num" });
        break;
      }
    }
  });
  return pairs.filter((pair, k, all) => k === all.findIndex((x) => x.from === pair.from && x.to === pair.to));
}

export function echoCheck(d: Draft, { from, to, phrase, kind }: Echo): string {
  if (kind === "cn") {
    // When two Chinese lines share a core prop/motif, verify both have non-empty English lines and flag if one was rewritten without reviewing the other.
    const a = d.beats[from];
    const b = d.beats[to];
    if (!a?.target || !b?.target) return "";
    const aChanged = Boolean(a.literal && a.target !== a.literal);
    const bChanged = Boolean(b.literal && b.target !== b.literal);
    if (aChanged !== bChanged) {
      const edited = aChanged ? from : to;
      const peer = aChanged ? to : from;
      return `第 ${edited + 1} 句涉及中文伏笔词「${phrase}」且已修改，请同步复核第 ${peer + 1} 句是否仍能前后呼应。`;
    }
    return "";
  }
  if (kind === "num") {
    const a = d.beats[from]?.target || "";
    const b = d.beats[to]?.target || "";
    const numOnly = phrase.match(/\d+(?:[.,]\d+)?/)?.[0];
    if (!numOnly || !a || !b) return "";
    const hasA = a.includes(numOnly);
    const hasB = b.includes(numOnly);
    if (hasA !== hasB) {
      const missing = hasA ? to : from;
      const kept = hasA ? from : to;
      return `第 ${missing + 1} 句缺少数值「${numOnly}」，但第 ${kept + 1} 句仍保留。请核对金额/数量设定是否一致。`;
    }
    return "";
  }
  const used = (idx: number) => contains(d.beats[idx].target, phrase);
  if (used(from) && used(to)) return "";
  const missing = used(from) ? to : from;
  if (!used(from) && !used(to)) return "两处都改掉了 “" + phrase + "”。请确认新的说法还能前后呼应。";
  return (
    "第 " +
    (missing + 1) +
    " 句删去了 “" +
    phrase +
    "”，第 " +
    ((missing === from ? to : from) + 1) +
    " 句仍在用。换了说法，观众还认得出吗？"
  );
}

/** Deterministic pacing condensation for custom SRT lines exceeding CPS budget. */
export function condenseEnglishLine(text: string): string {
  if (!text.trim()) return text;
  return text
    .replace(/\b(?:actually|basically|literally|honestly|just want to|really want to|in fact|you know,?\s*)\b/gi, "")
    .replace(/\bI am going to\b/gi, "I'll")
    .replace(/\bdo not\b/gi, "don't")
    .replace(/\bcannot\b/gi, "can't")
    .replace(/\bwill not\b/gi, "won't")
    .replace(/\bthat is\b/gi, "that's")
    .replace(/\bit is\b/gi, "it's")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,!.?])/g, "$1")
    .trim();
}
