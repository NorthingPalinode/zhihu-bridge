import { loadLlmConfig } from "../engine/llm";
import type { InsightItem, ProjectData } from "../mock/store";
import { confirmedProductFacts, zhihuSearchUrl } from "./evidence";

type Candidate = Pick<InsightItem, "term" | "literal" | "localized" | "reason" | "factRef">;
type TermRule = [RegExp, string, string, string, string];

const terms: TermRule[] = [
  [/堆料|(?:6\s*层|6[- ]layer).{0,12}(?:PCB|主板)/i, "高密度堆料主板", "High-density stacking motherboard", "Custom 6-layer PCB with curated components", "用层数与元件选型说明具体设计"],
  [/压榨功耗|低功耗|power.optimi[sz]ed/i, "极限压榨功耗", "Extreme battery squeezing", "Power-optimized architecture", "将工程黑话具体化，续航仍以实测为准"],
  [/底层.{0,8}(?:协议|调试)|UART\s*[/／]\s*BLE/i, "底层协议调试", "Open underlying protocol", "Internal protocol diagnostics", "明确为内部诊断能力"],
  [/5\s*ATM/i, "5 ATM 防水", "5 ATM waterproof", "5 ATM water resistance", "使用耐水等级，避免绝对防水承诺"],
  [/钛合金|titanium alloy/i, "钛合金", "Aerospace-grade metal", "Titanium alloy construction", "直述材质，保留可核验规格"],
  [/植物胜肽|胶原胜肽|plant.peptide/i, "植物胜肽", "Plant collagen peptide", "Plant-derived peptides", "用成分名说明来源，避免暗示医疗功效"],
  [/去黄|白到发光|黄气|保湿提亮|radiance/i, "去黄提亮", "Remove yellowness and whiten the skin", "Helps skin look more radiant", "聚焦肤色观感与光泽"],
  [/零刺激|zero irritation|敏感肌|温和度/i, "零刺激", "Zero irritation", "Check the ingredient list before use", "以成分信息替代对所有肤质的保证"],
  [/玻尿酸|hyaluronic acid/i, "玻尿酸", "Glass acid", "Hyaluronic acid", "使用国际通用成分名"],
  [/20\s*Bar/i, "20 Bar 萃取", "20 Bar extraction pressure", "Rated pump pressure: 20 bar", "区分泵压与粉饼处的萃取压力"],
  [/便携机身|便携.{0,6}(?:意式|咖啡)|portable/i, "便携机身", "Portable machine body", "Portable design", "说明便携用途"],
  [/油脂\s*[（(]crema|\bcrema\b/i, "咖啡油脂", "Coffee oil", "Espresso crema", "使用咖啡语境常用词"],
  [/USB-C/i, "USB-C 充电", "USB-C fast charging", "USB-C charging", "速度承诺保留给已确认规格"],
  [/骨传导|bone conduction/i, "骨传导", "Bone vibration earphone", "Bone-conduction headphones", "使用受众熟悉的品类词"],
  [/离线存储|offline storage/i, "离线存储", "Offline saving", "On-device storage for offline listening", "解释用户可感知的用途"],
  [/IP\s*\d\d/i, "IP 防护等级", "Fully waterproof and dustproof", "Ingress protection rated to the stated IP code", "保留等级及适用条件"],
];

export const demoProductInsights: InsightItem[] = [
  {
    id: "product-insight-高密度堆料主板", term: "高密度堆料主板",
    literal: "High-density stacking motherboard", localized: "Custom 6-layer PCB with curated components",
    reason: "用规格说明具体设计", factRef: "PCB 结构", sourceMode: "seed", enabled: true, zhihuCite: "知乎硬件出海检索",
  },
  {
    id: "product-insight-极限压榨功耗", term: "极限压榨功耗",
    literal: "Extreme battery squeezing", localized: "Power-optimized architecture (runtime testing in progress).",
    reason: "保留实测状态", factRef: "续航待实验室测试", sourceMode: "seed", enabled: true, zhihuCite: "知乎硬件出海检索",
  },
  {
    id: "product-insight-底层协议调试", term: "底层协议调试",
    literal: "Open underlying protocol", localized: "Internal UART/BLE diagnostics (firmware not open-source).",
    reason: "明确为内部诊断能力", factRef: "固件说明", sourceMode: "ai_inferred", enabled: true, zhihuCite: "知乎硬件出海检索",
  },
];

export function extractProductInsightCandidates(p: ProjectData): Candidate[] {
  const facts = confirmedProductFacts(p);
  const lines = [p.name, ...facts.map((f) => f.label + "：" + f.value),
    ...p.sources.flatMap((s) => s.content?.split(/\r?\n/) ?? [])].filter((line) => line.trim());
  const result: Candidate[] = [];
  const add = (candidate: Candidate) => {
    if (result.length < 5 && !result.some((c) => c.term.toLowerCase() === candidate.term.toLowerCase())) result.push(candidate);
  };
  for (const [pattern, term, literal, suggested, reason] of terms) {
    const evidence = lines.find((line) => pattern.test(line));
    if (!evidence) continue;
    const fact = facts.find((f) => pattern.test(f.label + f.value));
    let localized = suggested;
    if (term === "高密度堆料主板" && !fact?.value.match(/6\s*层|6[- ]layer/i)) localized = "Custom PCB with curated components";
    if (term === "极限压榨功耗" && lines.some((line) => /续航.{0,25}(?:待.{0,12}测试|实测中)/.test(line))) {
      localized += " (runtime testing in progress).";
    }
    if (term === "底层协议调试" && /UART/i.test(lines.join("\n")) && /BLE/i.test(lines.join("\n"))) {
      localized = "Internal UART/BLE diagnostics";
      if (lines.some((line) => /不(?:含|承诺)?开源|暂不开源/.test(line))) localized += " (firmware not open-source).";
    }
    add({ term, literal, localized, reason, factRef: fact?.label ?? evidence.match(pattern)?.[0] });
  }
  if (result.length >= 3) return result;
  const fallback = [
    ...facts.map((f) => ({ phrase: f.label, value: f.value })),
    ...lines.flatMap((line) => line.split(/[，、。；;|]|,(?=\s)|(?<!\d)\.(?=\s)|\s+[–—]\s+/).map((segment) => {
      const clean = segment.replace(/^[#*+\s\d.·-]+/, "").trim();
      const [, label, value] = clean.match(/^([^：:]{2,22})[：:]\s*(.+)$/) ?? [];
      return { phrase: label || clean.slice(0, 26), value: value ?? clean };
    })),
  ];
  for (const { phrase, value } of fallback) {
    if (result.length >= 3) break;
    if (phrase.length < 2 || /^(?:目标市场|素材要点|产品介绍|[^a-z\u4e00-\u9fa5]+)$/i.test(phrase) ||
        result.some((item) => phrase.includes(item.term) || item.term.includes(phrase))) continue;
    const english = /^[\x20-\x7e]+$/.test(value) ? value : "";
    add({
      term: phrase, literal: value.slice(0, 110),
      localized: english || "待转译 · 请用英文写明这条规格、用法或测试条件",
      reason: "从原始资料抽取，发布前核对术语和适用条件",
      factRef: value.slice(0, 100),
    });
  }
  return result;
}

export function normalizeProductInsights(items: InsightItem[]): InsightItem[] {
  return items
    .filter((i) => i.sourceMode || (!/^(?:i[12]|i-.+-1)$/.test(i.id) && i.reason !== "实时 AI 语境洞察"))
    .map((i) => i.sourceMode ? i : {
      ...i, sourceMode: "custom", zhihuCite: "知乎检索", zhihuUrl: undefined,
    });
}

const activeRefreshes = new WeakMap<ProjectData, Promise<void>>();

export function refreshProductInsights(p: ProjectData): Promise<void> {
  const active = activeRefreshes.get(p);
  if (active) return active;
  const refresh = generateProductInsights(p).finally(() => activeRefreshes.delete(p));
  activeRefreshes.set(p, refresh);
  return refresh;
}

async function generateProductInsights(p: ProjectData): Promise<void> {
  const candidates = extractProductInsightCandidates(p).slice(0, p.id === "pulsering-x1" && p.isDemo ? 3 : 5);
  const existing = normalizeProductInsights(p.insights);
  const custom = existing.filter((item) => item.sourceMode === "custom");
  const pending = candidates.filter((candidate) => !custom.some((item) => item.term === candidate.term));
  const accessSecret = loadLlmConfig().zhihuSecret || "";
  const generated: InsightItem[] = [];
  for (let i = 0; i < pending.length; i += 3) {
    generated.push(...await Promise.all(pending.slice(i, i + 3).map(async (candidate): Promise<InsightItem> => {
      const id = "product-insight-" + candidate.term;
      const query = candidate.term + " 出海 英文 产品 文案";
      const old = existing.find((item) => item.id === id);
      const base: InsightItem = {
        ...candidate, id, sourceMode: old?.sourceMode === "ai_inferred" ? "ai_inferred" : "seed", zhihuCite: "知乎站内检索",
        zhihuUrl: zhihuSearchUrl(query), enabled: old?.enabled ?? !candidate.localized.startsWith("待转译"),
      };
      try {
        const response = await fetch("/api/zhihu-search", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, accessSecret }), signal: AbortSignal.timeout(6500),
        });
        if (!response.ok) return base;
        const data = await response.json() as {
          ok?: boolean; mode?: "live" | "cache" | "seed"; items?: { source?: string; url?: string }[];
        };
        if (!data?.ok || !Array.isArray(data.items)) return base;
        const source = data.mode === "live" ? "zhihu_open_api" : data.mode === "cache" ? "zhihu_cache" : "";
        const hit = source && data.items.find((item) => item?.source === source && typeof item.url === "string" &&
          /^https:\/\/(?:[\w-]+\.)*zhihu\.com\/(?!search(?:[/?#]|$))[^?#/]/i.test(item.url));
        if (hit) return { ...base, sourceMode: data.mode, zhihuUrl: hit.url, zhihuCite: "查看知乎词条" };
        const seed = data.items.find((item) => item?.source === "zhihu_search_link" && typeof item.url === "string" &&
          /^https:\/\/www\.zhihu\.com\/search\?/i.test(item.url));
        return seed ? { ...base, zhihuUrl: seed.url } : base;
      } catch {
        return base;
      }
    })));
  }
  // Read custom rules again so an in-flight lookup cannot revert a concurrent edit.
  const latest = normalizeProductInsights(p.insights);
  const userRules = latest.filter((item) => item.sourceMode === "custom");
  p.insights = [
    ...userRules,
    ...generated.filter((item) => !userRules.some((rule) => rule.term === item.term))
      .filter((item) => !existing.some((previous) => previous.id === item.id) || latest.some((current) => current.id === item.id))
      .map((item) => ({ ...item, enabled: latest.find((current) => current.id === item.id)?.enabled ?? item.enabled })),
  ];
}

