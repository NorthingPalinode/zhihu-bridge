import { CULTURAL_DIMS, type AdLawFinding, type CulturalFinding, type ProjectData, type ReviewTab } from "../mock/store";
import { escapeHtml as esc } from "../ui/html";
import { icon } from "../ui/icons";
import { PRODUCT_MARKET_FRAMEWORK, productFindingLink, scanProductCompliance } from "./compliance";
import { getProductWorkflowMode } from "./evidence";
import { KIND_LABEL } from "./reconcile";
import { reconcileProject } from "./reconcileView";

const target = 'hx-target="#main-view" hx-swap="innerHTML"';
type Finding = AdLawFinding | CulturalFinding;

/** 把第 1 步「初稿 × 官方原件」对账结论带到这里，避免两步各说各话 */
function reconcileCarryOver(p: ProjectData): string {
  const result = reconcileProject(p)?.base;
  if (!result?.findings.length) return "";
  const counts = (Object.keys(KIND_LABEL) as (keyof typeof KIND_LABEL)[])
    .map((k) => [KIND_LABEL[k], result.findings.filter((f) => f.kind === k).length] as const)
    .filter(([, n]) => n)
    .map(([label, n]) => `${label} ${n}`)
    .join(" · ");
  const pid = encodeURIComponent(p.id);
  return `<p class="zb-guide zb-tone-warn" data-reconcile-carry>${icon("layers", "mt-0.5 size-4")}<span>
    <strong>第 1 步已拦下初稿中 ${result.findings.length} 处问题</strong>（${esc(counts)}）。最终英文文案只采用官方核实过的事实，不会沿用这些说法；这里继续排查成稿的措辞与当地礼节。
    <a class="font-semibold underline underline-offset-2" hx-get="/hx/workbench/${pid}/materials" ${target} href="#/workbench/${pid}/materials">回看对账明细</a>
  </span></p>`;
}

function findingCard(p: ProjectData, finding: Finding, tab: ReviewTab): string {
  const base = "/hx/workbench/" + encodeURIComponent(p.id) + "/review/" + tab + "/" + encodeURIComponent(finding.id);
  const numeric = "category" in finding && finding.category === "numeric_guard";
  const blocker = finding.severity === "blocker" && !finding.selectedOption;
  const done = Boolean(finding.selectedOption);
  const context = "clause" in finding ? finding.clause : finding.dimension;
  const tone = blocker ? "zb-tone-danger" : done ? "zb-tone-ok" : "zb-tone-warn";
  const status = numeric ? "数值守门 · " + (done ? "已应用" : "待处理") : blocker ? "阻断发布" : done ? "已应用" : "待处理";
  const linkUrl = productFindingLink(p, finding);
  const citeLabel = finding.zhihuCite?.trim() || (tab === "adlaw" ? "查看知乎合规检索" : "查看知乎礼节检索");
  const isPost = Boolean(finding.zhihuUrl && /zhihu\.com\/(question|p\/|answer|zvideo)|zhuanlan\.zhihu\.com/.test(finding.zhihuUrl) && !/\/search\?/.test(finding.zhihuUrl));
  return `<article ${blocker ? 'data-finding-blocker="1"' : ""} class="zb-ev-card ${tone}">
    <div class="zb-ev-card-head">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <span class="zb-chip"${blocker ? ' style="background:var(--danger);color:#fff"' : ""}>${icon(blocker ? "alert" : done ? "check" : "shield", "size-3")}<span>${status}</span></span>
        <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${esc(context)}"><span>${esc(context)}</span></span>
        <span class="min-w-0 truncate text-xs text-muted-foreground">${esc(finding.location)}</span>
      </div>
    </div>

    <div class="zb-ev-flow">
      <div class="zb-ev-step is-source">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 命中原文</span></div>
        <p class="break-words text-[13.5px] leading-relaxed text-foreground"><mark class="zb-hit ${done ? "zb-tone-ok" : tone}">${esc(finding.excerpt)}</mark></p>
      </div>

      <div class="zb-ev-step is-issue ${blocker ? "" : "is-warn"}">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
        <h3 class="break-words text-sm font-bold text-foreground">${esc(finding.title)}</h3>
        <p class="mt-1 break-words text-xs leading-relaxed text-muted-foreground">${esc(finding.reason)}</p>
      </div>

      <div class="zb-ev-step is-evidence">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · ${isPost ? "知乎原帖" : "知乎检索"}</span></div>
        <a class="zb-ev-cite-row" href="${esc(linkUrl)}" target="_blank" rel="noopener noreferrer" title="${esc(citeLabel)}">
          <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
          <span class="min-w-0 flex-1 truncate">${esc(citeLabel)}</span>
          ${icon("external", "size-3.5 shrink-0 opacity-75")}
        </a>
      </div>

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 选择合规处理方案（支持随时切换，海报实时更新）</span></div>
        <div class="mt-1.5 grid gap-2.5 @lg:grid-cols-2" role="group" aria-label="处理方案">
          ${finding.options.map((option, optIdx) => {
            const checked = finding.selectedOption === option.id;
            const isRec = option.label.includes("推荐") || (!finding.options.some((o) => o.label.includes("推荐")) && optIdx === 0);
            return `<button type="button" aria-pressed="${checked}" hx-post="${base}?option=${encodeURIComponent(option.id)}" ${target}
              class="zb-option">
              <span aria-hidden="true" class="zb-radio"></span>
              <span class="min-w-0 break-words">
                <span class="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-foreground">
                  <span>${esc(option.label)}</span>
                  ${isRec && !option.label.includes("推荐") ? '<span class="zb-chip zb-tone-info text-[10px] py-0 px-1.5">推荐</span>' : ""}
                </span>
                ${option.preview ? '<span class="mt-1 block text-xs leading-relaxed text-muted-foreground">' + esc(option.preview) + '</span>' : ""}
              </span>
            </button>`;
          }).join("")}
        </div>
      </div>
    </div>
  </article>`;
}

function renderRadar(law: Finding[], customs: Finding[], blockers: number, pending: number, resolved: number, tab: ReviewTab): string {
  const total = law.length + customs.length;
  const open = (list: Finding[]) => list.filter((finding) => !finding.selectedOption).length;
  const width = (n: number) => total ? (n / total * 100).toFixed(2) + "%" : "0%";
  const tiles = [
    ["zb-tone-danger", "未解除阻断项", String(blockers), blockers ? "必须先处理" : "红线已清零"],
    ["zb-tone-warn", "广告法与数值待处理", open(law) + "/" + law.length, "条款与数值"],
    ["zb-tone-warn", "礼节风俗待处理", open(customs) + "/" + customs.length, "五维礼节"],
    ["zb-tone-ok", "已通过", resolved + "/" + total, "已选定方案"],
  ] as const;
  let guide = `<p class="zb-guide zb-tone-ok">${icon("check", "mt-0.5 size-4 shrink-0")}<span><strong>红线已全部排除</strong>：点击底部「下一步」，生成英文文案与海报。</span></p>`;
  if (blockers) {
    guide = `<p class="zb-guide zb-tone-danger">${icon("alert", "mt-0.5 size-4 shrink-0")}<span><strong>先解除 ${blockers} 项阻断</strong>：在红色卡片里点选一个处理方案，右侧海报会立刻换成安全表达。</span></p>`;
  } else if (pending) {
    guide = `<p class="zb-guide zb-tone-warn">${icon("arrowRight", "mt-0.5 size-4 shrink-0")}<span><strong>还有 ${pending} 项建议处理</strong>：不阻断发布，但处理后海外投放更稳；${tab === "adlaw" ? "也别忘了切到「当地礼节习俗排查」" : "可切回「当地广告法排查」复核"}。</span></p>`;
  }
  return `<div class="space-y-3">
    <div class="grid grid-cols-2 gap-2.5 @2xl:grid-cols-4">
      ${tiles.map(([tone, label, value, note]) => `<div class="zb-stat ${tone} min-w-0">
        <div class="truncate text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${label}</div>
        <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5"><span class="zb-num text-[1.6rem]">${value}</span><span class="whitespace-nowrap text-[11px] font-medium text-[var(--tone-ink)]">${note}</span></div>
      </div>`).join("")}
    </div>
    <div class="zb-meter" role="img" aria-label="风险雷达：阻断 ${blockers}，待处理 ${pending}，已通过 ${resolved}">
      <span style="width:${width(blockers)};background:var(--danger)"></span>
      <span style="width:${width(pending)};background:var(--warn)"></span>
      <span style="width:${width(resolved)};background:var(--ok)"></span>
    </div>
    ${guide}
  </div>`;
}

export function renderProductReviewStep(p: ProjectData, tab: ReviewTab): string {
  const { adLaw: law, cultural: customs } = scanProductCompliance(p);
  const open = (list: Finding[]) => list.filter((finding) => !finding.selectedOption).length;
  const all = [...law, ...customs];
  const blockers = all.filter((finding) => finding.severity === "blocker" && !finding.selectedOption).length;
  const pending = open(all) - blockers;
  const resolved = all.length - open(all);
  const base = "/hx/workbench/" + encodeURIComponent(p.id) + "/review";
  const active = tab === "adlaw" ? law : customs;
  const tabs = [["adlaw", "当地广告法排查", law], ["customs", "当地礼节习俗排查", customs]] as const;
  const usFt = p.market === "US" && p.productCopy
    ? [p.productCopy.subheadline, ...p.productCopy.bullets].join(" ").match(/(?:\d+(?:\.\d+)?)\s*ft\b/i)?.[0] : undefined;
  const mode = getProductWorkflowMode(p);
  const modeNote = mode === "audit"
    ? `<p class="zb-guide zb-tone-info">${icon("shield", "mt-0.5 size-4")}<span><strong>文案审核修改模式</strong>：正在审核您上传的宣传推广文案（对照原始产品素材与 ${esc(PRODUCT_MARKET_FRAMEWORK[p.market])}），点选方案即可直接改写违规项。</span></p>`
    : `<p class="zb-guide zb-tone-ok">${icon("sparkles", "mt-0.5 size-4")}<span><strong>从零生成模式 · 预检</strong>：当前未上传待审推广文案，系统正在对基于原始素材生成的海外文案执行合规与礼节预检。</span></p>`;
  return `
    <section class="space-y-4">
      ${modeNote}
      ${mode === "audit" ? reconcileCarryOver(p) : ""}
      ${renderRadar(law, customs, blockers, pending, resolved, tab)}
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="zb-seg-group">
          ${tabs.map(([key, label, list]) => {
            const left = open(list);
            return `
            <button type="button" hx-get="${base}?tab=${key}" ${target} aria-pressed="${tab === key}"
              class="zb-seg-tab focus-visible:outline-2 focus-visible:outline-primary">
              ${label} (${list.length})${left ? `<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>` : ""}
            </button>`;
          }).join("")}
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${esc(PRODUCT_MARKET_FRAMEWORK[p.market])}"><span>适用 · ${esc(PRODUCT_MARKET_FRAMEWORK[p.market])}</span></span>
          ${
            open(all) > 0
              ? `<button type="button" hx-post="${base}/apply-best?tab=${tab}" hx-target="#main-view" hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap" data-variant="primary" data-size="sm">${icon("sparkles", "size-3.5")}一键采纳推荐方案 (${open(all)})</button>`
              : `<span class="zb-chip zb-tone-ok">${icon("check", "size-3")}已全部采纳方案</span>`
          }
          <button type="button" hx-post="${base}/rescan?tab=${tab}" ${target}
            class="btn whitespace-nowrap" data-variant="outline" data-size="sm">${icon("refresh", "size-3.5")}重新扫描当前内容</button>
        </div>
      </div>

      <div class="space-y-3">
        ${active.map((finding) => findingCard(p, finding, tab)).join("") ||
          `<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${icon("check", "size-4 text-[var(--ok)]")}当前内容未命中此类排查规则。</p>`}
      </div>

      <ul aria-label="五维礼节状态" class="zb-header bottom-3 z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-border p-1.5 text-xs @2xl:grid-cols-5 lg:sticky">
        ${CULTURAL_DIMS.map((dimension) => {
          const findings = customs.filter((finding) => finding.dimension === dimension);
          const left = open(findings);
          const status = dimension === "度量衡习惯" && usFt ? " · 美区已补 " + esc(usFt) : "";
          const tone = left ? "zb-tone-warn" : findings.length || status ? "zb-tone-ok" : "zb-tone-neutral";
          return `<li class="${tone} flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--tone-soft)] px-2 py-1.5 text-center font-medium text-foreground"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="min-w-0 break-words">${dimension}<span class="text-[var(--tone-ink)]">${left ? " · " + left + " 待处理" : findings.length && !status ? " · 已处理" : ""}${status}</span></span></li>`;
        }).join("")}
      </ul>
    </section>`;
}

export function confirmProductRisk(count: number): Promise<boolean> {
  const message = "仍有 " + count + " 项阻断发布红线尚未选定方案，是否带风险标记继续生成成品？";
  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return Promise.resolve(window.confirm(message));
  if (document.getElementById("product-risk-dialog")) return Promise.resolve(false);
  const dialog = document.createElement("dialog");
  dialog.id = "product-risk-dialog";
  dialog.setAttribute("aria-labelledby", "product-risk-title");
  dialog.className = "m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:bg-black/45";
  dialog.innerHTML = `
    <h2 id="product-risk-title" class="text-base font-semibold">确认带风险继续</h2>
    <p class="mt-2 text-sm text-muted-foreground">${message}</p>
    <form method="dialog" class="mt-5 flex flex-wrap justify-end gap-2">
      <button class="btn" data-variant="outline" data-size="sm" value="stay" autofocus>留在这里处理</button>
      <button class="btn" data-variant="primary" data-size="sm" value="proceed">带风险继续</button>
    </form>`;
  document.body.append(dialog);
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => {
      resolve(dialog.returnValue === "proceed");
      dialog.remove();
    }, { once: true });
    dialog.showModal();
  });
}

