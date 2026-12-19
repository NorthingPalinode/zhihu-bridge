import { GATE, lastStudio, position, remakeRoute, stepRoute } from "../drama/remake/project";
import { renderDramaLivePanel } from "../drama/livePanel";
import { automaticDramaAnalysis } from "../drama/permissions";
import { inspectDelivery } from "../drama/adaptation/delivery";
import { riskScanKey } from "../drama/riskScan";
import { renderMaterialsStep, renderInsightsStep, renderDramaContent, renderReviewStep } from "./dramaWorkbench";
import { renderProductContentStep } from "../product/step4View";
import { productPreviewToggle, renderProductLivePanel } from "../product/livePanel";
import {
  LANG_META,
  PLATFORM_META,
  MARKET_META,
  SCENARIO_META,
  store,
  type MarketKey,
  type ReviewTab,
  type StepKey,
} from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml } from "../ui/html";
import { renderZhihuLoopBar } from "../zhihu/loopBar";
import { renderRuntimeModeButton } from "./modals";
import { renderWorkspaceShell, workspaceMenuButton } from "./workspaceShell";
import { isFactPending } from "../product/facts";
import { renderProductMaterialsStep } from "../product/step1View";
import { renderProductInsightsStep } from "../product/step2View";
import { renderProductReviewStep } from "../product/step3View";

const STEPS: { key: StepKey; num: string; label: string }[] = [
  { key: "materials", num: "01", label: "资料与设定" },
  { key: "insights", num: "02", label: "知乎转译" },
  { key: "review", num: "03", label: "法规与礼节排查" },
  { key: "content", num: "04", label: "成品工作台" },
];

const MARKETS: MarketKey[] = ["US", "GCC", "JP", "EU"];
const TONES = ["克制专业", "强冲突快节奏", "高转化口播", "自然生活化"];

export function renderWorkbench(
  projectId: string,
  step: StepKey,
  opts?: { reviewTab?: ReviewTab; autoTranslate?: boolean; cue?:number; remake?:boolean; films?:boolean }
): string {
  const p = store.get(projectId);
  const drama = p.scenario==="drama";
  const films = projectId===GATE && step==="content" && !!opts?.films;
  const remake = drama && step==="content" && !!opts?.remake;
  const nextMode = lastStudio(p);
  const initialCue = opts?.cue || (projectId===GATE ? position(projectId) : 0);
  const productMaterials = p.scenario === "product" && step === "materials";
  const open = productMaterials ? p.facts.filter(isFactPending).length : store.openCount(p);
  const stops = !films && !remake && p.scenario === "drama" && step === "content" ? inspectDelivery(p).filter(i => i.severity === "stop").length : 0;
  let badgeLabel = stops ? `交付冲突 ${stops}` : open ? `待处理 ${open}` : "可导出";
  if (productMaterials && !open) {
    badgeLabel = "资料已核验";
    if (!p.sources.length && p.facts.every((fact) => fact.source === "项目配置")) badgeLabel = "待添加资料";
    else if (p.sources.some((source) => source.status && source.status !== "parsed")) badgeLabel = "待补录素材";
  }
  const stepIdx = STEPS.findIndex((s) => s.key === step);
  const nextStep = STEPS[stepIdx + 1];
  const scMeta = SCENARIO_META[p.scenario];
  const automatic = p.scenario === "drama" && automaticDramaAnalysis(p.id);
  const nextLabel = nextStep?.key === "content" ? drama ? (nextMode==="films"||nextMode==="remake")?"场景改编 · 海外翻拍":"场景改编 · 原片译制" : "文案与海报" : nextStep?.label;

  let body = "";
  if (step === "materials") body = p.scenario === "product" ? renderProductMaterialsStep(p) : renderMaterialsStep(p);
  else if (step === "insights") body = p.scenario === "product" ? renderProductInsightsStep(p) : renderInsightsStep(p);
  else if (step === "content") {
    body = films ? '<div id="gate-films"></div>' : remake ? `<div id="rm" data-project="${escapeHtml(p.id)}"></div>` : drama ? renderDramaContent(p) : renderProductContentStep(p);
  } else {
    const tab = opts?.reviewTab ?? "adlaw";
    body = p.scenario === "product" ? renderProductReviewStep(p, tab) : renderReviewStep(p, tab);
  }

  // Right live-preview panel: product has live poster across all 4 steps;
  // drama has compact live theater in steps 1–3 and collapses the right panel in step 4
  // so the full theater in the main stage stays the single active theater runtime on the page.
  const hasRightPanel = p.scenario === "product" || step !== "content";
  const rightPanel = p.scenario === "product"
    ? renderProductLivePanel(p, step, opts?.reviewTab ?? "adlaw")
    : step !== "content"
      ? renderDramaLivePanel(p, step)
      : undefined;

  const blockerInfo = store.getStepBlockers(p, step);
  const statusTone = blockerInfo.blocked || open || stops ? "zb-tone-warn" : "zb-tone-ok";
  const footerStatus = blockerInfo.blocked
    ? blockerInfo.reason
    : open
      ? `${badgeLabel}`
      : badgeLabel === "可导出"
        ? "本步已完成，可进入下一步"
        : badgeLabel;
  const reviewOpenCount =
    step === "review"
      ? [...store.getAdLawFindings(p), ...store.getCulturalFindings(p)].filter((f) => !f.selectedOption).length
      : 0;
  const reviewApplyBestBtn =
    step === "review" && reviewOpenCount > 0
      ? `<button
          type="button"
          data-footer-apply-best
          hx-post="/hx/workbench/${encodeURIComponent(p.id)}/review/apply-best?tab=${opts?.reviewTab ?? "adlaw"}"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
          class="btn whitespace-nowrap"
          data-variant="outline"
          data-size="sm"
        >
          ${icon("sparkles", "size-3.5")}
          <span>一键采纳推荐方案 (${reviewOpenCount})</span>
        </button>`
      : "";
  const nextBar = nextStep ? `
    <div data-step-footer class="sticky bottom-0 z-10 border-t border-border bg-[color-mix(in_srgb,var(--background)_88%,transparent)] px-4 py-3 backdrop-blur-md sm:px-6 ${hasRightPanel ? "sm:pr-44 xl:pr-6" : "sm:pr-44"}">
      <div class="flex items-center justify-between gap-3">
        <p class="zb-chip ${blockerInfo.blocked ? "zb-tone-danger" : statusTone} min-w-0 max-sm:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="truncate">${escapeHtml(footerStatus)}</span></p>
        <div class="flex items-center gap-2 max-sm:w-full">
          ${reviewApplyBestBtn}
          <button
            type="button"
            data-step-next
            ${blockerInfo.blocked ? 'data-step-blocked="1"' : ""}
            onclick="window.zbAdvanceStep?.('${p.id}', '${nextStep.key}', '${step}')"
            class="btn ${blockerInfo.blocked ? "opacity-85" : "zb-btn-glow"} max-sm:flex-1 whitespace-nowrap"
            data-variant="${blockerInfo.blocked ? "outline" : "primary"}"
          >
            <span>${blockerInfo.blocked ? `待处理 ${blockerInfo.count} 项 · ` : ""}下一步：${nextLabel}</span>
            ${icon(blockerInfo.blocked ? "lock" : "arrowRight", "size-4")}
          </button>
        </div>
      </div>
    </div>` : "";

  const strategyForm = `
    <form
      hx-post="/hx/workbench/${p.id}/settings?step=${step}&reviewTab=${opts?.reviewTab ?? "adlaw"}"
      hx-trigger="change"
      hx-target="#main-view"
      hx-swap="innerHTML"
      aria-label="出海策略配置"
      id="zb-current-strategy" class="zb-strategy-bar shrink-0"
    >
      <label class="zb-strategy-field">
        <span class="zb-strategy-label max-xl:sr-only">市场</span>
        <select name="market" aria-label="目标市场" class="select zb-strategy-select w-[5.6rem]">
          ${MARKETS.map((m) => `<option value="${m}" ${p.market === m ? "selected" : ""}>${MARKET_META[m].short}</option>`).join("")}
        </select>
      </label>
      ${p.scenario === "drama" ? `
        <label class="zb-strategy-field">
          <span class="zb-strategy-label max-xl:sr-only">语种</span>
          <select name="targetLang" aria-label="目标语种" class="select zb-strategy-select w-[5.8rem]">
            <option value="en" selected>英语（EN）</option>
          </select>
        </label>
        <label class="zb-strategy-field">
          <span class="zb-strategy-label max-xl:sr-only">平台</span>
          <select name="platform" aria-label="发布平台" class="select zb-strategy-select w-[5.4rem]">
            ${Object.entries(PLATFORM_META).map(([key, meta]) => `<option value="${key}" ${key === (p.platform ?? "general") ? "selected" : ""}>${meta.short}</option>`).join("")}
          </select>
        </label>` : ""}
      <label class="zb-strategy-field">
        <span class="zb-strategy-label max-xl:sr-only">语气</span>
        <select name="tone" aria-label="语气风格" class="select zb-strategy-select w-[6.5rem]">
          ${TONES.map((t) => `<option value="${t}" ${p.tone === t ? "selected" : ""}>${t}</option>`).join("")}
        </select>
      </label>
    </form>`;

  const studioView = p.scenario === "drama" && step === "content";
  const studioRoute = films?"films":remake?remakeRoute(p.id):step;
  const routeTo = (key:StepKey)=>key==="content" && studioView ? studioRoute : stepRoute(p,key);
  const modes = studioView ? `<div class="zb-drama-modes" role="group" aria-label="场景改编方式">
    <button type="button" aria-label="原片译制" title="保原片画面，改多语种字幕与交付（直接保存至当前项目）" aria-pressed="${!remake&&!films}" ${!remake&&!films?"disabled":`hx-get="/hx/workbench/${p.id}/content" hx-target="#main-view"`}><span>原片</span>译制</button>
    <button type="button" aria-label="海外翻拍" title="可改剧情与镜头，含中美成片连看与跨集伏笔核查（翻拍稿独立存本机）" aria-pressed="${remake||films}" ${remake?"disabled":`hx-get="/hx/workbench/${p.id}/${remakeRoute(p.id)}" hx-target="#main-view"`}><span>海外</span>翻拍</button>
  </div>` : "";
  const workflow = `
      <!-- Row 2: Unified Step Rail + Same-Position Strategy Controls -->
      <div class="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-border/60 py-1.5 lg:flex-nowrap">
        <div class="flex min-w-0 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none]" role="tablist" aria-label="工作台四步流程">
          ${STEPS.map((s, i) => {
            const active = s.key === step;
            const unlocked = store.isStepUnlocked(p, s.key);
            const following = STEPS[i + 1];
            const done = unlocked && !active && Boolean(following && store.isStepUnlocked(p, following.key));
            const label = s.key === "content" ? (p.scenario === "drama" ? '场景改编<span class="sr-only">与双语字幕</span>' : "文案与海报") : s.label;
            const prevStep = i ? STEPS[i - 1] : undefined;
            const prevDone = Boolean(prevStep && store.isStepUnlocked(p, prevStep.key) && store.isStepUnlocked(p, s.key));
            const link = i ? `<span class="zb-step-link ${prevDone ? "is-done" : ""}" aria-hidden="true"></span>` : "";
            if (!unlocked) {
              return `${link}
                <button
                  type="button"
                  role="tab"
                  disabled
                  aria-disabled="true"
                  data-state="locked"
                  title="请先完成前一步，点击底部「下一步」由 AI 生成本步骤内容"
                  class="zb-step select-none"
                >
                  <span class="zb-step-num">${s.num}</span>
                  <span>${label}</span>
                  ${icon("lock", "size-3 opacity-70")}
                </button>`;
            }
            const state = active ? "active" : done ? "done" : "open";
            return `${link}
              <button
                type="button"
                role="tab"
                aria-selected="${active}"
                data-state="${state}"
                hx-get="/hx/workbench/${p.id}/${routeTo(s.key)}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="zb-step cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span class="zb-step-num">${state === "done" ? `${icon("check", "size-3")}<span class="sr-only">${s.num}</span>` : s.num}</span>
                <span>${label}</span>
              </button>`;
          }).join("")}
        </div>
        ${drama && !remake && !films ? `<button type="button" class="zb-strategy-toggle" aria-expanded="false" aria-controls="zb-current-strategy" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')!=='true')">
          <span>${MARKET_META[p.market].short} · ${LANG_META[store.getTargetLang(p)].label} · ${PLATFORM_META[p.platform ?? "general"].short}</span><strong>出海设置 ${icon("chevronDown","size-3.5")}</strong></button>` : ""}
        ${films ? `<div class="gate-market"><span>US · 普通话 / English · 成片连看</span></div>` : remake ? `<div class="gate-market"><span data-rm-market></span><span data-rm-progress>翻拍稿独立存本机</span></div>` : strategyForm}
      </div>

      <!-- Row 3: Unified Zhihu Loop Bar (从知乎来 → 用在判断里 → 回知乎去) -->
      ${films ? `<div class="gate-loop">
        <strong>知</strong><span>已关联 3 篇知乎创作线索与跨集伏笔核查</span><span class="gate-hint">当前为只读成片放映，进入审片编辑可试改字幕与核对依据</span>
        <button type="button" class="btn" data-size="sm" data-variant="outline" data-film-evidence>核对依据</button>
        <button type="button" class="btn" data-size="sm" data-variant="primary" data-film-edit>进入审片编辑</button>
      </div>` : remake ? `<div class="gate-loop">
        <strong>知</strong><span data-rm-notes></span><span class="gate-hint">${p.id===GATE?"编辑仅改变预览字幕，保留成片原声 · 与原片译制分开保存":"原帖观点需结合剧情核对 · 与原片译制分开保存"}</span>
        <button class="btn" data-size="sm" data-variant="outline" data-rm="tab-2">核对依据</button>
        <button class="btn" data-size="sm" data-variant="primary" data-rm="recap">写知乎复盘</button>
      </div>` : renderZhihuLoopBar(p)}`;
  const header = `
    <div class="px-4 sm:px-6 ${p.scenario === "drama" ? "zb-drama-head" : ""}">
      <!-- Row 1: Unified Title & Primary Actions -->
      <div class="flex h-14 items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2">
          ${workspaceMenuButton()}
          <div class="flex min-w-0 items-center gap-2">
            <h1 class="min-w-0 truncate text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-lg" title="${escapeHtml(p.name)}">${p.id===GATE ? `<span class="hidden sm:inline">${escapeHtml(p.name)}</span><span class="sm:hidden">《豪门认亲》</span>` : escapeHtml(p.name)}</h1>
            <span class="zb-chip zb-tone-info shrink-0 max-lg:hidden">${scMeta.short}</span>
            <span ${remake ? "data-rm-status" : studioView&&!films ? "data-delivery-status" : ""} class="zb-chip ${remake||films?"zb-tone-info":statusTone} shrink-0 max-lg:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span data-count>${films?"成片连看":badgeLabel}</span></span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          ${renderRuntimeModeButton("header")}
          ${modes}
          ${drama&&!studioView&&store.isStepUnlocked(p,"content")?`<button type="button" class="btn" data-variant="outline" data-size="sm" hx-get="/hx/workbench/${p.id}/${remakeRoute(p.id)}" hx-target="#main-view"><span class="max-sm:hidden">海外</span>翻拍</button>`:""}
          ${p.scenario === "drama" ? `<button type="button" class="btn" data-variant="outline" data-size="sm" data-assistant-trigger aria-controls="zb-assistant-panel" aria-expanded="false" aria-label="AI 小助手" title="AI 小助手">${icon("sparkles","size-4")} <span class="max-lg:hidden">小助手</span></button>` : ""}
          ${hasRightPanel ? p.scenario === "drama" ? `<button type="button" class="btn" data-size="sm" data-variant="outline" data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
              <span data-right-panel-label class="max-sm:sr-only">展开预览</span><span aria-hidden="true" class="sm:hidden">预览</span>
            </button>` : productPreviewToggle() : ""}
          ${
            drama && !remake && !films
              ? `<button
                  type="button"
                  hx-get="/hx/modal/drama-cover/${p.id}"
                  hx-target="#modal-root"
                  hx-swap="innerHTML"
                  class="btn whitespace-nowrap"
                  data-variant="outline"
                  data-size="sm"
                  title="切换短剧默认封面皮肤或上传本地封面"
                >
                  ${icon("upload", "size-3.5")}
                  <span class="sr-only sm:not-sr-only">封面设置</span>
                </button>`
              : ""
          }
          <button
            type="button"
            ${films?'data-film-download aria-label="导出成片与字幕" title="下载中美成片 MP4、SRT 字幕与时间轴"':remake?'data-rm="export" title="导出翻拍制作稿、SRT 字幕与审片本"':`hx-get="/hx/modal/export/${p.id}" hx-target="#modal-root" hx-swap="innerHTML" title="导出字幕与交付包"`}
            class="btn whitespace-nowrap ${nextStep ? "" : "zb-btn-glow"}"
            data-variant="${nextStep ? "outline" : "primary"}"
            data-size="sm"
          >
            ${icon("download", "size-3.5")}
            <span class="sr-only sm:not-sr-only">导出</span>
          </button>
        </div>
      </div>

      ${p.scenario === "drama" ? "" : workflow}
    </div>`;

  return renderWorkspaceShell({
    activeProjectId: p.id,
    step: studioRoute,
    header,
    body: `${p.scenario === "drama" ? `<div class="zb-header zb-drama-head zb-studio-flow shrink-0 px-4 sm:px-6">${workflow}</div>` : ""}
      <section ${automatic && step === "materials" && p.needsAiFactExtraction ? `data-auto-extract-facts="${p.id}"` : ""}
        ${automatic && opts?.autoTranslate ? `data-auto-translate-drama="${p.id}"` : ""}
        ${!films && !remake && automatic && !p.isDemo && (p.dramaCues?.length ?? 0) > 0 && !p.riskScan && p.riskScanKey !== riskScanKey(p) ? `data-auto-risk-scan="${p.id}"` : ""}
        ${!films && studioView && initialCue ? `data-initial-cue="${initialCue}"` : ""}
        role="tabpanel" class="@container flex-[1_0_auto] ${remake||films?"gate-panel":"px-4 py-5 sm:px-6 sm:py-6"}">${body}</section>`,
    footer: nextBar || undefined,
    rightPanel,
    rightPanelLabel: p.scenario === "product" ? "海报实时预览" : "放映厅实时预览",
  });
}
