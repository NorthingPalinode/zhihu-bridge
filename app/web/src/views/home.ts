import { MARKET_META, SCENARIO_META, store, type ProjectData, type ScenarioKey, type StepKey } from "../mock/store";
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

  const header = `
    <div class="mx-auto flex min-h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
      ${workspaceMenuButton()}
      <h1 class="text-lg font-semibold tracking-tight">工作台 · 项目总览</h1>
    </div>`;

  const body = `
    <div id="project-board" class="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-7">
      <section class="grid gap-3 sm:grid-cols-2" aria-label="快速启动">
        ${[
          ["product", "新建产品广告海报", "核验产品资料，生成合规的海外广告文案与海报。", "file"],
          ["drama", "新建 AI 短剧字幕", "转译剧情与台词，交付双语字幕。", "layers"],
        ].map(([scenario, title, description, glyph]) => `
          <button type="button" hx-get="/hx/modal/new-project?scenario=${scenario}" hx-target="#modal-root"
            aria-labelledby="quick-start-${scenario}" aria-describedby="quick-start-${scenario}-description"
            class="surface-card group flex min-w-0 cursor-pointer items-start gap-3 rounded-xl p-4 text-left transition-colors hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-ring">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">${icon(glyph)}</span>
            <span class="min-w-0 flex-1">
              <span id="quick-start-${scenario}" class="block text-sm font-semibold">${title}</span>
              <span id="quick-start-${scenario}-description" class="mt-1 block text-xs leading-relaxed text-muted-foreground">${description}</span>
            </span>
            ${icon("plus", "mt-0.5 size-4 text-muted-foreground group-hover:text-primary")}
          </button>`).join("")}
      </section>

      <!-- Filter Bar -->
      <section class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex items-center rounded-lg bg-muted p-0.5">
          ${(
            [
              ["all", "全部"],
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
              aria-pressed="${filter === key}"
              class="px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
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

      <!-- Project list -->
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
          : `<div class="space-y-2.5">
              ${projects
                .map((p) => {
                  const pct = store.progressPct(p);
                  const open = store.openCount(p);
                  const targetStep = nextResumeStep(p);
                  return `
                  <article class="surface-card rounded-xl p-4 transition-colors hover:bg-muted/25">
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
  return renderWorkspaceShell({ activeNav: "projects", header, body });
}

// Backwards-compatible alias for any callers
export const renderHome = () => renderProjectsPage("all");
