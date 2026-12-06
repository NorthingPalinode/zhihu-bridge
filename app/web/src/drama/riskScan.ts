import htmx from "htmx.org";
import { callLlmChat, hasLiveLlm, searchZhihuInternal } from "../engine/llm";
import {
  LANG_META, MARKET_META, PLATFORM_META, store,
  type AdLawFinding, type CulturalDim, type CulturalFinding, type DramaCue, type InsightItem, type ProjectData,
} from "../mock/store";

/**
 * AI script risk scan for uploaded short dramas: finds the lines whose word-for-word translation would be
 * misread abroad or trip a platform rule, and turns each into the same records the built-in demo carries
 * (cue.literal, Step 2 rules, Step 3 findings), so the theater timeline lights up for any upload.
 * AI judgments are recommendations only: findings start unselected and the user decides in Step 3.
 */

type Dim = "成语俚语" | "网络黑话" | "称谓" | "价值观与 DEI" | "宗教与节庆" | "符号数字色彩" | "平台限流" | "投放合规";
interface RawRisk {
  i: number;
  term: string;
  literal: string;
  misread: string;
  localized: string;
  reason: string;
  severity: "blocker" | "high" | "medium";
  dim: Dim;
  q: string;
}

const BATCH = 45;
const ZHIHU_LOOKUPS = 3;
const ID_PREFIX = "rs-";

function systemPrompt(p: ProjectData): string {
  const lang = LANG_META[store.getTargetLang(p)];
  const platform = PLATFORM_META[p.platform ?? "general"];
  return `你是短剧出海本地化总审校，熟悉${MARKET_META[p.market].label}观众的文化禁忌、网络用语和 ${platform.label} 平台规范。
任务：从编号的中文台词里，找出「逐字直译会让海外观众误解、出戏，或触发文化/平台/投放风险」的台词，最多 12 条，按严重程度排序。普通台词不要列出。
只返回合法 JSON 数组，不要任何解释或 Markdown：
[{"i":台词编号,"term":"引发问题的关键词（必须是该句原文中的连续子串，2-8 字）","literal":"整句逐字直译成英语（保留直译的生硬感）","misread":"海外观众可能怎样误读（中文，30 字内）","localized":"推荐的${lang.englishName}整句译文（自然口语，短剧节奏）","reason":"为什么这样改（中文，50 字内）","severity":"blocker 或 high 或 medium","dim":"成语俚语/网络黑话/称谓/价值观与 DEI/宗教与节庆/符号数字色彩/平台限流/投放合规 之一","q":"用于知乎搜索的中文检索词（12 字内）"}]
判定口径：blocker = 不改会引发大面积差评或下架；high = 明显误读或平台降权；medium = 出戏但不致命。不要编造原文不存在的内容。`;
}

function parseRisks(reply: string, batch: DramaCue[]): RawRisk[] {
  const cleaned = reply.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
  const match = cleaned.match(/\[[\s\S]*\]/);
  if (!match) return [];
  let parsed: unknown;
  try { parsed = JSON.parse(match[0]); } catch { return []; }
  if (!Array.isArray(parsed)) return [];
  const byIndex = new Map(batch.map((c) => [c.index, c]));
  return parsed.filter((r): r is RawRisk => {
    if (!r || typeof r !== "object") return false;
    const x = r as Partial<RawRisk>;
    const cue = typeof x.i === "number" ? byIndex.get(x.i) : undefined;
    return !!cue && typeof x.term === "string" && x.term.length >= 1 && cue.zh.includes(x.term)
      && typeof x.localized === "string" && x.localized.trim().length > 0
      && typeof x.literal === "string" && typeof x.reason === "string";
  }).map((x) => ({
    ...x,
    severity: x.severity === "blocker" || x.severity === "high" ? x.severity : "medium",
    misread: x.misread ?? "",
    q: (x.q || x.term).slice(0, 24),
  }));
}

const CULTURAL_DIM: Partial<Record<Dim, CulturalDim>> = {
  "价值观与 DEI": "价值观与 DEI",
  "宗教与节庆": "宗教与节庆",
  "符号数字色彩": "符号数字色彩",
};
const SEVERITY_RANK = { blocker: 0, high: 1, medium: 2 } as const;
const searchLink = (q: string) => `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(q)}`;

export interface RiskScanResult {
  ok: boolean;
  count: number;
  error?: string;
}

/** Runs the scan over every cue (in batches) and writes the findings into the project. */
export async function runDramaRiskScan(projectId: string): Promise<RiskScanResult> {
  const p = store.list("drama").find((project) => project.id === projectId);
  const cues = p?.dramaCues ?? [];
  if (!p || cues.length === 0) return { ok: false, count: 0, error: "没有可扫描的台词" };
  if (!hasLiveLlm()) return { ok: false, count: 0, error: "AI 暂时不可用" };

  const risks: RawRisk[] = [];
  try {
    for (let start = 0; start < cues.length; start += BATCH) {
      const batch = cues.slice(start, start + BATCH);
      const lines = batch.map((c) => `#${c.index} [${c.speaker}] ${c.zh}`).join("\n");
      const reply = await callLlmChat(systemPrompt(p), `剧名：${p.name}\n\n台词：\n${lines}`, 1400, { temperature: 0.2 });
      if (reply) risks.push(...parseRisks(reply, batch));
    }
  } catch (error) {
    if (import.meta.env.DEV) console.error("短剧风险扫描", error);
    return { ok: false, count: 0, error: "AI 暂时不可用" };
  }

  risks.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
  const evidence = new Map<RawRisk, { url: string; title: string }>();
  for (const risk of risks.slice(0, ZHIHU_LOOKUPS)) {
    const hit = (await searchZhihuInternal(risk.q))[0];
    if (hit?.url) evidence.set(risk, { url: hit.url, title: hit.title });
  }

  applyRisks(p, risks, evidence);
  store.save(projectId);
  return { ok: true, count: risks.length };
}

function applyRisks(p: ProjectData, risks: RawRisk[], evidence: Map<RawRisk, { url: string; title: string }>): void {
  const lang = store.getTargetLang(p);
  const keep = <T extends { id: string }>(items: T[]) => items.filter((item) => !item.id.startsWith(ID_PREFIX));
  p.insights = keep(p.insights);
  p.culturalFindings = keep(p.culturalFindings);
  p.adLawFindings = keep(p.adLawFindings);

  risks.forEach((risk, n) => {
    const cue = p.dramaCues!.find((c) => c.index === risk.i)!;
    cue.literal ||= risk.literal;
    const found = evidence.get(risk);
    const zhihuUrl = found?.url ?? searchLink(risk.q);
    const zhihuCite = found?.title ?? `知乎检索：${risk.q}`;
    const id = `${ID_PREFIX}${n + 1}`;
    const location = `${p.name.split("·")[0].trim()} · 字幕 #${String(risk.i).padStart(2, "0")}`;
    const options = [
      { id: `${id}-a`, label: "采用 AI 推荐译法", preview: risk.localized },
      { id: `${id}-b`, label: "保留现有译文", preview: cue.translations?.[lang] ?? cue.en },
    ];

    const cultural = CULTURAL_DIM[risk.dim];
    if (risk.dim === "平台限流" || risk.dim === "投放合规") {
      const finding: AdLawFinding = {
        id, market: p.market, severity: risk.severity, clause: risk.dim, title: `「${risk.term}」${risk.misread || "存在平台风险"}`,
        location, excerpt: cue.zh, reason: risk.reason, zhihuCite, zhihuUrl, options, selectedOption: null,
      };
      p.adLawFindings.push(finding);
    } else if (cultural) {
      const finding: CulturalFinding = {
        id, market: p.market, dimension: cultural, severity: risk.severity, title: `「${risk.term}」${risk.misread || "存在文化风险"}`,
        location, excerpt: cue.zh, reason: risk.reason, zhihuCite, zhihuUrl, options, selectedOption: null,
      };
      p.culturalFindings.push(finding);
    } else {
      const item: InsightItem = {
        id, term: risk.term, literal: risk.literal, localized: risk.localized, misread: risk.misread, reason: risk.reason,
        zhihuCite, zhihuTitle: found?.title, zhihuUrl, sourceQuote: cue.zh, lang, origin: "ai",
        sourceMode: found ? "live" : "ai_inferred", kind: "jargon", enabled: true,
      };
      p.insights.push(item);
    }
  });
}

const running = new Set<string>();

/** Starts the scan once per project, in the background, when a workbench step marked `data-auto-risk-scan` settles. */
export function installAutoRiskScan(): void {
  document.addEventListener("htmx:afterSettle", () => {
    const el = document.querySelector<HTMLElement>("[data-auto-risk-scan]");
    const id = el?.dataset.autoRiskScan;
    if (!id || running.has(id) || !hasLiveLlm()) return;
    void scanInBackground(id);
  });
}

export async function scanInBackground(projectId: string): Promise<void> {
  if (running.has(projectId)) return;
  running.add(projectId);
  window.zbToast?.("AI 正在后台通读全剧，找出直译会翻车的台词…");
  try {
    const result = await runDramaRiskScan(projectId);
    const p = store.list("drama").find((project) => project.id === projectId);
    if (p && result.ok) {
      p.riskScanAt = new Date().toISOString();
      store.save(projectId);
    }
    window.zbToast?.(result.ok
      ? (result.count ? `AI 发现 ${result.count} 处直译风险，已标在转译、排查两步和放映厅时间轴上` : "AI 通读完毕，没有发现直译风险")
      : "AI 风险扫描暂时不可用，可稍后在第 02 步重新扫描");
    refreshIfViewing(projectId);
  } finally {
    running.delete(projectId);
  }
}

/** Re-renders the open step of this project so new markers appear, unless the user is typing. */
function refreshIfViewing(projectId: string): void {
  const match = location.hash.match(/^#\/workbench\/([^/]+)\/([a-z]+)/);
  if (!match || match[1] !== projectId) return;
  const active = document.activeElement;
  if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;
  void htmx.ajax("get", `/hx/workbench/${projectId}/${match[2]}`, { target: "#main-view", swap: "innerHTML show:none" });
}
