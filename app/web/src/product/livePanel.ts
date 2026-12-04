import { getBackendCapabilities, loadLlmConfig } from "../engine/llm";
import { store, type ProductAdCopy, type ProjectData, type ReviewTab, type StepKey } from "../mock/store";
import { escapeHtml as esc } from "../ui/html";
import { icon } from "../ui/icons";
import { zhihuSearchUrl } from "./evidence";
import type { ProductCopyKey } from "./compliance";
import { assembleProductCopy } from "./generator";
import { normalizeProductInsights } from "./insights";
import { buildProductPosterSvg, productPosterLayouts, productPosterRatios, productPosterThemes } from "./posterPro";
import { productFieldLabel, readProductField, scanProductCopyGuard } from "./relapseGuard";
import { chosenTreatment, factDecision, readProductExportReview } from "./report";

const hx = 'hx-target="#main-view" hx-swap="innerHTML"';
const button = 'class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"';
const sourceLabels = { live: "知乎实检", cache: "本地缓存", seed: "知乎站内检索", ai_inferred: "AI 语境推断", custom: "自定义术语" };

export function productPreviewToggle() {
  return `<button type="button" ${button} data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
    <span data-right-panel-label>展开预览</span>
  </button>`;
}

function control(base: string, key: string, label: string, values: readonly (readonly [string, string, string?, string?])[], current: string) {
  const swatches = key === "theme";
  const buttons = values.map(([value, title, first, second]) => `<button type="button" id="live-poster-${key}-${value}"
      class="btn h-8 bg-card aria-pressed:border-primary aria-pressed:bg-[var(--info-soft)] aria-pressed:font-semibold aria-pressed:text-[var(--info-ink)] aria-pressed:shadow-[0_0_0_2px_color-mix(in_srgb,var(--primary)_18%,transparent)] ${swatches ? "min-w-0 gap-1 px-1 text-[11px]" : "px-2 text-xs"}"
      data-variant="outline" data-size="sm" aria-pressed="${current === value}" hx-post="${base}&${key}=${value}" ${hx}>${first && second
        ? `<span aria-hidden="true" class="size-3 shrink-0 rounded-full border border-foreground/15" style="background:linear-gradient(135deg,${first} 50%,${second} 50%)"></span>` : ""}${title}</button>`).join("");
  return `<div class="${swatches ? "space-y-1.5" : "flex flex-wrap items-center gap-1.5"}" role="group" aria-label="${label}">
    <span class="zb-kicker mr-1 block w-14 text-[10px] text-muted-foreground">${label}</span>
    ${swatches ? `<div class="grid grid-cols-2 gap-1.5 min-[375px]:grid-cols-4">${buttons}</div>` : buttons}
  </div>`;
}

function changeSection(title: string, rows: string[], empty: string) {
  return `<section class="surface-card overflow-hidden rounded-xl">
    <h3 class="flex items-center gap-2 border-b border-border bg-[color-mix(in_srgb,var(--muted)_60%,var(--card))] px-3 py-2.5 text-sm font-bold"><span aria-hidden="true" class="h-3.5 w-1 rounded-full bg-primary"></span>${title}</h3>
    ${rows.length ? `<ul class="divide-y divide-border px-3">${rows.map((row) => `<li class="space-y-1 py-2.5">${row}</li>`).join("")}</ul>`
      : `<p class="px-3 py-2.5 text-muted-foreground">${empty}</p>`}
  </section>`;
}

export function renderLiveGuardRecord(p: ProjectData, copy: ProductAdCopy) {
  const warnings = scanProductCopyGuard({ ...p, productCopy: copy });
  const rows = [
    `<p class="font-medium ${warnings.length ? "text-destructive" : "text-secondary-foreground"}">实时守门 · ${warnings.length} 告警</p>`,
    ...warnings.map((warning) => `<p class="font-medium text-destructive">${productFieldLabel(warning.fieldKey)} · ${esc(warning.excerpt)}</p>
      <p class="text-muted-foreground">${esc(warning.reason)}</p>`),
    ...(p.productGuardHistory ?? []).map((event) => `<p class="font-medium">${productFieldLabel(event.field)} · ${esc(event.excerpt)}</p>
      <p class="text-muted-foreground">${event.replacement === undefined ? "已拦截润色候选" : event.replacement ? `已换为 ${esc(event.replacement)}` : "已清空命中字段"}</p>`),
    ...(copy.userEditedFields ?? []).map((field) => `<p class="font-medium">手改 · ${productFieldLabel(field as ProductCopyKey)}</p>
      <p class="text-muted-foreground">${esc(readProductField(copy, field as ProductCopyKey) || "已清空")}</p>`),
  ];
  return changeSection("04 成稿守门与手改记录", rows, "");
}

function renderChangeLog(p: ProjectData, copy: ProductAdCopy, review: ReturnType<typeof readProductExportReview>) {
  const link = (step: StepKey, label: string, tab?: ReviewTab) => {
    if (!store.isStepUnlocked(p, step)) return '<span class="text-muted-foreground">完成前序步骤后可处理</span>';
    return `<a data-right-panel-jump class="font-medium text-primary underline-offset-4 hover:underline"
      href="#/workbench/${esc(p.id)}/${step}" hx-get="/hx/workbench/${esc(p.id)}/${step}${tab ? "?tab=" + tab : ""}" ${hx}>${label}</a>`;
  };
  const facts = p.facts.filter((fact) => fact.kind === "conflict" && fact.selectedOption);
  const insights = normalizeProductInsights(p.insights).filter((item) => item.enabled);
  const findings = [...review.adLaw, ...review.cultural];
  return `
    ${changeSection("01 事实拍板", [
      ...facts.map((fact) => `<p class="font-medium">${esc(fact.label)} · ${esc(factDecision(fact))}</p>
        <p class="text-muted-foreground">${esc(fact.source)}</p>`),
      ...review.pendingFacts.map((fact) => `<p class="font-medium">${esc(fact.label)} · 待拍板</p>
        <p class="text-muted-foreground">${esc(fact.source)}</p>${link("materials", "去拍板")}`),
    ], "暂无待拍板事实或冲突记录")}
    ${changeSection("02 知乎语境改写", insights.map((item) => {
      const url = item.zhihuUrl && /^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(item.zhihuUrl)
        ? item.zhihuUrl : zhihuSearchUrl(item.term + " 出海 英文");
      const mode = item.sourceMode ?? "seed";
      return `<p class="font-medium">${esc(item.term)}</p>
        <p>${esc(item.literal)} → ${esc(item.localized)}</p>
        <p class="text-muted-foreground">${esc(item.reason)}</p>
        <span class="zb-chip zb-tone-info">${sourceLabels[mode]}</span>
        <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="ml-1 font-semibold text-primary hover:underline">${mode === "live" || mode === "cache" ? "查看知乎依据" : "知乎相关检索"} ↗</a>`;
    }), "暂无启用的知乎转译")}
    ${changeSection("03 法规与礼节拦截", [
      ...findings.flatMap((finding) => {
        const choice = chosenTreatment(finding);
        return choice ? [`<p class="font-medium">${esc(finding.title)} · ${esc(choice.label)}</p>
          ${choice.preview ? `<p>${esc(choice.preview)}</p>` : ""}
          <p class="text-muted-foreground">${esc(finding.location)} · ${esc(finding.reason)}</p>`] : [];
      }),
      ...review.blockers.map((finding) => `<p class="font-medium text-destructive">${esc(finding.title)} · 阻断未解除</p>
        <p class="text-muted-foreground">${esc(finding.location)} · ${esc(finding.reason)}</p>
        ${link("review", "去处理", "dimension" in finding ? "customs" : "adlaw")}`),
    ], "暂无已选改写或未解除阻断项")}
    <div data-live-guard-record>${renderLiveGuardRecord(p, copy)}</div>`;
}

export function renderProductLivePanel(p: ProjectData, step: StepKey, reviewTab: ReviewTab) {
  const draft = step !== "content" || !p.productCopy;
  const copy = draft ? assembleProductCopy(p, { preserveUserEdits: true }) : p.productCopy!;
  const review = readProductExportReview(p);
  const id = esc(p.id);
  const base = `/hx/workbench/${id}/product`;
  const query = `?step=${step}&tab=${reviewTab}`;
  const ratioLabel = productPosterRatios.find(([key]) => key === copy.posterRatio)?.[1] ?? "4:5 竖版";
  const themeLabel = productPosterThemes.find(([key]) => key === copy.posterTheme)?.[1] ?? "";
  return `
    <div class="zb-header flex shrink-0 items-center gap-2 px-3 py-2.5 sm:px-4">
      <div role="tablist" aria-label="实时预览" class="grid min-w-0 flex-1 grid-cols-2 gap-1 rounded-xl border border-border bg-[color-mix(in_srgb,var(--muted)_70%,var(--card))] p-1">
        ${[["poster", "实时海报"], ["changes", "改动留痕"]].map(([key, label]) => `<button type="button"
          id="live-tab-${key}" data-live-tab="${key}" role="tab" aria-controls="live-panel-${key}"
          aria-selected="${key === "poster"}" tabindex="${key === "poster" ? 0 : -1}"
          class="min-h-8 cursor-pointer rounded-lg px-2 text-sm font-medium text-muted-foreground hover:text-foreground aria-selected:bg-[var(--navy)] aria-selected:font-bold aria-selected:text-white aria-selected:shadow-sm dark:aria-selected:bg-primary dark:aria-selected:text-primary-foreground">${label}</button>`).join("")}
      </div>
      <button type="button" id="workspace-right-dismiss" data-right-panel-close
        class="btn xl:hidden" data-variant="ghost" data-size="icon-sm" aria-label="关闭实时预览">${icon("x")}</button>
    </div>
    <div id="workspace-right-scroll" role="region" aria-label="海报与改动记录" tabindex="0" class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div id="live-panel-poster" role="tabpanel" aria-labelledby="live-tab-poster" class="space-y-3 p-3 sm:p-4">
        <div class="flex flex-wrap items-center gap-1.5 text-xs" aria-live="polite">
          <span class="zb-chip ${draft ? "zb-tone-info" : "zb-tone-ok"}"><span class="zb-live-dot" style="--dot:var(--tone)" aria-hidden="true"></span>${draft ? "草稿预览 · 随步骤实时更新" : "成稿模式"}</span>
          ${review.pendingFacts.length ? `<span class="zb-chip zb-tone-warn">含 ${review.pendingFacts.length} 项待拍板</span>` : ""}
          ${review.blockers.length ? `<span class="zb-chip zb-tone-danger">含 ${review.blockers.length} 项阻断红线</span>` : ""}
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <input id="product-image-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" tabindex="-1" aria-label="上传产品图文件"
            data-refresh-url="/hx/workbench/${id}/${step}?tab=${reviewTab}" onchange="window.zbUploadProductImage?.('${id}', this)">
          <button type="button" id="product-image-ai-gen" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
            aria-controls="hero-gen-panel" onclick="document.getElementById('hero-gen-panel')?.classList.toggle('hidden')">✦ AI 生成产品图</button>
          <button type="button" id="product-image-pick" ${button} onclick="document.getElementById('product-image-file')?.click()">${copy.productImageDataUrl ? "更换产品图" : "上传产品图"}</button>
          ${copy.productImageDataUrl ? `<button type="button" id="product-image-cutout" ${button} onclick="window.zbCutoutProductImage?.('${id}', '${step}', '${reviewTab}')">智能去背</button>` : ""}
          ${copy.productImageDataUrl ? `<button type="button" ${button} hx-post="${base}/image/clear${query}" ${hx}>移除产品图</button>` : ""}
        </div>
        <div id="hero-gen-panel" class="hidden space-y-2 rounded-xl border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] bg-card p-3 text-xs shadow-[var(--shadow-card)]">
          <div class="flex items-center justify-between gap-2">
            <span class="flex items-center gap-1.5 font-bold text-foreground">${icon("sparkles", "size-3.5 text-primary")}硅基流动 · 产品主视觉棚拍生成（自动去背）</span>
            <button type="button" class="text-muted-foreground hover:text-foreground" onclick="document.getElementById('hero-gen-panel')?.classList.add('hidden')">收起</button>
          </div>
          <input id="hero-gen-prompt" type="text" class="input h-8 w-full text-xs"
            placeholder="可选：描述材质/颜色/角度（留空自动依据产品规格生成）" />
          <div class="flex flex-wrap items-center gap-1.5">
            <select id="hero-gen-model" class="select h-8 min-w-0 flex-1 text-xs" aria-label="选择生图模型">
              ${getBackendCapabilities().supportedImageModels.map((m) => `<option value="${esc(m.id)}" ${loadLlmConfig().imageModel === m.id ? "selected" : ""}>${esc(m.label)}</option>`).join("")}
            </select>
            <button type="button" id="hero-gen-run" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
              onclick="window.zbGenerateHeroImage?.('${id}', '${step}', '${reviewTab}')">生成透明主视觉</button>
          </div>
        </div>
        <figure class="zb-pedestal">
          <div class="mb-2 flex items-center justify-between gap-2 px-0.5">
            <span class="zb-kicker text-[10px] text-[#9cc6ff]">Mondo · ${esc(ratioLabel)}</span>
            <span class="truncate text-[11px] font-semibold text-[#d6e6ff]">${esc(themeLabel)}</span>
          </div>
          <div class="zb-pedestal-frame">
            <div id="live-poster-canvas" class="grid w-full place-items-center [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
              ${buildProductPosterSvg(copy, "live-poster", p)}
            </div>
          </div>
          <figcaption class="mt-2 text-center text-[11px] text-[#bcd3f5]">点击海报上的标题、卖点或脚注，可即时反查左侧出处与改稿依据</figcaption>
        </figure>
        <div class="grid grid-cols-3 gap-1.5">
          <button type="button" class="btn h-8 px-1.5" data-size="sm" onclick="window.zbDownloadPosterPng?.('${id}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '')">${icon("download", "size-3.5")} 下载 PNG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadText?.('${id}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '')">下载 SVG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterPdf?.('${id}-poster.pdf', document.getElementById('live-poster-canvas')?.innerHTML || '', '${copy.posterRatio}')">下载 PDF</button>
        </div>
        <div class="surface-card space-y-2 rounded-xl p-3">
          ${control(base + "/poster" + query, "ratio", "画幅比例", productPosterRatios, copy.posterRatio)}
          ${control(base + "/poster" + query, "theme", "风格", productPosterThemes, copy.posterTheme)}
          ${control(base + "/poster" + query, "layout", "版式", productPosterLayouts, copy.posterLayout ?? "split-visual")}
        </div>
      </div>
      <div id="live-panel-changes" role="tabpanel" aria-labelledby="live-tab-changes" hidden
        class="space-y-3 p-3 text-xs [overflow-wrap:anywhere] sm:p-4">
        ${renderChangeLog(p, copy, review)}
      </div>
    </div>`;
}
