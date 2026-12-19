import { getBackendCapabilities, isOfflineMode, loadLlmConfig } from "../engine/llm";
import { store, type ProductAdCopy, type ProjectData, type ReviewTab, type StepKey } from "../mock/store";
import { escapeHtml as esc } from "../ui/html";
import { icon } from "../ui/icons";
import { zhihuSearchUrl } from "./evidence";
import type { ProductCopyKey } from "./compliance";
import { assembleProductCopy } from "./generator";
import { normalizeProductInsights } from "./insights";
import {
  aiPosterFor, aiPosterTemplates, buildPosterSvg, defaultAiPosterTemplate, defaultAiPosterText, defaultPosterLayout,
  isLocalConceptPoster, productPosterLayouts, productPosterRatios, productPosterThemes, productReferenceImage,
} from "./posterPro";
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
    const pid = encodeURIComponent(p.id);
    return `<a data-right-panel-jump class="font-medium text-primary underline-offset-4 hover:underline"
      href="#/workbench/${pid}/${step}" hx-get="/hx/workbench/${pid}/${step}${tab ? "?tab=" + tab : ""}" ${hx}>${label}</a>`;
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

/** AI / Concept mode: style template, the text to draw, generate for the current ratio (Seedream online or local high-precision engine offline / without Ark Key). */
function renderAiPosterControls(p: ProjectData, copy: ProductAdCopy, posterBase: string, step: StepKey, reviewTab: ReviewTab) {
  const caps = getBackendCapabilities();
  const offline = isOfflineMode();
  const arkReady = !offline && caps.arkPosterConfigured;
  const template = copy.aiPosterTemplate ?? defaultAiPosterTemplate;
  const hint = aiPosterTemplates.find(([key]) => key === template)?.[2] ?? "";
  const text = copy.aiPosterText ?? defaultAiPosterText(copy);
  const record = copy.aiPosters?.[copy.posterRatio];
  const again = record?.template === template;
  const ratioLabel = productPosterRatios.find(([key]) => key === copy.posterRatio)?.[1] ?? "当前画幅";
  const id = esc(p.id);
  const engineBadge = offline
    ? `<p class="zb-chip zb-tone-info w-full justify-center">概念海报引擎 · 即时出图</p>`
    : !arkReady
      ? `<p class="zb-chip zb-tone-info w-full justify-center">未配火山生图 Key · 本地高精模式（即时出图）</p>`
      : "";
  const runLabel = arkReady
    ? (again ? "重新生成" : "生成商业海报")
    : (again ? "重新生成概念海报" : "生成概念海报");
  const isLocalRecord = isLocalConceptPoster(record);
  const input = (name: string, label: string, value: string, placeholder = "") => `<label class="grid gap-0.5">
      <span class="text-[11px] text-muted-foreground">${label}</span>
      <input name="${name}" value="${esc(value)}" placeholder="${esc(placeholder)}" maxlength="120" class="input h-8 w-full text-xs"
        onchange="window.zbSaveAiPosterText?.('${id}')">
    </label>`;
  return `<div id="ai-poster-panel" class="space-y-2.5">
    ${engineBadge}
    ${renderAiReference(p, copy, step, reviewTab)}
    <p class="text-[11px] font-semibold text-foreground">风格模板</p>
    <div class="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="海报风格模板">
      ${aiPosterTemplates.map(([key, label, tip]) => `<button type="button" role="radio" aria-checked="${key === template}" title="${esc(tip)}"
        hx-post="${posterBase}&template=${key}" ${hx}
        class="min-h-8 cursor-pointer rounded-lg border border-border bg-card px-1.5 text-xs font-medium text-muted-foreground hover:text-foreground aria-checked:border-primary aria-checked:bg-[var(--info-soft)] aria-checked:font-semibold aria-checked:text-[var(--info-ink)]">${label}</button>`).join("")}
    </div>
    <p class="text-[11px] text-muted-foreground">${esc(hint)}</p>
    <details class="rounded-lg border border-border px-2.5 py-2">
      <summary class="cursor-pointer font-semibold text-foreground">海报文字<span class="font-normal text-muted-foreground"> · 已按核验文案预填，支持自定义微调</span></summary>
      <div class="mt-2 grid gap-1.5">
        ${input("ai-name", "产品名", text.name)}
        ${input("ai-headline", "主标题", text.headline)}
        ${[0, 1, 2].map((i) => input(`ai-badge-${i}`, `参数 ${i + 1}`, text.badges[i] ?? "", "数字 · 说明，如 20 m · Water-resistant")).join("")}
        ${input("ai-cta", "按钮文字", text.cta)}
      </div>
    </details>
    <button type="button" id="ai-poster-run" class="btn zb-btn-glow h-9 w-full" data-variant="primary"
      onclick="window.zbGenerateAiPoster?.('${id}', '${step}', '${reviewTab}')">${icon("sparkles", "size-4")}${runLabel}</button>
    <p class="text-center text-[11px] text-muted-foreground">${arkReady
      ? `${esc(ratioLabel)} · 约 20–40 秒 · Seedream 2048 px 级高清 · 文字由模型绘制`
      : `${esc(ratioLabel)} · 本地高精概念海报引擎 · 6 套商业主题 + 产品实拍图 + 合规文案`}</p>
    ${record && record.texts.length ? `<details class="rounded-lg bg-[color-mix(in_srgb,var(--muted)_55%,var(--card))] px-2.5 py-2" open>
      <summary class="cursor-pointer font-semibold text-foreground">${icon("check", "mr-1 inline size-3.5 align-[-2px] text-primary")}${isLocalRecord
        ? `本地高精概念海报 · 已同步 ${record.texts.length} 段核验文案`
        : `文字核对 · 模型按以下 ${record.texts.length} 段文字绘制`}</summary>
      <p class="mt-1 text-muted-foreground">${isLocalRecord
        ? "由本地高精概念海报引擎按当前核验文案与合规免责脚注即时排版，支持 4 种画幅高清 PNG/SVG/PDF 导出。"
        : "放大海报逐条对照；有拼写错误或多出的文字、参数时，点「重新生成」或换个模板。"}</p>
      <ol class="mt-1.5 space-y-1">${record.texts.map((line, i) => `<li class="flex gap-2"><span class="zb-num w-4 shrink-0 text-muted-foreground">${i + 1}</span><span class="min-w-0 break-words font-medium text-foreground">${esc(line)}</span></li>`).join("")}</ol>
    </details>` : ""}
  </div>`;
}

/** Product image: the one input both modes use (vector layouts place it; AI posters use it as the reference). */
function renderProductImageRow(p: ProjectData, copy: ProductAdCopy, base: string, query: string, step: StepKey, reviewTab: ReviewTab) {
  const id = esc(p.id);
  const uploaded = Boolean(copy.productImageDataUrl);
  const official = !uploaded && Boolean(productReferenceImage(copy, p));
  const status = uploaded ? "已上传" : official ? "官方产品图" : "未设置";
  const mini = 'class="btn h-7 whitespace-nowrap px-2 text-xs" data-variant="outline" data-size="sm"';
  return `<div class="flex flex-wrap items-center gap-1.5">
    <span class="text-xs font-semibold text-foreground">产品图</span>
    <span class="zb-chip ${uploaded || official ? "zb-tone-ok" : "zb-tone-warn"} mr-auto">${status}</span>
    <input id="product-image-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" tabindex="-1" aria-label="上传产品图文件"
      data-refresh-url="/hx/workbench/${encodeURIComponent(p.id)}/${step}?tab=${reviewTab}" onchange="window.zbUploadProductImage?.('${id}', this)">
    <button type="button" id="product-image-pick" ${mini} onclick="document.getElementById('product-image-file')?.click()">${uploaded ? "更换产品图" : "上传产品图"}</button>
    ${uploaded ? `<button type="button" id="product-image-cutout" ${mini} onclick="window.zbCutoutProductImage?.('${id}', '${step}', '${reviewTab}')">智能去背</button>` : ""}
    ${uploaded ? `<button type="button" ${mini} hx-post="${base}/image/clear${query}" hx-confirm="确认移除当前已上传的产品图吗？移除后海报将恢复为默认产品图或图标。" ${hx}>移除产品图</button>` : ""}
  </div>`;
}

/** First step of an AI poster: the product photo the model reproduces, with AI generation when there is none. */
function renderAiReference(p: ProjectData, copy: ProductAdCopy, step: StepKey, reviewTab: ReviewTab) {
  const id = esc(p.id);
  const reference = productReferenceImage(copy, p);
  const status = copy.productImageDataUrl ? "已上传" : reference ? "官方产品图" : "未设置";
  return `<div class="space-y-2 rounded-lg border border-border p-2.5">
    <div class="flex items-center gap-2.5">
      <span class="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-[color-mix(in_srgb,var(--muted)_70%,var(--card))] ring-1 ring-border">${reference
        ? `<img src="${esc(reference)}" alt="参考产品图" class="max-h-full max-w-full object-contain">` : icon("file", "size-4 text-muted-foreground")}</span>
      <div class="min-w-0 flex-1">
        <p class="font-semibold text-foreground">参考产品图 · ${status}</p>
        <p class="text-[11px] text-muted-foreground">${reference ? "模型会按这张图还原产品外观" : "没有产品图时外观由模型自由发挥，建议先上传或 AI 生成"}</p>
      </div>
      <button type="button" id="product-image-ai-gen" class="btn h-7 shrink-0 whitespace-nowrap px-2 text-xs" data-variant="outline" data-size="sm"
        aria-controls="hero-gen-panel" onclick="document.getElementById('hero-gen-panel')?.classList.toggle('hidden')">✦ AI 生成产品图</button>
    </div>
    <div id="hero-gen-panel" class="hidden space-y-2 border-t border-border pt-2">
      <p class="text-[11px] text-muted-foreground">按已核验规格棚拍生成产品图并自动去背，生成后会替换当前参考图。</p>
      <input id="hero-gen-prompt" type="text" class="input h-8 w-full text-xs" placeholder="可选：描述材质/颜色/角度（留空自动依据产品规格生成）" />
      <div class="flex flex-wrap items-center gap-1.5">
        <select id="hero-gen-model" class="select h-8 min-w-0 flex-1 text-xs" aria-label="选择生图模型">
          ${getBackendCapabilities().supportedImageModels.map((m) => `<option value="${esc(m.id)}" ${loadLlmConfig().imageModel === m.id ? "selected" : ""}>${esc(m.label)}</option>`).join("")}
        </select>
        <button type="button" id="hero-gen-run" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
          onclick="window.zbGenerateHeroImage?.('${id}', '${step}', '${reviewTab}')">生成产品图</button>
      </div>
    </div>
  </div>`;
}

export function renderProductLivePanel(p: ProjectData, step: StepKey, reviewTab: ReviewTab) {
  const draft = step !== "content" || !p.productCopy;
  const copy = draft ? assembleProductCopy(p, { preserveUserEdits: true }) : p.productCopy!;
  const review = readProductExportReview(p);
  const id = esc(p.id);
  const pid = encodeURIComponent(p.id);
  const base = `/hx/workbench/${pid}/product`;
  const query = `?step=${step}&tab=${reviewTab}`;
  const posterBase = base + "/poster" + query;
  const ratioLabel = productPosterRatios.find(([key]) => key === copy.posterRatio)?.[1] ?? "4:5 竖版";
  const themeLabel = productPosterThemes.find(([key]) => key === copy.posterTheme)?.[1] ?? "";
  const layoutLabel = productPosterLayouts.find(([key]) => key === (copy.posterLayout ?? defaultPosterLayout))?.[1] ?? "";
  const record = copy.aiPosters?.[copy.posterRatio];
  const shownAi = aiPosterFor(copy);
  const shownLocal = isLocalConceptPoster(shownAi);
  const arkReady = !isOfflineMode() && getBackendCapabilities().arkPosterConfigured;
  // One switch decides what the preview shows; without an explicit choice an existing AI poster wins.
  const mode: "ai" | "vector" = copy.posterSource ?? (record ? "ai" : "vector");
  const templateLabel = (key: string) => aiPosterTemplates.find(([k]) => k === key)?.[1] ?? key;
  // The selected template differs from the poster on screen until it is generated; say so on the poster itself.
  const chosenTemplate = copy.aiPosterTemplate ?? defaultAiPosterTemplate;
  const actionHint = arkReady ? "生成商业海报" : "生成概念海报";
  const posterNotice = mode !== "ai" ? ""
    : !shownAi ? `${ratioLabel}还没有概念海报 · 在下方选模板后点「${actionHint}」`
    : shownAi.template !== chosenTemplate
      ? `「${templateLabel(chosenTemplate)}」还没有生成 · 当前画面是「${templateLabel(shownAi.template)}」· 点下方「${actionHint}」` : "";
  const previewLabel = shownAi
    ? shownLocal
      ? `${shownAi.model === "local-concept-offline" ? "概念海报引擎" : "高清概念海报"} · ${templateLabel(shownAi.template)} · ${ratioLabel}`
      : `AI · ${templateLabel(shownAi.template)} · ${ratioLabel}`
    : mode === "ai" ? `概念海报待生成 · 当前为矢量预览 · ${ratioLabel}` : `${layoutLabel} · ${themeLabel} · ${ratioLabel}`;
  return `
    <div class="zb-header flex shrink-0 items-center gap-2 px-3 py-2.5 sm:px-4">
      <div role="tablist" aria-label="实时预览" class="zb-seg-group grid min-w-0 flex-1 grid-cols-2">
        ${[["poster", "实时海报"], ["changes", "改动留痕"]].map(([key, label]) => `<button type="button"
          id="live-tab-${key}" data-live-tab="${key}" role="tab" aria-controls="live-panel-${key}"
          aria-selected="${key === "poster"}" tabindex="${key === "poster" ? 0 : -1}"
          class="zb-seg-tab min-h-8 w-full px-2 text-xs sm:text-sm">${label}</button>`).join("")}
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
        ${renderProductImageRow(p, copy, base, query, step, reviewTab)}
        <figure class="zb-pedestal">
          <div class="mb-2 flex items-center justify-between gap-2 px-0.5">
            <span class="zb-kicker min-w-0 truncate text-[10px] text-[#9cc6ff]">${esc(previewLabel)}</span>
            <button type="button" data-poster-zoom-open="live-poster-canvas" aria-label="放大查看海报" title="放大查看"
              class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-white/12 px-2 text-[11px] font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-[#9cc6ff]">${icon("expand", "size-3.5")}放大</button>
          </div>
          <div class="zb-pedestal-frame relative">
            <div id="live-poster-canvas" data-poster-zoom class="grid w-full place-items-center [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
              ${buildPosterSvg(copy, "live-poster", p)}
            </div>
            ${posterNotice ? `<div class="pointer-events-none absolute inset-0 grid place-items-center bg-[#04102a]/45 p-4 backdrop-blur-[1px]" data-poster-notice>
              <span class="rounded-full bg-[#04102a]/80 px-3 py-1.5 text-center text-[11px] font-semibold text-white ring-1 ring-white/20">${esc(posterNotice)}</span>
            </div>` : ""}
          </div>
          <figcaption class="mt-2 text-center text-[11px] text-[#bcd3f5]">${shownAi
            ? (shownLocal ? "点击画面放大查看 · 本地高精概念海报引擎渲染（文案与合规脚注已同步）" : "点击画面放大查看 · 图中文字由模型绘制，请在下方逐条核对")
            : "点击画面放大查看 · 点击标题、卖点或脚注可反查左侧出处"}</figcaption>
        </figure>
        <section class="surface-card space-y-3 rounded-xl p-3 text-xs" aria-label="海报设置">
          ${control(posterBase, "ratio", "画幅", productPosterRatios, copy.posterRatio)}
          <div class="zb-seg-group grid w-full grid-cols-2" role="group" aria-label="海报来源">
            ${([["vector", "矢量版式"], ["ai", "AI 商业海报"]] as const).map(([key, label]) => `<button type="button" aria-pressed="${mode === key}"
              hx-post="${posterBase}&source=${key}" ${hx}
              class="zb-seg-tab min-h-8 w-full px-2 text-xs">${label}</button>`).join("")}
          </div>
          ${mode === "ai"
            ? renderAiPosterControls(p, copy, posterBase, step, reviewTab)
            : `${control(posterBase, "theme", "配色", productPosterThemes, copy.posterTheme)}
               ${control(posterBase, "layout", "版式", productPosterLayouts, copy.posterLayout ?? defaultPosterLayout)}
               <p class="text-[11px] text-muted-foreground">矢量版式即点即改，文字与左侧核验文案实时同步，可点海报反查出处。</p>`}
        </section>
        <div class="grid grid-cols-3 gap-1.5">
          <button type="button" class="btn h-8 px-1.5" data-size="sm" onclick="window.zbDownloadPosterPng?.('${id}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '')">${icon("download", "size-3.5")} 下载 PNG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterSvg?.('${id}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '')">下载 SVG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterPdf?.('${id}-poster.pdf', document.getElementById('live-poster-canvas')?.innerHTML || '', '${copy.posterRatio}')">下载 PDF</button>
        </div>
      </div>
      <div id="live-panel-changes" role="tabpanel" aria-labelledby="live-tab-changes" hidden
        class="space-y-3 p-3 text-xs [overflow-wrap:anywhere] sm:p-4">
        ${renderChangeLog(p, copy, review)}
      </div>
    </div>`;
}
