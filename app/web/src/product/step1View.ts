import type { FactItem, ProjectData, SourceFile } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml as esc } from "../ui/html";
import { getProductWorkflowMode, isDraftSource } from "./evidence";
import { isSpecification } from "./facts";
import { PRODUCT_FILE_ACCEPT } from "./fileParser";

const target = 'hx-target="#main-view" hx-swap="innerHTML"';
const outline = 'class="btn" data-variant="outline" data-size="xs"';
const numericLead = /^\s*[-+]?\d/;

function statTile(tone: string, label: string, value: string, note: string): string {
  return `<div class="zb-stat ${tone} min-w-0">
    <div class="text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${label}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${value}</span>
      <span class="text-[11px] font-medium text-[var(--tone-ink)]">${note}</span>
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
    ? `<div class="zb-guide zb-tone-info" data-workflow-mode="audit">${icon("shield", "mt-0.5 size-4")}<span><strong>当前模式：文案审核与修改模式</strong>（已上传 ${draftCount} 份宣传推广文案）· 系统将对照左侧原始产品素材逐条审核冲突与违规词，并为您改写为合规海外文案。</span></div>`
    : `<div class="zb-guide zb-tone-ok" data-workflow-mode="generate">${icon("sparkles", "mt-0.5 size-4")}<span><strong>当前模式：无文案 · 从原始素材生成推广文案模式</strong> · 未检测到宣传推广文案，系统将完全依据左侧已核验的原始产品素材，在后续步骤从零生成合规海外推广文案（也可随时在左侧补传推广文案切换为审核模式）。</span></div>`;

  let guide = `<span class="zb-guide zb-tone-ok">${icon("check", "mt-0.5 size-4")}<span><strong>资料已核验</strong>：点击右上角「下一步」，进入知乎语境转译。</span></span>`;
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
    <div class="min-w-0 rounded-xl border ${unreadable ? "border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-[var(--warn-soft)]" : isDraft ? "border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35" : "border-border bg-card"} p-3">
      <div class="flex items-center gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold ${unreadable ? "bg-[var(--warn)] text-white dark:text-[#2a1800]" : isDraft ? "bg-primary text-primary-foreground" : "bg-[var(--navy)] text-white dark:bg-secondary dark:text-secondary-foreground"}">${esc(source.type)}</span>
        <div class="min-w-0 flex-1">
          <div class="break-words text-[13px] font-semibold leading-snug" title="${esc(source.name)}">${esc(source.name)}</div>
          <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground"><span class="font-mono">${esc(source.size)}</span>
            <span class="zb-chip ${unreadable ? "zb-tone-warn" : "zb-tone-ok"}">${unreadable ? "无法读出文字" : "已解析"}</span>
            ${source.category ? `<span class="zb-chip zb-tone-neutral text-[10px]">${esc(source.category)}</span>` : ""}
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
      <div class="mt-2 flex flex-wrap items-center justify-end gap-1.5 border-t border-border/60 pt-2">
        <button type="button" hx-post="${sourceBase}/role" ${target}
          class="btn h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground" data-variant="ghost" data-size="xs"
          title="${isDraft ? "移入原始产品素材区作为事实依据" : "移入宣传推广文案区作为待审初稿"}">
          ${isDraft ? "移至原始素材" : "移至推广文案"}
        </button>
        <button type="button" hx-post="${sourceBase}/delete" ${target}
          class="btn h-6 px-2 text-[11px] text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="xs"
          aria-label="删除 ${esc(source.name)}">
          ${icon("trash", "size-3")}移除
        </button>
      </div>
    </div>`;
}

function renderUploadMenu(projectId: string, role: "evidence" | "draft"): string {
  const pid = encodeURIComponent(projectId);
  if (role === "evidence") {
    return `
      <details class="relative">
        <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
          ${icon("upload", "size-3.5")} 上传原始素材 ▾
        </summary>
        <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
          <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择要上传的文件类型</p>
          <button type="button" class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','evidence','.pdf','产品说明书/白皮书')">
            <span>📄 产品说明书 / 白皮书</span><span class="font-mono text-[10px] text-muted-foreground">.pdf</span>
          </button>
          <button type="button" class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','evidence','.csv','硬件规格表')">
            <span>📊 硬件规格 / 参数表</span><span class="font-mono text-[10px] text-muted-foreground">.csv</span>
          </button>
          <button type="button" class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','evidence','.md,.txt,.docx','研发说明/文档')">
            <span>📝 研发说明 / 工程文档</span><span class="font-mono text-[10px] text-muted-foreground">.md/.txt/.docx</span>
          </button>
          <button type="button" class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','evidence','.pdf','认证/检测报告')">
            <span>🛡️ 合规认证 / 检测报告</span><span class="font-mono text-[10px] text-muted-foreground">.pdf</span>
          </button>
          <div class="my-1 border-t border-border"></div>
          <button type="button" class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left font-semibold text-primary hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','evidence','${PRODUCT_FILE_ACCEPT}','原始产品素材')">
            <span>📁 批量多选任意格式</span><span class="font-mono text-[10px]">全部</span>
          </button>
        </div>
      </details>`;
  }
  return `
    <details class="relative">
      <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
        ${icon("upload", "size-3.5")} 上传推广文案 ▾
      </summary>
      <div class="absolute right-0 z-20 mt-1.5 w-52 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
        <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择推广文案文件类型</p>
        <button type="button" class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-muted"
          onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','draft','.docx','待审宣传文案')">
          <span>📝 Word 推广文案稿</span><span class="font-mono text-[10px] text-muted-foreground">.docx</span>
        </button>
        <button type="button" class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-muted"
          onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','draft','.md,.txt','待审宣传文案')">
          <span>📄 纯文本 / Markdown 稿</span><span class="font-mono text-[10px] text-muted-foreground">.md/.txt</span>
        </button>
        <button type="button" class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left font-semibold text-primary hover:bg-muted"
          onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${pid}','draft','.docx,.md,.txt,.pdf','待审宣传文案')">
          <span>📁 其他文案文件</span><span class="font-mono text-[10px]">多格式</span>
        </button>
      </div>
    </details>`;
}

function renderConflict(base: string, fact: FactItem): string {
  const url = `${base}/facts/${encodeURIComponent(fact.id)}/decide`;
  const decided = Boolean(fact.selectedOption);
  const options = fact.options ?? [];
  const vs = '<span class="zb-vs-disc relative z-10 self-center @lg:-mx-3 @max-lg:-my-3" aria-hidden="true">VS</span>';
  return `
    <div class="surface-card rounded-2xl p-4 ${decided ? "zb-tone-ok" : "zb-tone-warn"}">
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <span class="zb-chip">${decided ? icon("check", "size-3") : icon("alert", "size-3")}<span>${decided ? "已拍板" : "待拍板"}</span></span>
        <h4 class="min-w-0 break-words text-sm font-bold">${esc(fact.label)}</h4>
      </div>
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

function renderSpecs(base: string, specs: FactItem[]): string {
  const confirmed = specs.filter((fact) => fact.status === "confirmed").length;
  return `
    <div class="surface-card rounded-2xl p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-bold">明确规格事实</h3>
          <span class="zb-chip ${confirmed === specs.length ? "zb-tone-ok" : "zb-tone-info"}">已确认 <span class="zb-num">${confirmed}/${specs.length}</span></span>
        </div>
        <button type="button" hx-post="${base}/facts/confirm-all" ${target} ${outline} ${confirmed === specs.length ? "disabled" : ""}>一键全部确认</button>
      </div>
      ${specs.length ? "" : '<p class="pb-2 text-sm text-muted-foreground">上传原始产品素材或手动新增事实。</p>'}
      <div class="grid gap-2 @xl:grid-cols-2">
      ${specs.map((fact) => {
        const url = `${base}/facts/${encodeURIComponent(fact.id)}`;
        const ok = fact.status === "confirmed";
        return `
          <div class="flex min-w-0 items-start gap-2 rounded-xl border ${ok ? "border-border bg-[color-mix(in_srgb,var(--muted)_55%,var(--card))]" : "border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-card"} px-3 py-2.5">
            <div class="min-w-0 flex-1 break-words">
              <p class="text-[11px] font-semibold text-muted-foreground">${esc(fact.label)}</p>
              <p class="text-[13px] font-semibold leading-snug text-foreground">${esc(fact.value)}</p>
              ${fact.quote ? `<details class="mt-0.5 text-[11px] text-muted-foreground">
                <summary class="cursor-pointer">${esc(fact.source)}</summary>
                <p class="mt-1 whitespace-pre-wrap">${esc(fact.quote)}</p>
              </details>` : `<p class="mt-0.5 text-[11px] text-muted-foreground">${esc(fact.source)}</p>`}
            </div>
            <div class="flex shrink-0 items-center gap-0.5">
              <button type="button" hx-post="${url}/toggle" ${target} class="zb-chip cursor-pointer ${ok ? "zb-tone-ok" : "zb-tone-info"}"
                aria-label="${ok ? "撤销确认" : "确认"} ${esc(fact.label)}">${ok ? `${icon("check", "size-3")}已确认` : "确认"}</button>
              <button type="button" hx-post="${url}/delete" ${target} class="btn text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="icon-xs" aria-label="删除 ${esc(fact.label)}">${icon("trash", "size-3.5")}</button>
            </div>
          </div>`;
      }).join("")}
      </div>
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
  return `
    ${renderGuide(project, pending, unreadable, unverified.length)}
    <div class="mt-5 grid gap-5 @4xl:grid-cols-12">
      <aside class="order-2 min-w-0 space-y-5 @4xl:order-1 @4xl:col-span-4">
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
        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-base font-bold">原始素材 · <span class="zb-num">${evidenceSources.length}</span> 份</h2>
            ${renderUploadMenu(project.id, "evidence")}
          </div>
          <p class="text-xs text-muted-foreground">官方说明书、规格表、认证报告等（作为事实核验底座）</p>
          <div class="grid gap-2 @xl:@max-4xl:grid-cols-2">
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
        <div class="space-y-2.5 rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <h2 class="text-sm font-bold">宣传推广文案（可选）· <span class="zb-num">${draftSources.length}</span> 份</h2>
            </div>
            ${renderUploadMenu(project.id, "draft")}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">
            ${draftSources.length
              ? "已进入 <strong>审核修改模式</strong>：系统将对照上方原始素材审核以下推广文案并生成合规改写版；移除全部文案可切回「从零生成模式」。"
              : "当前处于 <strong>从零生成模式</strong>：未上传推广文案时，系统将根据上方原始素材为您从零生成海外推广文案；如已有初稿，可点击上传或直接粘贴。"}
          </p>
          ${draftSources.length
            ? `<div class="grid gap-2">${draftSources.map((source) => renderSource(base, source, true)).join("")}</div>`
            : `<div class="rounded-xl border border-border/70 bg-card/80 px-3 py-2.5 text-xs text-muted-foreground">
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
      </aside>

      <section class="order-1 min-w-0 space-y-3 @4xl:order-2 @4xl:col-span-8">
        <h2 class="text-base font-bold">核心事实与设定核验</h2>
        ${conflicts.length ? `<div class="space-y-3">
          <h3 class="flex items-center gap-2 text-xs font-semibold text-muted-foreground">待拍板冲突与计划项 <span class="zb-chip ${pending ? "zb-tone-warn" : "zb-tone-ok"}">${pending} 项待定</span></h3>
          ${conflicts.map((fact) => renderConflict(base, fact)).join("")}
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
