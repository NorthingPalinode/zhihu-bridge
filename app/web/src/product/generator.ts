import type { FactItem, InsightItem, ProductAdCopy, ProductBulletTrace, ProjectData } from "../mock/store";
import { detectProductCategory, type ProductCopyKey } from "./compliance";
import { demoPosterLayout } from "./demo";
import { confirmedProductFacts, isDraftEvidence, zhihuSearchUrl } from "./evidence";
import { isJargonRule } from "./insights";
import { findQuantities } from "./numericGuard";
import { defaultPosterLayout } from "./posterPro";
import { defaultPosterTheme } from "./posterThemes";
import { REAL_PRODUCT_PROJECTS } from "./realDemos";
import { readProductField, scanProductCopyGuard, writeProductField, productTextFields } from "./relapseGuard";

const han = /\p{Script=Han}/u;
const english = (value: string) => !han.test(value) && /[a-z]/i.test(value) ? value.trim() : "";
const sentence = (value: string) => value && /[.!?]$/.test(value) ? value : value ? value + "." : "";
const decisions = (p: ProjectData) => [...p.adLawFindings, ...p.culturalFindings].flatMap((finding) => {
  const option = finding.market === p.market && finding.options.find((item) => item.id === finding.selectedOption);
  return option ? [{ finding, option }] : [];
});

export function computeProductUpstreamFingerprint(p: ProjectData): string {
  const confirmed = new Set(confirmedProductFacts(p));
  const data = JSON.stringify([
    p.market, p.tone, p.name,
    p.facts.filter((fact) => confirmed.has(fact) || fact.kind === "conflict" && fact.selectedOption)
      .map(({ id, label, value, source, quote, selectedOption }) => [id, label, value, source, quote, selectedOption]),
    p.insights.filter((item) => item.enabled)
      .map(({ id, term, literal, localized, factRef, zhihuUrl }) => [id, term, literal, localized, factRef, zhihuUrl]),
    decisions(p).map(({ finding, option }) => [finding.id, finding.copyKey, finding.copyMatch, option.id, option.preview,
      "injectDisclaimer" in finding ? finding.injectDisclaimer : undefined]).sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
  ]);
  let hash = 2166136261;
  for (const char of data) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
  return "m3-" + (hash >>> 0).toString(36);
}

function factText(fact: FactItem, hasTitanium: boolean): string {
  const value = fact.value;
  const scope = fact.label + " " + value;
  const quantities = findQuantities(value.normalize("NFKC"), fact.label);
  const metric = (name: string) => quantities.find((quantity) => quantity.metric === name)?.raw.trim();
  const metricEntry = (name: string) => quantities.find((quantity) => quantity.metric === name);
  const weight = metric("weight")?.replace(/\s*(kg|g|lbs?|oz|千克|克)$/i, (_, unit) => " " + (unit === "克" ? "g" : unit === "千克" ? "kg" : unit));
  if (/Apple Health/i.test(scope) && /计划/.test(value) && /单向数据导出/.test(value)) {
    return "Exports data to Apple Health at launch; two-way sync is planned.";
  }
  if (metric("pcb")) return quantities.find((quantity) => quantity.metric === "pcb")!.value + "-layer circuit board";
  if (metric("pressure")) return english(value) && !/waterproof/i.test(value) ? english(value) : metric("pressure") + " water resistance";
  if (metric("ingress")) return english(value) || `${metric("ingress")} ingress protection`;
  if (metric("depth") && english(value)) return english(value);
  if (weight) {
    const size = value.match(/(\d+)\s*号指围|size\s+(\d+)/i);
    return weight + (hasTitanium && /钛合金|titanium|重量冲突/i.test(scope) ? " titanium body" : " product weight") + (size ? " (size " + (size[1] || size[2]) + ")" : "");
  }
  const recRuntime = metricEntry("recording_runtime");
  const stbRuntime = metricEntry("standby_runtime");
  const genRuntime = metricEntry("runtime");
  if ((recRuntime || stbRuntime || genRuntime) && !/待.{0,12}测试|实测中|计划|expected/i.test(value)) {
    // Preserve the editor's chosen English metric verbatim when already in English.
    if (english(value) && /\b(?:continuous\s+recording|standby|recording|battery|playback|dolby)\b/i.test(value)) return english(value);
    if (recRuntime && stbRuntime) {
      return `Up to ${recRuntime.display} of continuous recording · ${stbRuntime.display} standby`;
    }
    if (recRuntime) return "Up to " + recRuntime.display + " of continuous recording";
    if (stbRuntime) return "Up to " + stbRuntime.display + " of standby";
    const runtime = genRuntime!.display;
    if (/连续录音|连续录制/.test(value)) return "Up to " + runtime + " of continuous recording";
    if (/待机/.test(value)) return "Up to " + runtime + " of standby";
    return (/[实]测|lab.test/i.test(value) ? "Lab-tested for " : "Rated for ") + runtime + " of " + (/播放|playback/i.test(value) ? "playback" : "battery life");
  }
  const pump = value.match(/(\d+(?:\.\d+)?)\s*bar\b/i);
  if (pump) return "Pump pressure rated at " + pump[1] + " bar";
  const storageMatches = [...value.matchAll(/(\d+(?:\.\d+)?)\s*GB\b/gi)];
  if (storageMatches.length && /存储|storage/i.test(scope)) {
    if (english(value)) return english(value);
    if (storageMatches.length >= 2) {
      if (/旗舰/.test(value) && /青春/.test(value)) {
        return `${storageMatches[0][1]} GB (Flagship) / ${storageMatches[1][1]} GB (Youth Edition) on-device storage`;
      }
      return storageMatches.map((m) => `${m[1]} GB`).join(" / ") + " on-device storage";
    }
    return storageMatches[0][1] + " GB of onboard storage";
  }
  if (/胜肽|玻尿酸/i.test(value)) {
    const percent = value.match(/(\d+(?:\.\d+)?)\s*%\s*植物胜肽/);
    return [/胜肽/.test(value) ? (percent ? percent[1] + "% " : "") + "plant peptides" : "", /玻尿酸/.test(value) ? "hyaluronic acid" : ""].filter(Boolean).join(" and ");
  }
  if (/28\s*天.{0,24}保湿/.test(value)) return "Hydration assessed in a 28-day volunteer self-assessment";
  if (/钛合金/.test(value)) return "Titanium alloy construction";
  if (/续航/.test(scope) && /实测中|待.{0,12}测试/.test(value)) return "Battery testing is in progress";
  if (/固件/.test(scope) && /不开源/.test(value)) return "Firmware is closed-source";
  if (/USB-C/i.test(value)) return "USB-C charging";
  const mics = value.match(/(\d+)\s*颗全向麦\s*\+\s*(\d+)\s*颗骨传导/);
  if (mics) return `${mics[1]} omnidirectional mics + ${mics[2]} bone-conduction mic`;
  if (/骨传导/.test(value) && !/麦|mic/i.test(value)) return "Bone-conduction audio";
  if (/^(?:产品名称|素材要点)$/.test(fact.label) && /\b(?:product brief|draft)\b/i.test(value)) return "";
  return english(value);
}

function traceFor(fact?: FactItem): ProductBulletTrace {
  if (!fact) return {};
  return {
    factLabel: fact.label,
    factQuote: fact.kind === "conflict" ? fact.value : fact.quote || fact.value,
    factSource: fact.source,
    conflictDecision: fact.kind === "conflict" ? "已拍板 " + (fact.customValue || fact.value.match(/^[\d.]+\s*[a-z]+/i)?.[0] || fact.options?.find((item) => item.id === fact.selectedOption)?.label || fact.value) : undefined,
  };
}

function relatedFact(insight: InsightItem, facts: FactItem[]) {
  const cues = [insight.factRef, insight.term].filter((cue): cue is string => !!cue);
  const containing = facts.filter((fact) => cues.some((cue) => fact.value.toLowerCase().includes(cue.toLowerCase())));
  if (containing.length) return containing[0];
  const named = facts.filter((fact) => fact.label === insight.factRef || fact.label === insight.term);
  return named.length === 1 ? named[0] : undefined;
}

const copyByCategory = {
  hardware: ["Design made for everyday use", "Explore how it fits into your day."],
  appliance: ["Made for your daily routine", "Explore the design and how to use it."],
  skincare: ["A place in your daily skincare routine", "Get to know the formula and directions for use."],
  general: ["Discover the details", "Get to know the product before you choose."],
};

type Point = { text: string; trace: ProductBulletTrace; fact?: FactItem; priority: number };

export function assembleProductCopy(p: ProjectData, opts: { preserveUserEdits?: boolean } = {}): ProductAdCopy {
  const facts = confirmedProductFacts(p).filter((fact) => !isDraftEvidence(p, fact));
  const category = detectProductCategory(p);
  const legacy = p.productCopy;
  const pulse = /PulseRing X1/i.test(p.name);
  const titanium = facts.some((fact) => /钛合金|titanium/i.test(fact.value));
  // 名称以中文开头时（如「钉钉 DingTalk A1 · …」）退回到第一段里的英文型号名
  const brand = p.name.split(/\s*[·—|]|[\p{Script=Han}]/u)[0].trim()
    || p.name.split(/\s*[·—|]/u)[0].match(/[A-Za-z][A-Za-z0-9 .+-]{1,40}/)?.[0].trim()
    || "PRODUCT";
  const demoInitial = p.isDemo ? REAL_PRODUCT_PROJECTS.find((item) => item.id === p.id)?.productCopy : undefined;
  const defaultEyebrow = pulse ? "Smart Ring · Kickstarter Launch" : ({ US: "North America", EU: "Europe", JP: "Japan", GCC: "Gulf Region" })[p.market] + " · Product Introduction";
  const eyebrow = pulse
    ? defaultEyebrow
    : demoInitial?.eyebrow || (legacy?.eyebrow?.trim() && (!legacy.userEditedFields?.includes("eyebrow") || opts.preserveUserEdits) ? legacy.eyebrow.trim() : "") || defaultEyebrow;
  const points: Point[] = facts.filter((fact) => fact.label !== "产品名称").map((fact, index) => {
    const text = factText(fact, titanium);
    const scope = fact.label + " " + text;
    const priority = pulse
      ? /PCB|主板/.test(fact.label) ? 0 : /防水/.test(fact.label) ? 1 : /重量/.test(fact.label) ? 2 : 20 + index
      : /录音|待机|recording|standby/i.test(scope) ? -2 + index * 0.01
      : fact.kind === "conflict" ? 0 + index * 0.01
      : /重量|电池|防水|成分|实测|Bar|存储|storage|IP\d/i.test(scope) ? 1 + index * 0.1
      : 10 + index;
    return { text, trace: traceFor(fact), fact, priority };
  }).filter((point) => point.text);
  const omitted = p.facts.filter((fact) => fact.kind === "conflict" && fact.selectedOption === "omit");
  // Jargon rules guide wording only; their English phrase is not a product fact, so it never becomes a bullet.
  for (const insight of p.insights.filter((item) => item.enabled && !isJargonRule(item))) {
    const text = english(insight.localized);
    if (!text || omitted.some((fact) => [insight.term, insight.factRef, text].some((value) =>
      value && (fact.label.includes(value) || (/Apple Health/i.test(fact.label) && /Apple Health/i.test(value)))))) continue;
    const fact = relatedFact(insight, facts);
    const evidence = !fact ? p.sources.map((source) => ({
      source: source.name, quote: source.content?.split(/\r?\n/).find((line) =>
        [insight.factRef, insight.term].some((cue) => cue && line.toLowerCase().includes(cue.toLowerCase()))),
    })).find((item) => item.quote) : undefined;
    const sourceTrace = evidence ? { factLabel: "原始资料 · 待核验", factSource: evidence.source, factQuote: evidence.quote } : {};
    const trace = { ...sourceTrace, ...traceFor(fact), insightTerm: insight.term, insightLiteral: insight.literal,
      insightLocalized: insight.localized, zhihuUrl: insight.zhihuUrl ?? zhihuSearchUrl(insight.term + " 出海 英文 文案") };
    const existing = points.find((point) => fact && point.fact === fact && !point.trace.insightTerm);
    // Keep the base spec when the localization drops a verified quantity or a conflict qualifier.
    const addsContext = existing && (fact?.kind === "conflict" ||
      findQuantities(existing.text).some((quantity) => !findQuantities(text).some((item) => item.metric === quantity.metric)));
    if (existing && !addsContext) Object.assign(existing, { text, trace });
    else points.push({ text, trace, fact, priority: existing ? existing.priority + 10 : pulse ? 30 : 4 });
  }
  points.sort((a, b) => a.priority - b.priority);
  const unique = points.filter((point, index) => points.findIndex((entry) => entry.text === point.text) === index);
  const [headline, subheadline] = copyByCategory[category];
  const nextFingerprint = computeProductUpstreamFingerprint(p);
  const keepAiPosterText = Boolean(opts.preserveUserEdits && legacy?.syncedFingerprint === nextFingerprint && legacy?.aiPosterText);
  const defaultCta = p.market === "JP" ? "Learn more"
    : p.tone === "自然生活化" ? "See how it works"
      : p.tone === "高转化口播" ? (pulse ? "Reserve your ring" : "Shop now")
        : p.tone === "强冲突快节奏" ? "Take a closer look" : pulse ? "Reserve Early Bird" : "Explore product details";
  const preservedCta = pulse
    ? defaultCta
    : demoInitial?.cta || (legacy?.cta?.trim() && (!legacy.userEditedFields?.includes("cta") || opts.preserveUserEdits) ? legacy.cta.trim() : "") || defaultCta;
  const preservedDisclaimer = legacy?.disclaimer?.trim() || demoInitial?.disclaimer || "";
  const oldSettings = legacy ? { posterRatio: legacy.posterRatio, posterTheme: legacy.posterTheme,
    posterLayout: legacy.posterLayout, posterDesign: legacy.posterDesign, productImageDataUrl: legacy.productImageDataUrl,
    aiPosters: legacy.aiPosters, posterSource: legacy.posterSource, aiPosterTemplate: legacy.aiPosterTemplate,
    ...(keepAiPosterText ? { aiPosterText: legacy.aiPosterText } : { aiPosterText: undefined }) } : undefined;
  const copy: ProductAdCopy = {
    brand: brand.toUpperCase(), eyebrow,
    // 示例项目带有人工审定的标题，优先使用；其余项目用品类默认标题，等第 4 步再生成
    headline: pulse ? "Wellness, Designed for Everyday Wear." : (p.isDemo && (legacy?.headline || demoInitial?.headline)) || headline,
    subheadline: (p.isDemo && (legacy?.subheadline || demoInitial?.subheadline)) || subheadline, bullets: [], cta: preservedCta,
    ...(preservedDisclaimer ? { disclaimer: preservedDisclaimer } : {}),
    posterRatio: "portrait", posterTheme: defaultPosterTheme, posterDesign: 3, ...oldSettings,
    posterLayout: legacy?.posterLayout ?? (p.id === "pulsering-x1" ? demoPosterLayout : defaultPosterLayout),
  };
  const extra: { text: string; trace: ProductBulletTrace }[] = [];
  const addExtra = (text: string, trace: ProductBulletTrace) => {
    if (text && !extra.some((item) => item.text === text)) extra.push({ text, trace });
  };
  const selected = decisions(p);
  for (const { finding, option } of selected) {
    const preview = english(option.preview);
    if ("dimension" in finding && finding.dimension === "度量衡习惯" && finding.copyMatch && preview) {
      const match = finding.copyMatch;
      const unitMatch = [...match.matchAll(/[\d.]+|[a-z]+|克|米/gi)].map((part) =>
        (part[0] === "克" ? "g" : part[0] === "米" ? "m" : part[0]).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s*");
      const pattern = new RegExp("(?<![\\d.])" + unitMatch + "(?![\\w.])", "i");
      const unit = preview.match(p.market === "US" ? /[\d.]+\s*(?:ft|oz|lbs?)\b/i : /[\d.-]+\s*(?:g|kg|°C)/i)?.[0];
      for (const point of unique.filter((point) => pattern.test(point.text))) {
        if (point.trace.unitTag) continue;
        point.text = point.text.replace(pattern, preview);
        point.trace.unitTag = (p.market === "US" ? "美区 " : "欧盟 ") + (unit ?? preview);
        point.trace.complianceTag = option.label;
      }
      continue;
    }
    const tag = ("clause" in finding ? finding.clause : finding.dimension) + " · " + option.label;
    if ("injectDisclaimer" in finding && finding.injectDisclaimer && option.id === "rewrite") {
      const old = copy.disclaimer ?? "";
      const alreadyCoversConsent = /Penal\s+Code\s*§?\s*632/i.test(finding.injectDisclaimer) &&
        /consent\s+before\s+recording|all-party\s+consent|Penal\s+Code\s*§?\s*632/i.test(old);
      if (!alreadyCoversConsent) {
        const footnotes = new Set([old, finding.injectDisclaimer]);
        copy.disclaimer = [...footnotes].filter(Boolean).join(" ");
      }
    }
    if ("dimension" in finding && finding.dimension === "符号数字色彩") { copy.headline = preview || headline; continue; }
    if ("dimension" in finding && finding.dimension === "幽默与语境") { copy.cta = preview || "Learn more"; continue; }
    if (finding.copyKey && !finding.copyKey.startsWith("bullet:") && finding.copyMatch &&
        readProductField(copy, finding.copyKey).toLowerCase().includes(finding.copyMatch.toLowerCase())) {
      writeProductField(copy, finding.copyKey, preview);
      continue;
    }
    const matched = finding.copyMatch && unique.find((point) => point.text.toLowerCase().includes(finding.copyMatch!.toLowerCase()));
    if (matched) {
      matched.text = preview;
      matched.trace.complianceTag = tag;
      continue;
    }
    if (preview && !/^\d|^(?:IP\d|(?:See|Explore|View) the (?:product|verified|current))/i.test(preview)) {
      addExtra(preview, { factLabel: finding.location, factQuote: finding.excerpt, complianceTag: tag });
    }
  }

  // Remove unsafe generated fragments before manual edits are restored.
  for (const point of unique) {
    if (point.text && scanProductCopyGuard({ ...p, productCopy: { ...copy, brand: "", eyebrow: "", headline: "", subheadline: "",
      cta: "", disclaimer: "", bullets: [point.text] } }).length) {
      point.text = point.fact ? factText(point.fact, titanium) : "";
      if (point.trace.insightTerm) point.trace = traceFor(point.fact);
    }
  }
  const safePoints = unique.filter((point) => point.text && !scanProductCopyGuard({ ...p, productCopy: {
    ...copy, brand: "", eyebrow: "", headline: "", subheadline: "", cta: "", disclaimer: "", bullets: [point.text],
  } }).length);
  const board = safePoints.find((point) => point.trace.insightTerm === "高密度堆料主板");
  const boardSpec = board?.text.match(/\b\d+[- ]layer PCB\b/i)?.[0];
  const hasHeadlineDecision = selected.some(({ finding }) => finding.copyKey === "headline" ||
    "dimension" in finding && finding.dimension === "符号数字色彩");
  if (pulse && boardSpec && !hasHeadlineDecision) {
    copy.headline = "Precision Wellness, Engineered on a " + boardSpec.replace(/layer/i, "Layer") + ".";
  }
  const primary = safePoints.slice(0, 3);
  for (const point of safePoints.slice(3)) addExtra(point.text, point.trace);
  const safeExtra = extra.filter(({ text }) => !scanProductCopyGuard({ ...p, productCopy: {
    ...copy, brand: "", eyebrow: "", headline: "", subheadline: text, cta: "", disclaimer: "", bullets: [],
  } }).length);
  copy.bullets = Array.from({ length: 3 }, (_, i) => primary[i]?.text ?? "");
  copy.bulletTraces = Array.from({ length: 3 }, (_, i) => primary[i]?.trace ?? {});
  const subtitlePriority = ({ text, trace }: (typeof safeExtra)[number]) => /exports data to Apple Health at launch/i.test(text) ? 0
    : /battery testing is in progress/i.test(text) ? 1
    : trace.unitTag || trace.conflictDecision || findQuantities(text).length ? 2 : 3;
  const subtitle: string[] = [];
  copy.supplementalTraces = [];
  for (const { text, trace } of safeExtra.sort((a, b) => subtitlePriority(a) - subtitlePriority(b))) {
    const line = sentence(text);
    if (/[.!?]\s+[A-Z]/.test(line) || [...subtitle, line].join(" ").length > 135) continue;
    subtitle.push(line);
    copy.supplementalTraces.push(trace);
    if (subtitle.length === 2) break;
  }
  copy.subheadline = subtitle.join(" ") || copy.subheadline;
  for (const warning of scanProductCopyGuard({ ...p, productCopy: copy })) {
    // Do not wipe a built-in demo's verified compliance disclaimer solely because a conflict fact is still pending in Step 1.
    if (warning.fieldKey === "disclaimer" && demoInitial?.disclaimer && copy.disclaimer === demoInitial.disclaimer && warning.id.includes("-number-")) {
      continue;
    }
    const safeText = warning.fieldKey === "headline" ? headline : warning.fieldKey === "brand" ? "PRODUCT"
      : warning.fieldKey === "cta" ? "Learn more" : warning.fieldKey === "subheadline" ? subheadline : "";
    writeProductField(copy, warning.fieldKey, safeText);
    if (warning.fieldKey === "subheadline") copy.supplementalTraces = [];
  }
  copy.syncedFingerprint = nextFingerprint;
  copy.userEditedFields = opts.preserveUserEdits ? [...(legacy?.userEditedFields ?? [])] : [];
  if (legacy) {
    for (const field of productTextFields) {
      if (copy.userEditedFields.includes(field)) writeProductField(copy, field as ProductCopyKey, readProductField(legacy, field));
    }
  }
  return copy;
}
