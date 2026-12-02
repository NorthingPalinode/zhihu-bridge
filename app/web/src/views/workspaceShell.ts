import { MARKET_META, SCENARIO_META, store, type ProjectData, type ScenarioKey, type StepKey } from "../mock/store";
import { isFactPending } from "../product/facts";
import { escapeHtml } from "../ui/html";
import { icon, themeIcon } from "../ui/icons";

const SCENARIOS = ["product", "drama"] as const;
const NAV_ITEM = "flex min-h-9 items-center gap-2 rounded-md px-2.5 text-sm transition-colors";

export function nextResumeStep(p: ProjectData): StepKey {
  if (p.facts.some((fact) => p.scenario === "product" ? isFactPending(fact) : fact.status === "pending")) return "materials";
  if (!store.isStepUnlocked(p, "insights")) return "materials";
  if (!store.isStepUnlocked(p, "review")) return "insights";
  if (!store.isStepUnlocked(p, "content")) return "review";
  return "content";
}

function projectGroup(scenario: ScenarioKey, projects: ProjectData[], activeProjectId?: string): string {
  const label = SCENARIO_META[scenario].label;
  return `
    <section class="space-y-1" aria-label="${label}">
      <h2 data-sidebar-label class="px-2.5 text-xs font-medium text-muted-foreground">${label}</h2>
      ${projects.map((p) => {
        const active = p.id === activeProjectId;
        const route = `workbench/${p.id}/${nextResumeStep(p)}`;
        const open = store.openCount(p);
        const name = escapeHtml(p.name);
        const short = escapeHtml(p.name.replace(/^[《「『]/, "").slice(0, 2));
        const details = `${name} · ${p.market}${open ? ` · 待处理 ${open}` : ""}`;
        return `
          <a href="#/${route}" hx-get="/hx/${route}" hx-target="#main-view"
            title="${details}" aria-label="${details}" ${active ? 'aria-current="page"' : ""}
            class="${NAV_ITEM} ${active ? "bg-secondary text-secondary-foreground font-medium" : "text-foreground hover:bg-muted"}">
            <span data-sidebar-abbr aria-hidden="true" class="shrink-0 text-xs font-semibold">${short}</span>
            <span data-sidebar-label class="min-w-0 flex-1 truncate">${name}</span>
            <span data-sidebar-label title="${MARKET_META[p.market].label}" class="shrink-0 rounded border border-border px-1 text-[10px] font-mono">${p.market}</span>
            ${open ? `<span data-sidebar-label class="shrink-0 rounded bg-muted px-1 text-[10px] tabular-nums text-muted-foreground">${open}</span>` : ""}
          </a>`;
      }).join("") || '<p data-sidebar-label class="px-2.5 py-1 text-xs text-muted-foreground">暂无项目</p>'}
    </section>`;
}

interface WorkspaceShellOptions {
  header: string;
  body: string;
  rightPanel?: string;
}

export function renderWorkspaceShell(opts: WorkspaceShellOptions & (
  { activeNav: "projects"; activeProjectId?: never; step?: never } |
  { activeNav?: never; activeProjectId: string; step: StepKey }
)): string {
  const overview = opts.activeNav === "projects";
  const route = overview ? "projects" : `workbench/${opts.activeProjectId}/${opts.step}`;
  const projects = store.list();

  return `
    <div data-workspace-shell data-view-route="${route}" class="flex h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden bg-background">
      <div data-workspace-drawer-close class="workspace-backdrop fixed inset-0 z-30 bg-black/45" aria-hidden="true"></div>
      <aside id="workspace-sidebar" class="workspace-sidebar flex h-full w-60 shrink-0 flex-col border-r border-border bg-card" aria-label="工作台侧边栏">
        <div class="workspace-sidebar-heading flex min-h-16 shrink-0 items-center justify-between gap-1 px-3">
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="ZHIHU BRIDGE · 项目总览" aria-label="ZHIHU BRIDGE · 项目总览"
            class="flex min-w-0 items-center gap-2 rounded-md text-foreground hover:text-primary">
            <span class="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">知</span>
            <span data-sidebar-label class="whitespace-nowrap text-xs font-semibold tracking-tight">ZHIHU BRIDGE</span>
          </a>
          <button type="button" data-workspace-collapse class="btn hidden lg:inline-flex" data-variant="ghost" data-size="icon-sm"
            aria-expanded="true" aria-controls="workspace-sidebar" aria-label="折叠侧边栏" title="折叠侧边栏">${icon("panelLeft")}</button>
          <button type="button" data-workspace-drawer-close class="btn lg:hidden" data-variant="ghost" data-size="icon-sm"
            aria-label="关闭项目菜单">${icon("x")}</button>
        </div>

        <div class="space-y-2 px-3 pb-3">
          <button type="button" hx-get="/hx/modal/new-project" hx-target="#modal-root" class="btn w-full" data-size="sm"
            title="新建项目" aria-label="新建项目">${icon("plus")}<span data-sidebar-label>新建项目</span></button>
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="项目总览" aria-label="项目总览" ${overview ? 'aria-current="page"' : ""}
            class="${NAV_ITEM} ${overview ? "bg-secondary text-secondary-foreground font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground"}">
            ${icon("layers")}<span data-sidebar-label>项目总览</span>
          </a>
        </div>

        <nav id="workspace-projects" class="min-h-0 flex-1 space-y-4 overflow-y-auto border-t border-border px-3 py-3" aria-label="项目库">
          ${SCENARIOS.map((scenario) => projectGroup(scenario, projects.filter((p) => p.scenario === scenario), opts.activeProjectId)).join("")}
        </nav>

        <div class="flex shrink-0 flex-col gap-0.5 border-t border-border p-3">
          <button type="button" hx-get="/hx/modal/api-settings" hx-target="#modal-root"
            class="btn justify-start" data-variant="ghost" data-size="sm" aria-label="AI 引擎配置" title="AI 引擎配置">
            ${icon("sliders")}<span data-sidebar-label>AI 引擎配置</span>
          </button>
          <button type="button" data-theme-toggle class="btn justify-start" data-variant="ghost" data-size="sm"
            aria-label="切换深浅色模式" title="切换深浅色模式">${themeIcon()}<span data-sidebar-label>深浅色切换</span></button>
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view" class="btn justify-start" data-variant="ghost" data-size="sm"
            aria-label="返回产品主页" title="返回产品主页">${icon("arrowLeft")}<span data-sidebar-label>返回产品主页</span></a>
        </div>
      </aside>

      <div data-workspace-main class="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header data-workspace-header class="shrink-0 border-b border-border bg-background">
          ${opts.header}
        </header>
        <div class="flex min-h-0 flex-1 overflow-hidden">
          <div id="workspace-scroll" role="region" aria-label="工作台内容" tabindex="0" class="min-w-0 flex-1 overflow-y-auto overscroll-contain">
            ${opts.body}
          </div>
          ${opts.rightPanel ? `
            <div data-right-panel-backdrop class="workspace-right-backdrop fixed inset-0 z-30 bg-black/45" aria-hidden="true"></div>
            <aside id="workspace-right-panel" aria-label="海报实时预览" class="workspace-right-panel min-h-0 w-[430px] shrink-0 flex-col border-l border-border bg-card">
              ${opts.rightPanel}
            </aside>` : ""}
        </div>
      </div>
    </div>`;
}

export function workspaceMenuButton(): string {
  return `<button type="button" data-workspace-drawer-open class="btn lg:hidden" data-variant="ghost" data-size="icon-sm"
    aria-controls="workspace-sidebar" aria-expanded="false" aria-label="打开项目菜单">${icon("menu")}</button>`;
}
