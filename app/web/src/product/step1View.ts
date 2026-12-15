import type { FactItem, ProjectData, SourceFile } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml as esc } from "../ui/html";
import { getProductWorkflowMode, isDraftSource } from "./evidence";
import { isSpecification } from "./facts";
import { PRODUCT_FILE_ACCEPT } from "./fileParser";
import { renderReconcileCard } from "./reconcileView";

const target = 'hx-target="#main-view" hx-swap="innerHTML"';
const outline = 'class="btn" data-variant="outline" data-size="xs"';
const numericLead = /^\s*[-+]?\d/;

function statTile(tone: string, label: string, value: string, note: string): string {
  return `<div class="zb-stat ${tone} min-w-0">
    <div class="truncate text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${label}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${value}</span>
      <span class="whitespace-nowrap text-[11px] font-medium text-[var(--tone-ink)]">${note}</span>
    </div>
  </div>`;
}

function renderGuide(project: ProjectData, pending: number, unreadable: number, unverified: number): string {
  const specsLeft = project.facts.filter((fact) => isSpecification(fact) && fact.status !== "confirmed").length;
  const parsed = project.sources.length - unreadable;
  const mode = getProductWorkflowMode(project);
  const draftCount = project.sources.filter(isDraftSource).length;
  const evidenceCount = project.sources.length - draftCount;
  const tiles = [
    statTile(unreadable ? "zb-tone-warn" : "zb-tone-info", "已解析资料", `${parsed}/${project.sources.length}`,
      unreadable ? `${unreadable} 份待补录` : `${evidenceCount} 原始 · ${draftCount} 文案`),
    statTile(pending ? "zb-tone-warn" : "zb-tone-ok", "待拍板冲突", String(pending), pending ? "推荐项已标出" : "已全部拍板"),
    statTile(unverified ? "zb-tone-danger" : "zb-tone-ok", "已隔离未证实宣称", String(unverified), unverified ? "03 步拦截" : "未发现"),
  ];
  const modeStrip = mode === "audit"
    ? `<div class="zb-guide zb-tone-info" data-workflow-mode="audit">${icon("shield", "mt-0.5 size-4")}<span><strong>当前模式：文案审核与修改模式</strong>（已上传 ${draftCount} 份宣传推广文案）· 系统将对照原始产品素材逐条审核冲突与违规词，并为您改写为合规海外文案。</span></div>`
    : `<div class="zb-guide zb-tone-ok" data-workflow-mode="generate">${icon("sparkles", "mt-0.5 size-4")}<span><strong>当前模式：无文案 · 从原始素材生成推广文案模式</strong> · 未检测到宣传推广文案，系统将完全依据已核验的原始产品素材，在后续步骤从零生成合规海外推广文案（也可随时补传推广文案切换为审核模式）。</span></div>`;

  let guide = `<span class="zb-guide zb-tone-ok">${icon("check", "mt-0.5 size-4")}<span><strong>资料已核验</strong>：点击底部「下一步」，进入知乎语境转译。</span></span>`;
  if (pending) {
    guide = `<span class="zb-guide zb-tone-warn">${icon("arrowRight", "mt-0.5 size-4")}<span><strong>先拍板 ${pending} 处冲突</strong>：系统已按资料可信度标出「推荐」项，点选后右侧海报立即更新。</span></span>`;
  } else if (unreadable) {
    guide = `<span class="zb-guide zb-tone-warn">${icon("arrowRight", "mt-0.5 size-4")}<span><strong>${unreadable} 份资料读不出文字</strong>：展开「粘贴补录」贴入正文，系统会自动提取事实。</span></span>`;
  } else if (specsLeft) {
    guide = `<span class="zb-guide zb-tone-info">${icon("arrowRight", "mt-0.5 size-4")}<span><strong>还有 ${specsLeft} 条规格未核对</strong>：可逐条确认，也可在规格矩阵里一次确认全部。</span></span>`;
  }
  return `<div class="space-y-2.5">
    <div class="grid grid-cols-3 gap-2.5 sm:gap-3">${tiles.join("")}</div>
    ${modeStrip}
    ${guide}
  </div>`;
}

function renderSource(base: string, source: SourceFile, isDraft: boolean): string {
  const unreadable = Boolean(source.status && source.status !== "parsed");
  const sourceBase = `${base}/sources/${encodeURIComponent(source.id)}`;
  return `
    <div ${unreadable ? 'data-source-unreadable="1"' : ""} class="min-w-0 rounded-xl border ${unreadable ? "border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-[var(--warn-soft)]" : isDraft ? "border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35" : "border-border bg-card"} p-3">
      <div class="flex items-center gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold ${unreadable ? "bg-[var(--warn)] text-white dark:text-[#2a1800]" : isDraft ? "bg-primary text-primary-foreground" : "bg-[var(--navy)] text-white dark:bg-secondary dark:text-secondary-foreground"}">${esc(source.type)}</span>
        <div class="min-w-0 flex-1">
          <div class="break-words text-[13px] font-semibold leading-snug" title="${esc(source.name)}">${esc(source.name)}</div>
          <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground"><span class="font-mono">${esc(source.size)}</span>
            <span class="zb-chip ${unreadable ? "zb-tone-warn" : "zb-tone-ok"}">${unreadable ? "无法读出文字" : "已解析"}</span>
            ${source.category ? `<span class="zb-chip zb-tone-neutral text-[10px]">${esc(source.category)}</span>` : ""}
            <span class="ml-auto flex items-center gap-0.5">
              <button type="button" hx-post="${sourceBase}/role" ${target}
                class="btn h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground" data-variant="ghost" data-size="xs"
                title="${isDraft ? "移入原始产品素材区作为事实依据" : "移入宣传推广文案区作为待审初稿"}">
                ${isDraft ? "移至原始素材" : "移至推广文案"}
              </button>
              <button type="button" hx-post="${sourceBase}/delete" hx-confirm="确认移除素材文件「${esc(source.name)}」吗？移除后相关提取事实与对账项会重新计算。" ${target}
                class="btn h-6 px-1.5 text-[11px] text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="xs"
                aria-label="删除 ${esc(source.name)}">
                ${icon("trash", "size-3")}移除
              </button>
            </span>
          </div>
        </div>
      </div>
      ${source.note && !unreadable ? `<p class="mt-2 text-xs text-muted-foreground">${esc(source.note)}</p>` : ""}
      ${unreadable ? `
        <details class="mt-2 text-xs">
          <summary class="w-fit cursor-pointer rounded-lg border border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-card px-2.5 py-1 font-semibold text-[var(--warn-ink)]">粘贴补录</summary>
          ${source.note ? `<p class="mt-1.5 text-muted-foreground">${esc(source.note)}</p>` : ""}
          <form hx-post="${sourceBase}/paste" ${target} class="mt-2 space-y-2">
            <textarea class="textarea w-full bg-card" name="text" rows="4" maxlength="200000" required aria-label="补录 ${esc(source.name)} 正文" placeholder="粘贴文件正文"></textarea>
            <button type="submit" ${outline}>保存补录</button>
          </form>
        </details>` : ""}
    </div>`;
}

function renderUploadMenu(projectId: string, role: "evidence" | "draft"): string {
  const pid = encodeURIComponent(projectId);
  if (role === "evidence") {
    const items = [
      ["📄", "产品说明书 / 白皮书", "产品说明书/白皮书"],
      ["📊", "硬件规格 / 参数表", "硬件规格表"],
      ["📝", "研发说明 / 工程文档", "研发说明/文档"],
      ["🛡️", "合规认证 / 检测报告", "认证/检测报告"],
    ] as const;
    return `
      <details class="relative">
        <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
          ${icon("upload", "size-3.5")} 上传原始素材 ▾
        </summary>
        <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
          <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择素材用途（不限格式）</p>
          ${items.map(([emoji, label, cat]) => `
            <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
              onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','evidence','${PRODUCT_FILE_ACCEPT}','${cat}')">
              <span>${emoji}</span><span class="truncate">${label}</span>
            </button>`).join("")}
          <div class="my-1 border-t border-border"></div>
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left font-semibold text-primary hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','evidence','${PRODUCT_FILE_ACCEPT}','原始产品素材')">
            <span>📁</span><span>其他 / 批量上传原始素材</span>
          </button>
          <p class="px-2 pt-1 text-[10px] text-muted-foreground">均支持 .pdf .docx .md .txt .csv</p>
        </div>
      </details>`;
  }
  const draftItems = [
    ["📣", "主推广告 / 详情页文案", "广告/详情页文案"],
    ["🎬", "社媒 / 短视频推广稿", "社媒推广文案"],
    ["📄", "其他待审推广文案", "待审宣传文案"],
  ] as const;
  return `
    <details class="relative">
      <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
        ${icon("upload", "size-3.5")} 上传推广文案 ▾
      </summary>
      <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
        <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择推广文案类型（不限格式）</p>
        ${draftItems.map(([emoji, label, cat]) => `
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','draft','${PRODUCT_FILE_ACCEPT}','${cat}')">
            <span>${emoji}</span><span class="truncate">${label}</span>
          </button>`).join("")}
        <p class="px-2 pt-1 text-[10px] text-muted-foreground">均支持 .pdf .docx .md .txt .csv</p>
      </div>
    </details>`;
}

function renderConflict(base: string, fact: FactItem, comparison = ""): string {
  const url = `${base}/facts/${encodeURIComponent(fact.id)}/decide`;
  const decided = Boolean(fact.selectedOption);
  const options = fact.options ?? [];
  const vs = '<span class="zb-vs-disc relative z-10 self-center @lg:-mx-3 @max-lg:-my-3" aria-hidden="true">VS</span>';
  return `
    <div ${decided ? "" : 'data-conflict-pending="1"'} class="surface-card rounded-2xl p-4 ${decided ? "zb-tone-ok" : "zb-tone-warn"}">
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <span class="zb-chip">${decided ? icon("check", "size-3") : icon("alert", "size-3")}<span>${decided ? "已拍板" : "待拍板"}</span></span>
        <h4 class="min-w-0 break-words text-sm font-bold">${esc(fact.label)}</h4>
        ${comparison && decided ? `<form hx-post="${url}" ${target} class="ml-auto"><input type="hidden" name="optionId" value="restore-original">
          <button type="submit" ${outline}>撤回到待定</button></form>` : ""}
      </div>
      ${comparison}
      <div class="flex flex-col items-stretch @lg:flex-row">
        ${options.map((option, i) => {
          const selected = fact.selectedOption === option.id;
          const numeric = numericLead.test(option.label);
          return `${i ? vs : ""}<form hx-post="${url}" ${target} class="min-w-0 flex-1">
            <input type="hidden" name="optionId" value="${esc(option.id)}">
            <button type="submit" aria-pressed="${selected}" title="${esc(option.value || option.label)}" class="zb-option h-full ${numeric ? "@lg:px-4 @lg:py-3.5" : ""}">
              <span aria-hidden="true" class="zb-radio"></span>
              <span class="min-w-0 flex-1 break-words">
                <span class="block ${numeric ? "zb-num text-[1.35rem] text-foreground" : "text-sm font-semibold"}">${esc(option.label)}</span>
                ${option.value && option.value !== option.label && option.label === "照实写计划中" ? `<span class="mt-1 block text-xs">${esc(option.value)}</span>` : ""}
                <span class="mt-2 flex flex-wrap items-center gap-1.5">
                  ${option.recommended ? `<span class="zb-chip zb-tone-ok">${icon("sparkles", "size-3")}推荐</span>` : ""}
                  ${option.source && option.value ? `<span class="zb-chip zb-tone-neutral max-w-full">${icon("file", "size-3")}<span>${esc(option.source)}</span></span>` : ""}
                </span>
              </span>
            </button>
          </form>`;
        }).join("")}
      </div>
      <details class="mt-2.5 rounded-xl border border-dashed p-2.5 text-xs ${fact.selectedOption === "custom" ? "border-primary bg-[var(--info-soft)]" : "border-border"}">
        <summary class="cursor-pointer font-semibold text-muted-foreground">${fact.selectedOption === "custom" ? "已自填" : "自填"}<span class="font-normal"> · 以上都不准确时，写入你核实过的值</span></summary>
        ${fact.selectedOption === "custom" && fact.customValue ? `<p class="mt-1.5 break-words font-mono text-sm font-semibold text-foreground">${esc(fact.customValue)}</p>` : ""}
        <form hx-post="${url}" ${target} class="mt-2 flex flex-wrap gap-2">
          <input type="hidden" name="optionId" value="custom">
          <input type="text" class="input h-8 min-w-0 max-w-56 flex-1" aria-label="自填 ${esc(fact.label)}" name="customValue" required maxlength="300" value="${esc(fact.customValue ?? "")}">
          <button type="submit" ${outline}>保存</button>
        </form>
      </details>
    </div>`;
}

/** Short, human source names: drop the prefix every file shares (e.g. "DJI_Osmo_Action_"), the extension and "官方中文". */
function sourceAliases(names: string[]): Map<string, string> {
  const unique = [...new Set(names)];
  const stem = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, "");
  const tokens = unique.map((name) => stem(name).split(/(?<=[_\s-])/));
  let shared = 0;
  if (unique.length > 1) {
    while (tokens.every((t) => t.length > shared + 1 && t[shared] === tokens[0][shared])) shared++;
  }
  return new Map(unique.map((name, i) => {
    const alias = tokens[i].slice(shared).join("")
      .replace(/官方中文|官方/g, "").replace(/[_]+/g, " ").replace(/\s{2,}/g, " ").trim();
    return [name, alias || stem(name)];
  }));
}

/** Short, label-like values ("3.6 V", "OSMO-AF-457") read best as a parameter table; sentences read best as a list. */
const isParameter = (fact: FactItem) => fact.value.length <= 32 && !/[。！？；]/.test(fact.value) && fact.label !== "素材要点";

function renderFactToggle(url: string, fact: FactItem, ok: boolean): string {
  return `<button type="button" hx-post="${url}/toggle" ${target}
    class="mt-px flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${ok
      ? "border-[var(--ok)] bg-[var(--ok)] text-white dark:text-[#06210f]"
      : "border-[color-mix(in_srgb,var(--primary)_55%,transparent)] bg-card text-transparent hover:bg-[var(--info-soft)] hover:text-primary"}"
    title="${ok ? "已确认，点击撤销" : "确认这条事实"}" aria-pressed="${ok}"
    aria-label="${ok ? "撤销确认" : "确认"} ${esc(fact.label)}">${icon("check", "size-3")}</button>`;
}

function renderFactDelete(url: string, fact: FactItem): string {
  return `<button type="button" hx-post="${url}/delete" hx-confirm="确认删除规格事实「${esc(fact.label)}」吗？删除后将不再进入后续文案与海报核验。" ${target}
    class="btn shrink-0 text-muted-foreground transition-opacity hover:text-destructive focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100"
    data-variant="ghost" data-size="icon-xs" title="删除" aria-label="删除 ${esc(fact.label)}">${icon("trash", "size-3.5")}</button>`;
}

/** Source tag; expands to the original line only when it adds something beyond the value itself. */
function renderFactSource(fact: FactItem, alias: string): string {
  const quote = (fact.quote ?? "").replace(/^(?:[-*+•·⚫]|#{1,6})\s*/, "").trim();
  const bare = (text: string) => text.replace(/[\s:：*]+/g, "");
  const adds = Boolean(quote) && ![bare(fact.value), bare(fact.label + fact.value)].includes(bare(quote));
  const tag = `${icon("file", "size-3 shrink-0")}<span class="truncate">${esc(alias)}</span>`;
  if (!adds) return `<span class="inline-flex max-w-full items-center gap-1 text-[11px] text-muted-foreground" title="${esc(fact.source)}">${tag}</span>`;
  return `<details class="text-[11px] text-muted-foreground">
    <summary class="inline-flex max-w-full cursor-pointer list-none items-center gap-1 hover:text-foreground" title="查看原文 · ${esc(fact.source)}">${tag}<span class="shrink-0 opacity-70">· 原文</span></summary>
    <p class="mt-1 whitespace-pre-wrap rounded-lg bg-muted/60 px-2.5 py-1.5 leading-relaxed">${esc(quote)}</p>
  </details>`;
}

function renderSpecs(base: string, specs: FactItem[]): string {
  const confirmed = specs.filter((fact) => fact.status === "confirmed").length;
  const aliases = sourceAliases(specs.map((fact) => fact.source));
  const showSource = aliases.size > 1;
  const factUrl = (fact: FactItem) => `${base}/facts/${encodeURIComponent(fact.id)}`;

  const params = specs.filter(isParameter);
  const groups = new Map<string, FactItem[]>();
  for (const fact of specs.filter((f) => !isParameter(f))) {
    const key = fact.label === "素材要点" ? "其他要点" : fact.label;
    groups.set(key, [...(groups.get(key) ?? []), fact]);
  }
  const misc = groups.get("其他要点");
  if (misc) { groups.delete("其他要点"); groups.set("其他要点", misc); }

  const paramRows = params.map((fact) => {
    const ok = fact.status === "confirmed";
    return `<li class="group grid grid-cols-[auto_minmax(5.5rem,34%)_minmax(0,1fr)_auto] items-start gap-x-2.5 px-1 py-2">
      ${renderFactToggle(factUrl(fact), fact, ok)}
      <span class="break-words pt-px text-xs text-muted-foreground">${esc(fact.label)}</span>
      <span class="min-w-0 break-words">
        <span class="block text-[13px] font-semibold leading-snug ${ok ? "text-foreground/80" : "text-foreground"}">${esc(fact.value)}</span>
        ${showSource ? `<span class="mt-0.5 block">${renderFactSource(fact, aliases.get(fact.source) ?? fact.source)}</span>` : ""}
      </span>
      ${renderFactDelete(factUrl(fact), fact)}
    </li>`;
  }).join("");

  const groupBlocks = [...groups].map(([title, facts]) => `
    <section class="break-inside-avoid pb-3">
      <h4 class="mb-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">${esc(title)}${facts.length > 1 ? `<span class="zb-num text-[10px] opacity-70">${facts.length}</span>` : ""}</h4>
      <ul class="divide-y divide-border/60">
        ${facts.map((fact) => {
          const ok = fact.status === "confirmed";
          return `<li class="group flex items-start gap-2.5 px-1 py-2">
            ${renderFactToggle(factUrl(fact), fact, ok)}
            <div class="min-w-0 flex-1 break-words">
              <p class="text-[13px] leading-relaxed ${ok ? "text-foreground/80" : "text-foreground"}">${esc(fact.value)}</p>
              ${showSource || fact.quote ? `<div class="mt-0.5">${renderFactSource(fact, aliases.get(fact.source) ?? fact.source)}</div>` : ""}
            </div>
            ${renderFactDelete(factUrl(fact), fact)}
          </li>`;
        }).join("")}
      </ul>
    </section>`).join("");

  return `
    <div class="surface-card rounded-2xl p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-sm font-bold">明确规格事实</h3>
          <span class="zb-chip ${confirmed === specs.length ? "zb-tone-ok" : "zb-tone-info"}">已确认 <span class="zb-num">${confirmed}/${specs.length}</span></span>
        </div>
        <button type="button" hx-post="${base}/facts/confirm-all" ${target} ${outline} ${confirmed === specs.length ? "disabled" : ""}>一键全部确认</button>
      </div>
      <p class="pb-3 text-[11px] text-muted-foreground">${specs.length
        ? `点左侧圆圈逐条确认${showSource ? "，点来源可查看原文" : ""} · 已自动去重并过滤页眉、版本号、操作步骤${showSource ? "" : ` · 来源：<span title="${esc(specs[0].source)}">${esc([...aliases.values()][0])}</span>`}`
        : "上传原始产品素材或手动新增事实。"}</p>
      ${params.length ? `<section class="pb-3">
        <h4 class="mb-0.5 text-xs font-semibold text-muted-foreground">关键参数</h4>
        <ul class="divide-y divide-border/60 rounded-xl bg-[color-mix(in_srgb,var(--muted)_45%,var(--card))] px-2 @xl:grid @xl:grid-cols-2 @xl:gap-x-6 @xl:divide-y-0 @xl:[&>li]:border-b @xl:[&>li]:border-border/60 @xl:[&>li:nth-last-child(-n+2)]:border-b-0">${paramRows}</ul>
      </section>` : ""}
      ${groupBlocks ? `<div class="gap-6 @2xl:columns-2">${groupBlocks}</div>` : ""}
      <form hx-post="${base}/facts/add" ${target} class="mt-3 grid gap-2 border-t border-border pt-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <input name="label" type="text" required placeholder="事实名称" aria-label="事实名称" class="input w-full text-sm">
        <input name="value" type="text" required placeholder="可核验的规格或说明" aria-label="规格或说明" class="input w-full text-sm">
        <button type="submit" class="btn" data-variant="outline" data-size="sm">${icon("plus", "size-3.5")}新增事实</button>
      </form>
    </div>`;
}

export function renderProductMaterialsStep(project: ProjectData): string {
  const base = "/hx/workbench/" + encodeURIComponent(project.id);
  const conflicts = project.facts.filter((fact) => fact.kind === "conflict");
  const unverified = project.facts.filter((fact) => fact.kind === "unverified_claim");
  const pending = conflicts.filter((fact) => !fact.selectedOption).length;
  const unreadable = project.sources.filter((source) => source.status && source.status !== "parsed").length;
  const evidenceSources = project.sources.filter((s) => !isDraftSource(s));
  const draftSources = project.sources.filter(isDraftSource);
  // Only highlight the original demo while both source documents and the corresponding decision still exist.
  const runtime = project.isDemo && project.id === "dingtalk-a1" ? conflicts.find(f=>f.id === "a1-f-runtime") : undefined;
  const draft = draftSources.find(s=>s.id === "a1-s3");
  const spec = evidenceSources.find(s=>s.id === "a1-s1");
  const claimed = draft?.content?.match(/连续录音\s*(\d+)\s*小时/)?.[1];
  const verified = spec?.content?.match(/录音时长[：:]\s*(\d+)\s*小时连续录音/)?.[1];
  const focus = runtime && claimed && verified && claimed !== verified && runtime.options?.some(o=>o.value?.includes(verified+" hours of continuous recording")) ? runtime : undefined;
  const remaining = conflicts.filter(f=>f !== focus);
  const comparison = focus ? `<div data-runtime-check class="grid grid-cols-2 gap-3 mb-3">
    <div class="rounded-xl border border-border p-3"><span class="text-xs text-muted-foreground">模拟推广初稿</span>
      <p class="font-semibold">连续录音 <strong class="text-xl text-destructive">${claimed}</strong> 小时</p>
      <p class="mt-1 break-all text-xs text-muted-foreground">${esc(draft!.name)}</p></div>
    <div class="rounded-xl border border-border bg-muted/50 p-3"><span class="text-xs text-muted-foreground">硬件参数表</span>
      <p class="font-semibold">连续录音 <strong class="text-xl text-primary">${verified}</strong> 小时</p>
      <p class="mt-1 break-all text-xs text-muted-foreground">${esc(spec!.name)}</p></div>
    <p class="col-span-2 text-sm leading-relaxed">${focus.selectedOption ? esc(focus.value) : "待机和连续录音是两项指标。选择下方口径，在矢量海报中核对英文。"}</p>
    <button type="button" class="btn col-span-2" data-variant="outline" data-release="product">试算录音时长与短剧免费集数 · 看投放海报</button>
  </div>` : "";
  return `
    ${focus ? `<section data-runtime-focus class="mb-4 min-w-0">${renderConflict(base,focus,comparison)}</section>` : ""}
    ${renderGuide(project, pending, unreadable, unverified.length)}
    <div class="mt-5 space-y-5">
      <div class="grid items-stretch gap-4 @2xl:grid-cols-2">
        <input
          id="wb-upload-input"
          type="file"
          class="sr-only"
          multiple
          accept="${PRODUCT_FILE_ACCEPT}"
          data-upload-role="evidence"
          data-upload-category=""
          onchange="window.zbAppendProjectFiles?.('${encodeURIComponent(project.id)}', this)"
        />

        <!-- 区块 A：原始产品素材（事实底座） -->
        <div class="surface-card flex min-w-0 flex-col gap-2.5 rounded-2xl p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-bold">原始素材 · <span class="zb-num">${evidenceSources.length}</span> 份</h2>
            ${renderUploadMenu(project.id, "evidence")}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">官方说明书、规格表、认证报告等（作为事实核验底座）</p>
          <div class="grid flex-1 content-start gap-2">
            ${evidenceSources.length
              ? evidenceSources.map((source) => renderSource(base, source, false)).join("")
              : '<p class="surface-card rounded-xl p-4 text-xs text-muted-foreground">点击右上角「上传原始素材」选择您本地的 PDF 说明书、CSV 规格表或工程文档。</p>'}
          </div>
          <details class="rounded-xl border border-dashed border-border bg-card/60 px-3 py-2 text-xs">
            <summary class="cursor-pointer font-medium text-muted-foreground hover:text-foreground">+ 直接粘贴原始产品资料</summary>
            <form hx-post="${base}/sources/paste-new" ${target} class="mt-2 space-y-2">
              <input type="hidden" name="role" value="evidence">
              <input type="text" name="title" placeholder="资料名称（如：产品参数表.md）" class="input h-8 w-full text-xs">
              <textarea name="text" rows="3" required placeholder="粘贴官方参数、研发笔记或检测数据…" class="textarea w-full text-xs"></textarea>
              <button type="submit" ${outline}>保存为原始素材</button>
            </form>
          </details>
        </div>

        <!-- 区块 B：宣传推广文案（可选 · 审核修改 vs 从零生成） -->
        <div class="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <h2 class="text-sm font-bold">宣传推广文案（可选）· <span class="zb-num">${draftSources.length}</span> 份</h2>
            </div>
            ${renderUploadMenu(project.id, "draft")}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">
            ${draftSources.length
              ? "已进入 <strong>审核修改模式</strong>：系统将对照原始素材审核以下推广文案并生成合规改写版；移除全部文案可切回「从零生成模式」。"
              : "当前处于 <strong>从零生成模式</strong>：未上传推广文案时，系统将根据原始素材为您从零生成海外推广文案；如已有初稿，可点击上传或直接粘贴。"}
          </p>
          ${draftSources.length
            ? `<div class="grid flex-1 content-start gap-2">${draftSources.map((source) => renderSource(base, source, true)).join("")}</div>`
            : `<div class="flex-1 rounded-xl border border-border/70 bg-card/80 px-3 py-2.5 text-xs text-muted-foreground">
                <span class="zb-chip zb-tone-ok mb-1">${icon("sparkles", "size-3")}无需上传也可继续</span>
                <p class="leading-relaxed">留空时将由系统直接基于原始产品素材生成推广文案与海报。</p>
              </div>`}
          <details class="rounded-xl border border-dashed border-border bg-card/80 px-3 py-2 text-xs">
            <summary class="cursor-pointer font-medium text-primary">+ 直接粘贴待审宣传推广文案</summary>
            <form hx-post="${base}/sources/paste-new" ${target} class="mt-2 space-y-2">
              <input type="hidden" name="role" value="draft">
              <input type="text" name="title" placeholder="文案名称（如：北美投放推广初稿.txt）" class="input h-8 w-full text-xs">
              <textarea name="text" rows="3" required placeholder="粘贴待审核修改的宣传推广文案（支持中文或英文）…" class="textarea w-full text-xs"></textarea>
              <button type="submit" class="btn" data-variant="primary" data-size="xs">保存并进入审核修改模式</button>
            </form>
          </details>
        </div>
      </div>

      <section class="min-w-0 space-y-3">
        ${draftSources.length ? renderReconcileCard(project) : ""}
        <h2 class="text-base font-bold">核心事实与设定核验</h2>
        ${remaining.length ? `<div class="space-y-3">
          <h3 class="flex items-center gap-2 text-xs font-semibold text-muted-foreground">冲突与计划项 <span class="zb-chip ${remaining.some(f=>!f.selectedOption) ? "zb-tone-warn" : "zb-tone-ok"}">${remaining.filter(f=>!f.selectedOption).length} 项待定</span></h3>
          ${remaining.map((fact) => renderConflict(base, fact)).join("")}
        </div>` : ""}
        ${renderSpecs(base, project.facts.filter(isSpecification))}
        ${unverified.length ? `<details class="zb-tone-danger rounded-2xl border border-[color-mix(in_srgb,var(--danger)_28%,transparent)] bg-[var(--danger-soft)] px-4 py-3 text-xs">
          <summary class="cursor-pointer break-words font-semibold text-[var(--danger-ink)]">${icon("shield", "mr-1 inline size-3.5 align-[-2px]")}已隔离的无依据营销宣称（${unverified.length} 项，将在 03 排查拦截）<span class="font-normal opacity-80"> · ${unverified.slice(0, 2).map((fact) => esc(fact.label.slice(0, 48))).join(" · ")}</span></summary>
          <ul class="mt-2.5 grid gap-2 @xl:grid-cols-2">
            ${unverified.map((fact) => `<li class="min-w-0 space-y-1 break-words rounded-xl bg-card px-3 py-2">
              <p class="font-semibold text-[var(--danger-ink)] line-through decoration-[color-mix(in_srgb,var(--danger)_50%,transparent)]">${esc(fact.label)}</p>
              <p class="text-muted-foreground">${esc(fact.source)} · ${esc(fact.why ?? "")}</p>
              ${fact.quote && fact.quote !== fact.label ? `<p class="text-muted-foreground">${esc(fact.quote)}</p>` : ""}
            </li>`).join("")}
          </ul>
        </details>` : ""}
      </section>
    </div>`;
}
