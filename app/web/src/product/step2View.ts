import type { ProjectData } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml as esc } from "../views/home";
import { zhihuSearchUrl } from "./evidence";
import { normalizeProductInsights } from "./insights";

const target = 'hx-target="#main-view" hx-swap="innerHTML"';
const labels = { live: "知乎实检", cache: "本地缓存", seed: "知乎检索", ai_inferred: "AI 语境推断", custom: "自定义术语" };

export function renderProductInsightsStep(p: ProjectData): string {
  const base = "/hx/workbench/" + esc(p.id) + "/insights";
  const items = normalizeProductInsights(p.insights);
  return `
    <section class="space-y-4">
      <header class="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-lg font-semibold">知乎语境转译规则</h2>
          <span class="text-sm font-medium tabular-nums text-muted-foreground">已启用 ${items.filter((rule) => rule.enabled).length}/${items.length}</span>
        </div>
        <button type="button" id="zhihu-consensus-btn" class="btn h-8 border-primary/25 bg-secondary text-secondary-foreground"
          data-variant="outline" data-size="sm" onclick="window.zbRunZhihuConsensus?.('${esc(p.id)}')">
          ${icon("sparkles", "size-3.5")} 硅基流动 × 知乎实时深析
        </button>
      </header>
      ${p.zhihuConsensusSummary ? `<aside class="rounded-xl border border-primary/25 bg-secondary/45 px-4 py-3 text-xs space-y-1">
        <p class="font-semibold text-secondary-foreground">知乎社区跨文化共识</p>
        <p class="text-foreground leading-relaxed">${esc(p.zhihuConsensusSummary)}</p>
      </aside>` : ""}
      ${items.map((rule) => {
        const path = base + "/" + encodeURIComponent(rule.id);
        const url = rule.zhihuUrl && /^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(rule.zhihuUrl)
          ? rule.zhihuUrl : zhihuSearchUrl(rule.term + " 出海 英文");
        const source = rule.sourceMode ?? "seed";
        return `<article class="surface-card space-y-2.5 rounded-xl px-4 py-3" data-source-mode="${source}">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex min-w-0 flex-wrap items-center gap-2">
              <h3 class="break-words text-base font-semibold">${esc(rule.term)}</h3>
              <span class="badge" data-variant="${rule.enabled ? "secondary" : "outline"}">${rule.enabled ? "已启用" : "已停用"}</span>
              <span class="badge text-muted-foreground" data-variant="outline">${labels[source]}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" hx-post="${path}/toggle" ${target} class="btn" data-variant="outline" data-size="xs">${rule.enabled ? "停用" : "启用"}</button>
              <button type="button" hx-post="${path}/delete" ${target} class="btn" data-variant="ghost" data-size="icon-xs"
                aria-label="删除 ${esc(rule.term)}">${icon("trash", "size-4")}</button>
            </div>
          </div>
          <div class="grid gap-2 sm:grid-cols-2">
            <div class="min-w-0 rounded-lg border border-transparent bg-muted px-3 py-2">
              <span class="text-xs font-medium text-muted-foreground">常见直译</span>
              <p class="break-words text-sm text-muted-foreground line-through">${esc(rule.literal)}</p>
            </div>
            <div class="min-w-0 rounded-lg border border-primary/25 bg-secondary/50 px-3 py-2">
              <span class="text-xs font-semibold text-secondary-foreground">本地化表达</span>
              <p class="break-words text-sm font-semibold">${esc(rule.localized)}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs">
            <p class="min-w-0 break-words text-muted-foreground">原因 · ${esc(rule.reason)}${rule.factRef ? " · " + esc(rule.factRef) : ""}</p>
            <a class="font-medium text-primary hover:underline" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
              ${source === "cache" || source === "live" ? "查看知乎词条" : "知乎站内检索"} ↗
            </a>
          </div>
        </article>`;
      }).join("") || '<p class="surface-card rounded-xl p-4 text-sm text-muted-foreground">补充产品资料后可提取术语，也可以手动添加规则。</p>'}
      <form class="surface-card space-y-2.5 rounded-xl p-3.5" hx-post="${base}/add" ${target}>
        <h3 class="text-sm font-semibold">新增自定义转译规则</h3>
        <div class="grid items-end gap-3 sm:grid-cols-[1fr_1.1fr_1.35fr_auto]">
          <label class="min-w-0 space-y-1 text-xs font-medium">中文术语
            <input name="term" required maxlength="100" class="input h-8 w-full" placeholder="例如：高刷屏" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-medium">常见直译
            <input name="literal" maxlength="300" class="input h-8 w-full" placeholder="例如：High refresh rate screen" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-medium">本地化表达
            <input name="localized" required maxlength="400" class="input h-8 w-full" placeholder="例如：High-refresh display" />
          </label>
          <button class="btn" data-variant="outline" data-size="sm" type="submit">添加规则</button>
        </div>
      </form>
    </section>`;
}

