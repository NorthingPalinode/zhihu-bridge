import type { ProjectData } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml as esc } from "../ui/html";
import { searchZhihuInternal, type ZhihuSearchHit } from "../engine/llm";
import { getDraftSourcesText, isDraftSource } from "./evidence";
import { KIND_LABEL, applyFixes, reconcileDraft, type ReconcileFinding, type ReconcileResult } from "./reconcile";

const KIND_TONE: Record<ReconcileFinding["kind"], string> = {
  numeric: "zb-tone-danger",
  prohibition: "zb-tone-danger",
  market: "zb-tone-danger",
  comparative: "zb-tone-warn",
  absolute: "zb-tone-warn",
};
const VISIBLE_ROWS = 4;

/** 评委「一键改字试测」的临时状态：只存在于当前页面，不写入项目 */
const tried = new Map<string, Set<string>>();
const lastDelta = new Map<string, string>();

type ZhihuState = { status: "loading" } | { status: "done"; query: string; hits: ZhihuSearchHit[] };
/** 每处问题的知乎同行经验（按需检索，后端另有 24 小时缓存） */
const zhihu = new Map<string, ZhihuState>();
const CATEGORY_RE = /运动相机|全景相机|无线耳机|开放式耳机|骨传导耳机|耳机|智能戒指|戒指|手表|榨汁杯|榨汁机|料理机|破壁机|吹风机|剃须刀|电动牙刷|冲牙器|扫地机|投影仪|充电宝|电饭煲|空气炸锅|相机/;

function categoryOf(project: ProjectData): string {
  const text = [project.name, getDraftSourcesText(project), ...project.sources.map((s) => (s.content ?? "").slice(0, 1500))].join(" ");
  return text.match(CATEGORY_RE)?.[0] ?? "";
}

function zhihuQuery(project: ProjectData, f: ReconcileFinding): string {
  if (f.kind === "comparative" || f.kind === "absolute") {
    const market = project.market === "US" ? "美国" : project.market === "EU" ? "欧盟" : project.market === "JP" ? "日本" : "";
    return [market, f.topic].filter(Boolean).join(" ");
  }
  return [categoryOf(project), f.topic].filter(Boolean).join(" ");
}

function zhihuKey(projectId: string, findingId: string): string {
  return projectId + "|" + findingId;
}

function zhihuButton(projectId: string, f: ReconcileFinding): string {
  if (zhihu.get(zhihuKey(projectId, f.id))) return "";
  return `<button type="button" class="zb-rc-zh-btn" onclick="window.zbReconcileZhihu?.('${encodeURIComponent(projectId)}','${esc(f.id)}')">
      ${icon("book", "size-3")}知乎同行怎么说</button>`;
}

function zhihuPanel(projectId: string, f: ReconcileFinding): string {
  const state = zhihu.get(zhihuKey(projectId, f.id));
  if (!state) return "";
  if (state.status === "loading") {
    return `<p class="zb-rc-zh" role="status">${icon("refresh", "size-3 animate-spin")}正在实时检索知乎…</p>`;
  }
  if (!state.hits.length) {
    return `<p class="zb-rc-zh">知乎暂无直接相关的讨论（检索词：${esc(state.query)}），不硬凑参考。</p>`;
  }
  return `<div class="zb-rc-zh">
    <p class="zb-rc-zh-label">${icon("book", "size-3")}知乎同行经验 · 实时检索「${esc(state.query)}」</p>
    <ul>${state.hits.slice(0, 2).map((hit) => `<li><a href="${esc(hit.url)}" target="_blank" rel="noopener noreferrer">${esc(hit.title.replace(/\s*-\s*知乎\s*$/, ""))}${icon("external", "size-3 inline align-[-1px] ml-0.5")}</a></li>`).join("")}</ul>
  </div>`;
}

type LawHit = { title: string; url: string; host: string; tier: "official" | "legal" };
type LawState = { status: "loading" } | { status: "done"; hits: LawHit[]; note?: string };
/** 每处法规问题的监管原文与律所解读（知乎开放平台 global_search，按来源可信度分级） */
const law = new Map<string, LawState>();

function lawButton(projectId: string, f: ReconcileFinding): string {
  if (!f.lawQuery || law.get(zhihuKey(projectId, f.id))) return "";
  return `<button type="button" class="zb-rc-zh-btn" onclick="window.zbReconcileLaw?.('${encodeURIComponent(projectId)}','${esc(f.id)}')">
      ${icon("shield", "size-3")}监管原文与律所解读</button>`;
}

function lawPanel(projectId: string, f: ReconcileFinding): string {
  const state = f.lawQuery ? law.get(zhihuKey(projectId, f.id)) : undefined;
  if (!state) return "";
  if (state.status === "loading") {
    return `<p class="zb-rc-zh" role="status">${icon("refresh", "size-3 animate-spin")}正在检索官方监管来源…</p>`;
  }
  if (!state.hits.length) {
    return `<p class="zb-rc-zh">${esc(state.note || "这次没有检索到官方监管原文或律所解读")}，不用营销文章充数。</p>`;
  }
  return `<div class="zb-rc-zh">
    <p class="zb-rc-zh-label">${icon("shield", "size-3")}监管来源 · 全网实时检索</p>
    <ul>${state.hits.map((hit) => `<li><span class="zb-rc-tier ${hit.tier === "official" ? "is-official" : ""}">${hit.tier === "official" ? "官方原文" : "律所解读"}</span><a href="${esc(hit.url)}" target="_blank" rel="noopener noreferrer">${esc(hit.title)}</a> <span class="zb-rc-host">${esc(hit.host.replace(/^www\./, ""))}</span></li>`).join("")}</ul>
  </div>`;
}

export async function loadLawForFinding(project: ProjectData, findingId: string, rerender: () => void): Promise<void> {
  const finding = reconcileProject(project)?.base.findings.find((f) => f.id === findingId);
  if (!finding?.lawQuery) return;
  const key = zhihuKey(project.id, findingId);
  if (law.get(key)?.status === "loading") return;
  law.set(key, { status: "loading" });
  rerender();
  let state: LawState = { status: "done", hits: [], note: "全网检索暂不可用" };
  try {
    const resp = await fetch("/api/regulator-sources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: finding.lawQuery }),
    });
    const data = (await resp.json()) as { ok?: boolean; items?: LawHit[]; note?: string; detail?: string };
    state = { status: "done", hits: Array.isArray(data.items) ? data.items : [], note: data.note || data.detail };
  } catch {
    // 保持「暂不可用」的诚实提示
  }
  law.set(key, state);
  rerender();
}

/** 检索某处问题的知乎同行经验；rerender 在状态变化时重绘对账卡 */
export async function loadZhihuForFinding(project: ProjectData, findingId: string, rerender: () => void): Promise<void> {
  const finding = reconcileProject(project)?.base.findings.find((f) => f.id === findingId);
  if (!finding) return;
  const key = zhihuKey(project.id, findingId);
  if (zhihu.get(key)?.status === "loading") return;
  const query = zhihuQuery(project, finding);
  zhihu.set(key, { status: "loading" });
  rerender();
  const hits = await searchZhihuInternal(query);
  zhihu.set(key, { status: "done", query, hits: hits.filter((h) => /zhihu\.com/.test(h.url)) });
  rerender();
}

function officialDocs(project: ProjectData) {
  return project.sources
    .filter((s) => !isDraftSource(s) && (!s.status || s.status === "parsed") && s.content?.trim())
    .map((s) => ({ name: s.name, content: s.content! }));
}

export function reconcileProject(project: ProjectData): { base: ReconcileResult; current: ReconcileResult; applied: Set<string> } | null {
  const draft = getDraftSourcesText(project);
  const docs = officialDocs(project);
  if (!draft.trim() || !docs.length) return null;
  const options = { market: project.market };
  const base = reconcileDraft(draft, docs, options);
  const applied = tried.get(project.id) ?? new Set<string>();
  const fixes = base.findings.filter((f) => applied.has(f.id));
  const current = fixes.length ? reconcileDraft(applyFixes(draft, fixes), docs, options) : base;
  return { base, current, applied };
}

function highlight(sentence: string, hit: string): string {
  const at = sentence.indexOf(hit);
  if (at < 0) return esc(sentence);
  return `${esc(sentence.slice(0, at))}<mark class="zb-rc-hit">${esc(hit)}</mark>${esc(sentence.slice(at + hit.length))}`;
}

function shortSource(name?: string): string {
  if (!name) return "";
  return name.replace(/\.(pdf|docx?|md|txt|csv)$/i, "").replace(/_/g, " ").slice(0, 34);
}

/**
 * One finding in the unified 4-part evidence sequence:
 * ① 原句（推广初稿）→ ② 问题 / 误读 → ③ 依据（官方原件 / 监管与知乎）→ ④ 改法（合规改法 + 试改）
 */
function row(projectId: string, f: ReconcileFinding, fixed: boolean): string {
  const panels = [lawPanel(projectId, f), zhihuPanel(projectId, f)].filter(Boolean);
  const issueWarn = f.kind === "comparative" || f.kind === "absolute";
  const evidenceTitle = f.officialEcho
    ? "依据 · 官方中文也这样写（海外照搬违法）"
    : f.officialQuote
      ? "依据 · 官方原件原文"
      : f.kind === "market"
        ? "依据 · 目标市场法规"
        : "依据 · 官方核验";
  return `<li class="zb-rc-row ${fixed ? "is-fixed" : ""}" data-finding="${esc(f.id)}">
    <div class="zb-rc-quad">
      <div class="zb-ev-step is-source">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 推广初稿</span></span>
          <span class="zb-chip ${KIND_TONE[f.kind]}">${KIND_LABEL[f.kind]}</span>
        </div>
        <p class="zb-rc-draft">${highlight(f.sentence, f.hit)}</p>
      </div>

      <div class="zb-ev-step is-issue ${issueWarn ? "is-warn" : ""}">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
        <p class="text-[12.5px] leading-relaxed text-foreground/90">${esc(f.why)}</p>
      </div>

      <div class="zb-ev-step is-evidence">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${evidenceTitle}</span></div>
        ${f.officialQuote
          ? `<blockquote class="zb-rc-quote ${f.officialEcho ? "is-echo" : ""}">${esc(f.officialQuote.replace(/^[•·#\s-]+/, ""))}</blockquote>
             <p class="zb-rc-src" title="${esc(f.officialSource ?? "")}">${esc(shortSource(f.officialSource))}</p>`
          : f.kind === "market"
            ? `<p class="text-xs text-muted-foreground">按目标市场监管条款判定，可点击下方检索官方监管原文或知乎同行经验。</p>`
            : `<p class="text-xs text-muted-foreground">原始资料中未检出对应支撑依据。</p>`}
        <div class="mt-2 flex flex-wrap items-center gap-1.5">${lawButton(projectId, f)}${zhihuButton(projectId, f)}</div>
      </div>

      <div class="zb-ev-step is-fix flex flex-col justify-between gap-2">
        <div>
          <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 合规改法</span></div>
          <p class="zb-rc-fix">${esc(f.fix)}</p>
        </div>
        <div class="zb-rc-actions">
          <button type="button" class="zb-rc-try" aria-pressed="${fixed}"
            onclick="window.zbReconcileTry?.('${encodeURIComponent(projectId)}','${esc(f.id)}')">
            ${fixed ? `${icon("refresh", "size-3")}撤回试改` : `${icon("sparkles", "size-3")}按此试改`}
          </button>
        </div>
      </div>
    </div>
    ${panels.length ? `<div class="zb-rc-evidence ${panels.length > 1 ? "is-pair" : ""}">${panels.join("")}</div>` : ""}
  </li>`;
}

export function renderReconcileCard(project: ProjectData): string {
  const data = reconcileProject(project);
  if (!data) return "";
  const { base, current, applied } = data;
  if (!base.findings.length) {
    return `<section id="zb-reconcile" class="zb-rc zb-rc-clean">
      ${icon("shield", "size-5")}<div><h2>推广初稿已与官方原件逐句对账</h2>
      <p>${base.sentenceCount} 句全部有依据，未发现数值不符、违背官方警示、绝对化或贬低竞品的说法。</p></div>
    </section>`;
  }
  const counts = (Object.keys(KIND_LABEL) as ReconcileFinding["kind"][])
    .map((k) => [k, base.findings.filter((f) => f.kind === k).length] as const)
    .filter(([, n]) => n);
  const quoted = base.findings.filter((f) => f.officialQuote && !f.officialEcho).length;
  const echoed = base.findings.filter((f) => f.officialEcho).length;
  const headline = [
    `拦下 ${base.findings.length} 处会出事的说法`,
    quoted ? `${quoted} 处被官方原文直接推翻` : "",
    echoed ? `${echoed} 处照搬官方中文宣传语，海外会违法` : "",
  ].filter(Boolean).join("，");
  const delta = lastDelta.get(project.id);
  // 最严重的排在最前：评委第一眼看到的应是法规与数值问题，而不是措辞问题
  const severity: ReconcileFinding["kind"][] = ["market", "numeric", "prohibition", "comparative", "absolute"];
  const ordered = base.findings
    .map((f, i) => ({ f, i }))
    .sort((a, b) => severity.indexOf(a.f.kind) - severity.indexOf(b.f.kind) || a.i - b.i)
    .map(({ f }) => f);
  const rows = ordered.map((f) => row(project.id, f, applied.has(f.id)));
  return `<section id="zb-reconcile" class="zb-rc" aria-labelledby="zb-rc-title">
    <header class="zb-rc-head">
      <div class="min-w-0">
        <p class="zb-rc-kicker">${icon("shield", "size-3.5")}推广初稿 × 官方原件 · 逐句对账</p>
        <h2 id="zb-rc-title">${headline}</h2>
        <div class="zb-rc-counts">${counts.map(([k, n]) => `<span class="zb-chip ${KIND_TONE[k]}">${KIND_LABEL[k]} ${n}</span>`).join("")}</div>
      </div>
      <div class="zb-rc-score" role="img" aria-label="上线风险 ${base.score} 分，按建议修改后 ${base.scoreAfter} 分">
        <div><span class="zb-rc-score-label">上线前风险</span><strong class="is-bad">${current.score}</strong></div>
        ${icon("arrowRight", "size-5 opacity-60")}
        <div><span class="zb-rc-score-label">全部按官方改后</span><strong class="is-good">${base.scoreAfter}</strong></div>
      </div>
    </header>
    ${project.isDemo && !guideDismissed() ? renderGuide() : ""}
    <ol class="zb-rc-list">${rows.slice(0, VISIBLE_ROWS).join("")}</ol>
    ${rows.length > VISIBLE_ROWS ? `<details class="zb-rc-more"><summary>展开其余 ${rows.length - VISIBLE_ROWS} 处</summary><ol class="zb-rc-list">${rows.slice(VISIBLE_ROWS).join("")}</ol></details>` : ""}
    <p class="zb-rc-foot">${delta ? `<span class="zb-rc-delta" role="status">${esc(delta)}</span>` : `${icon("sparkles", "size-3.5")}<span>规则判定、零模型调用：同一份资料每次结果一致。点「按此试改」可实时重算风险。</span>`}</p>
  </section>`;
}

/** 切换某一处的试改状态，返回给用户看的变化说明 */
const GUIDE_KEY = "zb_rc_guide_dismissed";
let guideClosedInMemory = false;

function guideDismissed(): boolean {
  if (guideClosedInMemory) return true;
  try {
    return localStorage.getItem(GUIDE_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissReconcileGuide(): void {
  guideClosedInMemory = true;
  try {
    localStorage.setItem(GUIDE_KEY, "1");
  } catch {
    // 隐私模式下只在本页记住
  }
}

/** 评委 90 秒体验路径：不弹窗、不打断，看完可关 */
function renderGuide(): string {
  const steps = [
    ["看第一行", "照搬官方中文宣传语，到美国就违法"],
    ["点「按此试改」", "风险分实时下降"],
    ["点「监管原文」或「知乎同行」", "实时检索出处"],
    ["点底部「下一步」", "一路走到合规英文文案和海报"],
  ];
  return `<div class="zb-rc-guide" role="note" aria-label="90 秒体验路径">
    <span class="zb-rc-guide-title">${icon("sparkles", "size-3.5")}90 秒体验路径</span>
    <ol>${steps.map(([what, why], i) => `<li><span class="zb-rc-guide-num">${i + 1}</span><strong>${what}</strong><span>${why}</span></li>`).join("")}</ol>
    <button type="button" class="zb-rc-guide-close" aria-label="关闭体验路径" onclick="window.zbReconcileGuideDismiss?.()">${icon("x", "size-3.5")}</button>
  </div>`;
}

export function toggleReconcileTry(project: ProjectData, findingId: string): string {
  const before = reconcileProject(project);
  if (!before) return "";
  const set = new Set(tried.get(project.id) ?? []);
  const finding = before.base.findings.find((f) => f.id === findingId);
  if (!finding) return "";
  const undo = set.has(findingId);
  if (undo) set.delete(findingId);
  else set.add(findingId);
  tried.set(project.id, set);
  const after = reconcileProject(project)!;
  const msg = `已实时重算 · 风险 ${before.current.score} → ${after.current.score} · ${undo ? "撤回" : "改掉"} 1 处「${KIND_LABEL[finding.kind]}」：${finding.hit.slice(0, 18)}`;
  lastDelta.set(project.id, msg);
  return msg;
}
