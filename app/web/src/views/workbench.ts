import { renderProductContentStep } from "../product/step4View";
import { productPreviewToggle, renderProductLivePanel } from "../product/livePanel";
import {
  CULTURAL_DIMS,
  MARKET_META,
  SCENARIO_META,
  store,
  type MarketKey,
  type ProjectData,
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

function zhihuLinkHref(url: string | undefined, fallbackQuery: string): string {
  if (url && /^https?:\/\//.test(url)) return url;
  return `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(fallbackQuery)}`;
}

const MARKETS: MarketKey[] = ["US", "GCC", "JP", "EU"];
const TONES = ["克制专业", "强冲突快节奏", "高转化口播", "自然生活化"];

function renderMaterialsStep(p: ProjectData): string {
  const confirmed = p.facts.filter((f) => f.status === "confirmed").length;
  return `
    <div class="grid gap-6 lg:grid-cols-12">
      <aside class="lg:col-span-4 space-y-3">
        <div class="flex items-center justify-between px-0.5">
          <div class="flex items-center gap-2">
            <h2 class="text-sm font-semibold text-foreground">原始素材</h2>
            <span class="text-xs text-muted-foreground">${p.sources.length} 份</span>
          </div>
          <label class="btn cursor-pointer" data-variant="ghost" data-size="xs">
            ${icon("plus", "size-3")}
            <span class="text-primary">追加文件</span>
            <input
              type="file"
              multiple
              accept=".srt,.md,.txt,.csv"
              class="sr-only"
              onchange="window.zbAppendProjectFiles?.('${p.id}', this)"
            />
          </label>
        </div>
        <div class="surface-card divide-y divide-border rounded-xl">
          ${p.sources
            .map(
              (s) => `
            <div class="flex items-center gap-3 p-3.5">
              <div class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                ${icon("file", "size-4")}
              </div>
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-medium text-foreground">${escapeHtml(s.name)}</div>
                <div class="text-xs text-muted-foreground">${escapeHtml(s.type)} · ${escapeHtml(s.size)}</div>
              </div>
              <span class="text-xs text-muted-foreground shrink-0">已解析</span>
            </div>`
            )
            .join("")}
        </div>
      </aside>

      <section class="lg:col-span-8 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <h2 class="text-sm font-semibold text-foreground">核心事实与设定核验</h2>
          <div class="flex items-center gap-2.5">
            <span class="text-xs text-muted-foreground">已确认 ${confirmed}/${p.facts.length}</span>
            ${
              confirmed < p.facts.length
                ? `<button
                    type="button"
                    hx-post="/hx/workbench/${p.id}/facts/confirm-all"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn"
                    data-variant="secondary"
                    data-size="xs"
                  >
                    ${icon("check", "size-3")}
                    <span>一键全部确认</span>
                  </button>`
                : `<span class="text-xs font-medium text-primary">已全部确认</span>`
            }
          </div>
        </div>

        <div class="surface-card divide-y divide-border rounded-xl">
          ${p.facts
            .map((f) => {
              const isOk = f.status === "confirmed";
              return `
              <div class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div class="space-y-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-sm font-medium text-foreground">${escapeHtml(f.label)}</span>
                    <span class="text-xs text-muted-foreground">${escapeHtml(f.source)}</span>
                  </div>
                  <p class="text-sm text-muted-foreground">${escapeHtml(f.value)}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    hx-post="/hx/workbench/${p.id}/facts/${f.id}/toggle"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn"
                    data-variant="${isOk ? "secondary" : "outline"}"
                    data-size="sm"
                  >
                    ${isOk ? `${icon("check", "size-3.5")}<span>已确认</span>` : `<span class="text-primary">确认</span>`}
                  </button>
                  <button
                    type="button"
                    hx-post="/hx/workbench/${p.id}/facts/${f.id}/delete"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn text-muted-foreground hover:text-destructive"
                    data-variant="ghost"
                    data-size="icon-sm"
                    title="删除"
                    aria-label="删除事实"
                  >${icon("trash", "size-3.5")}</button>
                </div>
              </div>`;
            })
            .join("")}
        </div>

        <!-- Add New Fact Form -->
        <form
          hx-post="/hx/workbench/${p.id}/facts/add"
          hx-target="#main-view"
          hx-swap="innerHTML"
          class="surface-card rounded-xl p-4 grid gap-2.5 sm:grid-cols-12 sm:items-center"
        >
          <input name="label" type="text" required placeholder="新增项名称（如：保修期 / 主角人设）" class="input sm:col-span-3 text-sm" />
          <input name="value" type="text" required placeholder="输入可核验的事实或剧情设定" class="input sm:col-span-7 text-sm" />
          <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="sm">
            ${icon("plus", "size-3.5")}
            <span>添加</span>
          </button>
        </form>
      </section>
    </div>
  `;
}

function renderInsightsStep(p: ProjectData): string {
  const enabledCount = p.insights.filter((i) => i.enabled).length;
  return `
    <div class="space-y-4">
      <div class="flex items-center justify-between px-0.5">
        <div>
          <h2 class="text-sm font-semibold text-foreground">知乎语境转译规则</h2>
          <p class="text-xs text-muted-foreground mt-0.5">启用中的规则将用于指导文案与字幕的本地化改写。</p>
        </div>
        <span class="text-xs text-muted-foreground">已启用 ${enabledCount}/${p.insights.length}</span>
      </div>

      <div class="grid gap-4">
        ${p.insights
          .map(
            (ins) => `
          <article class="surface-card rounded-xl p-5 space-y-4 ${ins.enabled ? "" : "opacity-60"}">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="text-sm font-semibold text-foreground">${escapeHtml(ins.term)}</span>
                <span class="badge" data-variant="${ins.enabled ? "secondary" : "outline"}">${ins.enabled ? "已启用" : "已停用"}</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  hx-post="/hx/workbench/${p.id}/insights/${ins.id}/toggle"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="btn"
                  data-variant="ghost"
                  data-size="xs"
                >${ins.enabled ? "停用" : "启用"}</button>
                <button
                  type="button"
                  hx-post="/hx/workbench/${p.id}/insights/${ins.id}/delete"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="btn text-muted-foreground hover:text-destructive"
                  data-variant="ghost"
                  data-size="icon-xs"
                  aria-label="删除规则"
                >${icon("trash", "size-3.5")}</button>
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <div class="rounded-lg bg-muted/70 px-4 py-3">
                <div class="text-[11px] text-muted-foreground mb-1">常见直译</div>
                <div class="text-[13px] text-muted-foreground line-through decoration-muted-foreground/60">${escapeHtml(ins.literal)}</div>
              </div>
              <div class="rounded-lg border border-primary/25 bg-secondary/50 px-4 py-3">
                <div class="text-[11px] font-medium text-primary mb-1">本地化表达</div>
                <div class="text-sm font-medium text-foreground">${escapeHtml(ins.localized)}</div>
              </div>
            </div>

            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
              <span>${escapeHtml(ins.reason)}</span>
              <a
                href="${escapeHtml(zhihuLinkHref(ins.zhihuUrl, `${ins.term} 出海 本地化`))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 font-medium text-primary hover:underline"
                title="${escapeHtml(ins.zhihuCite)}"
              >
                ${icon("book", "size-3.5")}
                <span>${escapeHtml(ins.zhihuCite.split("·")[0].trim())}</span>
                ${icon("external", "size-3")}
              </a>
            </div>
          </article>`
          )
          .join("")}
      </div>

      <!-- Add Custom Term Rule -->
      <form
        hx-post="/hx/workbench/${p.id}/insights/add"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="surface-card rounded-xl p-4 space-y-3"
      >
        <div class="text-xs font-medium text-foreground">新增自定义转译规则</div>
        <div class="grid gap-2.5 sm:grid-cols-3">
          <input name="term" type="text" required placeholder="中文原词（如：国潮设计）" class="input text-sm" />
          <input name="literal" type="text" placeholder="易踩坑直译（选填）" class="input text-sm" />
          <input name="localized" type="text" required placeholder="推荐英文表达" class="input text-sm" />
        </div>
        <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input name="reason" type="text" placeholder="改写原因说明（选填）" class="input flex-1 text-sm" />
          <button type="submit" class="btn shrink-0" data-variant="outline" data-size="sm">
            ${icon("plus", "size-3.5")}
            <span>添加规则</span>
          </button>
        </div>
      </form>
    </div>
  `;
}

// Scenario 1: Product Ad Copy + Live Editable SVG/PNG Poster Studio
function renderDramaContent(p: ProjectData): string {
  const cues = p.dramaCues ?? [];
  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div>
          <h2 class="text-sm font-semibold text-foreground">AI 短剧双语时间轴字幕（SRT）</h2>
          <p class="text-xs text-muted-foreground mt-0.5">支持逐条修改中英台词、增删字幕条，实时计算英文阅读速率（CPS ≤ 17 字符/秒）。</p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            onclick="window.zbAiTranslateDrama?.('${p.id}')"
            class="btn"
            data-variant="secondary"
            data-size="sm"
          >
            ${icon("sparkles", "size-3.5")}
            <span>AI 一键重译字幕</span>
          </button>
          <span class="badge" data-variant="outline">${cues.length} 条字幕</span>
        </div>
      </div>

      <div class="surface-card rounded-xl divide-y divide-border overflow-hidden">
        ${cues
          .map((c) => {
            const cps = +(c.en.length / Math.max(c.durationSec, 1)).toFixed(1);
            const ok = cps <= 17;
            return `
            <form
              hx-post="/hx/workbench/${p.id}/drama/${c.id}"
              hx-target="#main-view"
              hx-swap="innerHTML"
              class="p-4 sm:p-5 space-y-3"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono font-semibold text-primary">#${String(c.index).padStart(2, "0")}</span>
                  <input name="timecode" type="text" value="${escapeHtml(c.timecode)}" class="input h-7 w-52 font-mono text-xs" />
                  <input name="speaker" type="text" value="${escapeHtml(c.speaker)}" class="input h-7 w-28 text-xs" />
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-medium ${ok ? "text-primary" : "text-destructive"}">
                    ${cps} 字/秒 · ${ok ? "达标" : "偏长"}
                  </span>
                  <button type="submit" class="btn" data-variant="outline" data-size="xs">保存</button>
                  <button
                    type="button"
                    hx-post="/hx/workbench/${p.id}/drama/${c.id}/delete"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn text-muted-foreground hover:text-destructive"
                    data-variant="ghost"
                    data-size="icon-xs"
                    aria-label="删除字幕"
                  >${icon("trash", "size-3.5")}</button>
                </div>
              </div>

              <div class="grid gap-3 sm:grid-cols-2">
                <div class="rounded-lg bg-muted/60 px-3.5 py-2">
                  <div class="text-[11px] text-muted-foreground mb-1">中文原台词</div>
                  <input name="zh" type="text" value="${escapeHtml(c.zh)}" class="w-full bg-transparent text-sm text-foreground focus:outline-none border-b border-transparent focus:border-primary pb-0.5" />
                </div>
                <div class="rounded-lg border border-primary/25 bg-secondary/40 px-3.5 py-2">
                  <div class="text-[11px] font-medium text-primary mb-1">海外英文字幕</div>
                  <input name="en" type="text" value="${escapeHtml(c.en)}" class="w-full bg-transparent text-sm font-medium text-foreground focus:outline-none border-b border-transparent focus:border-primary pb-0.5" />
                </div>
              </div>
              ${c.note ? `<div class="text-xs text-muted-foreground">${escapeHtml(c.note)}</div>` : ""}
            </form>`;
          })
          .join("")}
      </div>

      <!-- Add New Subtitle Cue -->
      <form
        hx-post="/hx/workbench/${p.id}/drama/add"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="surface-card rounded-xl p-4 grid gap-2.5 sm:grid-cols-12 sm:items-center"
      >
        <input name="speaker" type="text" placeholder="角色名" class="input sm:col-span-2 text-sm" />
        <input name="zh" type="text" required placeholder="新增中文台词" class="input sm:col-span-4 text-sm" />
        <input name="en" type="text" placeholder="英文字幕（留空自动初译）" class="input sm:col-span-4 text-sm" />
        <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="sm">
          ${icon("plus", "size-3.5")}
          <span>新增字幕</span>
        </button>
      </form>
    </div>
  `;
}

// Step 4: Dual-Engine Screening (Live Rescan + Apply Actually Mutates Copy/Subtitles!)
function renderReviewStep(p: ProjectData, reviewTab: ReviewTab = "adlaw"): string {
  const lawList = store.getAdLawFindings(p);
  const culList = store.getCulturalFindings(p);
  const openLaw = lawList.filter((f) => !f.selectedOption).length;
  const openCul = culList.filter((f) => !f.selectedOption).length;
  const blockers = [...lawList, ...culList].filter((f) => f.severity === "blocker" && !f.selectedOption).length;
  const marketInfo = MARKET_META[p.market];
  const triggeredDims = new Set(culList.map((c) => c.dimension));

  return `
    <div class="space-y-6">
      <div class="surface-card rounded-xl grid grid-cols-3 divide-x divide-border">
        <div class="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <span class="text-xs text-muted-foreground">广告法待处理</span>
          <span class="text-lg font-semibold tabular-nums ${openLaw > 0 ? "text-primary" : "text-foreground"}">${openLaw}<span class="text-xs font-normal text-muted-foreground">/${lawList.length}</span></span>
        </div>
        <div class="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <span class="text-xs text-muted-foreground">礼节风俗待处理</span>
          <span class="text-lg font-semibold tabular-nums ${openCul > 0 ? "text-primary" : "text-foreground"}">${openCul}<span class="text-xs font-normal text-muted-foreground">/${culList.length}</span></span>
        </div>
        <div class="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <span class="text-xs text-muted-foreground">未解除阻断项</span>
          <span class="text-lg font-semibold tabular-nums ${blockers > 0 ? "text-destructive" : "text-foreground"}">${blockers}</span>
        </div>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="inline-flex items-center rounded-lg bg-muted p-1 self-start" role="tablist">
          <button
            type="button"
            hx-get="/hx/workbench/${p.id}/review?tab=adlaw"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              reviewTab === "adlaw" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            }"
          >当地广告法排查 (${lawList.length})</button>
          <button
            type="button"
            hx-get="/hx/workbench/${p.id}/review?tab=customs"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              reviewTab === "customs" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            }"
          >当地礼节习俗排查 (${culList.length})</button>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <span class="text-xs text-muted-foreground">适用：<span class="font-medium text-foreground">${escapeHtml(marketInfo.lawFramework)}</span></span>
          <button
            type="button"
            onclick="window.zbRescanWithAi?.('${p.id}', '${reviewTab}')"
            class="btn"
            data-variant="outline"
            data-size="xs"
          >
            ${icon("refresh", "size-3")}
            <span>重新扫描当前内容</span>
          </button>
        </div>
      </div>

      ${
        reviewTab === "adlaw"
          ? `
        <div class="grid gap-4">
          ${lawList
            .map((f) => {
              const resolved = Boolean(f.selectedOption);
              const isBlocker = f.severity === "blocker" && !resolved;
              return `
              <article class="surface-card rounded-xl p-5 space-y-3.5 ${isBlocker ? "border-destructive/40" : ""}">
                <div class="flex flex-wrap items-center gap-2">
                  ${
                    isBlocker
                      ? `<span class="badge" data-variant="destructive">阻断发布</span>`
                      : resolved
                        ? `<span class="badge" data-variant="secondary">已应用至正文</span>`
                        : `<span class="badge" data-variant="outline">高危拒审</span>`
                  }
                  <span class="font-mono text-xs font-medium text-primary bg-secondary px-2 py-0.5 rounded">${escapeHtml(f.clause)}</span>
                  <span class="text-xs text-muted-foreground">${escapeHtml(f.location)}</span>
                </div>

                <div class="space-y-1">
                  <h3 class="text-sm font-semibold text-foreground">${escapeHtml(f.title)}</h3>
                  <p class="text-xs text-muted-foreground leading-relaxed">${escapeHtml(f.reason)}</p>
                </div>

                <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg bg-muted/60 px-3.5 py-2 text-xs text-muted-foreground">
                  <span>命中高风险原文：<span class="text-foreground font-medium">${escapeHtml(f.excerpt)}</span></span>
                  <a
                    href="${escapeHtml(zhihuLinkHref(f.zhihuUrl, `${MARKET_META[p.market].short} ${f.clause} ${f.excerpt}`))}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="shrink-0 inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    ${icon("book", "size-3.5")}
                    <span>${escapeHtml(f.zhihuCite ? f.zhihuCite.slice(0, 18) : "查看知乎合规讨论")}</span>
                    ${icon("external", "size-3")}
                  </a>
                </div>

                <div class="grid gap-3 sm:grid-cols-2 pt-0.5">
                  ${f.options
                    .map((opt) => {
                      const on = f.selectedOption === opt.id;
                      return `
                      <button
                        type="button"
                        hx-post="/hx/workbench/${p.id}/review/adlaw/${f.id}?option=${opt.id}"
                        hx-target="#main-view"
                        hx-swap="innerHTML"
                        class="flex flex-col items-start gap-1.5 rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                          on ? "border-primary bg-secondary/50" : "border-border hover:border-primary/45 hover:bg-muted/40"
                        }"
                      >
                        <div class="flex w-full items-center justify-between gap-2 text-xs font-medium ${on ? "text-primary" : "text-foreground"}">
                          <span>${escapeHtml(opt.label)}</span>
                          ${on ? icon("check", "size-3.5") : ""}
                        </div>
                        <div class="text-[13px] text-foreground/85 leading-snug">${escapeHtml(opt.preview)}</div>
                      </button>`;
                    })
                    .join("")}
                </div>
              </article>`;
            })
            .join("")}
        </div>
      `
          : `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            ${CULTURAL_DIMS.map((dim) => {
              const hit = triggeredDims.has(dim);
              return `<span class="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${
                hit ? "border-primary/40 bg-secondary/60 text-primary font-medium" : "border-border bg-card text-muted-foreground"
              }">${hit ? icon("alert", "size-3") : icon("check", "size-3")}<span>${dim}</span></span>`;
            }).join("")}
          </div>

          <div class="grid gap-4">
            ${culList
              .map((f) => {
                const resolved = Boolean(f.selectedOption);
                const isBlocker = f.severity === "blocker" && !resolved;
                return `
                <article class="surface-card rounded-xl p-5 space-y-3.5 ${isBlocker ? "border-destructive/40" : ""}">
                  <div class="flex flex-wrap items-center gap-2">
                    ${
                      isBlocker
                        ? `<span class="badge" data-variant="destructive">礼节红线</span>`
                        : resolved
                          ? `<span class="badge" data-variant="secondary">已应用至正文</span>`
                          : `<span class="badge" data-variant="outline">习俗建议</span>`
                    }
                    <span class="text-xs font-medium text-primary bg-secondary px-2 py-0.5 rounded">${escapeHtml(f.dimension)}</span>
                    <span class="text-xs text-muted-foreground">${escapeHtml(f.location)}</span>
                  </div>

                  <div class="space-y-1">
                    <h3 class="text-sm font-semibold text-foreground">${escapeHtml(f.title)}</h3>
                    <p class="text-xs text-muted-foreground leading-relaxed">${escapeHtml(f.reason)}</p>
                  </div>

                  <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg bg-muted/60 px-3.5 py-2 text-xs text-muted-foreground">
                    <span>命中高风险片段：<span class="text-foreground font-medium">${escapeHtml(f.excerpt)}</span></span>
                    <a
                      href="${escapeHtml(zhihuLinkHref(f.zhihuUrl, `${MARKET_META[p.market].short} ${f.dimension} ${f.excerpt}`))}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="shrink-0 inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      title="${escapeHtml(f.zhihuCite)}"
                    >
                      ${icon("book", "size-3.5")}
                      <span>知乎踩坑回答</span>
                      ${icon("external", "size-3")}
                    </a>
                  </div>

                  <div class="grid gap-3 sm:grid-cols-2 pt-0.5">
                    ${f.options
                      .map((opt) => {
                        const on = f.selectedOption === opt.id;
                        return `
                        <button
                          type="button"
                          hx-post="/hx/workbench/${p.id}/review/customs/${f.id}?option=${opt.id}"
                          hx-target="#main-view"
                          hx-swap="innerHTML"
                          class="flex flex-col items-start gap-1.5 rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                            on ? "border-primary bg-secondary/50" : "border-border hover:border-primary/45 hover:bg-muted/40"
                          }"
                        >
                          <div class="flex w-full items-center justify-between gap-2 text-xs font-medium ${on ? "text-primary" : "text-foreground"}">
                            <span>${escapeHtml(opt.label)}</span>
                            ${on ? icon("check", "size-3.5") : ""}
                          </div>
                          <div class="text-[13px] text-foreground/85 leading-snug">${escapeHtml(opt.preview)}</div>
                        </button>`;
                      })
                      .join("")}
                  </div>
                </article>`;
              })
              .join("")}
          </div>
        </div>
      `
      }
    </div>
  `;
}

export function renderWorkbench(
  projectId: string,
  step: StepKey,
  opts?: { reviewTab?: ReviewTab }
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
        <form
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
        </form>
      </div>
    </div>`;

  return renderWorkspaceShell({
    activeProjectId: p.id,
    step,
    header,
    body: `<section role="tabpanel" class="@container flex-[1_0_auto] px-4 py-5 sm:px-6 sm:py-6">${body}</section>`,
    footer: nextBar || undefined,
    rightPanel: p.scenario === "product" ? renderProductLivePanel(p, step, opts?.reviewTab ?? "adlaw") : undefined,
  });
}
