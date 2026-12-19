import { postUrl, type ScanPart, type Source } from "./adaptation/model";
import { callLlmChat, hasLiveLlm, isOfflineMode, parseLlmJson, searchZhihuInternal } from "../engine/llm";
import {
  LANG_META, MARKET_META, PLATFORM_META, store, riskScanKey,
  type AdLawFinding, type CulturalDim, type CulturalFinding, type DramaCue, type InsightItem, type ProjectData,
} from "../mock/store";

/** Handlers are attached only in the browser, so SSR-loaded tests can import this module. */
const browserWindow = (typeof window === "undefined" ? {} : window) as Window;

/**
 * AI script risk scan for uploaded short dramas: finds the lines whose word-for-word translation would be
 * misread abroad or trip a platform rule, and turns each into the same records the built-in demo carries
 * (cue.literal, Step 2 rules, Step 3 findings), so the theater timeline lights up for any upload.
 * AI judgments are recommendations only: findings start unselected and the user decides in Step 3.
 */

const DIMS = ["成语俚语", "网络黑话", "称谓", "价值观与 DEI", "宗教与节庆", "符号数字色彩", "平台限流", "投放合规"] as const;
type Dim = (typeof DIMS)[number];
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

const BATCH = 30;
const ZHIHU_LOOKUPS = 3;
const ID_PREFIX = "rs-";

function systemPrompt(p: ProjectData): string {
  const lang = LANG_META[store.getTargetLang(p)];
  const platform = PLATFORM_META[p.platform ?? "general"];
  return `你是短剧出海本地化总审校，熟悉${MARKET_META[p.market].label}观众的文化禁忌、网络用语和 ${platform.label} 平台规范。
任务：从编号的中文台词里，找出「逐字直译会让海外观众误解、出戏，或触发文化/平台/投放风险」的台词，最多 10 条，按严重程度排序。普通台词不要列出。
只返回合法 JSON 数组，不要任何解释或 Markdown：
[{"i":台词编号,"term":"引发问题的关键词（必须是该句原文中的连续子串，2-8 字）","literal":"整句逐字直译成英语（保留直译的生硬感）","misread":"海外观众可能怎样误读（中文，30 字内）","localized":"推荐的${lang.englishName}整句译文（自然口语，短剧节奏，尽量短）","reason":"为什么这样改（中文，50 字内）","severity":"blocker 或 high 或 medium","dim":"成语俚语/网络黑话/称谓/价值观与 DEI/宗教与节庆/符号数字色彩/平台限流/投放合规 之一","q":"用于知乎搜索的中文检索词（12 字内）"}]
人名、地名、品牌名本身不算风险，除非它承载了需要解释的文化含义。
用 blocker 提醒优先核对事实矛盾，high 标记容易误解的情节，medium 标记表达问题。禁止猜测平台处罚、市场共识或具体收费范围。`;
}

export function parseRisks(reply:string,batch:DramaCue[]) {
  const body = reply.trim().replace(/^```(?:json)?/i,"").replace(/```$/,"").trim();
  let parsed:unknown[] = [];
  let complete = false;
  const parsedJson = parseLlmJson<unknown>(reply);
  if (Array.isArray(parsedJson)) {
    parsed = parsedJson;
    complete = true;
  } else {
    // Keep complete candidates from a truncated response without marking the batch finished.
    for (const chunk of body.match(/\{[^{}]*\}/g) ?? []) {
      try { parsed.push(JSON.parse(chunk)); } catch { /* trailing fragment */ }
    }
  }
  const byIndex = new Map(batch.map((c) => [c.index, c]));
  const risks:RawRisk[] = parsed.filter((r): r is RawRisk => {
    if (!r || typeof r !== "object") return false;
    const x = r as Partial<RawRisk>;
    const cue = typeof x.i === "number" ? byIndex.get(x.i) : undefined;
    return !!cue && typeof x.term === "string" && x.term.length >= 1 && cue.zh.includes(x.term)
      && typeof x.localized === "string" && x.localized.trim().length > 0
      && typeof x.literal === "string" && !!x.literal.trim() && typeof x.reason === "string" && !!x.reason.trim();
  }).map((x) => ({
    ...x,
    severity: x.severity === "blocker" || x.severity === "high" ? x.severity : "medium",
    misread: typeof x.misread === "string" ? x.misread : "",
    dim: (DIMS as readonly string[]).includes(String(x.dim)) ? x.dim : "成语俚语",
    q: String(typeof x.q === "string" && x.q ? x.q : x.term).slice(0, 24),
  }));
  const status:ScanPart["status"] = complete && risks.length === parsed.length ? "ok" : risks.length ? "partial" : "failed";
  return {risks,status};
}

const CULTURAL_DIM: Partial<Record<Dim, CulturalDim>> = {
  "价值观与 DEI": "价值观与 DEI",
  "宗教与节庆": "宗教与节庆",
  "符号数字色彩": "符号数字色彩",
};
const SEVERITY_RANK = { blocker: 0, high: 1, medium: 2 } as const;
export { riskScanKey };

/** ASCII-only id fragment (ids travel in HTMX URLs). */
function shortHash(text: string): string {
  let h = 5381;
  for (const ch of text) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0;
  return h.toString(36);
}

const searchLink = (q: string) => `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(q)}`;

export interface RiskScanResult {
  ok: boolean;
  count: number;
  offline?: boolean;
  error?: string;
}

const inFlight = new Map<string,Promise<RiskScanResult>>();
export function runDramaRiskScan(projectId:string):Promise<RiskScanResult> {
  const p = store.list("drama").find(project => project.id === projectId);
  if (!p?.dramaCues?.length) return Promise.resolve({ok:false,count:0,error:"没有可扫描的台词"});
  if (isOfflineMode() || !hasLiveLlm()) {
    const addedCorpus = store.syncCorpusInsights(projectId);
    store.rescanProject(projectId);
    const findingsCount =
      store.getAdLawFindings(p).filter((f) => !/^(law|cul)-pass/.test(f.id)).length +
      store.getCulturalFindings(p).filter((f) => !/^(law|cul)-pass/.test(f.id)).length;
    return Promise.resolve({ ok: true, count: addedCorpus + findingsCount, offline: true });
  }
  const key = riskScanKey(p);
  const id = projectId+"|"+key;
  const running = inFlight.get(id);
  if (running) return running;
  const request = scan(p,key).finally(()=>inFlight.delete(id));
  inFlight.set(id,request);
  return request;
}

export function incompleteRanges(parts:ScanPart[]) {
  return parts.filter(s => s.status !== "ok").map(s =>
    "#"+s.start+"–"+s.end+" "+(s.truncated ? "输出被截断" : s.status === "partial" ? "仅部分返回" : "未完成")+"（第 "+s.attempts+" 次）").join("、");
}

export function scanProgress(parts:ScanPart[],total:number) {
  const done = parts.reduce((n,part)=>n+(part.status === "ok" ? part.end-part.start+1 : 0),0);
  return "已完成 "+done+"/"+total+" 句。"+incompleteRanges(parts);
}

async function scan(p:ProjectData,key:string):Promise<RiskScanResult> {
  const cues = [...p.dramaCues!];
  const previous = p.riskScan?.key === key ? p.riskScan.parts : [];
  const retry = previous.some(part => part.status !== "ok");
  const parts:ScanPart[] = [];
  const replaced = new Set<number>();
  const risks:RawRisk[] = [];
  for (let start=0; start<cues.length; start+=BATCH) {
    if (riskScanKey(p) !== key) return {ok:false,count:0,error:"剧本或设置发生变化，已放弃过期扫描"};
    const batch = cues.slice(start,start+BATCH);
    const prior = previous.find(part => part.start === batch[0].index && part.end === batch.at(-1)!.index);
    if (retry && prior?.status === "ok") { parts.push(prior); continue; }
    const part:ScanPart = {start:batch[0].index,end:batch.at(-1)!.index,status:"failed",attempts:(prior?.attempts ?? 0)+1};
    try {
      const lines = batch.map(c => "#"+c.index+" ["+c.speaker+"] "+c.zh).join("\n");
      const reply = await callLlmChat(systemPrompt(p),"剧名："+p.name+"\n\n台词：\n"+lines,2600,{temperature:0.2,onTruncated:()=>{part.truncated=true;}});
      const parsed = parseRisks(reply ?? "",batch);
      part.status = part.truncated ? (parsed.risks.length ? "partial" : "failed") : parsed.status;
      if (part.status === "ok") batch.forEach(c => replaced.add(c.index));
      risks.push(...parsed.risks);
    } catch {
      // Keep working on other batches and report exactly which one failed.
    }
    parts.push(part);
  }
  const ordered = [...new Map(risks.map(r => [JSON.stringify([r.i,r.dim,r.term]),r])).values()];
  ordered.sort((a,b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
  const evidence = new Map<RawRisk,Source>();
  await Promise.all(ordered.slice(0,ZHIHU_LOOKUPS).map(async risk => {
    if (riskScanKey(p) !== key) return;
    const hit = (await searchZhihuInternal(risk.q)).find(item => (item.source === "zhihu_open_api" || item.source === "zhihu_cache") && postUrl(item.url) && item.title);
    if (hit) evidence.set(risk,{url:postUrl(hit.url),title:hit.title,excerpt:hit.excerpt,origin:hit.source === "zhihu_cache" ? "cache":"live"});
  }));
  const current = store.list("drama").find(project => project.id === p.id);
  if (current !== p || riskScanKey(p) !== key) return {ok:false,count:0,error:"字幕或设置在扫描期间有变动"};
  const same = p.riskScan?.key === key || p.riskScanKey === key;
  applyRisks(p,ordered,evidence,replaced,same);
  p.riskScan = {key,parts};
  const incomplete = incompleteRanges(parts);
  p.riskScanKey = incomplete ? undefined : key;
  store.save(p.id);
  const count = [...p.insights,...p.culturalFindings,...p.adLawFindings].filter(i => i.id.startsWith(ID_PREFIX)).length;
  return {ok:!incomplete,count,error:incomplete || undefined};
}

function applyRisks(p:ProjectData, risks:RawRisk[], evidence:Map<RawRisk,Source>, replaced:Set<number>, same:boolean):void {
  const lang = store.getTargetLang(p);
  const cueIds = new Map(p.dramaCues!.map(c => [c.index,c.id]));
  const changed = new Set(risks.map(r => ID_PREFIX+cueIds.get(r.i)+"-"+shortHash(r.dim+"|"+r.term)));
  const refreshed = new Set([...replaced].map(i => cueIds.get(i)));
  const keep = <T extends {id:string}>(items:T[]) => items.filter(item => {
    if (!item.id.startsWith(ID_PREFIX)) return true;
    if (!same || changed.has(item.id)) return false;
    return !refreshed.has(item.id.slice(ID_PREFIX.length,item.id.lastIndexOf("-")));
  });
  for (const cue of p.dramaCues!) {
    if (cue.scanLiteral && (!same || replaced.has(cue.index))) { cue.literal = undefined; cue.scanLiteral = undefined; }
  }
  const previous = new Map(p.insights.filter((i) => i.id.startsWith(ID_PREFIX)).map((i) => [i.id, i]));
  const previousChoice = new Map([...p.culturalFindings, ...p.adLawFindings]
    .filter((f) => f.id.startsWith(ID_PREFIX)).map((f) => [f.id, f]));
  p.insights = keep(p.insights);
  p.culturalFindings = keep(p.culturalFindings);
  p.adLawFindings = keep(p.adLawFindings);
  const seen = new Set<string>();

  risks.forEach((risk) => {
    const cue = p.dramaCues!.find((c) => c.id === cueIds.get(risk.i));
    if (!cue) return;
    // Stable id per (line, category, term) so a re-scan keeps the user's on/off and option choices.
    const id = `${ID_PREFIX}${cue.id}-${shortHash(`${risk.dim}|${risk.term}`)}`;
    if (seen.has(id)) return;
    seen.add(id);
    cue.literal = risk.literal;
    cue.scanLiteral = true;
    const found = evidence.get(risk);
    const zhihuUrl = found?.url ?? searchLink(risk.q);
    const zhihuCite = found?.title ?? `知乎检索：${risk.q}`;
    const location = `${p.name.split("·")[0].trim()} · 字幕 #${String(risk.i).padStart(2, "0")}`;
    const options = [
      { id: `${id}-a`, label: "采用 AI 推荐译法", preview: risk.localized },
      { id: `${id}-b`, label: "保留现有译文", preview: cue.translations?.[lang] ?? cue.en },
    ];

    const last = previousChoice.get(id);
    const selectedOption = same && last && last.options[0]?.preview === risk.localized ? last.selectedOption : null;
    const zhihuExcerpt = found?.excerpt;
    const zhihuOrigin = found?.origin === "cache" ? "cache" : found ? "live" : undefined;
    const cultural = CULTURAL_DIM[risk.dim];
    if (risk.dim === "平台限流" || risk.dim === "投放合规") {
      const finding: AdLawFinding = {
        id, market: p.market, severity: risk.severity, clause: risk.dim, title: `「${risk.term}」${risk.misread || "存在平台风险"}`,
        location, excerpt: cue.zh, reason: risk.reason, zhihuCite, zhihuUrl, zhihuExcerpt, zhihuOrigin, options, selectedOption,
      };
      p.adLawFindings.push(finding);
    } else if (cultural) {
      const finding: CulturalFinding = {
        id, market: p.market, dimension: cultural, severity: risk.severity, title: `「${risk.term}」${risk.misread || "存在文化风险"}`,
        location, excerpt: cue.zh, reason: risk.reason, zhihuCite, zhihuUrl, zhihuExcerpt, zhihuOrigin, options, selectedOption,
      };
      p.culturalFindings.push(finding);
    } else {
      const item: InsightItem = {
        id, term: risk.term, literal: risk.literal, localized: risk.localized, misread: risk.misread, reason: risk.reason,
        zhihuCite, zhihuTitle: found?.title, zhihuUrl, sourceQuote: cue.zh, lang, origin: "ai",
        sourceMode: zhihuOrigin ?? "ai_inferred", zhihuExcerpt, kind: "jargon",
        // AI suggestions start switched off: the user turns them on in Step 2 before they steer translation.
        enabled: same && previous.get(id)?.localized === risk.localized && !!previous.get(id)?.enabled,
      };
      p.insights.push(item);
    }
  });
}

const running = new Set<string>();
/** Projects auto-scanned in this session: a failed scan is not retried on every page change (the Step 2 button still can). */
const autoTried = new Set<string>();

/** Starts the scan once per project, in the background, when a workbench step marked `data-auto-risk-scan` settles. */
export function installAutoRiskScan(): void {
  document.addEventListener("htmx:afterSettle", (event) => {
    if ((event as CustomEvent<{ target?: HTMLElement }>).detail?.target?.id !== "main-view") return;
    const el = document.querySelector<HTMLElement>("#main-view [data-auto-risk-scan]");
    const id = el?.dataset.autoRiskScan;
    const p = id ? store.list("drama").find((project) => project.id === id) : undefined;
    const tryKey = p ? `${id}|${riskScanKey(p)}` : "";
    if (!id || !p || autoTried.has(tryKey) || !hasLiveLlm()) return;
    autoTried.add(tryKey);
    void scanInBackground(id);
  });
}

export async function scanInBackground(projectId: string): Promise<void> {
  const p = store.list("drama").find(project => project.id === projectId);
  if (!p) return;
  const run = projectId+"|"+riskScanKey(p);
  if (running.has(run)) return;
  running.add(run);
  if (!isOfflineMode() && hasLiveLlm()) {
    window.zbToast?.("AI 正在后台通读全剧，找出直译会翻车的台词…");
  }
  try {
    const result = await runDramaRiskScan(projectId);
    if (run !== projectId+"|"+riskScanKey(p)) return;
    if (!result.ok) {
      refreshIfViewing(projectId);
      window.zbToast?.(`AI 风险扫描没有完成（${result.error ?? "暂时不可用"}），可在第 02 步重新扫描`);
      return;
    }
    if (result.offline) {
      window.zbToast?.(
        result.count > 0
          ? `已完成全剧合规与语境复扫，同步 ${result.count} 处语料与排查项`
          : "已完成全剧合规与语境复扫，未发现新增高危项"
      );
      refreshIfViewing(projectId);
      return;
    }
    window.zbToast?.(result.count
      ? `AI 发现 ${result.count} 处直译风险，已标在转译、排查两步和放映厅时间轴上，由你决定是否采用`
      : "AI 通读完毕，没有发现直译风险");
    refreshIfViewing(projectId);
  } finally {
    running.delete(run);
  }
}

/** Re-renders the open step of this project so new markers appear, unless the user is typing. */
function refreshIfViewing(projectId: string): void {
  const match = location.hash.match(/^#\/workbench\/([^/]+)\/([a-z]+)/);
  if (!match || match[1] !== projectId) return;
  const active = document.activeElement;
  if (document.querySelector("dialog[open], #zb-studio") || (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName))) return;
  // htmx is read from window (main.ts exposes it): importing it here would break SSR-loaded unit tests.
  void (window as unknown as { htmx?: { ajax: (verb: string, path: string, opts: object) => Promise<void> } }).htmx
    ?.ajax("get", `/hx/workbench/${projectId}/${match[2]}`, { target: "#main-view", swap: "innerHTML show:none" });
}

declare global {
  interface Window {
    zbRiskScanNow: (projectId: string) => void;
    zbAdoptAiSuggestions: (projectId: string, adopt: boolean) => void;
  }
}

browserWindow.zbRiskScanNow = (projectId) => { void scanInBackground(projectId); };

/** Switches every AI line suggestion on (or back off) in one go; the per-rule buttons still work afterwards. */
browserWindow.zbAdoptAiSuggestions = (projectId, adopt) => {
  const p = store.list("drama").find((project) => project.id === projectId);
  if (!p) return;
  let changed = 0;
  for (const item of p.insights) {
    if (item.id.startsWith(ID_PREFIX) && item.enabled !== adopt) { item.enabled = adopt; changed += 1; }
  }
  store.save(projectId);
  window.zbToast?.(adopt ? `已采用 ${changed} 条 AI 建议，精译时会按这些说法处理` : `已撤回 ${changed} 条 AI 建议`);
  refreshIfViewing(projectId);
};

/** Step 02 header card: what the AI scan found and the two actions on it. */
export function renderRiskScanBar(p: ProjectData): string {
  if (p.scenario !== "drama" || p.isDemo || !(p.dramaCues?.length)) return "";
  const done = p.riskScanKey === riskScanKey(p);
  const ai = p.insights.filter((i) => i.id.startsWith(ID_PREFIX));
  const on = ai.filter((i) => i.enabled).length;
  const findings = [...p.culturalFindings, ...p.adLawFindings].filter((f) => f.id.startsWith(ID_PREFIX)).length;
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const id = esc(p.id);
  const incomplete = p.riskScan?.key === riskScanKey(p) ? incompleteRanges(p.riskScan.parts) : "";
  const summary = done
    ? `AI 已通读全剧 ${p.dramaCues!.length} 句：${ai.length} 条台词转译建议（已采用 ${on} 条）${findings ? `，${findings} 处文化或投放风险在第 03 步等你决定` : ""}。`
    : incomplete ? scanProgress(p.riskScan!.parts,p.dramaCues.length)+"。保留已解析候选，可单独重试。"
    : isOfflineMode() ? "点击「立即扫描」执行全剧法规与文化误读复扫。"
    : hasLiveLlm() ? "待完成扫描。返回建议前可继续查看原稿。" : "未检测到在线模型，点击「立即扫描」将使用本地规则引擎复扫。";
  return `
    <div class="surface-card flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p class="text-xs leading-relaxed text-muted-foreground"><span class="mr-1.5 font-semibold text-foreground">AI 全剧风险扫描</span>${summary}</p>
      <div class="flex shrink-0 flex-wrap gap-2">
        ${done && ai.length && on < ai.length ? `<button type="button" class="btn" data-variant="primary" data-size="xs" onclick="window.zbAdoptAiSuggestions('${id}', true)">全部采用 AI 建议</button>` : ""}
        ${done && on > 0 ? `<button type="button" class="btn" data-variant="ghost" data-size="xs" onclick="window.zbAdoptAiSuggestions('${id}', false)">撤回全部采用</button>` : ""}
        <button type="button" class="btn" data-variant="outline" data-size="xs" onclick="window.zbRiskScanNow('${id}')">${done ? "重新扫描" : incomplete ? "只重试未完成批次" : "立即扫描"}</button>
      </div>
    </div>`;
}
