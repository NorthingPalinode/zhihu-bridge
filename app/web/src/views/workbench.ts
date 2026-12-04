import {
  auditDramaFileHealth,
  IDIOM_PROVERB_CORPUS,
  planTimelineFixes,
  PLATFORM_ALGORITHMIC_RULES,
} from "../engine/knowledgeBase";
import { analyzeDramaCue } from "../engine/parser";
import { buildPosterSvg, POSTER_RATIOS, POSTER_THEMES } from "../engine/poster";
import {
  CULTURAL_DIMS,
  LANG_META,
  MARKET_META,
  PLATFORM_META,
  SCENARIO_META,
  store,
  TONE_OPTIONS,
  type LangKey,
  type MarketKey,
  type PlatformKey,
  type ProjectData,
  type ReviewTab,
  type StepKey,
} from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml } from "./home";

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
const LANGS: LangKey[] = ["en", "ja", "ar", "es"];
const PLATFORMS: PlatformKey[] = ["general", "tiktok", "youtube", "bilibili", "meta"];
const TONES = [...TONE_OPTIONS];

function renderMaterialsStep(p: ProjectData): string {
  const confirmed = p.facts.filter((f) => f.status === "confirmed").length;
  const devErrorHtml =
    import.meta.env.DEV && p.aiFactExtractError
      ? `
        <div class="rounded-xl border border-destructive/45 bg-destructive/10 px-4 py-3 text-xs space-y-1.5" role="alert">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 font-semibold text-destructive">
              ${icon("alert", "size-3.5")}
              <span>[测试期 AI 诊断报错] 核心事实自动提取失败</span>
            </div>
            <button
              type="button"
              onclick="window.zbAiExtractFacts?.('${p.id}')"
              class="btn"
              data-variant="outline"
              data-size="xs"
            >重试 AI 提取</button>
          </div>
          <p class="font-mono text-[11px] text-foreground/90 break-all">${escapeHtml(p.aiFactExtractError)}</p>
          <p class="text-[11px] text-muted-foreground">提示：可在 Finder 查看完整调用日志 <code class="font-mono">app/web/.codex-logs/</code> 或终端 stderr（此报错条仅在 Dev 测试阶段展示，正式构建自动隐藏）。</p>
        </div>`
      : "";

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
          <div>
            <h2 class="text-sm font-semibold text-foreground">核心事实与设定核验</h2>
            <p class="text-[11px] text-muted-foreground mt-0.5">由 AI Agent 直接解析素材提炼，支持逐条确认或点击「编辑」手动矫正。</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onclick="window.zbAiExtractFacts?.('${p.id}')"
              class="btn"
              data-variant="outline"
              data-size="xs"
            >
              ${icon("sparkles", "size-3")}
              <span>AI 重新提取</span>
            </button>
            <span class="text-xs text-muted-foreground">已确认 ${confirmed}/${p.facts.length}</span>
            ${
              confirmed < p.facts.length
                ? `<button
                    type="button"
                    hx-post="/hx/workbench/${p.id}/facts/confirm-all"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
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

        ${devErrorHtml}

        <div class="surface-card divide-y divide-border rounded-xl">
          ${p.facts
            .map((f) => {
              const isOk = f.status === "confirmed";
              return `
              <div class="p-4 space-y-2.5" data-fact-row="${f.id}">
                <div id="fact-view-${f.id}" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div class="space-y-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-sm font-medium text-foreground">${escapeHtml(f.label)}</span>
                      <span class="badge" data-variant="${f.source.includes("AI") ? "secondary" : "outline"}">${escapeHtml(f.source)}</span>
                    </div>
                    <p class="text-sm text-muted-foreground break-words">${escapeHtml(f.value)}</p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                    <button
                      type="button"
                      onclick="document.getElementById('fact-view-${f.id}')?.classList.add('hidden'); document.getElementById('fact-edit-${f.id}')?.classList.remove('hidden');"
                      class="btn"
                      data-variant="ghost"
                      data-size="sm"
                      title="矫正这条核心事实"
                    >编辑</button>
                    <button
                      type="button"
                      hx-post="/hx/workbench/${p.id}/facts/${f.id}/toggle"
                      hx-target="#main-view"
                      hx-swap="innerHTML show:none"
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
                      hx-swap="innerHTML show:none"
                      class="btn text-muted-foreground hover:text-destructive"
                      data-variant="ghost"
                      data-size="icon-sm"
                      title="删除"
                      aria-label="删除事实"
                    >${icon("trash", "size-3.5")}</button>
                  </div>
                </div>

                <!-- Inline Fact Correction Form -->
                <form
                  id="fact-edit-${f.id}"
                  hx-post="/hx/workbench/${p.id}/facts/${f.id}/update"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="hidden space-y-2.5 rounded-lg border border-primary/30 bg-secondary/20 p-3"
                >
                  <div class="grid gap-2 sm:grid-cols-12">
                    <input
                      name="label"
                      type="text"
                      required
                      value="${escapeHtml(f.label)}"
                      placeholder="项名称"
                      class="input sm:col-span-4 text-sm"
                    />
                    <input
                      name="value"
                      type="text"
                      required
                      value="${escapeHtml(f.value)}"
                      placeholder="矫正后的事实或设定内容"
                      class="input sm:col-span-8 text-sm"
                    />
                  </div>
                  <div class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onclick="document.getElementById('fact-edit-${f.id}')?.classList.add('hidden'); document.getElementById('fact-view-${f.id}')?.classList.remove('hidden');"
                      class="btn"
                      data-variant="ghost"
                      data-size="xs"
                    >取消</button>
                    <button type="submit" class="btn" data-variant="primary" data-size="xs">保存矫正并确认</button>
                  </div>
                </form>
              </div>`;
            })
            .join("")}
        </div>

        <!-- Add New Fact Form -->
        <form
          hx-post="/hx/workbench/${p.id}/facts/add"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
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

function renderTimelineVisualizer(
  hasMultiEpReset: boolean,
  hasShortCue: boolean,
  sampleA: { label: string; text: string },
  sampleB: { label: string; text: string },
  sampleShort: { label: string; text: string },
  planACount: number,
  planBCount: number
): string {
  const modeCauseTitle = hasMultiEpReset ? "多集拼接时间码归零撞车" : "相邻两条字幕时间轴重叠";
  const initialCaption = hasMultiEpReset
    ? `为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。`
    : `为什么会冲突？上一条字幕（${sampleA.label}）尚未消失，下一条（${sampleB.label}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`;

  return `
    <div
      id="zb-tl-viz"
      data-tl-mode="conflict"
      data-multi-ep="${hasMultiEpReset ? "1" : "0"}"
      data-has-short="${hasShortCue ? "1" : "0"}"
      data-sample-a="${escapeHtml(sampleA.label)}"
      data-sample-b="${escapeHtml(sampleB.label)}"
      data-sample-short="${escapeHtml(sampleShort.label)}"
      class="rounded-xl border border-border bg-card overflow-hidden"
    >
      <!-- Visualizer Header + Mode Switcher -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-3.5 py-2.5">
        <div class="flex items-center gap-2">
          <span class="inline-flex size-2 rounded-full bg-primary"></span>
          <span class="text-xs font-semibold text-foreground">动态图解：${modeCauseTitle} &amp; 方案 A / B 对比演示</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <div class="inline-flex items-center rounded-lg bg-muted p-0.5 text-[11px]" role="tablist">
            <button
              type="button"
              data-tl-tab="conflict"
              onclick="window.zbTlVizSetMode?.('conflict')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer bg-card text-destructive shadow-xs"
            >① 冲突现状</button>
            <button
              type="button"
              data-tl-tab="planA"
              onclick="window.zbTlVizSetMode?.('planA')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
            >② 方案 A（${planACount}条）</button>
            <button
              type="button"
              data-tl-tab="planB"
              onclick="window.zbTlVizSetMode?.('planB')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
            >③ 方案 B（${planBCount}条）</button>
          </div>
          <button
            type="button"
            id="zb-tl-auto-btn"
            onclick="window.zbTlVizToggleAuto?.()"
            class="btn"
            data-variant="outline"
            data-size="xs"
          >▶ 自动演示</button>
        </div>
      </div>

      <!-- Visualizer Body: Left Animated Track Ruler + Right Synchronized Screen Preview -->
      <div class="grid gap-4 p-4 lg:grid-cols-12 items-center">
        <!-- Left 7 Cols: Animated Multi-Track Millisecond Timeline -->
        <div class="lg:col-span-7 space-y-2.5">
          <!-- Ruler ticks -->
          <div class="flex items-center justify-between font-mono text-[10px] text-muted-foreground px-1">
            <span>00:00.0</span>
            <span>00:02.0</span>
            <span>00:04.0</span>
            <span>00:06.0</span>
            <span>00:08.0</span>
          </div>

          <div class="relative rounded-lg border border-border bg-muted/25 p-3 space-y-2.5 overflow-hidden">
            <!-- Subtle vertical gridlines -->
            <div class="pointer-events-none absolute inset-0 grid grid-cols-4 divide-x divide-border/50">
              <div></div><div></div><div></div><div></div>
            </div>

            <!-- Pulsing Red Collision Highlight Zone (visible in conflict mode, collapses smoothly in planA / planB) -->
            <div
              id="zb-tl-collision-zone"
              class="zb-tl-collision-zone pointer-events-none absolute top-0 bottom-0 z-10 flex items-start justify-center border-x border-destructive/70"
              style="left: ${hasMultiEpReset ? "6%" : "36%"}; width: ${hasMultiEpReset ? "38%" : "18%"}; opacity: 1;"
            >
              <span class="mt-1 rounded bg-destructive px-1.5 py-0.5 text-[9px] font-semibold text-white shadow-xs whitespace-nowrap">
                ${hasMultiEpReset ? "时间码撞车区" : "重叠区 · 0.8s"}
              </span>
            </div>

            <!-- Safe Gap Indicator (hidden in conflict, appears cleanly in planA / planB) -->
            <div
              id="zb-tl-safe-gap"
              class="pointer-events-none absolute top-1 z-20 transition-opacity duration-300 opacity-0"
              style="left: ${hasMultiEpReset ? "48%" : "34%"};"
            >
              <span id="zb-tl-safe-badge" class="rounded bg-primary px-1.5 py-0.5 text-[9px] font-semibold text-white shadow-xs whitespace-nowrap">
                ${hasMultiEpReset ? "顺延拼接 ✓" : "40ms 安全间隙 ✓"}
              </span>
            </div>

            <!-- Track 1: Earlier Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-a"
                class="zb-tl-bar absolute h-7 rounded-md border border-primary/50 bg-primary/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: 6%; width: ${hasMultiEpReset ? "40%" : "48%"};"
              >
                <span class="font-mono text-[10px] font-bold text-primary shrink-0">${escapeHtml(sampleA.label)}</span>
                <span class="text-[11px] text-foreground truncate">${escapeHtml(sampleA.text)}</span>
              </div>
            </div>

            <!-- Track 2: Colliding Next Cue (or Ep02 Reset Cue) -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-b"
                class="zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: ${hasMultiEpReset ? "6%" : "36%"}; width: 38%;"
              >
                <span id="zb-tl-bar-b-tag" class="font-mono text-[10px] font-bold text-destructive shrink-0">${escapeHtml(sampleB.label)}</span>
                <span class="text-[11px] text-foreground truncate">${escapeHtml(sampleB.text)}</span>
              </div>
            </div>

            <!-- Track 3: Ultra-short <0.8s Flash Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-short"
                class="zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden"
                style="left: 80%; width: 9%;"
                title="${escapeHtml(sampleShort.label)}：${escapeHtml(sampleShort.text)}"
              >
                <span id="zb-tl-short-tag" class="font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0">${escapeHtml(sampleShort.label)}</span>
                <span id="zb-tl-short-dur" class="text-[10px] text-foreground/85 truncate">0.4s</span>
              </div>
              <span
                id="zb-tl-short-hint"
                class="absolute text-[10px] text-amber-600 dark:text-amber-400 font-medium transition-opacity duration-300"
                style="left: 56%;"
              >极短轴 &lt;0.8s →</span>
            </div>
          </div>
        </div>

        <!-- Right 5 Cols: Synchronized Mini Player Screen Showing Actual Viewer Effect -->
        <div class="lg:col-span-5">
          <div class="rounded-xl border border-border bg-[#0B1220] p-3 text-white space-y-2 relative overflow-hidden">
            <div class="flex items-center justify-between text-[10px] text-white/60">
              <span>画面实际播放效果模拟</span>
              <span id="zb-tl-screen-status" class="rounded-full bg-destructive/90 px-2 py-0.5 text-[9px] font-semibold text-white">⚠ 叠字撞车</span>
            </div>

            <div class="relative h-24 rounded-lg bg-gradient-to-b from-[#16233E] to-[#080D18] border border-white/10 flex flex-col items-center justify-end p-2.5 overflow-hidden">
              <!-- Subtitle A inside mini screen -->
              <div
                id="zb-tl-screen-sub-a"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-black/80 border border-primary/60 text-white truncate"
                style="transform: translate(-10px, 8px);"
              >${escapeHtml(sampleA.text)}</div>
              <!-- Subtitle B colliding on top of Subtitle A in conflict mode, cleanly separated/hidden in Plan A & B -->
              <div
                id="zb-tl-screen-sub-b"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-destructive/85 border border-red-300/70 text-white truncate"
                style="transform: translate(10px, -6px); opacity: 0.95;"
              >${escapeHtml(sampleB.text)}</div>
            </div>

            <div id="zb-tl-screen-note" class="text-[10px] text-white/75 leading-snug">
              同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。
            </div>
          </div>
        </div>
      </div>

      <!-- Plain-Language Explanation Footer -->
      <div class="border-t border-border bg-muted/20 px-4 py-2.5 text-[11px] text-muted-foreground leading-relaxed" id="zb-tl-caption">
        ${escapeHtml(initialCaption)}
      </div>
    </div>
  `;
}

function renderInsightsStep(p: ProjectData): string {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const enabledCount = p.insights.filter((i) => i.enabled).length;
  const activeTerms = new Set(p.insights.map((i) => i.term));

  const isDrama = p.scenario === "drama";
  const dramaCues = p.dramaCues ?? [];
  const auditIssues = isDrama ? auditDramaFileHealth(dramaCues) : [];
  const fixPlanOverlaps = isDrama ? planTimelineFixes(dramaCues, "overlaps") : [];
  const fixPlanAll = isDrama ? planTimelineFixes(dramaCues, "all") : [];
  const appliedFixes = p.lastTimelineFixes ?? [];
  const characters = isDrama ? store.getCharacters(p) : [];

  const hasMultiEpReset = auditIssues.some((i) => i.type.includes("归零") || i.summary.includes("多集"));
  const hasShortCue = auditIssues.some((i) => i.type.includes("过短") || i.summary.includes("短轴"));
  const firstOverlapFix = fixPlanOverlaps[0];
  const firstShortFix = fixPlanAll.find((f) => f.actionLabel.includes("拉长") || f.actionLabel.includes("补齐"));
  const cueA = firstOverlapFix
    ? dramaCues.find((c) => c.index === Math.max(1, firstOverlapFix.cueIndex - (hasMultiEpReset ? 1 : 0))) ?? dramaCues[0]
    : dramaCues[0];
  const cueB = firstOverlapFix
    ? dramaCues.find((c) => c.index === firstOverlapFix.cueIndex + (hasMultiEpReset ? 0 : 1)) ?? dramaCues[1] ?? dramaCues[0]
    : dramaCues[1] ?? dramaCues[0];
  const cueShort = firstShortFix
    ? dramaCues.find((c) => c.index === firstShortFix.cueIndex)
    : dramaCues.find((c) => c.durationSec < 0.8);

  const sampleA = {
    label: cueA ? `#${String(cueA.index).padStart(2, "0")}` : "#01",
    text: cueA?.zh?.slice(0, 18) || "上一句台词尚未结束…",
  };
  const sampleB = {
    label: cueB ? `#${String(cueB.index).padStart(2, "0")}` : "#02",
    text: cueB?.zh?.slice(0, 18) || "下一句台词提前撞入！",
  };
  const sampleShort = {
    label: cueShort ? `#${String(cueShort.index).padStart(2, "0")}` : "短轴",
    text: cueShort?.zh?.slice(0, 12) || "嗯！",
  };

  const renderDiffRows = (list: typeof fixPlanOverlaps) =>
    list.length === 0
      ? `<div class="px-3 py-2.5 text-[11px] text-muted-foreground">本方案无需改动任何时间轴。</div>`
      : list
          .slice(0, 6)
          .map(
            (fx) => `
          <div class="px-3 py-2 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex items-center gap-1.5">
                <span class="text-primary font-semibold shrink-0">#${String(fx.cueIndex).padStart(2, "0")}</span>
                <span class="font-sans text-foreground truncate">${escapeHtml(fx.zh)}</span>
              </div>
              <span class="badge font-sans shrink-0" data-variant="outline">${fx.actionLabel}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span class="text-muted-foreground line-through">${escapeHtml(fx.beforeTimecode)} (${fx.beforeDurationSec}s)</span>
              <span class="text-primary">→</span>
              <span class="text-primary font-semibold">${escapeHtml(fx.afterTimecode)} (${fx.newDurationSec}s)</span>
            </div>
          </div>`
          )
          .join("") +
        (list.length > 6
          ? `<div class="px-3 py-1.5 text-[10px] font-sans text-muted-foreground bg-muted/20">其余 ${list.length - 6} 条按相同规则一并校准…</div>`
          : "");

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div>
          <h2 class="text-sm font-semibold text-foreground">知乎语境转译 · 语义吻合与一致性校验（地区：${MARKET_META[p.market].short} · 语种：${langMeta.label}）</h2>
          <p class="text-xs text-muted-foreground mt-0.5">本步专注确保核心含义准确、人物称谓统一及真实时间戳体检；地区民俗禁忌、法规与平台防限流统一放在「03 法规与礼节排查」。</p>
        </div>
        <span class="badge" data-variant="secondary">已启用 ${enabledCount}/${p.insights.length} 条规则</span>
      </div>

      ${
        isDrama
          ? `
        <!-- Collapsible Module 1: Strict Timestamp-Verified File Audit + Animated Visual Explainer + Side-by-Side Solution A & B Cards -->
        <details data-drawer-id="timeline-audit" class="surface-card rounded-xl overflow-hidden group" ${auditIssues.length > 0 || p.lastTimelineFixNote ? "open" : ""}>
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold text-foreground">文件与时间戳前置体检</span>
              <span class="badge" data-variant="${auditIssues.length === 0 ? "secondary" : "destructive"}">
                ${auditIssues.length === 0 ? `已实测 ${dramaCues.length} 条时间戳 · 0 处冲突` : `实测检出 ${auditIssues.length} 处时间戳异常`}
              </span>
              ${p.lastTimelineFixNote ? `<span class="badge" data-variant="outline">已执行校准</span>` : ""}
            </div>
            <span class="text-[11px] text-muted-foreground">点击展开 / 收起明细</span>
          </summary>
          <div class="border-t border-border px-4 py-3.5 space-y-3.5">
            ${
              p.lastTimelineFixNote
                ? `<div class="rounded-lg border border-primary/30 bg-secondary/40 p-3 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-2 text-foreground font-medium">
                        <span class="text-primary">${icon("check", "size-3.5")}</span>
                        <span>${escapeHtml(p.lastTimelineFixNote)}</span>
                      </div>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${p.id}/timeline/undo"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn shrink-0"
                        data-variant="outline"
                        data-size="xs"
                      >撤销本次修改</button>
                    </div>
                    ${
                      appliedFixes.length > 0
                        ? `<details data-drawer-id="applied-timeline-diff" class="rounded-md border border-border bg-card overflow-hidden">
                            <summary class="px-3 py-1.5 text-[11px] font-medium text-primary cursor-pointer select-none list-none hover:bg-muted/30">
                              查看本次已执行的 ${appliedFixes.length} 条时间轴改动明细（改前 → 改后）
                            </summary>
                            <div class="border-t border-border divide-y divide-border font-mono max-h-48 overflow-y-auto">
                              ${renderDiffRows(appliedFixes)}
                            </div>
                          </details>`
                        : ""
                    }
                  </div>`
                : ""
            }
            ${
              auditIssues.length === 0
                ? `<p class="text-xs text-muted-foreground">已逐条核对全部 ${dramaCues.length} 条字幕的起止时间戳：无重叠冲突（≥50ms）、无起止倒挂、无空台词，无需改动。</p>`
                : `
                  <!-- Animated Interactive Timeline Conflict Visualizer -->
                  ${renderTimelineVisualizer(
                    hasMultiEpReset,
                    hasShortCue,
                    sampleA,
                    sampleB,
                    sampleShort,
                    fixPlanOverlaps.length,
                    fixPlanAll.length
                  )}

                  <div class="space-y-2">
                    ${auditIssues
                      .slice(0, 6)
                      .map(
                        (iss) => `
                      <div class="rounded-lg border ${iss.severity === "error" ? "border-destructive/35 bg-destructive/5" : "border-border bg-muted/35"} px-3 py-2 text-xs flex flex-col gap-0.5">
                        <div class="flex items-center gap-2">
                          <span class="badge" data-variant="${iss.severity === "error" ? "destructive" : "outline"}">${iss.type}</span>
                          <span class="font-medium text-foreground">${escapeHtml(iss.summary)}</span>
                        </div>
                        <span class="text-[11px] text-muted-foreground">${escapeHtml(iss.detail)}</span>
                      </div>`
                      )
                      .join("")}
                    ${auditIssues.length > 6 ? `<div class="text-[11px] text-muted-foreground px-1">其余 ${auditIssues.length - 6} 处同类异常将在应用下方方案时一并处理。</div>` : ""}
                  </div>

                  <!-- Side-by-Side Concrete Solution A vs Solution B Comparison Cards -->
                  <div class="grid gap-3 lg:grid-cols-2">
                    <!-- Solution A Card -->
                    <div class="rounded-lg border ${fixPlanOverlaps.length > 0 ? "border-primary/40 bg-secondary/15" : "border-border bg-muted/15 opacity-75"} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 A：保守去重叠 / 多集顺延拼接</span>
                          <span class="badge" data-variant="${fixPlanOverlaps.length > 0 ? "secondary" : "outline"}">涉及 ${fixPlanOverlaps.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          只修复真实重叠（≥50ms）与多集归零问题，严格保留原单句时长，不改动短轴，最适合已对齐原片音画的工程。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-44 overflow-y-auto bg-card/40">
                          ${renderDiffRows(fixPlanOverlaps)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${fixPlanOverlaps.length === 0 ? "disabled" : ""}
                          hx-post="/hx/workbench/${p.id}/timeline/fix?mode=overlaps"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${fixPlanOverlaps.length > 0 ? "primary" : "outline"}"
                          data-size="xs"
                        >${fixPlanOverlaps.length > 0 ? `应用方案 A（改 ${fixPlanOverlaps.length} 条）` : "当前无重叠冲突"}</button>
                      </div>
                    </div>

                    <!-- Solution B Card -->
                    <div class="rounded-lg border ${fixPlanAll.length > 0 ? "border-border bg-card/60" : "border-border bg-muted/15 opacity-75"} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 B：去重叠 + 拉长 &lt;0.8s 短轴</span>
                          <span class="badge" data-variant="${fixPlanAll.length > 0 ? "secondary" : "outline"}">涉及 ${fixPlanAll.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          在方案 A 基础上，额外利用后方静音空隙将 &lt;0.8s 一闪而过的极短字幕补齐至 ≥0.9s，提升竖屏外语阅读舒适度。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-44 overflow-y-auto bg-card/40">
                          ${renderDiffRows(fixPlanAll)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${fixPlanAll.length === 0 ? "disabled" : ""}
                          hx-post="/hx/workbench/${p.id}/timeline/fix?mode=all"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${fixPlanOverlaps.length === 0 && fixPlanAll.length > 0 ? "primary" : "outline"}"
                          data-size="xs"
                        >${fixPlanAll.length > 0 ? `应用方案 B（改 ${fixPlanAll.length} 条）` : "当前无需调整"}</button>
                      </div>
                    </div>
                  </div>
                `
            }
          </div>
        </details>

        <!-- Collapsible Module 2: Character Consistency Lock -->
        <details data-drawer-id="char-bible" class="surface-card rounded-xl overflow-hidden group">
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-foreground">人物设定与全集称谓一致性</span>
              <span class="badge" data-variant="outline">共识别 ${characters.length} 位角色</span>
            </div>
            <span class="text-[11px] text-muted-foreground">展开锁定角色 ${langMeta.short} 译名与口吻</span>
          </summary>
          <div class="border-t border-border p-4 space-y-2.5">
            <p class="text-[11px] text-muted-foreground">锁定角色译名与说话口吻后，AI 精译整集字幕时将严格保持同一人物称谓与语气一致，不漂移。</p>
            <div class="divide-y divide-border rounded-lg border border-border overflow-hidden">
              ${characters
                .map(
                  (ch) => `
                <form
                  hx-post="/hx/workbench/${p.id}/characters/save"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="p-2.5 grid gap-2 sm:grid-cols-12 items-center bg-card text-xs"
                >
                  <input type="hidden" name="speaker" value="${escapeHtml(ch.speaker)}" />
                  <div class="sm:col-span-3 flex items-center gap-1.5 min-w-0">
                    <span class="font-medium text-foreground truncate">${escapeHtml(ch.speaker)}</span>
                    <span class="text-[10px] text-muted-foreground shrink-0">${ch.lineCount}句</span>
                  </div>
                  <input name="targetName" type="text" value="${escapeHtml(ch.targetName)}" placeholder="${langMeta.short}固定译名" class="input h-7 sm:col-span-3 text-xs" />
                  <input name="voiceStyle" type="text" value="${escapeHtml(ch.voiceStyle)}" placeholder="角色口吻（如：冷峻/尖酸/礼貌）" class="input h-7 sm:col-span-4 text-xs" />
                  <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="xs">锁定</button>
                </form>`
                )
                .join("")}
            </div>
          </div>
        </details>
      `
          : ""
      }

      <!-- Active Translation & Idiom Rules (Preserves AI-retrieved insights strictly; dynamically renders active targetLang for corpus cards!) -->
      <div class="grid gap-4">
        ${p.insights
          .map((ins) => {
            // Dynamically resolve corpus literal & localized in the active targetLang so even previously saved projects show zero stale English!
            const corpusMatch =
              ins.origin !== "ai" && ins.origin !== "manual"
                ? IDIOM_PROVERB_CORPUS.find((e) => e.term === ins.term || e.pattern.test(ins.term))
                : undefined;
            const displayLiteral = corpusMatch ? corpusMatch.literalByLang[lang] || ins.literal : ins.literal;
            const displayLocalized = corpusMatch ? corpusMatch.localizedByLang[lang] || ins.localized : ins.localized;

            const originBadge =
              ins.origin === "ai"
                ? `<span class="badge" data-variant="primary">AI 检索生成</span>`
                : ins.origin === "corpus"
                  ? `<span class="badge" data-variant="outline">语料库选用</span>`
                  : ins.origin === "manual"
                    ? `<span class="badge" data-variant="outline">手动添加</span>`
                    : `<span class="badge" data-variant="secondary">原文自动命中</span>`;
            const staleLangBadge =
              ins.origin === "ai" && ins.lang && ins.lang !== lang
                ? `<span class="badge" data-variant="outline">原语种：${LANG_META[ins.lang].short}</span>`
                : "";
            return `
          <article class="surface-card rounded-xl p-5 space-y-4 ${ins.enabled ? "" : "opacity-60"}">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-semibold text-foreground">${escapeHtml(ins.term)}</span>
                ${originBadge}
                ${staleLangBadge}
                <span class="badge" data-variant="${ins.enabled ? "secondary" : "outline"}">${ins.enabled ? "已启用" : "已停用"}</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  hx-post="/hx/workbench/${p.id}/insights/${ins.id}/toggle"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn"
                  data-variant="ghost"
                  data-size="xs"
                >${ins.enabled ? "停用" : "启用"}</button>
                <button
                  type="button"
                  hx-post="/hx/workbench/${p.id}/insights/${ins.id}/delete"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn text-muted-foreground hover:text-destructive"
                  data-variant="ghost"
                  data-size="icon-xs"
                  aria-label="删除规则"
                >${icon("trash", "size-3.5")}</button>
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <div class="rounded-lg bg-muted/70 px-4 py-3">
                <div class="text-[11px] text-muted-foreground mb-1">常见直译（${langMeta.short}易失真）</div>
                <div class="text-[13px] text-muted-foreground line-through decoration-muted-foreground/60">${escapeHtml(displayLiteral)}</div>
              </div>
              <div class="rounded-lg border border-primary/25 bg-secondary/50 px-4 py-3">
                <div class="text-[11px] font-medium text-primary mb-1">推荐本地化表达（${langMeta.short}）</div>
                <div class="text-sm font-medium text-foreground">${escapeHtml(displayLocalized)}</div>
              </div>
            </div>

            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
              <span>${escapeHtml(ins.reason)}</span>
              <a
                href="${escapeHtml(zhihuLinkHref(ins.zhihuUrl, `${ins.term} ${langMeta.short} 本地化 翻译`))}"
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
          </article>`;
          })
          .join("")}
      </div>

      <!-- Collapsible Module 3: Optional Semantic Corpus Drawer (Idioms & Drama Tropes ONLY, synced to active Target Language!) -->
      <details data-drawer-id="semantic-corpus" class="surface-card rounded-xl overflow-hidden">
        <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-foreground">参考语料抽屉：民族谚语与短剧黑话（已切换为 ${langMeta.label}）</span>
            <span class="badge" data-variant="outline">${IDIOM_PROVERB_CORPUS.length} 条可选</span>
          </div>
          <span class="text-[11px] text-primary font-medium">展开按需勾选 / 收起</span>
        </summary>
        <div class="border-t border-border p-4 space-y-3">
          <p class="text-[11px] text-muted-foreground">
            所有预置词条均已按当前目标语种（<strong>${langMeta.label}</strong>）适配；点击单项「选用」仅追加该条，<strong>不会覆盖或清除</strong>你之前由 AI 检索生成的规则，且抽屉将保持展开方便连续勾选。
          </p>
          <div class="grid gap-2.5 sm:grid-cols-2">
            ${IDIOM_PROVERB_CORPUS.map((entry) => {
              const picked = activeTerms.has(entry.term);
              const targetExpr = entry.localizedByLang[lang] || entry.localized;
              return `
                <div class="rounded-lg border ${picked ? "border-primary/40 bg-secondary/35" : "border-border bg-muted/20"} p-3 flex items-start justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-xs font-semibold text-foreground">${escapeHtml(entry.term)}</span>
                      <span class="text-[10px] text-muted-foreground">· ${entry.packLabel}</span>
                    </div>
                    <div class="text-xs text-primary font-medium break-words">${escapeHtml(targetExpr)}</div>
                  </div>
                  <button
                    type="button"
                    hx-post="/hx/workbench/${p.id}/insights/entry?entry=${entry.id}"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="btn shrink-0"
                    data-variant="${picked ? "secondary" : "outline"}"
                    data-size="xs"
                  >${picked ? "已选用" : "+ 选用"}</button>
                </div>`;
            }).join("")}
          </div>
        </div>
      </details>

      <!-- Add Custom Term Rule -->
      <form
        hx-post="/hx/workbench/${p.id}/insights/add"
        hx-target="#main-view"
        hx-swap="innerHTML show:none"
        class="surface-card rounded-xl p-4 space-y-3"
      >
        <div class="text-xs font-medium text-foreground">新增自定义转译规则</div>
        <div class="grid gap-2.5 sm:grid-cols-3">
          <input name="term" type="text" required placeholder="中文原词（如：国潮设计）" class="input text-sm" />
          <input name="literal" type="text" placeholder="易踩坑直译（选填）" class="input text-sm" />
          <input name="localized" type="text" required placeholder="推荐${langMeta.short}表达" class="input text-sm" />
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
function renderProductContent(p: ProjectData): string {
  const c = p.productCopy;
  if (!c) return "";
  const svg = buildPosterSvg({
    ...c,
    marketLabel: MARKET_META[p.market].short,
    ratio: c.posterRatio,
    theme: c.posterTheme,
  });

  return `
    <div class="grid gap-6 lg:grid-cols-12 items-start">
      <!-- Left: Editable English Copy Form -->
      <form
        hx-post="/hx/workbench/${p.id}/product/save"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="lg:col-span-6 surface-card rounded-xl p-5 space-y-4"
      >
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-border">
          <div>
            <h2 class="text-sm font-semibold text-foreground">英文广告与海报文案</h2>
            <p class="text-xs text-muted-foreground mt-0.5">修改任意字段后保存，右侧海报实时重绘。</p>
          </div>
          <button
            type="button"
            onclick="window.zbAiRewriteProduct?.('${p.id}')"
            class="btn shrink-0"
            data-variant="secondary"
            data-size="xs"
          >
            ${icon("sparkles", "size-3.5")}
            <span>AI 一键润色</span>
          </button>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1">
            <label class="text-xs font-medium text-muted-foreground">品牌名 (Brand)</label>
            <input name="brand" type="text" value="${escapeHtml(c.brand)}" class="input w-full text-sm" />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-muted-foreground">顶部副标 (Eyebrow)</label>
            <input name="eyebrow" type="text" value="${escapeHtml(c.eyebrow)}" class="input w-full text-sm" />
          </div>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-muted-foreground">英文主标题 (Headline)</label>
          <input name="headline" type="text" value="${escapeHtml(c.headline)}" class="input w-full text-sm font-medium" />
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-muted-foreground">副标题说明 (Subheadline)</label>
          <textarea name="subheadline" rows="2" class="textarea w-full text-sm">${escapeHtml(c.subheadline)}</textarea>
        </div>

        <div class="space-y-2">
          <label class="text-xs font-medium text-muted-foreground block">核心卖点（最多 3 条，同步展示在海报）</label>
          <input name="bullet0" type="text" value="${escapeHtml(c.bullets[0] ?? "")}" placeholder="卖点 1" class="input w-full text-sm" />
          <input name="bullet1" type="text" value="${escapeHtml(c.bullets[1] ?? "")}" placeholder="卖点 2" class="input w-full text-sm" />
          <input name="bullet2" type="text" value="${escapeHtml(c.bullets[2] ?? "")}" placeholder="卖点 3" class="input w-full text-sm" />
        </div>

        <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div class="flex-1 space-y-1">
            <label class="text-xs font-medium text-muted-foreground">行动按钮 (CTA)</label>
            <input name="cta" type="text" value="${escapeHtml(c.cta)}" class="input w-full text-sm" />
          </div>
          <button type="submit" class="btn shrink-0" data-variant="primary" data-size="sm">保存并刷新海报</button>
        </div>
      </form>

      <!-- Right: Live SVG Poster Preview & Export -->
      <section class="lg:col-span-6 surface-card rounded-xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-foreground">英文宣传海报实时预览</h2>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              onclick="window.zbDownloadText?.('${p.id}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '');"
              class="btn"
              data-variant="outline"
              data-size="xs"
            >下载 SVG</button>
            <button
              type="button"
              onclick="window.zbDownloadPosterPng?.('${p.id}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '');"
              class="btn"
              data-variant="secondary"
              data-size="xs"
            >
              ${icon("download", "size-3")}
              <span>下载 PNG</span>
            </button>
          </div>
        </div>

        <!-- Ratio & Theme Switchers -->
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="inline-flex items-center rounded-md bg-muted p-0.5">
            ${POSTER_RATIOS.map(
              ([r, label]) => `
              <button
                type="button"
                hx-post="/hx/workbench/${p.id}/product/poster?ratio=${r}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="px-2.5 py-1 rounded-sm font-medium transition-colors cursor-pointer ${
                  c.posterRatio === r ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                }"
              >${label}</button>`
            ).join("")}
          </div>

          <div class="inline-flex items-center rounded-md bg-muted p-0.5">
            ${POSTER_THEMES.map(
              ([t, label]) => `
              <button
                type="button"
                hx-post="/hx/workbench/${p.id}/product/poster?theme=${t}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="px-2.5 py-1 rounded-sm font-medium transition-colors cursor-pointer ${
                  c.posterTheme === t ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                }"
              >${label}</button>`
            ).join("")}
          </div>
        </div>

        <!-- Live Rendered SVG Poster -->
        <div class="rounded-lg border border-border bg-muted/40 p-3 flex items-center justify-center overflow-hidden">
          <div id="live-poster-canvas" class="w-full max-w-[440px] [&_svg]:w-full [&_svg]:h-auto [&_svg]:rounded-lg [&_svg]:shadow-sm">
            ${svg}
          </div>
        </div>
      </section>
    </div>
  `;
}

// Scenario 2: AI Short Drama Subtitle Studio (2-Column: Timeline + Customizable 9:16/Fullscreen Preview)
function renderDramaContent(p: ProjectData): string {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const isRtl = lang === "ar";
  const defaultSafeZone = p.platform === "tiktok" || p.platform === "meta";
  const cues = p.dramaCues ?? [];
  let prevEnd: number | undefined;
  const analyzed = cues.map((c) => {
    const m = analyzeDramaCue(c, prevEnd, lang);
    prevEnd = m.endSec;
    return { cue: c, metrics: m };
  });

  const okCount = analyzed.filter((x) => !x.metrics.needsFix).length;
  const issueCount = analyzed.length - okCount;
  const enabledGlossaryCount = p.insights.filter((i) => i.enabled).length;
  const first = analyzed[0];

  const cuesPayload = analyzed.map(({ cue, metrics }) => ({
    id: cue.id,
    index: cue.index,
    timecode: cue.timecode,
    startSec: metrics.startSec,
    endSec: metrics.endSec,
    durationSec: metrics.durationSec,
    speaker: cue.speaker,
    zh: cue.zh,
    en: cue.en,
    cps: metrics.cps,
    cpl: metrics.cpl,
    cplOk: metrics.cplOk,
    cpsOk: metrics.cpsOk,
    maxCps: langMeta.maxCps,
    maxCpl: langMeta.maxCpl,
  }));

  const safeJson = JSON.stringify(cuesPayload).replace(/</g, "\\u003c");

  return `
    <div class="space-y-4">
      <!-- Top Studio Header: Diagnostics + AI Glossary Translate + Multi-Format Export -->
      <div class="surface-card rounded-xl p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-sm font-semibold text-foreground">AI 短剧双语字幕（中文 + ${langMeta.label}）</h2>
            <span class="badge" data-variant="secondary">已关联 ${enabledGlossaryCount} 条术语</span>
            <span class="badge" data-variant="${issueCount === 0 ? "outline" : "destructive"}">
              ${issueCount === 0 ? `全部 ${cues.length} 条达标` : `${issueCount} 条偏长或过短`}
            </span>
          </div>
          <p class="text-xs text-muted-foreground">
            已按 ${langMeta.short} 放宽舒适阈值（CPS ≤ ${langMeta.maxCps} · 单条 ≤ ${langMeta.maxCpl} 字符）；右侧支持自定义字号、行距、位置及全屏预览。
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onclick="window.zbAiTranslateDrama?.('${p.id}')"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >
            ${icon("sparkles", "size-3.5")}
            <span>AI 分批精译为${langMeta.short}</span>
          </button>

          <div class="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
            <button
              type="button"
              onclick="window.zbExportDrama?.('${p.id}', 'srt-bi')"
              class="px-2.5 py-1 rounded-md font-medium text-foreground hover:bg-card transition-colors cursor-pointer"
              title="下载双语 SRT"
            >双语 SRT</button>
            <button
              type="button"
              onclick="window.zbExportDrama?.('${p.id}', 'srt-en')"
              class="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
              title="下载纯${langMeta.short}上架 SRT"
            >纯${langMeta.short} SRT</button>
            <button
              type="button"
              onclick="window.zbExportDrama?.('${p.id}', 'vtt')"
              class="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
              title="下载 WebVTT 字幕"
            >VTT</button>
            <button
              type="button"
              onclick="window.zbExportDrama?.('${p.id}', 'ass')"
              class="px-2.5 py-1 rounded-md font-medium text-primary hover:bg-card transition-colors cursor-pointer"
              title="下载 9:16 竖屏 ASS（可直接进剪映/FFmpeg 压制）"
            >9:16 ASS</button>
          </div>
        </div>
      </div>

      <!-- 2-Column Studio Body: Left Timeline Editor + Right Customizable Previewer -->
      <div class="grid gap-6 lg:grid-cols-12 items-start">
        <!-- LEFT: Editable Timeline Cues -->
        <div class="lg:col-span-7 space-y-4">
          <div class="surface-card rounded-xl divide-y divide-border overflow-hidden">
            ${analyzed
              .map(({ cue: c, metrics: m }, idx) => {
                return `
                <form
                  id="drama-cue-card-${c.id}"
                  data-cue-index="${idx}"
                  hx-post="/hx/workbench/${p.id}/drama/${c.id}"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  onclick="window.zbDramaSelectCue?.(${idx})"
                  class="p-4 space-y-3 transition-colors hover:bg-muted/20 ${idx === 0 ? "bg-secondary/20" : ""}"
                >
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-mono font-semibold text-primary">#${String(c.index).padStart(2, "0")}</span>
                      <input name="timecode" type="text" value="${escapeHtml(c.timecode)}" class="input h-7 w-56 font-mono text-[11px]" />
                      <input name="speaker" type="text" value="${escapeHtml(c.speaker)}" class="input h-7 w-28 text-xs" />
                      <span class="text-[11px] font-mono text-muted-foreground">${m.durationSec}s</span>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-xs font-medium ${m.cpsOk ? "text-primary" : "text-destructive"}">
                        ${m.cps} CPS
                      </span>
                      <span class="text-[11px] ${m.cplOk ? "text-muted-foreground" : "text-destructive font-medium"}">
                        · ${m.cpl} 字符
                      </span>
                      ${m.overlap ? `<span class="badge" data-variant="destructive">时间轴重叠</span>` : ""}
                      ${m.tooShort ? `<span class="badge" data-variant="outline">时长 &lt; 0.8s</span>` : ""}
                      ${c.complianceTag ? `<span class="badge" data-variant="secondary">${escapeHtml(c.complianceTag)}</span>` : ""}
                      ${
                        !m.cpsOk || !m.cplOk
                          ? `<button
                              type="button"
                              onclick="event.stopPropagation(); window.zbCondenseDramaCue?.('${p.id}', '${c.id}')"
                              class="btn"
                              data-variant="secondary"
                              data-size="xs"
                              title="压缩至 ≤ ${m.maxChars} 字符以达标"
                            >AI 压字</button>`
                          : ""
                      }
                      <button type="submit" class="btn" data-variant="outline" data-size="xs">保存</button>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${p.id}/drama/${c.id}/delete"
                        hx-target="#main-view"
                        hx-swap="innerHTML"
                        onclick="event.stopPropagation()"
                        class="btn text-muted-foreground hover:text-destructive"
                        data-variant="ghost"
                        data-size="icon-xs"
                        aria-label="删除字幕"
                      >${icon("trash", "size-3.5")}</button>
                    </div>
                  </div>

                  <div class="grid gap-2.5 sm:grid-cols-2">
                    <div class="rounded-lg bg-muted/60 px-3 py-2">
                      <div class="text-[11px] text-muted-foreground mb-1">中文原台词</div>
                      <textarea
                        name="zh"
                        rows="2"
                        oninput="window.zbDramaLiveEdit?.(${idx}, 'zh', this.value)"
                        class="w-full resize-none bg-transparent text-xs leading-relaxed text-foreground focus:outline-none"
                      >${escapeHtml(c.zh)}</textarea>
                    </div>
                    <div class="rounded-lg border ${m.cpsOk && m.cplOk ? "border-primary/25 bg-secondary/40" : "border-destructive/40 bg-destructive/5"} px-3 py-2">
                      <div class="flex items-center justify-between text-[11px] mb-1">
                        <span class="font-medium ${m.cpsOk && m.cplOk ? "text-primary" : "text-destructive"}">目标语字幕（${langMeta.short}）</span>
                        <span class="font-mono text-muted-foreground">参考 ≤ ${m.maxChars} 字符</span>
                      </div>
                      <textarea
                        name="en"
                        rows="2"
                        ${isRtl ? 'dir="rtl"' : ""}
                        oninput="window.zbDramaLiveEdit?.(${idx}, 'en', this.value)"
                        class="w-full resize-none bg-transparent text-xs leading-relaxed font-medium text-foreground focus:outline-none"
                      >${escapeHtml(c.en)}</textarea>
                    </div>
                  </div>
                  ${c.note ? `<div class="text-[11px] text-muted-foreground">${escapeHtml(c.note)}</div>` : ""}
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
            <input name="en" type="text" placeholder="${langMeta.short}字幕（留空自动生成）" class="input sm:col-span-4 text-sm" />
            <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="sm">
              ${icon("plus", "size-3.5")}
              <span>新增字幕</span>
            </button>
          </form>
        </div>

        <!-- RIGHT: Customizable Previewer + Optional Safe-Zone + Typography Sliders + Fullscreen Mode -->
        <aside class="lg:col-span-5 lg:sticky lg:top-20 surface-card rounded-xl p-4 sm:p-5 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-semibold text-foreground">实时字幕预览与排版</h3>
              <p class="text-[11px] text-muted-foreground">默认紧凑影院排版，支持导入 MP4、微调字号行距与全屏预览</p>
            </div>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                onclick="window.zbDramaOpenFullscreen?.()"
                class="btn"
                data-variant="secondary"
                data-size="xs"
                title="全屏沉浸式查看（支持 9:16 与 16:9 切换）"
              >全屏查看</button>
              <label class="btn cursor-pointer" data-variant="outline" data-size="xs">
                ${icon("upload", "size-3")}
                <span id="drama-video-label">导入视频</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  class="sr-only"
                  onchange="window.zbDramaLoadVideo?.(this)"
                />
              </label>
            </div>
          </div>

          <!-- Display & Optional Safe-Zone Toggles -->
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="inline-flex items-center rounded-md bg-muted p-0.5">
              <button
                type="button"
                id="drama-mode-bi"
                onclick="window.zbDramaSetDisplay?.('bi')"
                class="px-2.5 py-1 rounded-sm font-medium bg-card text-foreground shadow-xs cursor-pointer"
              >双语字幕</button>
              <button
                type="button"
                id="drama-mode-en"
                onclick="window.zbDramaSetDisplay?.('en')"
                class="px-2.5 py-1 rounded-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              >纯${langMeta.short}上架版</button>
            </div>

            <button
              type="button"
              id="drama-safe-toggle"
              data-active="${defaultSafeZone ? "1" : "0"}"
              onclick="window.zbDramaToggleSafeZone?.()"
              class="btn"
              data-variant="${defaultSafeZone ? "secondary" : "outline"}"
              data-size="xs"
            >平台禁区参考线：${defaultSafeZone ? "开" : "关"}</button>
          </div>

          <!-- 9:16 Phone Viewport (Clean Compact Default Typography) -->
          <div class="relative mx-auto w-full max-w-[244px] aspect-[9/16] rounded-[22px] border-2 border-border bg-[#0A0E17] overflow-hidden shadow-md select-none">
            <video
              id="drama-preview-video"
              class="hidden absolute inset-0 h-full w-full object-cover"
              playsinline
              ontimeupdate="window.zbDramaOnVideoTime?.(this.currentTime)"
            ></video>

            <div id="drama-storyboard-bg" class="absolute inset-0 bg-gradient-to-b from-[#111A2E] via-[#0B1220] to-[#070B12] flex flex-col items-center justify-center p-5 text-center">
              <div class="size-9 rounded-xl border border-primary/35 bg-primary/15 flex items-center justify-center text-primary mb-2">
                ${icon("sparkles", "size-4")}
              </div>
              <div id="drama-stage-speaker" class="text-xs font-semibold tracking-wide text-white/90">
                ${escapeHtml(first?.cue.speaker ?? "角色 1")}
              </div>
              <div id="drama-stage-tc" class="mt-1 font-mono text-[10px] text-white/50">
                ${escapeHtml(first?.cue.timecode ?? "00:00:00,000 --> 00:00:03,000")}
              </div>
              <p class="mt-2.5 text-[10px] text-white/40 max-w-[180px] leading-relaxed">
                支持导入本地 MP4 或点击右上「全屏查看」
              </p>
            </div>

            <!-- Top Status Pill -->
            <div class="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between text-[10px] font-mono text-white/75">
              <span class="rounded-full bg-black/45 px-2 py-0.5 backdrop-blur-xs">${MARKET_META[p.market].short} · ${langMeta.short}</span>
              <span id="drama-stage-counter" class="rounded-full bg-black/45 px-2 py-0.5 backdrop-blur-xs">
                #01 / ${String(cues.length).padStart(2, "0")}
              </span>
            </div>

            <!-- Optional Platform Safe-Zone Overlay (OFF by default when not TikTok/Meta!) -->
            <div id="drama-safe-overlay" class="${defaultSafeZone ? "" : "hidden "}pointer-events-none absolute inset-0 z-10">
              <div class="absolute right-0 top-[36%] bottom-[19%] w-[18%] border-l border-y border-dashed border-primary/70 bg-primary/10 flex flex-col items-center justify-center gap-2.5">
                <span class="size-4 rounded-full border border-white/30 bg-white/10"></span>
                <span class="size-4 rounded-full border border-white/30 bg-white/10"></span>
                <span class="size-4 rounded-full border border-white/30 bg-white/10"></span>
                <span class="text-[8px] text-primary/90 font-medium [writing-mode:vertical-rl]">互动栏禁区</span>
              </div>
              <div class="absolute inset-x-0 bottom-0 h-[18%] border-t border-dashed border-primary/70 bg-primary/10 flex items-end justify-between px-3 pb-2">
                <div class="space-y-1">
                  <div class="h-1.5 w-16 rounded-full bg-white/25"></div>
                  <div class="h-1.5 w-28 rounded-full bg-white/15"></div>
                </div>
                <span class="text-[8px] text-primary/95 font-medium">底部禁区</span>
              </div>
            </div>

            <!-- Live Subtitle Layer (Crisp, smaller font, tight line-height, user-adjustable via sliders) -->
            <div
              id="drama-sub-overlay"
              class="pointer-events-none absolute ${defaultSafeZone ? "left-3 right-[20%]" : "inset-x-3"} z-20 flex flex-col items-center text-center"
              style="bottom: ${defaultSafeZone ? "21" : "13"}%; gap: 2px;"
            >
              <div
                id="drama-stage-en"
                ${isRtl ? 'dir="rtl"' : ""}
                class="inline-block max-w-full rounded px-2 py-0.5 font-medium text-white shadow-xs break-words"
                style="font-size: 11px; line-height: 1.22; background: rgba(0, 0, 0, 0.52);"
              >${escapeHtml(first?.cue.en ?? "")}</div>
              <div
                id="drama-stage-zh"
                class="block max-w-full text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.92)] break-words"
                style="font-size: 9.5px; line-height: 1.18;"
              >${escapeHtml(first?.cue.zh ?? "")}</div>
            </div>
          </div>

          <!-- Collapsible Live Typography & Spacing Controls -->
          <details class="rounded-lg border border-border bg-muted/25 overflow-hidden">
            <summary class="px-3 py-2 text-xs font-medium text-foreground cursor-pointer select-none list-none flex items-center justify-between hover:bg-muted/40 transition-colors">
              <span>字幕排版与间距微调（字号 / 行距 / 位置 / 底色）</span>
              <span class="text-[11px] text-primary">展开 / 收起</span>
            </summary>
            <div class="border-t border-border p-3 space-y-2.5 text-[11px]">
              <div class="grid grid-cols-2 gap-2.5">
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>${langMeta.short}字号</span><span id="lbl-sub-en-size" class="font-mono text-foreground">11px</span></div>
                  <input id="ctl-sub-en-size" type="range" min="9" max="17" step="0.5" value="11" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>中文字号</span><span id="lbl-sub-zh-size" class="font-mono text-foreground">9.5px</span></div>
                  <input id="ctl-sub-zh-size" type="range" min="8" max="14" step="0.5" value="9.5" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>行间距</span><span id="lbl-sub-lh" class="font-mono text-foreground">1.22</span></div>
                  <input id="ctl-sub-lh" type="range" min="1.05" max="1.65" step="0.05" value="1.22" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>中英间距</span><span id="lbl-sub-gap" class="font-mono text-foreground">2px</span></div>
                  <input id="ctl-sub-gap" type="range" min="0" max="10" step="1" value="2" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>底部高度</span><span id="lbl-sub-bottom" class="font-mono text-foreground">${defaultSafeZone ? "21" : "13"}%</span></div>
                  <input id="ctl-sub-bottom" type="range" min="6" max="36" step="1" value="${defaultSafeZone ? "21" : "13"}" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>底色透明</span><span id="lbl-sub-bg" class="font-mono text-foreground">52%</span></div>
                  <input id="ctl-sub-bg" type="range" min="0" max="85" step="5" value="52" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
              </div>
              <div class="flex justify-end">
                <button type="button" onclick="window.zbDramaResetStyle?.(${defaultSafeZone ? "true" : "false"})" class="btn" data-variant="ghost" data-size="xs">恢复推荐默认排版</button>
              </div>
            </div>
          </details>

          <!-- Playback & Status Footer Controls -->
          <div class="space-y-2.5">
            <div id="drama-safe-status" class="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs flex items-center justify-between gap-2">
              <span class="text-muted-foreground">语速与长度检测</span>
              <span class="font-medium ${first && first.metrics.cpsOk && first.metrics.cplOk ? "text-primary" : "text-destructive"}">
                ${first && first.metrics.cpsOk && first.metrics.cplOk ? "阅读速率舒适达标" : "当前字幕偏长，可微调或压字"}
              </span>
            </div>

            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <button type="button" onclick="window.zbDramaStepCue?.(-1)" class="btn" data-variant="outline" data-size="xs">上一条</button>
                <button type="button" id="drama-play-btn" onclick="window.zbDramaTogglePlay?.()" class="btn" data-variant="primary" data-size="xs">自动试播</button>
                <button type="button" onclick="window.zbDramaStepCue?.(1)" class="btn" data-variant="outline" data-size="xs">下一条</button>
              </div>
              <span id="drama-stage-cps" class="text-xs font-mono text-muted-foreground">
                ${first ? `${first.metrics.cps} CPS · ${first.metrics.cpl} 字符` : "--"}
              </span>
            </div>
          </div>

          <script type="application/json" id="drama-cues-data">${safeJson}</script>
        </aside>
      </div>

      <!-- Immersive Full-Screen Theater Preview Lightbox (9:16 Vertical or 16:9 Widescreen) -->
      <div id="drama-fs-modal" class="hidden fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col items-center justify-between p-4 sm:p-6 select-none">
        <div class="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 text-xs text-white/85">
          <div class="flex items-center gap-2.5">
            <span class="font-semibold text-white">${escapeHtml(p.name)}</span>
            <span class="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px]">${MARKET_META[p.market].short} · ${langMeta.short}</span>
            <span id="drama-fs-counter" class="font-mono text-white/60">#01 / ${String(cues.length).padStart(2, "0")}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="inline-flex items-center rounded-md bg-white/10 p-0.5">
              <button type="button" id="drama-fs-ratio-916" onclick="window.zbDramaFsSetRatio?.('9:16')" class="px-2.5 py-1 rounded-sm font-medium bg-white text-black cursor-pointer">9:16 竖屏</button>
              <button type="button" id="drama-fs-ratio-169" onclick="window.zbDramaFsSetRatio?.('16:9')" class="px-2.5 py-1 rounded-sm font-medium text-white/75 hover:text-white cursor-pointer">16:9 宽屏</button>
            </div>
            <button type="button" onclick="window.zbDramaToggleSafeZone?.()" class="rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-white hover:bg-white/20 cursor-pointer">切换禁区线</button>
            <button type="button" onclick="window.zbDramaCloseFullscreen?.()" class="rounded-md bg-white/15 px-3 py-1 font-medium text-white hover:bg-white/25 cursor-pointer">退出全屏 (Esc)</button>
          </div>
        </div>

        <div id="drama-fs-frame" class="relative my-3 h-[74vh] aspect-[9/16] max-w-full rounded-2xl border border-white/15 bg-[#090D16] overflow-hidden shadow-2xl flex items-center justify-center">
          <video id="drama-fs-video" class="hidden absolute inset-0 h-full w-full object-contain bg-black" playsinline ontimeupdate="window.zbDramaOnVideoTime?.(this.currentTime)"></video>
          <div id="drama-fs-bg" class="absolute inset-0 bg-gradient-to-b from-[#131F38] via-[#0B1220] to-[#060911] flex flex-col items-center justify-center p-8 text-center">
            <div id="drama-fs-speaker" class="text-sm font-semibold text-white/90">${escapeHtml(first?.cue.speaker ?? "")}</div>
            <div id="drama-fs-tc" class="mt-1 font-mono text-xs text-white/50">${escapeHtml(first?.cue.timecode ?? "")}</div>
          </div>

          <div id="drama-fs-safe-overlay" class="${defaultSafeZone ? "" : "hidden "}pointer-events-none absolute inset-0 z-10">
            <div class="absolute right-0 top-[36%] bottom-[19%] w-[16%] border-l border-y border-dashed border-primary/70 bg-primary/10"></div>
            <div class="absolute inset-x-0 bottom-0 h-[18%] border-t border-dashed border-primary/70 bg-primary/10"></div>
          </div>

          <div
            id="drama-fs-sub-overlay"
            class="pointer-events-none absolute inset-x-6 z-20 flex flex-col items-center text-center"
            style="bottom: ${defaultSafeZone ? "21" : "12"}%; gap: 3px;"
          >
            <div
              id="drama-fs-en"
              ${isRtl ? 'dir="rtl"' : ""}
              class="inline-block max-w-[90%] rounded-md px-3.5 py-1 font-medium text-white break-words"
              style="font-size: 18px; line-height: 1.24; background: rgba(0, 0, 0, 0.55);"
            >${escapeHtml(first?.cue.en ?? "")}</div>
            <div
              id="drama-fs-zh"
              class="block max-w-[90%] text-white/80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] break-words"
              style="font-size: 14px; line-height: 1.2;"
            >${escapeHtml(first?.cue.zh ?? "")}</div>
          </div>
        </div>

        <div class="flex items-center gap-3 text-xs">
          <button type="button" onclick="window.zbDramaStepCue?.(-1)" class="rounded-md border border-white/20 bg-white/10 px-3.5 py-1.5 text-white hover:bg-white/20 cursor-pointer">← 上一条</button>
          <button type="button" id="drama-fs-play-btn" onclick="window.zbDramaTogglePlay?.()" class="rounded-md bg-primary px-4 py-1.5 font-medium text-white hover:opacity-90 cursor-pointer">自动试播</button>
          <button type="button" onclick="window.zbDramaStepCue?.(1)" class="rounded-md border border-white/20 bg-white/10 px-3.5 py-1.5 text-white hover:bg-white/20 cursor-pointer">下一条 →</button>
        </div>
      </div>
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
  const platInfo = PLATFORM_META[p.platform ?? "general"];
  const triggeredDims = new Set(culList.map((c) => c.dimension));

  return `
    <div class="space-y-6">
      <div class="surface-card rounded-xl grid grid-cols-3 divide-x divide-border">
        <div class="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <span class="text-xs text-muted-foreground">法规与平台限流待处理</span>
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

      <!-- Active Platform Anti-Shadowban Lexicon Banner + Collapsible Reference Drawer -->
      <details data-drawer-id="platform-lexicon" class="rounded-lg border border-primary/20 bg-secondary/35 overflow-hidden">
        <summary class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs cursor-pointer select-none list-none hover:bg-secondary/50 transition-colors">
          <div class="flex flex-wrap items-center gap-2">
            <span class="badge" data-variant="secondary">${escapeHtml(platInfo.label)}</span>
            <span class="text-foreground">${escapeHtml(platInfo.policyHint)}</span>
          </div>
          <span class="text-[11px] font-medium text-primary shrink-0">展开查看本平台限流敏感词与热词对照 / 收起</span>
        </summary>
        <div class="border-t border-primary/15 bg-card/85 px-4 py-3 space-y-2">
          ${PLATFORM_ALGORITHMIC_RULES.filter(
            (r) => (p.platform ?? "general") === "general" || r.platforms.includes(p.platform ?? "general")
          )
            .slice(0, 6)
            .map(
              (r) => `
            <div class="rounded-md border border-border bg-muted/25 px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="space-y-0.5">
                <div class="flex items-center gap-1.5">
                  <span class="badge" data-variant="outline">${escapeHtml(r.badge)}</span>
                  <span class="font-medium text-foreground">${escapeHtml(r.title)}</span>
                </div>
                <div class="text-[11px] text-muted-foreground">推荐安全热词：${escapeHtml(r.options[0]?.preview ?? "")}</div>
              </div>
              <a
                href="${escapeHtml(zhihuLinkHref(undefined, r.zhihuQuery))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
              >知乎讨论 ${icon("external", "size-3")}</a>
            </div>`
            )
            .join("")}
        </div>
      </details>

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
          >法规与平台限流 (${lawList.length})</button>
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
                        hx-swap="innerHTML show:none"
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
                          hx-swap="innerHTML show:none"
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
  opts?: { reviewTab?: ReviewTab; autoTranslate?: boolean }
): string {
  const p = store.get(projectId);
  const open = store.openCount(p);
  const stepIdx = STEPS.findIndex((s) => s.key === step);
  const nextStep = STEPS[stepIdx + 1];
  const scMeta = SCENARIO_META[p.scenario];

  let body = "";
  if (step === "materials") body = renderMaterialsStep(p);
  else if (step === "insights") body = renderInsightsStep(p);
  else if (step === "content") {
    body = p.scenario === "drama" ? renderDramaContent(p) : renderProductContent(p);
  } else {
    body = renderReviewStep(p, opts?.reviewTab ?? "adlaw");
  }

  return `
    <div class="mx-auto max-w-5xl border-x border-border min-h-[calc(100vh-4rem)] px-6 py-7 sm:px-10 sm:py-8 space-y-6">
      <section class="space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="space-y-1 min-w-0">
            <button
              type="button"
              hx-get="/hx/projects"
              hx-target="#main-view"
              hx-swap="innerHTML"
              class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              ${icon("arrowLeft", "size-3.5")}
              <span>返回项目看板</span>
            </button>
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">${escapeHtml(p.name)}</h1>
              <span class="badge" data-variant="secondary">${scMeta.short}</span>
              <span class="badge" data-variant="outline">${open === 0 ? "可导出" : `待处理 ${open}`}</span>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              hx-get="/hx/modal/export/${p.id}"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn"
              data-variant="${nextStep ? "outline" : "primary"}"
              data-size="sm"
            >
              ${icon("download", "size-3.5")}
              <span>导出交付包</span>
            </button>
            ${
              nextStep
                ? `<button
                    type="button"
                    onclick="window.zbAdvanceStep?.('${p.id}', '${nextStep.key}')"
                    class="btn"
                    data-variant="primary"
                    data-size="sm"
                  >
                    <span>下一步：${nextStep.key === "content" ? (p.scenario === "drama" ? "双语字幕" : "文案与海报") : nextStep.label}</span>
                    ${icon("arrowRight", "size-3.5")}
                  </button>`
                : ""
            }
          </div>
        </div>

        <div class="space-y-2.5">
          <!-- 4-Axis Strategy Controls: Region (Customs/Laws) -> Target Language -> Platform -> Tone -->
          <form
            hx-post="/hx/workbench/${p.id}/settings?step=${step}&reviewTab=${opts?.reviewTab ?? "adlaw"}"
            hx-trigger="change"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="flex flex-wrap items-center gap-3 rounded-lg border border-border/80 bg-muted/30 px-3.5 py-2 text-xs"
          >
            <label class="inline-flex items-center gap-1.5 text-muted-foreground" title="用于筛选目标地区的禁忌、民俗与当地法规">
              <span>目标地区</span>
              <select name="market" class="select h-7 text-xs">
                ${MARKETS.map((m) => `<option value="${m}" ${p.market === m ? "selected" : ""}>${MARKET_META[m].label}</option>`).join("")}
              </select>
            </label>
            <label class="inline-flex items-center gap-1.5 text-muted-foreground" title="紧跟地区之后选择转译输出的目标语种">
              <span>目标语种</span>
              <select name="targetLang" class="select h-7 text-xs">
                ${LANGS.map((lg) => `<option value="${lg}" ${store.getTargetLang(p) === lg ? "selected" : ""}>${LANG_META[lg].label}</option>`).join("")}
              </select>
            </label>
            <label class="inline-flex items-center gap-1.5 text-muted-foreground" title="选择发布网站以启用对应防限流/防黄标敏感词库">
              <span>发布平台</span>
              <select name="platform" class="select h-7 text-xs">
                ${PLATFORMS.map((pl) => `<option value="${pl}" ${(p.platform ?? "general") === pl ? "selected" : ""}>${PLATFORM_META[pl].label}</option>`).join("")}
              </select>
            </label>
            <label class="inline-flex items-center gap-1.5 text-muted-foreground">
              <span>语气</span>
              <select name="tone" class="select h-7 text-xs">
                ${TONES.map((t) => `<option value="${t}" ${p.tone === t ? "selected" : ""}>${t}</option>`).join("")}
              </select>
            </label>
          </form>

          <div class="flex items-center gap-1 overflow-x-auto border-b border-border" role="tablist" aria-label="工作台四步流程">
            ${STEPS.map((s) => {
              const active = s.key === step;
              const unlocked = store.isStepUnlocked(p, s.key);
              const label = s.key === "content" ? (p.scenario === "drama" ? "双语字幕" : "文案与海报") : s.label;
              if (!unlocked) {
                return `
                  <button
                    type="button"
                    role="tab"
                    disabled
                    aria-disabled="true"
                    title="请先点击右上角「下一步」由 AI 生成本步骤内容"
                    class="inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 border-transparent px-3.5 py-2.5 text-sm text-muted-foreground/50 cursor-not-allowed select-none -mb-px"
                  >
                    ${icon("lock", "size-3")}
                    <span class="font-mono text-xs">${s.num}</span>
                    <span>${label}</span>
                  </button>`;
              }
              return `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${active}"
                  hx-get="/hx/workbench/${p.id}/${s.key}"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-sm transition-colors cursor-pointer -mb-px ${
                    active ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground hover:text-foreground"
                  }"
                >
                  <span class="font-mono text-xs ${active ? "text-primary" : "text-muted-foreground"}">${s.num}</span>
                  <span>${label}</span>
                </button>`;
            }).join("")}
          </div>
        </div>
      </section>

      <section
        role="tabpanel"
        ${opts?.autoTranslate ? `data-auto-translate-drama="${p.id}"` : ""}
        ${step === "materials" && p.needsAiFactExtraction ? `data-auto-extract-facts="${p.id}"` : ""}
      >
        ${body}
      </section>
    </div>
  `;
}
