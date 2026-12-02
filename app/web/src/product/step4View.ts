import type { ProductBulletTrace, ProjectData } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml } from "../views/home";
import { computeProductUpstreamFingerprint } from "./generator";
import { buildProductPosterSvg, productPosterLayouts, productPosterRatios, productPosterThemes } from "./posterPro";
import { scanProductCopyGuard } from "./relapseGuard";

const button = 'class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"';
const hx = 'hx-target="#main-view" hx-swap="innerHTML"';
const badge = (value: string, tracer = false) => `<span ${tracer ? "data-trace-badge" : ""} class="shrink-0 rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">${escapeHtml(value)}</span>`;

function traceBody(trace: ProductBulletTrace, edited = false) {
  const source = trace.zhihuUrl && /^https:\/\/(?:[a-z-]+\.)*zhihu\.com\//i.test(trace.zhihuUrl) ? trace.zhihuUrl : "";
  return `<dl class="mt-2 space-y-2 break-words">
    <div><dt class="font-medium text-foreground">事实出处</dt><dd>${escapeHtml([trace.factLabel, trace.factSource, trace.factQuote].filter(Boolean).join(" · ") || "未关联 Step 1 已确认事实")}</dd></div>
    <div><dt class="font-medium text-foreground">知乎转译</dt><dd>${trace.insightTerm ? `
      ${escapeHtml(trace.insightTerm)} · 直译「${escapeHtml(trace.insightLiteral ?? "")}」 → 本地化「${escapeHtml(trace.insightLocalized ?? "")}」
      ${source ? `<a href="${escapeHtml(source)}" target="_blank" rel="noopener noreferrer" class="text-primary underline">查看知乎来源</a>` : ""}
      ` : "常规英文表达"}</dd></div>
    <div><dt class="font-medium text-foreground">合规守门状态</dt><dd data-trace-status>${escapeHtml(edited ? "卖点已手改，请查阅实时守门结果" : trace.complianceTag ?? "实时核验词语与 Step 1 数值")}</dd></div>
  </dl>`;
}

const fieldLabels = { brand: "Brand", eyebrow: "Eyebrow", headline: "Headline", subheadline: "Subheadline", cta: "行动按钮", disclaimer: "免责脚注" };

export function renderProductGuard(p: ProjectData) {
  const warnings = scanProductCopyGuard(p);
  if (!warnings.length) return `<div class="rounded-lg bg-secondary px-3 py-2.5 text-xs font-medium text-secondary-foreground">✓ 实时风控守门：0 违禁词 · 参数与 Step 1 事实一致</div>`;
  return `<div class="space-y-2 rounded-lg border border-destructive/40 px-3 py-2.5 text-xs" data-product-guard-alert>
    <p class="font-semibold text-destructive">实时风控守门 · ${warnings.length} 项告警</p>
    <ul class="space-y-2">${warnings.map((item) => {
      const label = item.fieldKey.startsWith("bullet:") ? "卖点 " + (Number(item.fieldKey.slice(7)) + 1) : fieldLabels[item.fieldKey as keyof typeof fieldLabels];
      return `<li class="flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0 break-words"><p class="font-medium text-destructive">${label} · ${escapeHtml(item.excerpt)}</p><p class="text-muted-foreground">${escapeHtml(item.reason)}</p></div>
        <button type="button" ${button} hx-post="/hx/workbench/${p.id}/product/guard/fix?id=${encodeURIComponent(item.id)}" ${hx}>一键换回安全表达</button></li>`;
    }).join("")}</ul>
    <button type="button" ${button} hx-get="/hx/workbench/${p.id}/review" ${hx}>返回 03 复查</button>
  </div>`;
}

function control(id: string, key: string, label: string, values: readonly (readonly [string, string])[], current: string) {
  return `<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="${label}">
    <span class="mr-2 min-w-12 text-xs font-medium">${label}</span>
    ${values.map(([value, title]) => `<button type="button" class="btn h-7 px-2 text-xs ${current === value ? "border-primary/25 bg-secondary text-secondary-foreground" : ""}"
      data-variant="outline" data-size="sm" aria-pressed="${current === value}" hx-post="/hx/workbench/${id}/product/poster?${key}=${value}" ${hx}>${title}</button>`).join("")}
  </div>`;
}

export function renderProductContentStep(p: ProjectData): string {
  const c = p.productCopy;
  if (!c) return `<p class="text-muted-foreground">请先生成英文广告文案</p>`;
  const base = "/hx/workbench/" + p.id + "/product";
  const outdated = c.syncedFingerprint !== computeProductUpstreamFingerprint(p);
  const edited = new Set(c.userEditedFields);
  const disclaimerSource = p.adLawFindings.find((item) => item.market === p.market && item.injectDisclaimer &&
    item.selectedOption === "rewrite" && c.disclaimer?.includes(item.injectDisclaimer));
  const regenerate = `<button type="button" ${button} hx-post="${base}/sync?regenerate=1" hx-confirm="按最新规则重生成会覆盖已手改的字段。继续？" ${hx}>同步上游并重生成</button>`;
  const input = (name: keyof typeof fieldLabels, title = fieldLabels[name], note = "") => `<label class="block min-w-0 space-y-1.5 text-sm font-medium">
    <span class="flex flex-wrap items-center justify-between gap-1">${title}${note ? badge(note) : ""}</span>
    <input class="input h-9 w-full text-sm" name="${name}" data-product-field="${name}" value="${escapeHtml(c[name] ?? "")}" maxlength="${name === "subheadline" ? 4800 : name === "disclaimer" ? 1500 : 400}"></label>`;
  return `
  <div class="grid items-start gap-3 lg:grid-cols-12" data-product-studio="${p.id}">
    <section class="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 lg:col-span-6">
      <header class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-semibold">英文广告与海报文案</h2>
        <button type="button" class="btn h-8 border-primary/25 bg-secondary text-secondary-foreground" data-variant="outline" data-size="sm"
          onclick="window.zbAiRewriteProduct?.('${p.id}')">AI 一键润色</button>
      </header>
      ${outdated ? `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary px-3 py-2 text-xs text-secondary-foreground">
        <span>上游事实/转译/排查已更新</span>
        <div class="flex flex-wrap gap-2">
          <button type="button" ${button} hx-post="${base}/sync" ${hx}>同步最新规则</button>
          ${edited.size ? regenerate : ""}
        </div></div>` : edited.size ? `<div class="flex justify-end">${regenerate}</div>` : ""}
      <form hx-post="${base}/save" ${hx} class="space-y-4">
        <div class="grid gap-3 sm:grid-cols-2">${input("brand")}${input("eyebrow")}</div>
        ${input("headline")}${input("subheadline")}
        ${c.supplementalTraces?.length ? `<details class="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          <summary class="cursor-pointer font-medium text-foreground">副标题溯源</summary>
          ${c.supplementalTraces.map((trace) => traceBody(trace, edited.has("subheadline"))).join("")}</details>` : ""}
        <fieldset class="space-y-2.5">
          <legend class="mb-2 text-sm font-medium">卖点（Selling Points）</legend>
          ${Array.from({ length: 3 }, (_, i) => {
            const trace = c.bulletTraces?.[i] ?? {};
            const wasEdited = edited.has("bullet:" + i);
            const tag = trace.unitTag || trace.conflictDecision;
            return `<div data-trace-group class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-xs">
              <span class="pt-2.5">${i + 1}.</span>
              <div class="flex min-w-0 items-center gap-1.5">
                <input class="input h-9 min-w-0 flex-1 text-sm" aria-label="卖点 ${i + 1}" name="bullet${i}" data-product-field="bullet:${i}" value="${escapeHtml(c.bullets[i] ?? "")}" maxlength="600">
                ${tag && !wasEdited ? badge(tag.length > 22 ? tag.slice(0, 21) + "…" : tag, true) : ""}
              </div>
              <details class="col-start-2 rounded-lg bg-muted px-3 py-2 text-muted-foreground">
                <summary class="cursor-pointer font-medium text-foreground">事实：${escapeHtml(trace.factLabel || "待补充")} → 知乎：${escapeHtml(trace.insightTerm || "常规表达")} → 合规：实时核验</summary>
                ${traceBody(trace, wasEdited)}
              </details>
            </div>`;
          }).join("")}
        </fieldset>
        ${input("disclaimer", "免责脚注（Disclaimer）", disclaimerSource ? "FDA 排雷注入" : "")}
        ${input("cta", "行动按钮（CTA）")}
        <div class="flex flex-wrap items-start justify-end gap-2">
          <div class="min-w-0 flex-1 basis-52" data-product-guard aria-live="polite">${renderProductGuard(p)}</div>
          <button type="submit" class="btn h-9 self-end" data-variant="outline" data-size="sm">保存并重绘海报</button>
        </div>
      </form>
    </section>
    <section class="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 lg:col-span-6">
      <header class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-semibold">实时海报预览</h2>
        <div class="flex flex-wrap gap-1.5">
          <input id="product-image-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" tabindex="-1" aria-label="上传产品图文件"
            onchange="window.zbUploadProductImage?.('${p.id}', this)">
          <button type="button" ${button} onclick="document.getElementById('product-image-file')?.click()">${c.productImageDataUrl ? "更换产品图" : "上传产品图"}</button>
          ${c.productImageDataUrl ? `<button type="button" ${button} hx-post="${base}/image/clear" ${hx}>移除产品图</button>` : ""}
          <button type="button" ${button} onclick="window.zbDownloadText?.('${p.id}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '')">下载 SVG</button>
          <button type="button" class="btn h-8" data-size="sm" onclick="window.zbDownloadPosterPng?.('${p.id}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '')">${icon("download", "size-3.5")} 下载 PNG</button>
        </div>
      </header>
      <div class="space-y-1.5">
        ${control(p.id, "ratio", "画幅比例", productPosterRatios, c.posterRatio)}
        ${control(p.id, "theme", "主题", productPosterThemes, c.posterTheme)}
        ${control(p.id, "layout", "版式", productPosterLayouts, c.posterLayout ?? "split-visual")}
      </div>
      <div class="flex justify-center rounded-xl bg-muted p-3">
        <div id="live-poster-canvas" class="grid w-full place-items-center [&>svg]:h-auto [&>svg]:max-h-[460px] [&>svg]:max-w-full">
          ${buildProductPosterSvg(c, "live-poster")}
        </div>
      </div>
    </section>
  </div>`;
}
