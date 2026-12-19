import type { InsightItem, ProductAdCopy, ProjectData } from "../mock/store";
import { escapeHtml as esc } from "../ui/html";
import { icon } from "../ui/icons";
import { isDraftSource, zhihuSearchUrl } from "./evidence";
import { assembleProductCopy } from "./generator";
import { isJargonRule, normalizeProductInsights, scanProductInsights, termDefinition, type InsightScan } from "./insights";

const target = 'hx-target="#main-view" hx-swap="innerHTML"';
const labels = { live: "知乎实检", cache: "本地缓存", seed: "知乎检索", ai_inferred: "AI 语境推断", custom: "自定义术语" };
const tones = { live: "zb-tone-ok", cache: "zb-tone-info", seed: "zb-tone-info", ai_inferred: "zb-tone-warn", custom: "zb-tone-neutral" };
const han = /\p{Script=Han}/u;

/** Where an enabled rule ends up in the draft poster — the same copy the live panel on the right renders. */
function landingFor(rule: InsightItem, copy: ProductAdCopy): { label: string; field: string; tone: string } {
  if (!rule.enabled) return { label: "已停用 · 不进入海报", field: "", tone: "zb-tone-neutral" };
  if (isJargonRule(rule)) return { label: "措辞指引 · 不单独成卖点", field: "", tone: "zb-tone-info" };
  const bullet = (copy.bulletTraces ?? []).findIndex((trace) => trace.insightTerm === rule.term);
  if (bullet >= 0) return { label: `海报卖点 ${bullet + 1}`, field: `bullet:${bullet}`, tone: "zb-tone-ok" };
  if ((copy.supplementalTraces ?? []).some((trace) => trace.insightTerm === rule.term)) {
    return { label: "海报副标题", field: "subheadline", tone: "zb-tone-ok" };
  }
  if (han.test(rule.localized) || !/[a-z]/i.test(rule.localized)) return { label: "待补英文表达", field: "", tone: "zb-tone-warn" };
  return { label: "排在前 3 条卖点之后", field: "", tone: "zb-tone-neutral" };
}

/** Older rules carry no quote; find the first material line that mentions the term. */
function locateRule(p: ProjectData, rule: InsightItem): { quote: string; file: string } | undefined {
  if (rule.sourceQuote) return { quote: rule.sourceQuote, file: rule.sourceFile ?? "" };
  const pattern = termDefinition(rule.term)?.pattern;
  const cues = [rule.term, rule.factRef].filter((cue): cue is string => Boolean(cue && cue.length >= 2));
  for (const source of [...p.sources.filter(isDraftSource), ...p.sources.filter((s) => !isDraftSource(s))]) {
    const line = (source.content ?? "").split(/\r?\n/).map((l) => l.trim())
      .find((l) => l && (pattern?.test(l) || cues.some((cue) => l.toLowerCase().includes(cue.toLowerCase()))));
    if (line) return { quote: line.replace(/^[#>*+\-•·\s\d.、)]+/, "").slice(0, 140), file: source.name };
  }
  return undefined;
}

function fileLabel(p: ProjectData, file: string): string {
  const draft = p.sources.find((s) => s.name === file && isDraftSource(s));
  const stem = file.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/^【[^】]*】/, "").replace(/_/g, " ");
  return `${draft ? '<span class="zb-chip zb-tone-warn mr-1 text-[10px]">待审推广文案</span>' : ""}<span title="${esc(file)}">${esc(stem.length > 30 ? stem.slice(0, 29) + "…" : stem)}</span>`;
}

function highlight(quote: string, rule: InsightItem): string {
  const pattern = termDefinition(rule.term)?.pattern;
  const hit = (pattern ? quote.match(pattern)?.[0] : undefined) ?? (quote.includes(rule.term) ? rule.term : "");
  if (!hit) return esc(quote);
  const at = quote.indexOf(hit);
  return esc(quote.slice(0, at)) + `<mark class="zb-term-mark">${esc(hit)}</mark>` + esc(quote.slice(at + hit.length));
}

function renderFunnel(scan: InsightScan, items: InsightItem[]): string {
  const automated = items.filter((rule) => rule.sourceMode !== "custom");
  const hits = items.filter((rule) => rule.sourceMode === "live" || rule.sourceMode === "cache").length;
  const steps: [string, string, string][] = [
    [String(scan.sentences), "句中文资料", "已扫描"],
    [String(Math.max(scan.riskTerms, automated.length)), "处直译风险", "识别"],
    [String(automated.length), "个术语", hits ? `知乎检索 · 命中 ${hits} 条讨论` : "知乎检索 · 待实检"],
    [String(items.length), "条转译规则", "保留"],
  ];
  return `<ol class="mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-[repeat(4,minmax(0,1fr))]" aria-label="知乎转译工作量">
    ${steps.map(([num, unit, caption], i) => `<li class="relative rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/12">
      <span class="block text-[10.5px] font-semibold text-[#9cc6ff]">${i + 1} · ${caption}</span>
      <span class="mt-0.5 flex items-baseline gap-1 text-white"><span class="zb-num text-xl">${num}</span><span class="text-xs font-semibold">${unit}</span></span>
      ${i < 3 ? `<span aria-hidden="true" class="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[#9cc6ff] @2xl:block">${icon("arrowRight", "size-3.5")}</span>` : ""}
    </li>`).join("")}
  </ol>
  ${scan.directSpecs ? `<p class="mt-2.5 text-[11.5px] text-[#cfe1ff]">${icon("check", "mr-1 inline size-3.5 align-[-2px] text-[#86efac]")}另有 <span class="zb-num">${scan.directSpecs}</span> 条规格参数（型号、电压、温度等）可直接翻译，无需改写</p>` : ""}`;
}

function renderBanner(p: ProjectData, scan: InsightScan, items: InsightItem[]): string {
  const summary = p.zhihuConsensusSummary;
  return `<div class="zb-banner px-5 py-5 sm:px-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0 flex-1 basis-72 space-y-2">
        <span class="zb-kicker zb-banner-muted inline-flex items-center gap-1.5"><span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu Consensus · 02</span>
        <p class="text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">知乎社区跨文化共识</p>
        <p class="zb-banner-muted max-w-2xl break-words text-[13px] leading-relaxed">${summary
          ? esc(summary)
          : "把中文卖点里的「黑话」交给知乎出海实操回答校准：先看直译会踩什么坑，再换成海外用户真正买账的表达。"}</p>
      </div>
      <button type="button" id="zhihu-consensus-btn" class="zb-banner-btn shrink-0"
        onclick="window.zbRunZhihuConsensus?.('${esc(p.id)}')">
        ${icon("sparkles", "size-4")} 知乎实时深析
      </button>
    </div>
    ${renderFunnel(scan, items)}
  </div>`;
}

function renderZhihu(rule: InsightItem, url: string): string {
  const source = rule.sourceMode ?? "seed";
  const grounded = source === "live" || source === "cache";
  const title = rule.zhihuTitle || (grounded ? rule.zhihuCite : "");
  if (rule.zhihuExcerpt) {
    return `<div class="zb-ev-step is-evidence">
      <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎原帖</span></div>
      <blockquote class="text-[13px] leading-relaxed text-foreground">「${esc(rule.zhihuExcerpt)}」</blockquote>
      <a class="zb-ev-cite-row mt-1.5" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
        <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
        <span class="min-w-0 flex-1 truncate">${esc(title || "查看知乎讨论")}</span>
        ${icon("external", "size-3.5 shrink-0 opacity-75")}
      </a>
    </div>`;
  }
  if (grounded && title) {
    return `<div class="zb-ev-step is-evidence">
      <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎原帖</span></div>
      <a class="zb-ev-cite-row" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
        <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
        <span class="min-w-0 flex-1 truncate">${esc(title)}</span>
        ${icon("external", "size-3.5 shrink-0 opacity-75")}
      </a>
    </div>`;
  }
  return `<div class="zb-ev-step is-evidence">
    <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎检索${source === "ai_inferred" ? "（AI 语境推断）" : ""}</span></div>
    <a class="zb-ev-cite-row" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
      <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
      <span class="min-w-0 flex-1 truncate">在知乎搜「${esc(rule.term)}」查看同行出海经验</span>
      ${icon("external", "size-3.5 shrink-0 opacity-75")}
    </a>
  </div>`;
}

function renderRule(p: ProjectData, base: string, rule: InsightItem, copy: ProductAdCopy): string {
  const path = base + "/" + encodeURIComponent(rule.id);
  const url = rule.zhihuUrl && /^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(rule.zhihuUrl)
    ? rule.zhihuUrl : zhihuSearchUrl(rule.term + " 出海 英文");
  const source = rule.sourceMode ?? "seed";
  const jargon = isJargonRule(rule);
  const misread = rule.misread ?? termDefinition(rule.term)?.misread;
  const located = locateRule(p, rule);
  const landing = landingFor(rule, copy);
  return `<article class="zb-ev-card zb-lift ${rule.enabled ? "zb-tone-info" : "zb-tone-neutral opacity-65"}" data-source-mode="${source}"
      data-rule-id="${esc(rule.id)}" data-poster-target="${landing.field}">
    <div class="zb-ev-card-head">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <h3 class="break-words text-base font-bold">${esc(rule.term)}</h3>
        <span class="zb-chip ${rule.enabled ? "zb-tone-ok" : "zb-tone-neutral"}">${rule.enabled ? icon("check", "size-3") : ""}${rule.enabled ? "已启用" : "已停用"}</span>
        ${jargon ? '<span class="zb-chip zb-tone-warn">营销黑话</span>' : ""}
        <span class="zb-chip ${tones[source]}">${labels[source]}</span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="zb-chip ${landing.tone}" title="${landing.field ? "鼠标停在这张卡片上，右侧海报会高亮对应位置" : ""}">${icon("arrowRight", "size-3")}<span>${landing.label}</span></span>
        <button type="button" hx-post="${path}/toggle" ${target} class="btn whitespace-nowrap" data-variant="outline" data-size="xs" data-rule-toggle>${rule.enabled ? "停用" : "启用"}</button>
        <button type="button" hx-post="${path}/delete" hx-confirm="确认删除知乎转译规则「${esc(rule.term)}」吗？删除后将不再注入广告文案与海报。" ${target} class="btn text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="icon-xs"
          aria-label="删除 ${esc(rule.term)}">${icon("trash", "size-4")}</button>
      </div>
    </div>
    <div class="zb-ev-flow">
      ${located ? `<div class="zb-ev-step is-source">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文原句</span></span>
          ${located.file ? `<span class="inline-flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">${icon("file", "size-3 shrink-0")}${fileLabel(p, located.file)}</span>` : ""}
        </div>
        <blockquote class="break-words text-[13.5px] font-medium leading-relaxed text-foreground">${highlight(located.quote, rule)}</blockquote>
      </div>` : ""}

      <div class="zb-ev-step is-issue">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 踩坑直译</span></div>
        <p class="zb-ev-literal-strike">${esc(rule.literal || "—")}</p>
        ${misread ? `<p class="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--warn-ink)]">海外读者会读成：${esc(misread)}</p>` : ""}
      </div>

      ${renderZhihu(rule, url)}

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · ${jargon ? "推荐措辞" : "海外高转化表达"}</span></div>
        <p class="break-words text-[15px] font-bold leading-snug text-foreground">${esc(rule.localized)}</p>
        <p class="mt-1 text-xs leading-relaxed text-muted-foreground" title="${esc(rule.reason)}">${esc(rule.reason)}${!jargon && rule.factRef && p.facts.some((fact) => fact.label === rule.factRef) ? " · 依据：" + esc(rule.factRef) : ""}</p>
      </div>
    </div>
  </article>`;
}

export function renderProductInsightsStep(p: ProjectData): string {
  const base = "/hx/workbench/" + encodeURIComponent(p.id) + "/insights";
  const items = normalizeProductInsights(p.insights);
  const enabled = items.filter((rule) => rule.enabled).length;
  const scan = scanProductInsights(p);
  const copy = assembleProductCopy(p, { preserveUserEdits: true });
  return `
    <section class="space-y-4" data-insights-step="${esc(p.id)}">
      ${renderBanner(p, scan, items)}
      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-bold tracking-[-0.01em] whitespace-nowrap">知乎语境转译规则</h2>
          <span class="zb-chip ${enabled === items.length ? "zb-tone-ok" : "zb-tone-info"}">已启用 <span class="zb-num">${enabled}/${items.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">统一四段证据：原句 → 问题/误读 → 知乎依据 → 海外表达 · 悬停卡片可在右侧海报定位</p>
      </header>
      <div class="grid gap-3.5">
        ${items.map((rule) => renderRule(p, base, rule, copy)).join("") || '<p class="surface-card rounded-2xl p-5 text-sm text-muted-foreground">补充产品资料后可提取术语，也可以手动添加规则。</p>'}
      </div>
      <form class="surface-card space-y-3 rounded-2xl border-dashed p-4" hx-post="${base}/add" ${target}>
        <h3 class="flex items-center gap-2 text-sm font-bold">${icon("plus", "size-4 text-primary")}新增自定义转译规则</h3>
        <div class="grid items-end gap-3 sm:grid-cols-[1fr_1.1fr_1.35fr_auto]">
          <label class="min-w-0 space-y-1 text-xs font-semibold">中文术语
            <input name="term" required maxlength="100" class="input h-8 w-full" placeholder="例如：高刷屏" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-semibold text-[var(--danger-ink)]">常见直译
            <input name="literal" maxlength="300" class="input h-8 w-full" placeholder="例如：High refresh rate screen" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-semibold text-[var(--ok-ink)]">本地化表达
            <input name="localized" required maxlength="400" class="input h-8 w-full" placeholder="例如：High-refresh display" />
          </label>
          <button class="btn zb-btn-glow whitespace-nowrap" data-variant="primary" data-size="sm" type="submit">添加规则</button>
        </div>
      </form>
    </section>`;
}
