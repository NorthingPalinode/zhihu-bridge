import { LANG_META, MARKET_META, store, type ProjectData, type ReviewTab, type StepKey } from "../mock/store";
import { escapeHtml as esc } from "../ui/html";
import { icon } from "../ui/icons";
import { renderDramaTheater } from "./theater";

const hx = 'hx-target="#main-view" hx-swap="innerHTML"';

function changeSection(title: string, rows: string[], empty: string): string {
  return `<section class="surface-card overflow-hidden rounded-xl">
    <h3 class="flex items-center gap-2 border-b border-border bg-[color-mix(in_srgb,var(--muted)_60%,var(--card))] px-3 py-2.5 text-sm font-bold"><span aria-hidden="true" class="h-3.5 w-1 rounded-full bg-primary"></span>${title}</h3>
    ${rows.length ? `<ul class="divide-y divide-border px-3">${rows.map((row) => `<li class="space-y-1 py-2.5">${row}</li>`).join("")}</ul>`
      : `<p class="px-3 py-2.5 text-muted-foreground">${empty}</p>`}
  </section>`;
}

function renderDramaChangeLog(p: ProjectData): string {
  const link = (step: StepKey, label: string, tab?: ReviewTab) => {
    if (!store.isStepUnlocked(p, step)) return '<span class="text-muted-foreground">完成前序步骤后可处理</span>';
    return `<a data-right-panel-jump class="font-medium text-primary underline-offset-4 hover:underline"
      href="#/workbench/${esc(p.id)}/${step}" hx-get="/hx/workbench/${esc(p.id)}/${step}${tab ? "?tab=" + tab : ""}" ${hx}>${label}</a>`;
  };
  const confirmedFacts = p.facts.filter((f) => f.status === "confirmed");
  const pendingFacts = p.facts.filter((f) => f.status !== "confirmed");
  const enabledInsights = p.insights.filter((i) => i.enabled);
  const lawList = store.getAdLawFindings(p);
  const culList = store.getCulturalFindings(p);
  const allFindings = [...lawList, ...culList];
  const resolvedFindings = allFindings.filter((f) => Boolean(f.selectedOption));
  const openFindings = allFindings.filter((f) => !f.selectedOption);

  return `
    ${changeSection("01 设定与事实核验", [
      ...confirmedFacts.map((f) => `<p class="font-medium">${esc(f.label)}</p>
        <p class="text-muted-foreground">${esc(f.value)}</p>`),
      ...pendingFacts.map((f) => `<p class="font-medium text-[var(--warn-ink)]">${esc(f.label)} · 待确认</p>
        <p class="text-muted-foreground">${esc(f.value)}</p>${link("materials", "去确认")}`),
    ], "暂无设定核验记录")}
    ${changeSection("02 知乎语境改写", enabledInsights.map((item) => {
      const url = item.zhihuUrl && /^https?:\/\//i.test(item.zhihuUrl) ? item.zhihuUrl : "";
      return `<p class="font-medium">${esc(item.term)}</p>
        <p class="text-foreground/90">${esc(item.literal || item.term)} → ${esc(item.localized)}</p>
        <p class="text-muted-foreground">${esc(item.reason)}</p>
        ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 font-semibold text-primary hover:underline">查看知乎依据 ↗</a>` : ""}`;
    }), "暂无已启用的知乎转译规则")}
    ${changeSection("03 法规与礼节拦截", [
      ...resolvedFindings.map((f) => {
        const chosen = f.options.find((o) => o.id === f.selectedOption);
        return `<p class="font-medium">${esc(f.title)}${chosen ? ` · ${esc(chosen.label)}` : ""}</p>
          ${chosen?.preview ? `<p class="text-foreground/90">${esc(chosen.preview)}</p>` : ""}
          <p class="text-muted-foreground">${esc(f.location)}</p>`;
      }),
      ...openFindings.map((f) => `<p class="font-medium text-destructive">${esc(f.title)} · 待处理</p>
        <p class="text-muted-foreground">${esc(f.location)} · ${esc(f.reason)}</p>
        ${link("review", "去处理", "dimension" in f ? "customs" : "adlaw")}`),
    ], "当前市场未检出待处理法规或礼节项")}
  `;
}

export function renderDramaLivePanel(p: ProjectData, step: StepKey): string {
  const id = esc(p.id);
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const pendingFacts = p.facts.filter((f) => f.status !== "confirmed").length;
  const lawList = store.getAdLawFindings(p);
  const culList = store.getCulturalFindings(p);
  const openRisks = [...lawList, ...culList].filter((f) => !f.selectedOption).length;
  const contentUnlocked = store.isStepUnlocked(p, "content");
  const cuesCount = (p.dramaCues ?? []).length;
  const hasEnSubs = (p.dramaCues ?? []).some((c) => Boolean(c.en?.trim()));

  const nextMap: Record<StepKey, { next: StepKey; label: string }> = {
    materials: { next: "insights", label: "下一步：知乎转译" },
    insights: { next: "review", label: "下一步：法规排查" },
    review: { next: "content", label: "下一步：场景改编" },
    content: { next: "content", label: "进入大屏放映厅" },
  };
  const nextInfo = nextMap[step] ?? nextMap.materials;

  return `
    <div class="zb-header flex shrink-0 items-center gap-2 px-3 py-2.5 sm:px-4">
      <div role="tablist" aria-label="实时预览" class="zb-seg-group grid min-w-0 flex-1 grid-cols-2">
        ${[["poster", "实时放映厅"], ["changes", "改动留痕"]].map(([key, label]) => `<button type="button"
          id="live-tab-${key}" data-live-tab="${key}" role="tab" aria-controls="live-panel-${key}"
          aria-selected="${key === "poster"}" tabindex="${key === "poster" ? 0 : -1}"
          class="zb-seg-tab min-h-8 w-full px-2 text-xs sm:text-sm">${label}</button>`).join("")}
      </div>
      <button type="button" id="workspace-right-dismiss" data-right-panel-close
        class="btn xl:hidden" data-variant="ghost" data-size="icon-sm" aria-label="关闭实时预览">${icon("x")}</button>
    </div>
    <div id="workspace-right-scroll" role="region" aria-label="放映厅与改动记录" tabindex="0" class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div id="live-panel-poster" role="tabpanel" aria-labelledby="live-tab-poster" class="space-y-3 p-3 sm:p-4">
        <div class="flex flex-wrap items-center gap-1.5 text-xs" aria-live="polite">
          <span class="zb-chip zb-tone-info"><span class="zb-live-dot" style="--dot:var(--tone)" aria-hidden="true"></span>${hasEnSubs || contentUnlocked ? `双语实时预览 · ${esc(MARKET_META[p.market].short)} / ${esc(langMeta.short)}` : "中文原稿试播 · 待进入第 04 步"}</span>
          ${pendingFacts ? `<span class="zb-chip zb-tone-warn">含 ${pendingFacts} 项待确认设定</span>` : ""}
          ${openRisks ? `<span class="zb-chip zb-tone-danger">含 ${openRisks} 处待处理风险</span>` : ""}
        </div>

        ${cuesCount > 0
          ? renderDramaTheater(p, { compact: true })
          : `<div class="surface-card rounded-2xl p-5 text-center text-xs text-muted-foreground space-y-2">
              <p class="font-semibold text-foreground">导入短剧字幕后即刻试播</p>
              <p>上传 .srt 或剧本台词，这里会实时亮出 9:16 竖屏放映厅与风险时间轴。</p>
            </div>`}

        <div class="surface-card rounded-xl p-3 space-y-2.5 text-xs">
          <p class="text-[11px] leading-relaxed text-muted-foreground">
            ${
              contentUnlocked
                ? "点击上方时间轴上的发光风险点，可直接在侧栏查看「原句 → 误读 → 知乎依据 → 改法」证据卡；进入第 04 步可展开完整大屏放映厅与原片译制 / 海外翻拍对照。"
                : "切换上方「当前稿 / 直译示意」即可实时对照中英字幕与第 03 步改法；按步骤完成核验与排查后解锁第 04 步完整放映厅与翻拍工作台。"
            }
          </p>
          <div class="grid grid-cols-2 gap-1.5">
            ${contentUnlocked
              ? `<button type="button" hx-get="/hx/workbench/${id}/content" ${hx} class="btn zb-btn-glow h-8 px-2 text-xs whitespace-nowrap" data-variant="primary" data-size="sm">
                  ${icon("expand", "size-3.5")}<span>进入大屏放映厅</span>
                </button>`
              : `<button type="button" onclick="window.zbAdvanceStep?.('${id}', '${nextInfo.next}', '${step}')" class="btn zb-btn-glow h-8 px-2 text-xs whitespace-nowrap" data-variant="primary" data-size="sm">
                  ${icon("arrowRight", "size-3.5")}<span>${nextInfo.label}</span>
                </button>`}
            <button type="button" onclick="window.zbExportDrama?.('${id}', 'srt-bi')" class="btn h-8 bg-card px-2 text-xs whitespace-nowrap" data-variant="outline" data-size="sm">
              ${icon("download", "size-3.5")}<span>下载双语 SRT</span>
            </button>
          </div>
        </div>
      </div>
      <div id="live-panel-changes" role="tabpanel" aria-labelledby="live-tab-changes" hidden
        class="space-y-3 p-3 text-xs [overflow-wrap:anywhere] sm:p-4">
        ${renderDramaChangeLog(p)}
      </div>
    </div>`;
}
