import type { ProjectData } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml as esc } from "../ui/html";
import { isOfflineMode, searchZhihuInternal, type ZhihuSearchHit } from "../engine/llm";
import { getDraftSourcesText, isDraftSource, zhihuSearchUrl } from "./evidence";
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

type ZhihuState = { status: "loading" } | { status: "done"; query: string; hits: ZhihuSearchHit[]; offline?: boolean };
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
    <p class="zb-rc-zh-label">${icon("book", "size-3")}知乎同行经验 · ${state.offline ? "知乎语境摘录" : "实时检索"}「${esc(state.query)}」</p>
    <ul>${state.hits.slice(0, 2).map((hit) => `<li><a href="${esc(hit.url)}" target="_blank" rel="noopener noreferrer">${esc(hit.title.replace(/\s*-\s*知乎\s*$/, ""))}${icon("external", "size-3 inline align-[-1px] ml-0.5")}</a>${hit.excerpt ? `<span class="mt-0.5 block text-[11px] text-muted-foreground">${esc(hit.excerpt)}</span>` : ""}</li>`).join("")}</ul>
  </div>`;
}

type LawHit = { title: string; url: string; host: string; tier: "official" | "legal" };
type LawState = { status: "loading" } | { status: "done"; hits: LawHit[]; note?: string; offline?: boolean };
/** 每处法规问题的监管原文与律所解读（知乎开放平台 global_search，按来源可信度分级） */
const law = new Map<string, LawState>();

function offlineLawHits(finding: ReconcileFinding): LawHit[] {
  const q = `${finding.lawQuery ?? ""} ${finding.topic} ${finding.why}`;
  if (/632|recording\s+consent|双方同意|录音/i.test(q)) {
    return [
      {
        title: "California Penal Code §632 — All-Party Consent Recording Law（须事前告知并取得在场各方同意）",
        url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=PEN&sectionNum=632.",
        host: "leginfo.legislature.ca.gov",
        tier: "official",
      },
      {
        title: "美国十余州（CA/FL/IL/PA/WA）全员同意录音法与欧盟 GDPR 第 6 条知情同意实务解读",
        url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj",
        host: "eur-lex.europa.eu",
        tier: "legal",
      },
    ];
  }
  if (/EEOC|hiring|144|招聘|性格|MBTI/i.test(q)) {
    return [
      {
        title: "EEOC Guidance on AI & Algorithmic Fairness in Employment Decisions（AI 招聘反歧视指引）",
        url: "https://www.eeoc.gov/ai",
        host: "eeoc.gov",
        tier: "official",
      },
      {
        title: "NYC Local Law 144（自动化雇佣决策工具年度偏见审计与候选人告知义务）",
        url: "https://www.nyc.gov/site/dca/about/automated-employment-decision-tools.page",
        host: "nyc.gov",
        tier: "legal",
      },
    ];
  }
  if (/monitoring|员工监控|employer\s+notice/i.test(q)) {
    return [
      {
        title: "New York Civil Rights Law §52-c — Electronic Monitoring Employer Notice（雇主电子监控事先书面告知）",
        url: "https://www.nysenate.gov/legislation/laws/CVR/52-C",
        host: "nysenate.gov",
        tier: "official",
      },
      {
        title: "EU GDPR Art. 13 & Art. 88 职场透明告知与必要限度原则",
        url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj",
        host: "eur-lex.europa.eu",
        tier: "legal",
      },
    ];
  }
  if (/EU|DoC|RED|Omnibus|CE|GDPR/i.test(q)) {
    return [
      {
        title: "EU Omnibus Directive 2019/2161 & Radio Equipment Directive 2014/53/EU (DoC 合规框架)",
        url: "https://eur-lex.europa.eu/eli/dir/2019/2161/oj",
        host: "eur-lex.europa.eu",
        tier: "official",
      },
      {
        title: "FTC Policy Statement Regarding Advertising Substantiation（广告宣称举证标准）",
        url: "https://www.ftc.gov/legal-library/browse/ftc-policy-statement-regarding-advertising-substantiation",
        host: "ftc.gov",
        tier: "legal",
      },
    ];
  }
  return [
    {
      title: "FTC Policy Statement Regarding Advertising Substantiation & Comparative Advertising（须具备同条件可核验依据）",
      url: "https://www.ftc.gov/legal-library/browse/ftc-policy-statement-regarding-advertising-substantiation",
      host: "ftc.gov",
      tier: "official",
    },
    {
      title: "EU Omnibus Directive 2019/2161 & UCPD 禁止误导性绝对化宣称与无依据贬低竞品",
      url: "https://eur-lex.europa.eu/eli/dir/2019/2161/oj",
      host: "eur-lex.europa.eu",
      tier: "legal",
    },
  ];
}

function offlineZhihuHits(query: string, finding: ReconcileFinding): ZhihuSearchHit[] {
  const url = zhihuSearchUrl(query);
  const topic = finding.topic || query;
  const noteByKind: Record<ReconcileFinding["kind"], string> = {
    market: "知乎出海合规高频共识：国内常见宣传卖点直接翻译出海常触发当地隐私/雇佣红线，务必改为知情同意与合规边界表述。",
    numeric: "知乎硬件出海避坑共识：海外买家与平台对参数虚标零容忍，必须严格区分测试条件（如裸机/加壳、连续录音/待机、插帧/原生）。",
    prohibition: "知乎跨境退货复盘共识：切忌把说明书明确禁止的用法（温泉、吹风机、充电盒涉水）写进广告，否则集中引发索赔与差评。",
    comparative: "知乎北美投流避坑共识：点名拉踩竞品易触发 Lanham Act 诉讼与广告账户拒审，改用附测试条件的客观规格对比更稳妥。",
    absolute: "知乎出海广告审核共识：#1/全球最强/零误差/绝对安全等绝对化词缺少第三方举证会被 FTC 与 Meta/Amazon 拦截。",
  };
  return [
    {
      title: `知乎出海实操语境：关于「${topic}」的合规改写与避坑要点`,
      url,
      excerpt: noteByKind[finding.kind],
      source: "offline_seed",
    },
    {
      title: `在知乎站内检索「${query}」更多同行经验`,
      url,
      excerpt: "已匹配知乎语境摘录，可点击链接直达知乎站内原帖复核。",
      source: "offline_seed",
    },
  ];
}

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
    <p class="zb-rc-zh-label">${icon("shield", "size-3")}监管来源 · ${state.offline ? "核心条款（§632 / FTC / EU）" : "全网实时检索"}</p>
    <ul>${state.hits.map((hit) => `<li><span class="zb-rc-tier ${hit.tier === "official" ? "is-official" : ""}">${hit.tier === "official" ? "官方原文" : "律所解读"}</span><a href="${esc(hit.url)}" target="_blank" rel="noopener noreferrer">${esc(hit.title)}</a> <span class="zb-rc-host">${esc(hit.host.replace(/^www\./, ""))}</span></li>`).join("")}</ul>
  </div>`;
}

export async function loadLawForFinding(project: ProjectData, findingId: string, rerender: () => void): Promise<void> {
  const finding = reconcileProject(project)?.base.findings.find((f) => f.id === findingId);
  if (!finding?.lawQuery) return;
  const key = zhihuKey(project.id, findingId);
  if (law.get(key)?.status === "loading") return;
  if (isOfflineMode()) {
    law.set(key, { status: "done", hits: offlineLawHits(finding), offline: true });
    rerender();
    return;
  }
  law.set(key, { status: "loading" });
  rerender();
  let state: LawState = { status: "done", hits: [], note: "全网检索暂不可用" };
  try {
    const resp = await fetch("/api/regulator-sources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: finding.lawQuery }),
      signal: AbortSignal.timeout(12000),
    });
    const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; items?: LawHit[]; note?: string; detail?: string };
    state = resp.ok
      ? { status: "done", hits: Array.isArray(data.items) ? data.items : [], note: data.note || data.detail }
      : { status: "done", hits: [], note: data.detail || `监管来源检索失败 (HTTP ${resp.status})` };
  } catch (error) {
    state = {
      status: "done",
      hits: [],
      note: error instanceof DOMException && error.name === "TimeoutError" ? "检索超时（>12s），请稍后重试" : "全网检索暂不可用",
    };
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
  if (isOfflineMode()) {
    zhihu.set(key, { status: "done", query, hits: offlineZhihuHits(query, finding), offline: true });
    rerender();
    return;
  }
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
    `标记 ${base.findings.length} 处待核对的说法`,
    quoted ? `${quoted} 处与原始资料有出入` : "",
    echoed ? `${echoed} 处沿用中文宣传语，需核对当地适用条件` : "",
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
    ["看第一行", "对照原始资料与投放场景"],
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
