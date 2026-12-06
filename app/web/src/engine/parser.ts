import { LANG_META, type LangKey, type PlatformKey, type ScenarioKey } from "../mock/store";
import { IDIOM_PROVERB_CORPUS, scanWithKnowledgeBase } from "./knowledgeBase";
import type {
  AdLawFinding,
  CulturalFinding,
  DramaCue,
  FactItem,
  MarketKey,
  ProductAdCopy,
} from "../mock/store";
import { MARKET_META } from "../mock/store";

export interface UploadedFilePayload {
  name: string;
  size: string;
  type: string;
  content: string;
  status?: "parsed" | "unsupported" | "failed";
  note?: string;
  bytes?: number;
  role?: "evidence" | "draft";
  category?: string;
}

// Clean natural English translation rules (zero ugly [Localized Draft] prefixes)
const SENTENCE_RULES: [RegExp, string][] = [
  [/三年之期已到.*回府/, "Three years are up. The estate is hers again."],
  [/三年之期已到.*金丹/, "Three years are up—you've finally reached Golden Core."],
  [/三年之期已到.*签字/, "Three years are up. Sign the buyout agreement tonight."],
  [/跪下磕头认错/, "Drop the act and sign the settlement right now."],
  [/家族信托.*唯一签字人/, "Look closer. Only one name is on that trust—mine."],
  [/家族信托归我/, "This family trust belongs to me now."],
  [/彩礼.*进.*门/, "You expect to join this family without signing the pre-nup?"],
  [/庄园归我管.*搬出去/, "This estate is mine now. You have ten minutes to leave."],
  [/免费看全集/, "Watch Episodes 1–5 free. Unlock the full season in-app."],
  [/欢迎各位来到.*晚宴/, "Welcome everyone to tonight's corporate gala."],
  [/举起香槟庆祝/, "Raise your glasses to celebrate tonight's milestone."],
  [/晚宴露肩礼服/, "She steps into the grand hall in a striking evening gown."],
  [/顶级红酒.*敬酒/, "Pour a glass—I'm making a toast to the chairman."],
  [/入内门.*旧账.*清算/, "Now that I'm in the inner sect, it's time to settle old scores."],
  [/宗门大比.*擂台/, "Hold on. Sect rules stand—settle this in tomorrow's tournament."],
  [/明日擂台.*真正.*实力/, "Tomorrow's arena will show everyone what I can truly do."],
  // Product / Spec rules
  [/2%\s*植物胜肽.*玻尿酸/, "2% plant peptides + hyaluronic acid, fragrance-free & alcohol-free"],
  [/28\s*天.*保湿提亮/, "28-day user-tested hydration and visibly brighter tone"],
  [/26g.*钛合金/, "26g featherweight titanium memory frame"],
  [/IP68.*防水.*32GB/, "IP68 swim-ready waterproofing with built-in 32GB offline storage"],
  [/10\s*小时.*续航/, "Up to 10 hours lab-tested battery life with magnetic fast charge"],
  [/20\s*Bar.*180\s*秒/, "20-bar stable extraction heating cold water to 92°C in 180 seconds"],
  [/0\.8\s*lbs.*5\s*杯/, "Lightweight 360g portable body, up to 5 espressos per USB-C charge"],
  [/6\s*层.*主板.*钛合金/, "Custom 6-layer PCB housed in a Grade-5 titanium chassis"],
  [/5\s*ATM.*防水/, "5 ATM water resistance (164 ft) for daily swim tracking"],
];

export function localTranslateLine(zh: string, lang: LangKey = "en"): string {
  const clean = zh.replace(/^[-*•\d.\s]+/, "").trim();
  if (!clean) return "";
  if (!/[\u4e00-\u9fa5]/.test(clean)) return clean;

  if (lang === "en") {
    for (const [re, en] of SENTENCE_RULES) {
      if (re.test(clean)) return en;
    }
  }

  for (const entry of IDIOM_PROVERB_CORPUS) {
    if (entry.pattern.test(clean)) {
      const target = entry.localizedByLang[lang] || entry.localized;
      return target.split("/")[0].trim();
    }
  }

  // Extract ASCII/numeric specs cleanly if present
  const tokens = clean.match(/[A-Za-z0-9][A-Za-z0-9.%/-]{1,24}/g) ?? [];
  if (tokens.length > 0 && lang === "en") {
    return `${tokens.join(" · ")}`;
  }

  // Concise target-language placeholder (never triggers false 47-char CPL/CPS red alarms!)
  if (lang === "ja") return `（日本語訳待ち：${clean.slice(0, 10)}）`;
  if (lang === "ar") return `（بانتظار الترجمة العربية）`;
  if (lang === "es") return `(Pendiente de traducción)`;
  return `(Pending AI translation)`;
}

const SRT_TIMECODE_LINE_RE = /^\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}/;
const DRAMA_META_KEYS_RE = /^(剧名|片名|题材|类型|主角|角色设定|人物关系|故事背景|核心冲突|集数|世界观|禁忌|备注|目标市场|出品方|关键词)$/;

export function extractStructuredFacts(
  raw: string,
  fallbackSource: string,
  scenario: ScenarioKey = "product"
): FactItem[] {
  const normalized = raw.replace(/\r\n/g, "\n");
  const isSrtPayload = /\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}/.test(normalized);
  const lines = normalized
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !/^\d+$/.test(l) && !SRT_TIMECODE_LINE_RE.test(l) && !l.includes("-->"));

  const facts: FactItem[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const cleaned = line.replace(/^[-*•]\s*/, "").trim();
    // Never parse raw timecodes or speaker dialogue lines in SRT as key-value metadata
    if (/^\d{1,2}[:：]\d{2}/.test(cleaned)) continue;
    const kv = cleaned.match(/^([^：:]{2,14})[：:]\s*(.{3,120})$/);
    if (kv) {
      const label = kv[1].trim();
      const value = kv[2].trim();
      if (/^\d+$/.test(label)) continue;
      if (isSrtPayload || scenario === "drama") {
        // In SRT / drama scripts, only accept explicit metadata keys — never treat spoken lines ("spk0 (平静)：...") as facts!
        if (!DRAMA_META_KEYS_RE.test(label)) continue;
      }
      if (!seen.has(label) && !/^(角色|台词|注|spk\d+)/i.test(label)) {
        seen.add(label);
        facts.push({
          id: `f-${Date.now().toString(36)}-${facts.length + 1}`,
          label,
          value,
          source: fallbackSource,
          status: "pending",
        });
      }
    }
    if (facts.length >= 6) break;
  }

  if (facts.length === 0) {
    if (isSrtPayload || scenario === "drama") {
      // Lightweight non-bogus summary while AI Agent extracts deep drama facts asynchronously
      const cueCount = (normalized.match(/\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}/g) ?? []).length;
      const sampleDialogue = lines
        .filter((l) => !/^spk\d+/i.test(l) && l.length >= 4)
        .slice(0, 2)
        .join(" / ")
        .slice(0, 86);
      facts.push({
        id: `f-${Date.now().toString(36)}-srt-meta`,
        label: "SRT 字幕规模",
        value:
          cueCount > 0
            ? `已识别 ${cueCount} 条字幕时间轴${sampleDialogue ? `（首段对白：${sampleDialogue}…）` : ""}，等待 AI Agent 提取人物与核心设定`
            : sampleDialogue || "已导入剧本素材，等待 AI Agent 提取核心剧情设定",
        source: fallbackSource,
        status: "pending",
      });
    } else {
      const firstBody = lines.find((l) => l.length > 4) ?? "已导入初始资料";
      facts.push({
        id: `f-${Date.now().toString(36)}-1`,
        label: "核心内容摘要",
        value: firstBody.replace(/^[-*•]\s*/, "").slice(0, 90),
        source: fallbackSource,
        status: "pending",
      });
    }
  }

  return facts;
}

export function buildProductCopyFromRaw(name: string, market: MarketKey, raw: string, facts: FactItem[]): ProductAdCopy {
  const asciiBrand =
    (name.match(/[A-Za-z][A-Za-z0-9 ]{1,18}/)?.[0] ||
      raw.match(/[A-Za-z][A-Za-z0-9 ]{2,18}/)?.[0] ||
      "ZHIHU BRIDGE")
      .trim()
      .toUpperCase();

  // Build clean English bullets from extracted facts (skipping headings & raw Chinese)
  const bulletCandidates: string[] = [];
  for (const f of facts) {
    if (f.label === "目标市场" || f.label === "产品名称") continue;
    const translated = localTranslateLine(f.value);
    if (translated && !bulletCandidates.includes(translated)) {
      bulletCandidates.push(translated);
    }
    if (bulletCandidates.length >= 3) break;
  }

  while (bulletCandidates.length < 3) {
    const defaults = [
      "Verified specifications backed by real testing data",
      "Culturally localized messaging aligned with target market standards",
      "Compliance-checked copy ready for social ads and landing pages",
    ];
    bulletCandidates.push(defaults[bulletCandidates.length]);
  }

  const headline =
    /精华|serum|护肤|胜肽/i.test(`${name} ${raw}`)
      ? `${asciiBrand}: Gentle Peptide Hydration, Zero Irritation.`
      : /耳机|buds|声学|音频/i.test(`${name} ${raw}`)
        ? `${asciiBrand}: Open-Ear Comfort Built for Every Mile.`
        : /咖啡|espresso|brew/i.test(`${name} ${raw}`)
          ? `${asciiBrand}: Real 20-Bar Espresso, Anywhere Off the Grid.`
          : `${asciiBrand}: Engineered for Everyday Clarity.`;

  const subheadline =
    bulletCandidates[0] && bulletCandidates[1]
      ? `${bulletCandidates[0]}. ${bulletCandidates[1]}.`
      : "Clean, compliance-ready English copy localized for your target market.";

  return {
    brand: asciiBrand,
    eyebrow: `${MARKET_META[market].short} Launch Campaign`,
    headline,
    subheadline,
    bullets: bulletCandidates.slice(0, 3),
    cta: "Learn More",
    posterRatio: "portrait",
    posterTheme: "clean-light",
    posterDesign: 3,
  };
}

export interface TimecodeRange {
  startSec: number;
  endSec: number;
  durationSec: number;
}

export function parseTimecodeRange(tc: string): TimecodeRange | null {
  const m = tc.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);
  if (!m) return null;
  const startSec = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
  const endSec = Number(m[5]) * 3600 + Number(m[6]) * 60 + Number(m[7]) + Number(m[8]) / 1000;
  return {
    startSec: +startSec.toFixed(3),
    endSec: +endSec.toFixed(3),
    durationSec: +Math.max(0.2, endSec - startSec).toFixed(2),
  };
}

export interface DramaCueMetrics {
  startSec: number;
  endSec: number;
  durationSec: number;
  cps: number;
  cpl: number;
  maxChars: number;
  cpsOk: boolean;
  cplOk: boolean;
  tooShort: boolean;
  overlap: boolean;
  needsFix: boolean;
}

/** Splits a long line at the word or punctuation break closest to its middle (what subtitle renderers do on screen). */
export function balancedTwoLines(text: string): string[] {
  if (text.length <= 42) return [text];
  const mid = text.length / 2;
  let best = -1;
  for (const m of text.matchAll(/[\s、。，！？]/g)) {
    const at = m.index! + 1;
    if (best < 0 || Math.abs(at - mid) < Math.abs(best - mid)) best = at;
  }
  return best > 0 ? [text.slice(0, best).trim(), text.slice(best).trim()] : [text];
}

export function analyzeDramaCue(
  cue: DramaCue,
  prevEndSec?: number,
  lang: LangKey = "en",
  overrideLimits?: { maxCpl?: number; maxCps?: number }
): DramaCueMetrics {
  const langMeta = LANG_META[lang];
  const limitCpl = overrideLimits?.maxCpl ?? langMeta.maxCpl;
  const limitCps = overrideLimits?.maxCps ?? langMeta.maxCps;
  const parsed = parseTimecodeRange(cue.timecode);
  const startSec = parsed?.startSec ?? 0;
  const endSec = parsed?.endSec ?? cue.durationSec;
  const durationSec = parsed ? parsed.durationSec : Math.max(0.4, cue.durationSec);
  const cleanEn = cue.en.trim();
  // Players wrap a long subtitle onto two lines, so a single-line cue is measured by its longer half.
  const lines = cleanEn.includes("\n") ? cleanEn.split("\n").map((l) => l.trim()) : balancedTwoLines(cleanEn);
  const cpl = lines.reduce((acc, l) => Math.max(acc, l.length), 0);
  const cps = +(cleanEn.replace(/\n/g, " ").length / Math.max(durationSec, 0.4)).toFixed(1);
  const minFloor = Math.min(limitCpl, lang === "ja" ? 12 : 18);
  const maxChars = Math.max(minFloor, Math.min(limitCpl, Math.floor(durationSec * limitCps)));
  const cpsOk = cps <= limitCps;
  const cplOk = cpl <= limitCpl;
  const tooShort = durationSec < 0.8;
  const overlap = prevEndSec !== undefined && parsed !== null && prevEndSec - startSec >= 0.05;
  return {
    startSec,
    endSec,
    durationSec,
    cps,
    cpl,
    maxChars,
    cpsOk,
    cplOk,
    tooShort,
    overlap,
    needsFix: !cpsOk || !cplOk || tooShort || overlap,
  };
}

export function localCondenseEnglish(en: string, maxChars: number): string {
  let out = en
    .replace(/\s+/g, " ")
    .replace(/\b(just|really|actually|literally|basically|very|right now|everyone|please)\b/gi, "")
    .replace(/\bdo not\b/gi, "don't")
    .replace(/\bcannot\b/gi, "can't")
    .replace(/\byou are\b/gi, "you're")
    .replace(/\bi am\b/gi, "I'm")
    .replace(/\bit is\b/gi, "it's")
    .replace(/\s+([.,!?—])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (out.length <= maxChars) return out || en;
  const words = out.split(" ");
  let acc = "";
  for (const w of words) {
    if ((acc ? `${acc} ${w}` : w).length > maxChars - 1) break;
    acc = acc ? `${acc} ${w}` : w;
  }
  const trimmed = acc.replace(/[,;:\-]+$/, "").trim();
  if (!trimmed) return out.slice(0, maxChars).trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

export type DramaExportFormat = "srt-bi" | "srt-en" | "vtt" | "ass";

function toAssTime(tc: string): string {
  const m = tc.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);
  if (!m) return "0:00:00.00";
  const h = Number(m[1]);
  const cs = Math.floor(Number(m[4]) / 10);
  return `${h}:${m[2]}:${m[3]}.${String(cs).padStart(2, "0")}`;
}

export function buildDramaExport(
  cues: DramaCue[],
  format: DramaExportFormat,
  title: string
): { ext: string; label: string; content: string } {
  if (format === "srt-en") {
    return {
      ext: "srt",
      label: "纯目标语 SRT",
      content: cues.map((c, i) => `${i + 1}\n${c.timecode}\n${c.en}`).join("\n\n"),
    };
  }
  if (format === "vtt") {
    const body = cues
      .map((c, i) => `${i + 1}\n${c.timecode.replace(/,/g, ".")}\n${c.en}\n${c.zh}`)
      .join("\n\n");
    return {
      ext: "vtt",
      label: "WebVTT 双语字幕",
      content: `WEBVTT\n\n${body}`,
    };
  }
  if (format === "ass") {
    const header = [
      "[Script Info]",
      `Title: ${title}`,
      "ScriptType: v4.00+",
      "PlayResX: 1080",
      "PlayResY: 1920",
      "WrapStyle: 2",
      "ScaledBorderAndShadow: yes",
      "",
      "[V4+ Styles]",
      "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
      // 9:16 Vertical Short Drama Safe-Zone Style (MarginR:150 avoids TikTok/ReelShort right bar, MarginV:340 avoids bottom caption)
      "Style: EnMain,Inter,54,&H00FFFFFF,&H000000FF,&H00121826,&H80000000,-1,0,0,0,100,100,0,0,1,3,1,2,60,150,340,1",
      "Style: ZhSub,PingFang SC,36,&H00D8E2F0,&H000000FF,&H00121826,&H80000000,0,0,0,0,100,100,0,0,1,2,0,2,60,150,285,1",
      "",
      "[Events]",
      "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ];
    const events: string[] = [];
    for (const c of cues) {
      const [sRaw, eRaw] = c.timecode.split("-->").map((x) => x.trim());
      const start = toAssTime(sRaw ?? "");
      const end = toAssTime(eRaw ?? "");
      const enSafe = c.en.replace(/\n/g, "\\N");
      const zhSafe = c.zh.replace(/\n/g, "\\N");
      events.push(`Dialogue: 0,${start},${end},EnMain,${c.speaker},0,0,0,,${enSafe}`);
      events.push(`Dialogue: 0,${start},${end},ZhSub,${c.speaker},0,0,0,,${zhSafe}`);
    }
    return {
      ext: "ass",
      label: "9:16 竖屏 ASS（含安全区边距）",
      content: [...header, ...events].join("\n"),
    };
  }
  return {
    ext: "srt",
    label: "双语 SRT 字幕",
    content: cues.map((c, i) => `${i + 1}\n${c.timecode}\n${c.en}\n${c.zh}`).join("\n\n"),
  };
}

export function parseSrtOrScript(raw: string, lang: LangKey = "en"): DramaCue[] {
  const text = raw.replace(/\r\n/g, "\n").trim();
  if (!text) return [];

  const srtRegex =
    /(\d+)\s*\n(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*\n([\s\S]*?)(?=\n\n|\n*$)/g;
  const cues: DramaCue[] = [];
  let match: RegExpExecArray | null;

  const toSec = (tc: string): number => {
    const [h, m, sMs] = tc.replace(",", ".").split(":");
    return Number(h) * 3600 + Number(m) * 60 + Number(sMs);
  };

  while ((match = srtRegex.exec(text)) !== null) {
    const idx = cues.length + 1;
    const start = match[2].replace(".", ",");
    const end = match[3].replace(".", ",");
    const dur = +(toSec(end) - toSec(start)).toFixed(3);
    const lines = match[4]
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const rawLine0 = lines[0] ?? "";
    // Extract speaker prefix if present, e.g. "spk0（惊讶）：这个江风怎么回事？" or "管家：三年之期已到"
    const spkMatch = rawLine0.match(/^([^：:]{1,14})[：:]\s*(.+)$/);
    const speaker = spkMatch ? spkMatch[1].trim() : `角色 ${idx}`;
    const zh = spkMatch ? spkMatch[2].trim() : rawLine0;
    const en = lines[1] ?? localTranslateLine(zh, lang);
    cues.push({
      id: `cue-${Date.now().toString(36)}-${idx}`,
      index: idx,
      timecode: `${start} --> ${end}`,
      durationSec: dur,
      speaker,
      zh,
      en,
      note: "已从 SRT 时间轴自动解析",
    });
  }

  if (cues.length > 0) return cues;

  const plainLines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .slice(0, 30);

  return plainLines.map((line, i) => {
    const sep = line.match(/^([^：:]{1,12})[：:]\s*(.+)$/);
    const speaker = sep ? sep[1].trim() : `角色 ${i + 1}`;
    const zh = sep ? sep[2].trim() : line;
    const startSec = i * 3 + 1;
    const endSec = startSec + 3;
    const fmt = (s: number) => new Date(s * 1000).toISOString().slice(11, 23).replace(".", ",");
    return {
      id: `cue-${Date.now().toString(36)}-${i + 1}`,
      index: i + 1,
      timecode: `${fmt(startSec)} --> ${fmt(endSec)}`,
      durationSec: 3.0,
      speaker,
      zh,
      en: localTranslateLine(zh, lang),
      note: "已从剧本文本自动拆句生成",
    };
  });
}

export function scanComplianceRules(
  fullText: string,
  market: MarketKey,
  projectName: string,
  scenario: ScenarioKey = "product",
  platform: PlatformKey = "general"
): { adLaw: AdLawFinding[]; cultural: CulturalFinding[] } {
  return scanWithKnowledgeBase(fullText, market, projectName, scenario, platform);
}
