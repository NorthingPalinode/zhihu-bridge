import { CULTURAL_DIMS, type AdLawFinding, type CulturalFinding, type ProjectData, type ReviewTab } from "../mock/store";
import { escapeHtml as esc } from "../views/home";
import { PRODUCT_MARKET_FRAMEWORK, productFindingLink, scanProductCompliance } from "./compliance";

const target = 'hx-target="#main-view" hx-swap="innerHTML"';

function findingCard(p: ProjectData, finding: AdLawFinding | CulturalFinding, tab: ReviewTab): string {
  const base = "/hx/workbench/" + esc(p.id) + "/review/" + tab + "/" + encodeURIComponent(finding.id);
  const numeric = "category" in finding && finding.category === "numeric_guard";
  const blocker = finding.severity === "blocker" && !finding.selectedOption;
  const context = "clause" in finding ? finding.clause : finding.dimension;
  return `<article class="rounded-xl border bg-card p-4 ${blocker ? "border-destructive/40" : "border-border"}">
    <div class="flex flex-wrap items-center gap-2">
      <span class="badge ${blocker ? "bg-destructive text-white" : ""}"
        data-variant="${blocker ? "default" : "secondary"}">
        ${numeric ? "数值守门 · " + (finding.selectedOption ? "已应用" : "待处理")
          : blocker ? "阻断发布" : finding.selectedOption ? "已应用" : "待处理"}
      </span>
      <span class="badge font-mono" data-variant="secondary">${esc(context)}</span>
      <span class="text-xs text-muted-foreground">${esc(finding.location)}</span>
    </div>
    <h3 class="mt-3 break-words text-base font-semibold">${esc(finding.title)}</h3>
    <p class="mt-1 break-words text-sm text-muted-foreground">命中原文 · ${esc(finding.excerpt)}</p>
    <p class="mt-1 break-words text-xs text-muted-foreground">${esc(finding.reason)}</p>
    <a class="mt-1.5 inline-block text-xs font-medium text-primary hover:underline" href="${esc(productFindingLink(p, finding))}" target="_blank" rel="noopener noreferrer">
      ${tab === "adlaw" ? "查看知乎合规检索" : "查看知乎礼节检索"} ↗
    </a>
    <div class="mt-3 grid gap-2.5 sm:grid-cols-2">
      ${finding.options.map((option) => {
        const checked = finding.selectedOption === option.id;
        return `<button type="button" aria-pressed="${checked}" hx-post="${base}?option=${encodeURIComponent(option.id)}" ${target}
          class="flex min-w-0 cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-left hover:border-primary focus-visible:outline-2 focus-visible:outline-primary
          ${checked ? "border-primary bg-secondary/50" : "border-border bg-card"}">
          <span aria-hidden="true" class="mt-0.5 size-4 shrink-0 rounded-full border ${checked ? "border-4 border-primary" : "border-muted-foreground/60"}"></span>
          <span class="min-w-0 break-words">
            <span class="block text-sm font-medium">${esc(option.label)}</span>
            ${option.preview ? '<span class="mt-1 block text-xs text-muted-foreground">' + esc(option.preview) + '</span>' : ""}
          </span>
        </button>`;
      }).join("")}
    </div>
  </article>`;
}

export function renderProductReviewStep(p: ProjectData, tab: ReviewTab): string {
  const { adLaw: law, cultural: customs } = scanProductCompliance(p);
  const open = (list: (AdLawFinding | CulturalFinding)[]) => list.filter((finding) => !finding.selectedOption).length;
  const blockers = [...law, ...customs].filter((finding) => finding.severity === "blocker" && !finding.selectedOption).length;
  const base = "/hx/workbench/" + esc(p.id) + "/review";
  const active = tab === "adlaw" ? law : customs;
  const tabs = [["adlaw", "当地广告法排查", law.length], ["customs", "当地礼节习俗排查", customs.length]] as const;
  const summary = [
    ["广告法与数值待处理", open(law) + "/" + law.length],
    ["礼节风俗待处理", open(customs) + "/" + customs.length],
    ["未解除阻断项", blockers],
  ] as const;
  const usFt = p.market === "US" && p.productCopy
    ? [p.productCopy.subheadline, ...p.productCopy.bullets].join(" ").match(/(?:\d+(?:\.\d+)?)\s*ft\b/i)?.[0] : undefined;
  return `
    <section class="space-y-4">
      <dl class="surface-card grid grid-cols-3 divide-x divide-border rounded-xl py-2.5">
        ${summary.map(([label, count]) => `<div class="px-2 py-1 sm:px-5">
          <dt class="text-xs font-medium sm:text-sm">${label}</dt>
          <dd class="text-xl font-semibold tabular-nums sm:text-2xl ${typeof count === "number" && count > 0 ? "text-destructive" : ""}">${count}</dd>
        </div>`).join("")}
      </dl>
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="inline-flex flex-wrap gap-0.5 rounded-lg bg-muted p-0.5">
          ${tabs.map(([key, label, count]) => `
            <button type="button" hx-get="${base}?tab=${key}" ${target} aria-pressed="${tab === key}"
              class="cursor-pointer rounded-md px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-primary
              ${tab === key ? "bg-card font-semibold text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}">
              ${label} (${count})
            </button>`).join("")}
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="text-xs text-muted-foreground">适用 · ${esc(PRODUCT_MARKET_FRAMEWORK[p.market])}</span>
          <button type="button" hx-post="${base}/rescan?tab=${tab}" ${target}
            class="btn" data-variant="outline" data-size="sm">重新扫描当前内容</button>
        </div>
      </div>

      <div class="space-y-3">
        ${active.map((finding) => findingCard(p, finding, tab)).join("") ||
          '<p class="surface-card rounded-xl p-5 text-sm text-muted-foreground">当前内容未命中此类排查规则。</p>'}
      </div>

      <ul aria-label="五维礼节状态" class="surface-card bottom-3 z-10 flex flex-wrap items-center justify-between gap-y-2 divide-x divide-border rounded-xl py-2 text-xs lg:sticky">
        ${CULTURAL_DIMS.map((dimension) => {
          const findings = customs.filter((finding) => finding.dimension === dimension);
          const pending = open(findings);
          const status = dimension === "度量衡习惯" && usFt ? " · 美区已补 " + esc(usFt) : "";
          return `<li class="grow px-3 text-center">${dimension}<span class="${pending ? "text-secondary-foreground" : "text-muted-foreground"}">${pending ? " · " + pending + " 待处理" : findings.length && !status ? " · 已处理" : ""}${status}</span></li>`;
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

