import { GATE, stepRoute } from "../drama/remake/project";
import { getDramaActiveCover } from "../drama/poster";
import { LANG_META, MARKET_META, PLATFORM_META, SCENARIO_META, store, type ProjectData, type ScenarioKey, type StepKey } from "../mock/store";
import { assembleProductCopy } from "../product/generator";
import { buildPosterSvg } from "../product/posterPro";
import { icon } from "../ui/icons";
import { escapeHtml } from "../ui/html";
import { nextResumeStep, renderWorkspaceShell, workspaceMenuButton } from "./workspaceShell";

export { escapeHtml } from "../ui/html";

const STEP_LABELS: [StepKey, string][] = [
  ["materials", "01 资料"],
  ["insights", "02 转译"],
  ["review", "03 排查"],
  ["content", "04 成品"],
];

function renderStepPills(p: ProjectData): string {
  return `
    <div class="flex flex-wrap items-center gap-1">
      ${STEP_LABELS.map(([key, label]) => {
        const unlocked = store.isStepUnlocked(p, key);
        if (p.id === GATE && unlocked) {
          const done = key === "review" ? store.openCount(p) === 0 : key !== "content";
          return `<button type="button" class="zb-chip zb-chip-mono cursor-pointer hover:underline ${done ? "zb-tone-ok" : "zb-tone-info"}" hx-get="/hx/workbench/${p.id}/${stepRoute(p, key)}" hx-target="#main-view">${done ? icon("check", "size-2.5") : ""}${key === "content" ? "04 场景改编" : label}</button>`;
        }
        return `<span class="zb-chip zb-chip-mono ${unlocked ? "zb-tone-ok" : "zb-tone-neutral"}">${unlocked ? icon("check", "size-2.5") : icon("lock", "size-2.5")}<span>${label}</span></span>`;
      }).join("")}
    </div>
  `;
}

function productThumb(p: ProjectData): string {
  let poster = "";
  try {
    const copy = p.productCopy ?? assembleProductCopy(p, { preserveUserEdits: true });
    poster = buildPosterSvg(copy, "thumb-" + p.id, p);
  } catch {
    poster = "";
  }
  return `
    <div class="zb-thumb relative h-44 overflow-hidden">
      <div class="absolute inset-x-0 top-4 mx-auto w-[56%] max-w-[13rem]">
        <div class="zb-pedestal-frame zb-thumb-poster rotate-[-1.5deg] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">${poster}</div>
      </div>
      <span class="zb-kicker absolute left-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">海报 · ${escapeHtml(p.productCopy?.posterRatio === "square" ? "1:1" : p.productCopy?.posterRatio === "landscape" ? "16:9" : "4:5")}</span>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071a38] to-transparent"></div>
    </div>`;
}

function dramaThumb(p: ProjectData): string {
  const cover = getDramaActiveCover(p);
  const langMeta = LANG_META[store.getTargetLang(p)];
  const platMeta = PLATFORM_META[p.platform ?? "tiktok"];
  const cueCount = (p.dramaCues ?? []).length;

  if (p.id===GATE && cover.src===p.dramaCover && cover.src?.includes("/remake/")) return `<div class="zb-thumb gate-art"><img src="/assets/drama/remake/films/cn.webp" alt=""><img src="/assets/drama/remake/films/us.webp" alt=""><span>中式版 · 普通话</span><span>美式版 · English</span></div>`;
  if (cover.kind === "custom" && cover.src) {
    return `
      <div class="zb-thumb relative h-44 overflow-hidden bg-[#071a38]">
        <img src="${escapeHtml(cover.src)}" alt="${escapeHtml(p.name)} 封面" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071a38]/80 via-transparent to-[#071a38]/30"></div>
        <span class="zb-kicker absolute left-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-[#e0edff] backdrop-blur-sm">${escapeHtml(cover.badge)} · ${escapeHtml(langMeta.short)}</span>
        <span class="zb-kicker absolute right-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${escapeHtml(platMeta.short)} · ${cueCount} 条</span>
      </div>`;
  }

  return `
    <div class="zb-thumb relative h-44 overflow-hidden">
      <div class="absolute inset-x-0 top-3.5 mx-auto w-[52%] max-w-[12rem]">
        <div class="zb-pedestal-frame zb-thumb-poster rotate-[-1.5deg] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">${cover.svg ?? ""}</div>
      </div>
      <span class="zb-kicker absolute left-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${escapeHtml(cover.badge)} · ${escapeHtml(langMeta.short)}</span>
      <span class="zb-kicker absolute right-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${escapeHtml(platMeta.short)} · ${cueCount} 条</span>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071a38] to-transparent"></div>
    </div>`;
}

function projectCard(p: ProjectData, featured = false): string {
  const pct = store.progressPct(p);
  const open = store.openCount(p);
  const gateReady = featured && store.isStepUnlocked(p, "content");
  const targetStep = gateReady ? "films" : stepRoute(p, nextResumeStep(p));
  const go = `hx-get="/hx/workbench/${p.id}/${targetStep}" hx-target="#main-view" hx-swap="innerHTML"`;
  return `
    <article class="${featured ? "zb-featured-drama " : ""}surface-card zb-lift group flex min-w-0 flex-col overflow-hidden rounded-2xl">
      <div ${go} aria-hidden="true" class="cursor-pointer">${p.scenario === "product" ? productThumb(p) : dramaThumb(p)}</div>
      <div class="flex flex-1 flex-col gap-3 p-4">
        <div class="flex items-start justify-between gap-2">
          <button type="button" ${go}
            class="min-w-0 cursor-pointer text-left text-[15px] font-bold leading-snug tracking-tight text-foreground transition-colors hover:text-primary">${escapeHtml(p.name)}</button>
          <span class="zb-chip ${open === 0 ? "zb-tone-ok" : "zb-tone-warn"} shrink-0">${open === 0 ? "可导出" : `待处理 ${open}`}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span class="zb-chip zb-tone-info">${SCENARIO_META[p.scenario].short}</span>
          <span class="zb-chip zb-tone-neutral zb-chip-mono">${MARKET_META[p.market].short}</span>
          <span class="ml-auto">${escapeHtml(p.updatedAt)}</span>
        </div>
        ${featured ? `<div class="gate-intro">试删第 23 句的「后门」，看看第 38 句的反击还成不成立。</div>` : ""}
        ${renderStepPills(p)}
        <div class="mt-auto flex items-center gap-3 pt-1">
          ${featured ? '<span class="text-xs text-muted-foreground">资料与排查</span>' : ""}
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div class="h-full rounded-full bg-gradient-to-r from-[#0f6ae6] to-[#4c9aff] transition-all" style="width:${pct}%"></div>
          </div>
          <span class="zb-num w-9 text-right text-xs text-foreground">${pct}%</span>
        </div>
        <div class="flex items-center justify-between gap-2 border-t border-border pt-3">
          <div class="flex items-center gap-1.5">
            ${gateReady?`<button type="button" class="btn" data-variant="primary" data-size="sm" hx-get="/hx/workbench/${p.id}/films" hx-target="#main-view">中美成片 ${icon("arrowRight","size-3.5")}</button><button type="button" class="btn" data-variant="outline" data-size="sm" hx-get="/hx/workbench/${p.id}/remake" hx-target="#main-view">翻拍拆解</button>`:`<button type="button" ${go} class="btn" data-variant="outline" data-size="sm">
              <span>进入工作台</span>
              ${icon("arrowRight", "size-3.5")}
            </button>`}
            ${
              p.scenario === "drama"
                ? `<button
                    type="button"
                    hx-get="/hx/modal/drama-cover/${p.id}"
                    hx-target="#modal-root"
                    hx-swap="innerHTML"
                    class="btn text-muted-foreground hover:text-primary"
                    data-variant="ghost"
                    data-size="xs"
                    title="切换默认皮肤或上传自定义封面"
                  >${icon("upload", "size-3")}<span>换封面</span></button>`
                : ""
            }
          </div>
          <button
            type="button"
            hx-post="/hx/projects/${p.id}/delete"
            hx-confirm="确认永久删除项目「${escapeHtml(p.name)}」吗？删除后该项目的所有设定、修改记录与字幕/海报草稿将被清除。"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="btn text-muted-foreground hover:text-destructive"
            data-variant="ghost"
            data-size="icon-sm"
            title="删除项目"
            aria-label="删除项目"
          >${icon("trash", "size-3.5")}</button>
        </div>
      </div>
    </article>`;
}

export function renderProjectsPage(filter: "all" | ScenarioKey = "all"): string {
  // Keep personal work in its existing order. Lead the examples with the drama.
  const projects = store.visible(filter).sort((a,b) => {
    const rank = (p: typeof a) => !p.isDemo ? 0 : p.id === GATE ? 1 : p.scenario === "drama" ? 2 : 3;
    return rank(a)-rank(b);
  });
  const all = store.visible();
  const ready = all.filter((p) => store.openCount(p) === 0).length;

  const header = `
    <div class="mx-auto flex min-h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
      ${workspaceMenuButton()}
      <h1 class="text-lg font-extrabold tracking-[-0.02em]">工作台 · 项目总览</h1>
      <div class="ml-auto hidden items-center gap-2 sm:flex">
        <span class="zb-chip zb-tone-info"><span class="zb-num">${all.length}</span> 个项目</span>
        <span class="zb-chip zb-tone-ok"><span class="zb-num">${ready}</span> 可导出</span>
        <span class="zb-chip zb-tone-warn"><span class="zb-num">${all.length - ready}</span> 进行中</span>
      </div>
    </div>`;

  const body = `
    <div id="project-board" class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-7">
      <section class="grid gap-4 md:grid-cols-[1.8fr_1fr]" aria-label="快速启动">
        <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root"
          aria-labelledby="quick-start-drama" aria-describedby="quick-start-drama-description"
          class="zb-banner group flex min-w-0 cursor-pointer flex-col gap-4 p-5 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#9cc6ff] sm:p-6">
          <span class="flex items-center justify-between gap-3">
            <span class="zb-kicker text-[#9cc6ff]">短剧出海</span>
            <span class="flex size-9 items-center justify-center rounded-xl bg-white text-[#0450b0] shadow-lg transition-transform group-hover:rotate-90">${icon("plus")}</span>
          </span>
          <span class="min-w-0">
            <span id="quick-start-drama" class="block text-xl font-extrabold tracking-[-0.02em]">新建 AI短剧</span>
            <span id="quick-start-drama-description" class="zb-banner-muted mt-1.5 block text-[13px] leading-relaxed">上传剧本或字幕。保留原片做译制，或打开海外翻拍，改写冲突并复核关联场次。</span>
          </span>
          <span class="flex flex-wrap gap-1.5" aria-hidden="true">
            ${["剧本核对", "知乎语境", "发行检查", "审片交付"].map((t, i) => `<span class="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#e3eeff]"><span class="font-mono text-[#9cc6ff]">0${i + 1}</span> ${t}</span>`).join("")}
          </span>
        </button>
        <button type="button" hx-get="/hx/modal/new-project?scenario=product" hx-target="#modal-root"
          aria-labelledby="quick-start-product" aria-describedby="quick-start-product-description"
          class="surface-card zb-lift group flex min-w-0 cursor-pointer flex-col gap-4 rounded-[1.1rem] p-5 text-left focus-visible:outline-2 focus-visible:outline-ring sm:p-6">
          <span class="flex items-center justify-between gap-3">
            <span class="zb-kicker text-secondary-foreground">延伸应用</span>
            <span class="flex size-9 items-center justify-center rounded-xl bg-[var(--navy)] text-white shadow-md transition-transform group-hover:rotate-90 dark:bg-secondary dark:text-secondary-foreground">${icon("plus")}</span>
          </span>
          <span class="min-w-0">
            <span id="quick-start-product" class="block text-lg font-bold">新建产品广告海报</span>
            <span id="quick-start-product-description" class="mt-1.5 block text-[13px] leading-relaxed text-muted-foreground">同样先核对事实，再改写表达。用产品规格校对英文广告，导出海报。</span>
          </span>
        </button>
      </section>

      <section class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex items-center rounded-xl border border-border bg-card p-1 shadow-xs">
          ${(
            [
              ["all", "全部"],
              ["drama", "AI短剧"],
              ["product", "产品广告与海报"],
            ] as const
          )
            .map(
              ([key, label]) => `
            <button
              type="button"
              hx-get="/hx/projects?filter=${key}"
              hx-target="#main-view"
              hx-swap="innerHTML"
              aria-pressed="${filter === key}"
              class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === key ? "bg-[var(--navy)] text-white shadow-sm dark:bg-secondary dark:text-secondary-foreground" : "text-muted-foreground hover:text-foreground"
              }"
            >${label}</button>`
            )
            .join("")}
        </div>

        <div class="flex items-center gap-3 text-xs text-muted-foreground">
          <span>共 <span class="zb-num text-foreground">${projects.length}</span> 个项目</span>
          <span class="h-3 w-px bg-border"></span>
          <button
            type="button"
            hx-post="/hx/projects/reset"
            hx-confirm="确认重置示例数据吗？将清空当前已新建的离线案例与本地修改，恢复到仅含 2 个内置案例的初始状态。"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="cursor-pointer transition-colors hover:text-primary"
          >重置示例数据</button>
        </div>
      </section>

      ${
        projects.length === 0
          ? `<div class="surface-card space-y-3 rounded-2xl px-6 py-20 text-center">
              <p class="text-sm text-muted-foreground">当前分类下暂无项目</p>
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=${filter === "product" ? "product" : "drama"}"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn"
                data-variant="outline"
                data-size="sm"
              >${icon("plus", "size-3.5")}<span>新建项目</span></button>
            </div>`
          : `<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${projects.map(p => projectCard(p, p.isDemo && p.id === GATE)).join("")}</div>`
      }
    </div>
  `;
  return renderWorkspaceShell({ activeNav: "projects", header, body });
}

// Backwards-compatible alias for any callers
export const renderHome = () => renderProjectsPage("all");
