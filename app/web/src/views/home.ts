import { MARKET_META, SCENARIO_META, store, type ProjectData, type ScenarioKey, type StepKey } from "../mock/store";
import { icon } from "../ui/icons";

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const STEP_LABELS: [StepKey, string][] = [
  ["materials", "01 资料"],
  ["insights", "02 转译"],
  ["review", "03 排查"],
  ["content", "04 成品"],
];

function nextResumeStep(p: ProjectData): StepKey {
  if (p.facts.some((f) => f.status === "pending")) return "materials";
  if (!store.isStepUnlocked(p, "insights")) return "materials";
  if (!store.isStepUnlocked(p, "review")) return "insights";
  if (!store.isStepUnlocked(p, "content")) return "review";
  return "content";
}

function renderStepPills(p: ProjectData): string {
  return `
    <div class="flex flex-wrap items-center gap-1.5">
      ${STEP_LABELS.map(([key, label]) => {
        const unlocked = store.isStepUnlocked(p, key);
        return `<span class="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono ${
          unlocked
            ? "bg-secondary text-secondary-foreground font-medium"
            : "bg-muted text-muted-foreground/65"
        }">${unlocked ? icon("check", "size-2.5") : icon("lock", "size-2.5")}<span>${label}</span></span>`;
      }).join("")}
    </div>
  `;
}

export function renderProjectsPage(filter: "all" | ScenarioKey = "all"): string {
  const projects = store.list(filter);

  return `
    <div id="project-board" class="mx-auto max-w-5xl border-x border-border min-h-[calc(100vh-4rem)]">
      <!-- Architectural Header Strip -->
      <section class="border-b border-border px-6 py-8 sm:px-10 sm:py-10">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div class="space-y-2">
            <div class="text-xs font-mono uppercase tracking-widest text-primary">Workspace · Projects</div>
            <h1 class="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">项目进度看板</h1>
            <p class="text-sm text-muted-foreground">选择任意项目继续四步惯用流程，或新建产品广告海报与 AI 短剧项目。</p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              hx-get="/hx/modal/new-project?scenario=product"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground"
              data-size="sm"
            >
              ${icon("plus", "size-3.5")}
              <span>新建广告与海报</span>
            </button>
            <button
              type="button"
              hx-get="/hx/modal/new-project?scenario=drama"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn"
              data-variant="outline"
              data-size="sm"
            >
              ${icon("plus", "size-3.5")}
              <span>新建 AI 短剧</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Filter Bar -->
      <section class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-3.5 sm:px-10 bg-muted/25">
        <div class="inline-flex items-center rounded-lg bg-muted p-0.5">
          ${(
            [
              ["all", "全部项目"],
              ["product", "产品广告与海报"],
              ["drama", "AI 短剧字幕"],
            ] as const
          )
            .map(
              ([key, label]) => `
            <button
              type="button"
              hx-get="/hx/projects?filter=${key}"
              hx-target="#main-view"
              hx-swap="innerHTML"
              class="px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                filter === key ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }"
            >${label}</button>`
            )
            .join("")}
        </div>

        <div class="flex items-center gap-3 text-xs text-muted-foreground">
          <span>共 ${projects.length} 个项目</span>
          <span class="h-3 w-px bg-border"></span>
          <button
            type="button"
            hx-post="/hx/projects/reset"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="hover:text-primary transition-colors cursor-pointer"
          >重置示例数据</button>
        </div>
      </section>

      <!-- Architectural Project Rows -->
      ${
        projects.length === 0
          ? `<div class="px-6 py-20 text-center space-y-3">
              <p class="text-sm text-muted-foreground">当前分类下暂无项目</p>
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=product"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn"
                data-variant="outline"
                data-size="sm"
              >${icon("plus", "size-3.5")}<span>新建项目</span></button>
            </div>`
          : `<div class="divide-y divide-border">
              ${projects
                .map((p) => {
                  const pct = store.progressPct(p);
                  const open = store.openCount(p);
                  const targetStep = nextResumeStep(p);
                  return `
                  <article class="px-6 py-5 sm:px-10 hover:bg-muted/25 transition-colors">
                    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div class="space-y-2.5 min-w-0 flex-1">
                        <div class="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            hx-get="/hx/workbench/${p.id}/${targetStep}"
                            hx-target="#main-view"
                            hx-swap="innerHTML"
                            class="text-base font-semibold text-foreground hover:text-primary transition-colors text-left cursor-pointer"
                          >${escapeHtml(p.name)}</button>
                          <span class="badge" data-variant="secondary">${SCENARIO_META[p.scenario].short}</span>
                          <span class="badge" data-variant="outline">${MARKET_META[p.market].short}</span>
                          <span class="text-xs text-muted-foreground">${escapeHtml(p.updatedAt)}</span>
                        </div>
                        ${renderStepPills(p)}
                      </div>

                      <div class="flex flex-wrap items-center justify-between gap-4 lg:justify-end shrink-0">
                        <div class="flex items-center gap-2.5 w-32">
                          <div class="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                            <div class="h-full rounded-full bg-primary transition-all" style="width:${pct}%"></div>
                          </div>
                          <span class="text-xs font-mono tabular-nums text-muted-foreground w-8 text-right">${pct}%</span>
                        </div>

                        <span class="badge" data-variant="${open === 0 ? "secondary" : "outline"}">
                          ${open === 0 ? "可导出" : `待处理 ${open}`}
                        </span>

                        <div class="flex items-center gap-1.5">
                          <button
                            type="button"
                            hx-get="/hx/workbench/${p.id}/${targetStep}"
                            hx-target="#main-view"
                            hx-swap="innerHTML"
                            class="btn"
                            data-variant="outline"
                            data-size="sm"
                          >
                            <span>进入工作台</span>
                            ${icon("arrowRight", "size-3.5")}
                          </button>
                          <button
                            type="button"
                            hx-post="/hx/projects/${p.id}/delete"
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
                    </div>
                  </article>`;
                })
                .join("")}
            </div>`
      }
    </div>
  `;
}

// Backwards-compatible alias for any callers
export const renderHome = () => renderProjectsPage("all");
