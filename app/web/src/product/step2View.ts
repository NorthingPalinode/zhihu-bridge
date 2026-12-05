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
    return `<figure class="zb-zhihu-quote">
      <figcaption class="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--info-ink)]">${zhihuMark()}知乎怎么说</figcaption>
      <blockquote class="text-[13px] leading-relaxed text-foreground">「${esc(rule.zhihuExcerpt)}」</blockquote>
      <a class="mt-1.5 inline-flex max-w-full items-center gap-1 text-[11.5px] font-medium text-primary hover:underline" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
        <span class="truncate">— ${esc(title || "知乎讨论")}</span><span aria-hidden="true">↗</span></a>
    </figure>`;
  }
  if (grounded && title) {
    return `<a class="zb-zhihu-quote flex items-center gap-2 text-[13px] hover:border-primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
      ${zhihuMark()}<span class="min-w-0 flex-1"><span class="block text-[11px] font-semibold text-[var(--info-ink)]">知乎讨论</span><span class="block truncate font-medium text-foreground">${esc(title)}</span></span><span aria-hidden="true" class="text-primary">↗</span></a>`;
  }
  return `<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
    <span class="flex items-center gap-1.5">${zhihuMark()}知乎依据待实检${source === "ai_inferred" ? " · 当前为 AI 语境推断" : ""}</span>
    <a class="font-semibold text-primary hover:underline" href="${esc(url)}" target="_blank" rel="noopener noreferrer">在知乎搜「${esc(rule.term)}」↗</a>
  </div>`;
}

const zhihuMark = () => '<span aria-hidden="true" class="grid size-4 shrink-0 place-items-center rounded bg-primary text-[9px] font-bold text-white">知</span>';

function renderRule(p: ProjectData, base: string, rule: InsightItem, copy: ProductAdCopy): string {
  const path = base + "/" + encodeURIComponent(rule.id);
  const url = rule.zhihuUrl && /^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(rule.zhihuUrl)
    ? rule.zhihuUrl : zhihuSearchUrl(rule.term + " 出海 英文");
  const source = rule.sourceMode ?? "seed";
  const jargon = isJargonRule(rule);
  const misread = rule.misread ?? termDefinition(rule.term)?.misread;
  const located = locateRule(p, rule);
  const landing = landingFor(rule, copy);
  return `<article class="surface-card zb-lift space-y-3 rounded-2xl p-4 ${rule.enabled ? "" : "opacity-70"}" data-source-mode="${source}"
      data-rule-id="${esc(rule.id)}" data-poster-target="${landing.field}">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <h3 class="break-words text-base font-bold">${esc(rule.term)}</h3>
        <span class="zb-chip ${rule.enabled ? "zb-tone-ok" : "zb-tone-neutral"}">${rule.enabled ? icon("check", "size-3") : ""}${rule.enabled ? "已启用" : "已停用"}</span>
        ${jargon ? '<span class="zb-chip zb-tone-warn">营销黑话</span>' : ""}
        <span class="zb-chip ${tones[source]}">${labels[source]}</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="zb-chip ${landing.tone}" title="${landing.field ? "鼠标停在这张卡片上，右侧海报会高亮对应位置" : ""}">${icon("arrowRight", "size-3")}<span>${landing.label}</span></span>
        <button type="button" hx-post="${path}/toggle" ${target} class="btn" data-variant="outline" data-size="xs" data-rule-toggle>${rule.enabled ? "停用" : "启用"}</button>
        <button type="button" hx-post="${path}/delete" ${target} class="btn text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="icon-xs"
          aria-label="删除 ${esc(rule.term)}">${icon("trash", "size-4")}</button>
      </div>
    </div>
    ${located ? `<figure class="rounded-xl bg-[color-mix(in_srgb,var(--muted)_55%,var(--card))] px-3 py-2">
      <figcaption class="mb-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground"><span class="font-semibold">中文原句</span>${located.file ? `<span class="inline-flex min-w-0 items-center gap-1">${icon("file", "size-3 shrink-0")}${fileLabel(p, located.file)}</span>` : ""}</figcaption>
      <blockquote class="break-words text-[13px] leading-relaxed text-foreground">${highlight(located.quote, rule)}</blockquote>
    </figure>` : ""}
    <div class="grid items-stretch gap-2 @lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)]">
      <div class="zb-diff-del min-w-0 px-3 py-2.5">
        <span class="zb-chip zb-tone-danger">${icon("x", "size-3")}踩坑直译</span>
        <p class="mt-1.5 break-words text-sm font-medium">${esc(rule.literal || "—")}</p>
        ${misread ? `<p class="mt-1.5 text-xs leading-relaxed text-[var(--danger-ink)]"><span class="font-semibold">海外读者会读成：</span>${esc(misread)}</p>` : ""}
      </div>
      <span aria-hidden="true" class="grid place-items-center text-primary @max-lg:rotate-90">${icon("arrowRight", "size-4")}</span>
      <div class="zb-diff-add min-w-0 px-3 py-2.5">
        <span class="zb-chip zb-tone-info">${icon("sparkles", "size-3")}${jargon ? "推荐措辞" : "海外高转化表达"}</span>
        <p class="mt-1.5 break-words text-[15px] font-bold leading-snug text-foreground">${esc(rule.localized)}</p>
        <p class="mt-1.5 text-xs leading-relaxed text-muted-foreground" title="${esc(rule.reason)}">${esc(rule.reason)}${!jargon && rule.factRef && p.facts.some((fact) => fact.label === rule.factRef) ? " · 依据：" + esc(rule.factRef) : ""}</p>
      </div>
    </div>
    ${renderZhihu(rule, url)}
  </article>`;
}

export function renderProductInsightsStep(p: ProjectData): string {
  const base = "/hx/workbench/" + esc(p.id) + "/insights";
  const items = normalizeProductInsights(p.insights);
  const enabled = items.filter((rule) => rule.enabled).length;
  const scan = scanProductInsights(p);
  const copy = assembleProductCopy(p, { preserveUserEdits: true });
  return `
    <section class="space-y-4">
      ${renderBanner(p, scan, items)}
      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-lg font-bold tracking-[-0.01em]">知乎语境转译规则</h2>
          <span class="zb-chip ${enabled === items.length ? "zb-tone-ok" : "zb-tone-info"}">已启用 <span class="zb-num">${enabled}/${items.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">每条规则：中文原句 → 直译踩坑 → 推荐表达 → 知乎依据 · 鼠标停在卡片上可在右侧海报看到落点</p>
      </header>
      ${items.map((rule) => renderRule(p, base, rule, copy)).join("") || '<p class="surface-card rounded-2xl p-5 text-sm text-muted-foreground">补充产品资料后可提取术语，也可以手动添加规则。</p>'}
      <form class="surface-card space-y-3 rounded-2xl border-dashed p-4" hx-post="${base}/add" ${target}>
        <h3 class="flex items-center gap-2 text-sm font-bold">${icon("plus", "size-4 text-primary")}新增自定义转译规则</h3>
        <div class="grid items-end gap-3 sm:grid-cols-[1fr_1.1fr_1.35fr_auto]">
          <label class="min-w-0 space-y-1 text-xs font-semibold">中文术语
            <input name="term" required maxlength="100" class="input h-8 w-full" placeholder="例如：高刷屏" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-semibold text-[var(--danger-ink)]">常见直译
            <input name="literal" maxlength="300" class="input h-8 w-full" placeholder="例如：High refresh rate screen" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-semibold text-[var(--info-ink)]">本地化表达
            <input name="localized" required maxlength="400" class="input h-8 w-full" placeholder="例如：High-refresh display" />
          </label>
          <button class="btn zb-btn-glow" data-variant="primary" data-size="sm" type="submit">添加规则</button>
        </div>
      </form>
    </section>`;
}
