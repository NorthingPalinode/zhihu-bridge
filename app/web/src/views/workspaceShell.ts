import { GATE, stepRoute } from "../drama/remake/project";
import { renderZhihuAuthChip } from "../zhihu/auth";
import { MARKET_META, SCENARIO_META, store, type ProjectData, type ScenarioKey, type StepKey } from "../mock/store";
import { isFactPending } from "../product/facts";
import { escapeHtml } from "../ui/html";
import { icon, themeIcon } from "../ui/icons";
import { renderRuntimeModeButton } from "./modals";

const SCENARIOS = ["drama", "product"] as const;
const NAV_ITEM = "zb-nav-item flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] transition-colors";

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
      <h2 data-sidebar-label class="zb-sidebar-group px-2.5 pb-1">${label}</h2>
      ${projects.map((p) => {
        const active = p.id === activeProjectId;
        const route = `workbench/${p.id}/${stepRoute(p,nextResumeStep(p))}`;
        const open = store.openCount(p);
        const name = escapeHtml(p.name);
        const short = p.id===GATE?"认亲":escapeHtml(p.name.replace(/^[《「『]/, "").slice(0, 2));
        const details = `${name} · ${p.market}${open ? ` · 待处理 ${open}` : ""}`;
        return `
          <a href="#/${route}" hx-get="/hx/${route}" hx-target="#main-view"
            title="${details}" aria-label="${details}" ${active ? 'aria-current="page"' : ""}
            class="${NAV_ITEM}">
            <span data-sidebar-abbr aria-hidden="true" class="shrink-0 text-xs font-semibold">${short}</span>
            <span data-sidebar-label class="min-w-0 flex-1 truncate">${name}</span>
            <span data-sidebar-label title="${MARKET_META[p.market].label}" class="shrink-0 rounded-md bg-white/8 px-1.5 font-mono text-[10px] leading-5 text-[#a9c4ea]">${p.market}</span>
            ${open ? `<span data-sidebar-label class="shrink-0 rounded-md bg-[#d97706]/25 px-1.5 font-mono text-[10px] leading-5 tabular-nums text-[#fcd34d]">${open}</span>` : ""}
          </a>`;
      }).join("") || '<p data-sidebar-label class="px-2.5 py-1 text-xs text-[#9db5d8]">暂无项目</p>'}
    </section>`;
}

interface WorkspaceShellOptions {
  header: string;
  body: string;
  /** Pinned to the bottom of the content column (sticky); the body should grow (flex-1) so it rests at the bottom on short pages. */
  footer?: string;
  rightPanel?: string;
  rightPanelLabel?: string;
}

export function renderWorkspaceShell(opts: WorkspaceShellOptions & (
  { activeNav: "projects"; activeProjectId?: never; step?: never } |
  { activeNav?: never; activeProjectId: string; step: StepKey | "remake" | "retell" | "films" }
)): string {
  const overview = opts.activeNav === "projects";
  const route = overview ? "projects" : `workbench/${opts.activeProjectId}/${opts.step}`;
  const projects = store.visible().sort((a,b)=>Number(a.isDemo??false)-Number(b.isDemo??false)||Number(b.id===GATE)-Number(a.id===GATE));

  return `
    <div data-workspace-shell data-view-route="${route}" class="flex h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden bg-background">
      <div data-workspace-drawer-close class="workspace-backdrop fixed inset-0 z-30 bg-[#030a18]/55 backdrop-blur-[2px]" aria-hidden="true"></div>
      <aside id="workspace-sidebar" class="workspace-sidebar flex h-full w-60 shrink-0 flex-col" aria-label="工作台侧边栏">
        <div class="workspace-sidebar-heading flex min-h-16 shrink-0 items-center justify-between gap-1 px-3">
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="ZHIHU BRIDGE · 项目总览" aria-label="ZHIHU BRIDGE · 项目总览"
            class="flex min-w-0 items-center gap-2.5 rounded-lg text-white">
            <img src="/assets/zhihu-bridge-mark.png" alt="" width="32" height="32" class="zb-brand-mark size-8" />
            <span data-sidebar-label class="min-w-0 leading-tight">
              <span class="block whitespace-nowrap text-[13px] font-extrabold tracking-tight">ZHIHU BRIDGE</span>
              <span class="zb-sidebar-group block whitespace-nowrap normal-case tracking-[0.06em]">出海认知转译舱</span>
            </span>
          </a>
          <button type="button" data-workspace-collapse class="btn hidden text-[#9db5d8] lg:inline-flex" data-variant="ghost" data-size="icon-sm"
            aria-expanded="true" aria-controls="workspace-sidebar" aria-label="折叠侧边栏" title="折叠侧边栏">${icon("panelLeft")}</button>
          <button type="button" data-workspace-drawer-close class="btn text-[#9db5d8] lg:hidden" data-variant="ghost" data-size="icon-sm"
            aria-label="关闭项目菜单">${icon("x")}</button>
        </div>

        <div class="space-y-1.5 px-3 pb-3">
          <button type="button" hx-get="/hx/modal/new-project" hx-target="#modal-root" class="btn zb-btn-glow w-full justify-center" data-size="sm"
            title="新建出海项目" aria-label="新建出海项目">${icon("plus")}<span data-sidebar-label>新建出海项目</span></button>
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="项目总览" aria-label="项目总览" ${overview ? 'aria-current="page"' : ""}
            class="${NAV_ITEM} w-full justify-center">
            ${icon("layers")}<span data-sidebar-label>项目总览</span>
          </a>
        </div>

        <nav id="workspace-projects" class="min-h-0 flex-1 space-y-5 overflow-y-auto border-t border-white/10 px-3 py-4" aria-label="项目库">
          ${SCENARIOS.map((scenario) => projectGroup(scenario, projects.filter((p) => p.scenario === scenario), opts.activeProjectId)).join("")}
        </nav>

        <div class="flex shrink-0 flex-col gap-1 border-t border-white/10 p-3">
          ${renderRuntimeModeButton("sidebar")}
          ${renderZhihuAuthChip("sidebar")}
          <button type="button" data-theme-toggle class="btn justify-start text-[#c4d7f2]" data-variant="ghost" data-size="sm"
            aria-label="切换深浅色模式" title="切换深浅色模式">${themeIcon()}<span data-sidebar-label>深浅色切换</span></button>
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view" class="btn justify-start text-[#c4d7f2]" data-variant="ghost" data-size="sm"
            aria-label="返回产品主页" title="返回产品主页">${icon("arrowLeft")}<span data-sidebar-label>返回产品主页</span></a>
        </div>
      </aside>

      <div data-workspace-main class="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header data-workspace-header class="zb-header relative z-10 shrink-0">
          ${opts.header}
        </header>
        <div class="flex min-h-0 flex-1 overflow-hidden">
          <div id="workspace-scroll" role="region" aria-label="工作台内容" tabindex="0" class="zb-canvas min-w-0 flex-1 overflow-y-auto overscroll-contain${opts.footer ? " flex flex-col" : ""}">
            ${opts.body}${opts.footer ?? ""}
          </div>
          ${opts.rightPanel ? `
            <div data-right-panel-backdrop class="workspace-right-backdrop fixed inset-0 z-30 bg-[#030a18]/55 backdrop-blur-[2px]" aria-hidden="true"></div>
            <aside id="workspace-right-panel" aria-label="${escapeHtml(opts.rightPanelLabel ?? "海报实时预览")}" class="workspace-right-panel zb-stage min-h-0 w-[430px] shrink-0 flex-col border-l border-border">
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
