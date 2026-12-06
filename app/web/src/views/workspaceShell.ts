import { renderZhihuAuthChip } from "../zhihu/auth";
import { getBackendCapabilities } from "../engine/llm";
import { MARKET_META, SCENARIO_META, store, type ProjectData, type ScenarioKey, type StepKey } from "../mock/store";
import { isFactPending } from "../product/facts";
import { escapeHtml } from "../ui/html";
import { icon, themeIcon } from "../ui/icons";

const SCENARIOS = ["product", "drama"] as const;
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
        const route = `workbench/${p.id}/${nextResumeStep(p)}`;
        const open = store.openCount(p);
        const name = escapeHtml(p.name);
        const short = escapeHtml(p.name.replace(/^[《「『]/, "").slice(0, 2));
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

function engineStatusCard(): string {
  const caps = getBackendCapabilities();
  const text = caps.siliconflowConfigured;
  const poster = caps.arkPosterConfigured;
  const short = (model: string) => escapeHtml(model.split("/").pop() || model);
  const ready = text || poster;
  const detail = [text ? short(caps.siliconflowModel) : "", poster ? "Seedream" : ""].filter(Boolean).join(" · ") || "后端未配置模型 Key";
  return `
    <div role="status" title="模型由后端统一配置：文本推理${text ? "已就绪" : "未配置"} · 商业海报${poster ? "已就绪" : "未配置"}"
      class="zb-engine-card flex min-h-11 w-full items-center gap-2.5 px-3 py-2 text-left">
      <span class="zb-live-dot" style="--dot:${ready ? "#4ade80" : "#fbbf24"}" aria-hidden="true"></span>
      <span data-sidebar-label class="min-w-0 flex-1">
        <span class="block text-[12px] font-bold ${ready ? "text-[#86efac]" : "text-[#fcd34d]"}">${ready ? "AI 已就绪" : "本地规则引擎"}</span>
        <span class="block truncate font-mono text-[10.5px] text-[#9db5d8]">${detail}</span>
        <span class="mt-0.5 flex items-center gap-1 truncate text-[10.5px] ${caps.zhihuLive ? "text-[#86efac]" : "text-[#9db5d8]"}">
          <span class="zb-live-dot" style="--dot:${caps.zhihuLive ? "#4ade80" : "#64748b"}" aria-hidden="true"></span>
          ${caps.zhihuLive ? `知乎开放平台在线${typeof caps.zhihuSearchLeft === "number" && caps.zhihuSearchLeft >= 0 ? ` · 余量 ${caps.zhihuSearchLeft}` : ""}` : "知乎实时检索未启用"}
        </span>
      </span>
    </div>`;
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
  { activeNav?: never; activeProjectId: string; step: StepKey }
)): string {
  const overview = opts.activeNav === "projects";
  const route = overview ? "projects" : `workbench/${opts.activeProjectId}/${opts.step}`;
  const projects = store.visible();

  return `
    <div data-workspace-shell data-view-route="${route}" class="flex h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden bg-background">
      <div data-workspace-drawer-close class="workspace-backdrop fixed inset-0 z-30 bg-[#030a18]/55 backdrop-blur-[2px]" aria-hidden="true"></div>
      <aside id="workspace-sidebar" class="workspace-sidebar flex h-full w-60 shrink-0 flex-col" aria-label="工作台侧边栏">
        <div class="workspace-sidebar-heading flex min-h-16 shrink-0 items-center justify-between gap-1 px-3">
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="ZHIHU BRIDGE · 项目总览" aria-label="ZHIHU BRIDGE · 项目总览"
            class="flex min-w-0 items-center gap-2.5 rounded-lg text-white">
            <span class="zb-brand-mark flex size-8 shrink-0 items-center justify-center rounded-[9px] text-sm font-extrabold text-white">知</span>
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
          <button type="button" hx-get="/hx/modal/new-project" hx-target="#modal-root" class="btn zb-btn-glow w-full" data-size="sm"
            title="新建出海项目" aria-label="新建出海项目">${icon("plus")}<span data-sidebar-label>新建出海项目</span></button>
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="项目总览" aria-label="项目总览" ${overview ? 'aria-current="page"' : ""}
            class="${NAV_ITEM}">
            ${icon("layers")}<span data-sidebar-label>项目总览</span>
          </a>
        </div>

        <nav id="workspace-projects" class="min-h-0 flex-1 space-y-5 overflow-y-auto border-t border-white/10 px-3 py-4" aria-label="项目库">
          ${SCENARIOS.map((scenario) => projectGroup(scenario, projects.filter((p) => p.scenario === scenario), opts.activeProjectId)).join("")}
        </nav>

        <div class="flex shrink-0 flex-col gap-1 border-t border-white/10 p-3">
          ${engineStatusCard()}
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
