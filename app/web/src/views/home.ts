import { MARKET_META, SCENARIO_META, store, type ProjectData, type ScenarioKey } from "../mock/store";
import { icon } from "../ui/icons";

const SAMPLES = [
  {
    idx: 0,
    tag: "广告与海报",
    term: "全天候医疗级心电预警 · 吊打大牌",
    bad: "24/7 medical-grade cardiac alert · beats luxury brands",
    good: "Continuous daily wellness insights on a custom 6-layer PCB.",
    why: "拦截无 FDA 认证的医疗级宣称与绝对化对比，输出合规英文海报与广告文案。",
  },
  {
    idx: 1,
    tag: "AI 短剧",
    term: "还不快给老爷跪下磕头认错",
    bad: "Kneel down and kowtow to the master to admit your mistake",
    good: "Drop the act and sign the settlement now.",
    why: "规避北美短剧观众反感的下跪羞辱桥段，转为法律与信托博弈并符合 CPS 语速。",
  },
];

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderSampleBox(idx = 0): string {
  const s = SAMPLES[idx % SAMPLES.length];
  return `
    <div id="live-sample" class="surface-card rounded-xl p-5 space-y-4">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span class="badge shrink-0" data-variant="secondary">${s.tag}</span>
          <span class="text-sm font-semibold text-foreground truncate">${escapeHtml(s.term)}</span>
        </div>
        <div class="inline-flex items-center rounded-md bg-muted p-0.5 shrink-0" role="tablist" aria-label="切换场景示例">
          ${SAMPLES.map(
            (item) => `
            <button
              type="button"
              hx-get="/hx/home/sample/${item.idx}"
              hx-target="#live-sample"
              hx-swap="outerHTML"
              class="px-2.5 py-0.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                item.idx === s.idx ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }"
            >${item.tag}</button>`
          ).join("")}
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="rounded-lg bg-muted/70 px-3.5 py-2.5">
          <div class="text-[11px] text-muted-foreground mb-0.5">直译 / 违规风险</div>
          <div class="text-[13px] text-muted-foreground line-through decoration-muted-foreground/60">${escapeHtml(s.bad)}</div>
        </div>
        <div class="rounded-lg border border-primary/25 bg-secondary/50 px-3.5 py-2.5">
          <div class="text-[11px] font-medium text-primary mb-0.5">知乎语境 + 合规成品</div>
          <div class="text-sm font-medium text-foreground">${escapeHtml(s.good)}</div>
        </div>
      </div>

      <p class="text-xs text-muted-foreground leading-relaxed">${escapeHtml(s.why)}</p>
    </div>
  `;
}

export function renderProjectList(filter: "all" | ScenarioKey = "all"): string {
  const projects = store.list(filter);

  const renderStatus = (p: ProjectData) => {
    const open = store.openCount(p);
    if (open === 0) return `<span class="badge" data-variant="secondary">可导出</span>`;
    return `<span class="badge" data-variant="outline">待处理 ${open} 项</span>`;
  };

  return `
    <section id="project-board" class="space-y-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3">
          <h2 class="text-base font-semibold tracking-tight text-foreground">项目看板</h2>
          <span class="text-xs text-muted-foreground">${projects.length} 个项目</span>
          <button
            type="button"
            hx-post="/hx/projects/reset"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer"
            title="恢复默认示例项目"
          >重置示例</button>
        </div>
        <div class="inline-flex items-center rounded-md bg-muted p-0.5 self-start">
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
              hx-get="/hx/home/projects?filter=${key}"
              hx-target="#project-board"
              hx-swap="outerHTML"
              class="px-3 py-1 text-xs font-medium rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
                filter === key ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }"
            >${label}</button>`
            )
            .join("")}
        </div>
      </div>

      ${
        projects.length === 0
          ? `<div class="surface-card rounded-xl py-12 text-center">
              <p class="text-sm text-muted-foreground">当前分类下暂无项目，点击右上角「新建项目」开始。</p>
            </div>`
          : `
        <div class="hidden md:block surface-card overflow-hidden rounded-xl">
          <table class="table w-full text-left">
            <thead>
              <tr class="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <th class="py-3 pl-5 font-medium">项目名称</th>
                <th class="py-3 px-4 font-medium">项目类型</th>
                <th class="py-3 px-4 font-medium">目标市场</th>
                <th class="py-3 px-4 font-medium w-36">完成进度</th>
                <th class="py-3 px-4 font-medium">状态</th>
                <th class="py-3 pr-5 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border text-sm">
              ${projects
                .map((p) => {
                  const pct = store.progressPct(p);
                  return `
                  <tr class="hover:bg-muted/30 transition-colors">
                    <td class="py-3.5 pl-5">
                      <div class="font-medium text-foreground">${escapeHtml(p.name)}</div>
                      <div class="text-xs text-muted-foreground mt-0.5">${escapeHtml(p.channel)} · ${escapeHtml(p.updatedAt)}</div>
                    </td>
                    <td class="py-3.5 px-4"><span class="badge" data-variant="secondary">${SCENARIO_META[p.scenario].short}</span></td>
                    <td class="py-3.5 px-4 text-muted-foreground">${MARKET_META[p.market].short}</td>
                    <td class="py-3.5 px-4">
                      <div class="flex items-center gap-2">
                        <div class="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                          <div class="h-full rounded-full bg-primary transition-all" style="width:${pct}%"></div>
                        </div>
                        <span class="text-xs tabular-nums text-muted-foreground w-8 text-right">${pct}%</span>
                      </div>
                    </td>
                    <td class="py-3.5 px-4">${renderStatus(p)}</td>
                    <td class="py-3.5 pr-5 text-right">
                      <div class="inline-flex items-center gap-1">
                        <button
                          type="button"
                          hx-get="/hx/workbench/${p.id}/${p.facts.some((f) => f.status === "pending") ? "materials" : "content"}"
                          hx-target="#main-view"
                          hx-swap="innerHTML"
                          class="btn"
                          data-variant="ghost"
                          data-size="sm"
                        >
                          <span class="text-primary">进入工作台</span>
                          ${icon("arrowRight", "size-3.5 text-primary")}
                        </button>
                        <button
                          type="button"
                          hx-post="/hx/projects/${p.id}/delete"
                          hx-target="#main-view"
                          hx-swap="innerHTML"
                          class="btn text-muted-foreground hover:text-destructive"
                          data-variant="ghost"
                          data-size="icon-xs"
                          title="删除项目"
                          aria-label="删除项目"
                        >${icon("trash", "size-3.5")}</button>
                      </div>
                    </td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="grid gap-3 md:hidden">
          ${projects
            .map((p) => {
              const pct = store.progressPct(p);
              return `
              <div class="surface-card rounded-xl p-4 space-y-3">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="font-medium text-foreground text-sm">${escapeHtml(p.name)}</span>
                      <span class="badge" data-variant="secondary">${SCENARIO_META[p.scenario].short}</span>
                    </div>
                    <div class="text-xs text-muted-foreground mt-1">${MARKET_META[p.market].short} · ${escapeHtml(p.updatedAt)}</div>
                  </div>
                  ${renderStatus(p)}
                </div>
                <div class="flex items-center gap-2.5">
                  <div class="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                    <div class="h-full rounded-full bg-primary" style="width:${pct}%"></div>
                  </div>
                  <span class="text-xs tabular-nums text-muted-foreground">${pct}%</span>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    hx-get="/hx/workbench/${p.id}/content"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn flex-1 justify-center"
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
                    data-variant="outline"
                    data-size="icon-sm"
                    aria-label="删除项目"
                  >${icon("trash", "size-3.5")}</button>
                </div>
              </div>`;
            })
            .join("")}
        </div>
      `
      }
    </section>
  `;
}

export function renderHome(): string {
  const steps = [
    { key: "materials", num: "01", title: "导入资料/字幕", desc: "支持多文件解析与一键确认" },
    { key: "insights", num: "02", title: "知乎语境转译", desc: "重构黑话并附知乎原回答" },
    { key: "review", num: "03", title: "法规与礼节排查", desc: "调用知乎检索拦截高风险文案" },
    { key: "content", num: "04", title: "文案海报 / SRT", desc: "基于合规结果生成成品导出" },
  ] as const;

  return `
    <div class="space-y-10">
      <section class="grid gap-8 lg:grid-cols-12 lg:items-center pt-2 sm:pt-4">
        <div class="lg:col-span-7 space-y-5">
          <div class="inline-flex items-center gap-2 text-xs font-medium text-primary">
            <span class="h-px w-5 bg-primary"></span>
            <span>产品广告海报 · AI 短剧字幕</span>
          </div>
          <h1 class="text-3xl sm:text-[40px] font-semibold tracking-[-0.025em] text-foreground leading-[1.15]">
            中文素材一键出海，<br class="hidden sm:inline" />生成<span class="text-primary">合规海报与短剧字幕</span>
          </h1>
          <p class="text-[15px] text-muted-foreground leading-relaxed max-w-xl">
            上传产品资料或短剧 SRT 字幕，自动生成英文广告文案、可下载海报与双语时间轴字幕，并按目标国家排查广告法与礼节习俗。
          </p>
          <div class="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              hx-get="/hx/modal/new-project?scenario=product"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn"
              data-variant="primary"
              data-size="lg"
            >
              ${icon("plus", "size-4")}
              <span>新建产品广告与海报</span>
            </button>
            <button
              type="button"
              hx-get="/hx/modal/new-project?scenario=drama"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn"
              data-variant="outline"
              data-size="lg"
            >
              ${icon("plus", "size-4")}
              <span>新建 AI 短剧字幕</span>
            </button>
          </div>
        </div>

        <div class="lg:col-span-5">
          ${renderSampleBox(0)}
        </div>
      </section>

      <section aria-label="四步转译架构" class="border-y border-border py-5">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-border">
          ${steps
            .map(
              (s, i) => `
            <button
              type="button"
              hx-get="/hx/workbench/pulsering-x1/${s.key}"
              hx-target="#main-view"
              hx-swap="innerHTML"
              class="group flex flex-col items-start gap-1 text-left cursor-pointer ${i > 0 ? "lg:pl-6" : ""} lg:pr-6"
            >
              <div class="flex items-center gap-2">
                <span class="text-xs font-mono font-semibold text-primary">${s.num}</span>
                <span class="text-sm font-medium text-foreground group-hover:text-primary transition-colors">${s.title}</span>
              </div>
              <span class="text-xs text-muted-foreground">${s.desc}</span>
            </button>`
            )
            .join("")}
        </div>
      </section>

      ${renderProjectList("all")}
    </div>
  `;
}
