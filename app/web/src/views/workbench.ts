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
  opts?: { reviewTab?: ReviewTab; autoTranslate?: boolean }
): string {
  const p = store.get(projectId);
  const productMaterials = p.scenario === "product" && step === "materials";
  const open = productMaterials ? p.facts.filter(isFactPending).length : store.openCount(p);
  let badgeLabel = open ? `待处理 ${open}` : "可导出";
  if (productMaterials && !open) {
    badgeLabel = "资料已核验";
    if (!p.sources.length && p.facts.every((fact) => fact.source === "项目配置")) badgeLabel = "待添加资料";
    else if (p.sources.some((source) => source.status && source.status !== "parsed")) badgeLabel = "待补录素材";
  }
  const stepIdx = STEPS.findIndex((s) => s.key === step);
  const nextStep = STEPS[stepIdx + 1];
  const scMeta = SCENARIO_META[p.scenario];
  const nextLabel = nextStep?.key === "content" ? p.scenario === "drama" ? "双语字幕" : "文案与海报" : nextStep?.label;

  let body = "";
  if (step === "materials") body = p.scenario === "product" ? renderProductMaterialsStep(p) : renderMaterialsStep(p);
  else if (step === "insights") body = p.scenario === "product" ? renderProductInsightsStep(p) : renderInsightsStep(p);
  else if (step === "content") {
    body = p.scenario === "drama" ? renderDramaContent(p) : renderProductContentStep(p);
  } else {
    const tab = opts?.reviewTab ?? "adlaw";
    body = p.scenario === "product" ? renderProductReviewStep(p, tab) : renderReviewStep(p, tab);
  }

  const statusTone = open ? "zb-tone-warn" : "zb-tone-ok";
  // The step's primary action sits where the user finishes the step: a bar pinned to the bottom of the content column.
  const footerStatus = open ? `${badgeLabel} · 也可带风险继续` : badgeLabel === "可导出" ? "本步已完成" : badgeLabel;
  const nextBar = nextStep ? `
    <div data-step-footer class="sticky bottom-0 z-10 border-t border-border bg-[color-mix(in_srgb,var(--background)_88%,transparent)] px-4 py-3 backdrop-blur-md sm:px-6">
      <div class="flex items-center justify-between gap-3">
        <p class="zb-chip ${statusTone} min-w-0 max-sm:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span>${footerStatus}</span></p>
        <button
          type="button"
          onclick="window.zbAdvanceStep?.('${p.id}', '${nextStep.key}')"
          class="btn zb-btn-glow max-sm:w-full"
          data-variant="primary"
        >
          <span>下一步：${nextLabel}</span>
          ${icon("arrowRight", "size-4")}
        </button>
      </div>
    </div>` : "";
  const header = `
    <div class="px-4 sm:px-6">
      <div class="flex h-16 items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2">
          ${workspaceMenuButton()}
          <div class="flex min-w-0 items-center gap-2.5">
            <h1 class="min-w-0 truncate text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-xl" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</h1>
            <span class="zb-chip zb-tone-info shrink-0 max-lg:hidden">${scMeta.short}</span>
            <span class="zb-chip ${statusTone} shrink-0 max-lg:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span>${badgeLabel}</span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          ${p.scenario === "product" ? productPreviewToggle() : ""}
          <button
            type="button"
            hx-get="/hx/modal/export/${p.id}"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn ${nextStep ? "" : "zb-btn-glow"}"
            data-variant="${nextStep ? "outline" : "primary"}"
            data-size="sm"
          >
            ${icon("download", "size-3.5")}
            <span class="sr-only sm:not-sr-only">导出交付包</span>
          </button>
        </div>
      </div>
      <div class="flex h-12 items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-1 overflow-x-auto py-1 [scrollbar-width:none]" role="tablist" aria-label="工作台四步流程">
          ${STEPS.map((s, i) => {
            const active = s.key === step;
            const unlocked = store.isStepUnlocked(p, s.key);
            const following = STEPS[i + 1];
            const done = unlocked && !active && Boolean(following && store.isStepUnlocked(p, following.key));
            const label = s.key === "content" ? (p.scenario === "drama" ? "双语字幕" : "文案与海报") : s.label;
            const link = i ? '<span class="zb-step-link" aria-hidden="true"></span>' : "";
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
                hx-get="/hx/workbench/${p.id}/${s.key}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="zb-step cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span class="zb-step-num">${state === "done" ? `${icon("check", "size-3")}<span class="sr-only">${s.num}</span>` : s.num}</span>
                <span>${label}</span>
              </button>`;
          }).join("")}
        </div>
        ${p.scenario === "product" ? `<form
          hx-post="/hx/workbench/${p.id}/settings?step=${step}&reviewTab=${opts?.reviewTab ?? "adlaw"}"
          hx-trigger="change"
          hx-target="#main-view"
          hx-swap="innerHTML"
          class="flex shrink-0 items-center gap-1.5 text-xs md:gap-3"
        >
          <label class="inline-flex items-center gap-1.5 text-muted-foreground">
            <span class="sr-only md:not-sr-only">目标市场</span>
            <select name="market" class="select h-8 w-[5.3rem] truncate pr-6 text-xs sm:w-28">
              ${MARKETS.map((m) => `<option value="${m}" ${p.market === m ? "selected" : ""}>${MARKET_META[m].label}</option>`).join("")}
            </select>
          </label>
          <label class="inline-flex items-center gap-1.5 text-muted-foreground">
            <span class="sr-only md:not-sr-only">语气</span>
            <select name="tone" class="select h-8 w-[5.3rem] truncate pr-6 text-xs sm:w-28">
              ${TONES.map((t) => `<option value="${t}" ${p.tone === t ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </label>
        </form>` : ""}
      </div>
      ${p.scenario === "drama" ? `<form
          hx-post="/hx/workbench/${p.id}/settings?step=${step}&reviewTab=${opts?.reviewTab ?? "adlaw"}"
          hx-trigger="change"
          hx-target="#main-view"
          hx-swap="innerHTML"
          class="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border py-2 text-xs"
        >
          <label class="inline-flex items-center gap-1.5 text-muted-foreground">
            <span class="sr-only md:not-sr-only">目标市场</span>
            <select name="market" class="select h-8 w-[5.3rem] truncate pr-6 text-xs sm:w-28">
              ${MARKETS.map((m) => `<option value="${m}" ${p.market === m ? "selected" : ""}>${MARKET_META[m].label}</option>`).join("")}
            </select>
          </label>

          <label class="inline-flex items-center gap-1.5 text-muted-foreground">
            <span class="sr-only sm:not-sr-only">目标语种</span>
            <select name="targetLang" class="select h-8 min-w-24 text-xs">
              ${Object.entries(LANG_META).map(([lang, meta]) => `<option value="${lang}" ${lang === store.getTargetLang(p) ? "selected" : ""}>${meta.label}</option>`).join("")}
            </select>
          </label>
          <label class="inline-flex items-center gap-1.5 text-muted-foreground">
            <span class="sr-only sm:not-sr-only">发布平台</span>
            <select name="platform" class="select h-8 min-w-24 text-xs">
              ${Object.entries(PLATFORM_META).map(([key, meta]) => `<option value="${key}" ${key === (p.platform ?? "general") ? "selected" : ""}>${meta.short}</option>`).join("")}
            </select>
          </label>
          <label class="inline-flex items-center gap-1.5 text-muted-foreground">
            <span class="sr-only md:not-sr-only">语气</span>
            <select name="tone" class="select h-8 w-[5.3rem] truncate pr-6 text-xs sm:w-28">
              ${TONES.map((t) => `<option value="${t}" ${p.tone === t ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </label>
        </form>` : ""}
    </div>`;

  return renderWorkspaceShell({
    activeProjectId: p.id,
    step,
    header,
    body: `<section ${p.scenario === "drama" && step === "materials" && p.needsAiFactExtraction ? `data-auto-extract-facts="${p.id}"` : ""} ${opts?.autoTranslate ? `data-auto-translate-drama="${p.id}"` : ""} ${p.scenario === "drama" && !p.isDemo && (p.dramaCues?.length ?? 0) > 0 && p.riskScanKey !== riskScanKey(p) ? `data-auto-risk-scan="${p.id}"` : ""} role="tabpanel" class="@container flex-[1_0_auto] px-4 py-5 sm:px-6 sm:py-6">${body}</section>`,
    footer: nextBar || undefined,
    rightPanel: p.scenario === "product" ? renderProductLivePanel(p, step, opts?.reviewTab ?? "adlaw") : undefined,
  });
}
