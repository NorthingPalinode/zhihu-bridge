import type { ProjectData } from "../mock/store";
import { escapeHtml as esc } from "../ui/html";
import { icon } from "../ui/icons";
import { zhihuSearchUrl } from "./evidence";
import { normalizeProductInsights } from "./insights";

const target = 'hx-target="#main-view" hx-swap="innerHTML"';
const labels = { live: "知乎实检", cache: "本地缓存", seed: "知乎检索", ai_inferred: "AI 语境推断", custom: "自定义术语" };
const tones = { live: "zb-tone-ok", cache: "zb-tone-info", seed: "zb-tone-info", ai_inferred: "zb-tone-warn", custom: "zb-tone-neutral" };

function renderBanner(p: ProjectData, enabled: number, total: number, grounded: number): string {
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
        ${icon("sparkles", "size-4")} 硅基流动 × 知乎实时深析
      </button>
    </div>
    <div class="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
      <span class="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-white"><span class="zb-num text-sm">${enabled}/${total}</span>条规则已启用</span>
      <span class="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-white"><span class="zb-num text-sm">${grounded}</span>条有知乎依据</span>
      <span class="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[#cfe1ff]">停用的规则不会进入 04 文案与海报</span>
    </div>
  </div>`;
}

export function renderProductInsightsStep(p: ProjectData): string {
  const base = "/hx/workbench/" + esc(p.id) + "/insights";
  const items = normalizeProductInsights(p.insights);
  const enabled = items.filter((rule) => rule.enabled).length;
  const grounded = items.filter((rule) => rule.sourceMode === "live" || rule.sourceMode === "cache" || rule.sourceMode === "seed").length;
  return `
    <section class="space-y-4">
      ${renderBanner(p, enabled, items.length, grounded)}
      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-lg font-bold tracking-[-0.01em]">知乎语境转译规则</h2>
          <span class="zb-chip ${enabled === items.length ? "zb-tone-ok" : "zb-tone-info"}">已启用 <span class="zb-num">${enabled}/${items.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">左侧是踩坑直译，右侧是海外高转化表达</p>
      </header>
      ${items.map((rule) => {
        const path = base + "/" + encodeURIComponent(rule.id);
        const url = rule.zhihuUrl && /^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(rule.zhihuUrl)
          ? rule.zhihuUrl : zhihuSearchUrl(rule.term + " 出海 英文");
        const source = rule.sourceMode ?? "seed";
        return `<article class="surface-card zb-lift space-y-3 rounded-2xl p-4 ${rule.enabled ? "" : "opacity-70"}" data-source-mode="${source}">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex min-w-0 flex-wrap items-center gap-2">
              <h3 class="break-words text-base font-bold">${esc(rule.term)}</h3>
              <span class="zb-chip ${rule.enabled ? "zb-tone-ok" : "zb-tone-neutral"}">${rule.enabled ? icon("check", "size-3") : ""}${rule.enabled ? "已启用" : "已停用"}</span>
              <span class="zb-chip ${tones[source]}">${labels[source]}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" hx-post="${path}/toggle" ${target} class="btn" data-variant="outline" data-size="xs">${rule.enabled ? "停用" : "启用"}</button>
              <button type="button" hx-post="${path}/delete" ${target} class="btn text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="icon-xs"
                aria-label="删除 ${esc(rule.term)}">${icon("trash", "size-4")}</button>
            </div>
          </div>
          <div class="grid items-stretch gap-2 @lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)]">
            <div class="zb-diff-del min-w-0 px-3 py-2.5">
              <span class="zb-chip zb-tone-danger">${icon("x", "size-3")}踩坑直译</span>
              <p class="mt-1.5 break-words text-sm font-medium">${esc(rule.literal || "—")}</p>
            </div>
            <span aria-hidden="true" class="grid place-items-center text-primary @max-lg:rotate-90">${icon("arrowRight", "size-4")}</span>
            <div class="zb-diff-add min-w-0 px-3 py-2.5">
              <span class="zb-chip zb-tone-info">${icon("sparkles", "size-3")}海外高转化表达</span>
              <p class="mt-1.5 break-words text-[15px] font-bold leading-snug text-foreground">${esc(rule.localized)}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
            <p class="min-w-0 flex-1 basis-60 truncate text-muted-foreground" title="${esc(rule.reason)}">${icon("alert", "mr-1 inline size-3.5 align-[-2px] text-[var(--warn)]")}${esc(rule.reason)}${rule.factRef ? " · " + esc(rule.factRef) : ""}</p>
            <a class="zb-chip zb-tone-info shrink-0 hover:border-primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
              <span aria-hidden="true" class="grid size-4 place-items-center rounded bg-primary text-[9px] font-bold text-white">知</span>${source === "cache" || source === "live" ? "查看知乎词条" : "知乎站内检索"} ↗
            </a>
          </div>
        </article>`;
      }).join("") || '<p class="surface-card rounded-2xl p-5 text-sm text-muted-foreground">补充产品资料后可提取术语，也可以手动添加规则。</p>'}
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
