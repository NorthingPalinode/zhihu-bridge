import type { FactItem, ProjectData, SourceFile } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml as esc } from "../views/home";
import { isSpecification } from "./facts";
import { PRODUCT_FILE_ACCEPT } from "./fileParser";

const target = 'hx-target="#main-view" hx-swap="innerHTML"';
const outline = 'class="btn" data-variant="outline" data-size="xs"';

function renderSource(base: string, source: SourceFile): string {
  const unreadable = Boolean(source.status && source.status !== "parsed");
  return `
    <div class="py-3 first:pt-0 last:pb-0">
      <div class="flex items-center gap-3">
        <span class="badge size-9 shrink-0 justify-center rounded-md ${unreadable ? "border-destructive/40 text-destructive" : "bg-secondary text-secondary-foreground"}" data-variant="outline">${esc(source.type)}</span>
        <div class="min-w-0 flex-1">
          <div class="break-words text-sm font-medium" title="${esc(source.name)}">${esc(source.name)}</div>
          <div class="text-xs text-muted-foreground">${esc(source.type)} · ${esc(source.size)} ·
            <span class="${unreadable ? "text-destructive" : ""}">${unreadable ? "无法读出文字" : "已解析"}</span>
          </div>
        </div>
      </div>
      ${source.note && !unreadable ? `<p class="mt-1.5 text-xs text-muted-foreground">${esc(source.note)}</p>` : ""}
      ${unreadable ? `
        <details class="mt-1.5 text-xs">
          <summary class="w-fit cursor-pointer rounded border border-border px-2 py-1 font-medium text-primary">粘贴补录</summary>
          ${source.note ? `<p class="mt-1.5 text-muted-foreground">${esc(source.note)}</p>` : ""}
          <form hx-post="${base}/sources/${encodeURIComponent(source.id)}/paste" ${target} class="mt-2 space-y-2">
            <textarea class="textarea w-full" name="text" rows="4" maxlength="200000" required aria-label="补录 ${esc(source.name)} 正文" placeholder="粘贴文件正文"></textarea>
            <button type="submit" ${outline}>保存补录</button>
          </form>
        </details>` : ""}
    </div>`;
}

function renderConflict(base: string, fact: FactItem): string {
  const url = `${base}/facts/${encodeURIComponent(fact.id)}/decide`;
  return `
    <div class="space-y-2">
      <h4 class="text-sm font-semibold">${esc(fact.label)}</h4>
      <div class="flex flex-wrap gap-2">
        ${(fact.options ?? []).map((option) => {
          const selected = fact.selectedOption === option.id;
          return `<form hx-post="${url}" ${target} class="min-w-36 flex-1">
            <input type="hidden" name="optionId" value="${esc(option.id)}">
            <button type="submit" aria-pressed="${selected}" title="${esc(option.value || option.label)}" class="flex h-full w-full cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm hover:border-primary focus-visible:outline-2 focus-visible:outline-primary
              ${selected ? "border-primary bg-secondary/50" : "border-border"}">
              <span aria-hidden="true" class="mt-1 size-3.5 shrink-0 rounded-full border ${selected ? "border-4 border-primary" : "border-muted-foreground/60"}"></span>
              <span class="min-w-0 break-words">
                <span class="block font-medium">${esc(option.label)}${option.recommended ? ' <span class="text-secondary-foreground">· 推荐</span>' : ""}</span>
                ${option.value && option.value !== option.label && option.label === "照实写计划中" ? `<span class="block text-xs">${esc(option.value)}</span>` : ""}
                ${option.source && option.value ? `<span class="block text-xs text-muted-foreground">${esc(option.source)}</span>` : ""}
              </span>
            </button>
          </form>`;
        }).join("")}
        <details class="min-w-16 rounded-lg border p-2 text-xs ${fact.selectedOption === "custom" ? "border-primary bg-secondary/50" : "border-border"}">
          <summary class="cursor-pointer font-medium">${fact.selectedOption === "custom" ? "已自填" : "自填"}</summary>
          ${fact.selectedOption === "custom" && fact.customValue ? `<p class="mt-1 max-w-48 break-words">${esc(fact.customValue)}</p>` : ""}
          <form hx-post="${url}" ${target} class="mt-2 flex flex-wrap gap-2">
            <input type="hidden" name="optionId" value="custom">
            <input type="text" class="input min-w-0 max-w-48" aria-label="自填 ${esc(fact.label)}" name="customValue" required maxlength="300" value="${esc(fact.customValue ?? "")}">
            <button type="submit" ${outline}>保存</button>
          </form>
        </details>
      </div>
    </div>`;
}

function renderSpecs(base: string, specs: FactItem[]): string {
  const confirmed = specs.filter((fact) => fact.status === "confirmed").length;
  return `
    <div class="surface-card rounded-xl px-3 py-3 sm:px-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-2">
        <h3 class="text-sm font-semibold">明确规格事实</h3>
        <div class="flex items-center gap-2 text-xs text-muted-foreground">
          <span>已确认 ${confirmed}/${specs.length}</span>
          <button type="button" hx-post="${base}/facts/confirm-all" ${target} ${outline} ${confirmed === specs.length ? "disabled" : ""}>一键全部确认</button>
        </div>
      </div>
      ${specs.length ? "" : '<p class="py-2 text-sm text-muted-foreground">上传规格资料或手动新增事实。</p>'}
      ${specs.map((fact) => {
        const url = `${base}/facts/${encodeURIComponent(fact.id)}`;
        return `
          <div class="flex items-start gap-2 border-t border-border py-1.5 text-sm">
            <div class="min-w-0 flex-1 break-words">
              <p><strong class="font-medium">${esc(fact.label)}：</strong>${esc(fact.value)}</p>
              ${fact.quote ? `<details class="text-xs text-muted-foreground">
                <summary class="cursor-pointer">${esc(fact.source)}</summary>
                <p class="mt-1 whitespace-pre-wrap">${esc(fact.quote)}</p>
              </details>` : `<p class="text-xs text-muted-foreground">${esc(fact.source)}</p>`}
            </div>
            <button type="button" hx-post="${url}/toggle" ${target} class="badge cursor-pointer"
              aria-label="${fact.status === "confirmed" ? "撤销确认" : "确认"} ${esc(fact.label)}"
              data-variant="${fact.status === "confirmed" ? "secondary" : "outline"}">${fact.status === "confirmed" ? "已确认" : "确认"}</button>
            <button type="button" hx-post="${url}/delete" ${target} class="btn text-muted-foreground" data-variant="ghost" data-size="icon-xs" aria-label="删除 ${esc(fact.label)}">${icon("trash", "size-3.5")}</button>
          </div>`;
      }).join("")}
      <form hx-post="${base}/facts/add" ${target} class="grid gap-2 border-t border-border pt-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <input name="label" type="text" required placeholder="事实名称" aria-label="事实名称" class="input w-full text-sm">
        <input name="value" type="text" required placeholder="可核验的规格或说明" aria-label="规格或说明" class="input w-full text-sm">
        <button type="submit" class="btn" data-variant="outline" data-size="sm">新增事实</button>
      </form>
    </div>`;
}

export function renderProductMaterialsStep(project: ProjectData): string {
  const base = "/hx/workbench/" + encodeURIComponent(project.id);
  const conflicts = project.facts.filter((fact) => fact.kind === "conflict");
  const unverified = project.facts.filter((fact) => fact.kind === "unverified_claim");
  const pending = conflicts.filter((fact) => !fact.selectedOption).length;
  return `
    <div class="grid gap-6 lg:grid-cols-12">
      <aside class="min-w-0 space-y-3 lg:col-span-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold">原始素材 · ${project.sources.length} 份</h2>
          <label class="btn cursor-pointer text-primary focus-within:outline-2 focus-within:outline-primary" data-variant="outline" data-size="xs">
            ${icon("plus", "size-3.5")} 追加文件
            <input type="file" class="sr-only" multiple accept="${PRODUCT_FILE_ACCEPT}" onchange="window.zbAppendProjectFiles?.('${encodeURIComponent(project.id)}', this)">
          </label>
        </div>
        <p class="text-xs text-muted-foreground">支持 .pdf、.docx、.md、.txt、.csv、.srt</p>
        <div class="surface-card divide-y divide-border rounded-xl p-3.5">
          ${project.sources.length ? project.sources.map((source) => renderSource(base, source)).join("") : '<p class="text-sm text-muted-foreground">添加产品规格、工程笔记或营销初稿。</p>'}
        </div>
      </aside>

      <section class="min-w-0 space-y-3 lg:col-span-8">
        <h2 class="text-base font-semibold">核心事实与设定核验</h2>
        ${conflicts.length ? `<div class="surface-card space-y-2.5 rounded-xl p-3 sm:p-3.5">
          <h3 class="text-sm font-semibold">待拍板冲突与计划项（${pending} 项）</h3>
          ${conflicts.map((fact) => renderConflict(base, fact)).join("")}
        </div>` : ""}
        ${renderSpecs(base, project.facts.filter(isSpecification))}
        ${unverified.length ? `<details class="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-xs">
          <summary class="cursor-pointer break-words font-medium">已隔离的无依据营销宣称（${unverified.length} 项，将在 03 排查拦截）<span class="font-normal text-muted-foreground"> · ${unverified.slice(0, 2).map((fact) => esc(fact.label.slice(0, 48))).join(" · ")}</span></summary>
          <ul class="mt-2 divide-y divide-border">
            ${unverified.map((fact) => `<li class="space-y-1 break-words py-2">
              <p class="font-medium">${esc(fact.label)}</p>
              <p class="text-muted-foreground">${esc(fact.source)} · ${esc(fact.why ?? "")}</p>
              ${fact.quote && fact.quote !== fact.label ? `<p class="text-muted-foreground">${esc(fact.quote)}</p>` : ""}
            </li>`).join("")}
          </ul>
        </details>` : ""}
      </section>
    </div>`;
}
