import { MARKET_META, store, type InsightItem, type ProductAdCopy, type ProjectData, type StepKey } from "../mock/store";
import { downloadBlob } from "../ui/download";
import { icon } from "../ui/icons";
import { escapeHtml as esc } from "../views/home";
import { wrapDialog } from "../views/modals";
import { confirmedProductFacts, zhihuSearchUrl } from "./evidence";
import { normalizeProductInsights } from "./insights";
import { buildPosterSvg, inlinePosterAssets, posterPdf, posterPng, productPosterLayouts, productPosterRatios, productPosterSize, productPosterThemes } from "./posterPro";
import type { PosterRatio } from "./posterThemes";
import { buildZipBlob, type ZipEntry } from "./zipPack";
import { readProductField, type ProductTextField } from "./relapseGuard";
import {
  chosenTreatment, factDecision, markdownLine as md, markdownRow, productComplianceReport,
  productRiskLines, readProductExportReview, unresolvedProductRisk,
} from "./report";

const tabs = [
  ["primary", "英文广告与落地页文案"],
  ["posters", "多尺寸高清海报"],
  ["compliance", "合规与礼节体检报告"],
  ["knowledge", "中英口径与知乎草稿"],
] as const;
type ProductExportTab = typeof tabs[number][0];
type ExportReview = ReturnType<typeof readProductExportReview>;

const creatorUrl = "https://zhuanlan.zhihu.com/write";
const privacyNote = "发帖前请自行确认企业敏感信息脱敏与授权";
const previewId = "export-preview";
const draftId = "product-zhihu-draft";
const fullId = "product-full-delivery";

const sourceLabels = {
  live: "知乎实检", cache: "知乎缓存", seed: "知乎站内检索", ai_inferred: "AI 语境推断", custom: "自定义规则",
};

function zhihuLink(term: string, value?: string) {
  const url = value && /^https:\/\/(?:[\w-]+\.)*zhihu\.com\/[^\s<>"\\]*$/i.test(value)
    ? value : zhihuSearchUrl(term + " 出海 英文");
  return url.replaceAll("|", "%7C");
}

function terminologyLink(item: InsightItem) {
  const linkedEvidence = item.sourceMode === "live" || item.sourceMode === "cache" ||
    (item.sourceMode === "custom" && item.zhihuUrl && !/^https:\/\/www\.zhihu\.com\/search\?/i.test(item.zhihuUrl));
  const url = zhihuLink(item.term, item.zhihuUrl).replaceAll("(", "%28").replaceAll(")", "%29");
  return "[" + (linkedEvidence ? "查看来源" : "站内检索") + "](" + url + ")";
}

function primaryDocument(p: ProjectData, review: ExportReview) {
  const copy = p.productCopy;
  const confirmed = confirmedProductFacts(p);
  const currentValue = (value?: string) => value?.trim() ? md(value) : "—";
  const lines = [
    "# " + md(p.name),
    "",
    "- **Market** · " + md(MARKET_META[p.market].label),
    "- **Channel** · " + md(p.channel),
    "- **Tone** · " + md(p.tone),
    ...productRiskLines(p, review.blockers),
    "",
    "**Brand** · " + currentValue(copy?.brand),
    "",
    "**Eyebrow** · " + currentValue(copy?.eyebrow),
    "",
    "## Headline",
    currentValue(copy?.headline),
    "",
    "## Subheadline",
    currentValue(copy?.subheadline),
    "",
    "## Key selling points",
    ...[0, 1, 2].flatMap((i) => {
      const bullet = copy?.bullets[i];
      const trace = copy?.bulletTraces?.[i];
      const edited = copy?.userEditedFields?.includes("bullet:" + i);
      return [
        (i + 1) + ". " + currentValue(bullet),
        !edited && trace?.factSource ? "   - 事实来源 · " + md([trace.factLabel, trace.factSource, trace.factQuote].filter(Boolean).join(" · "))
          : "   - 事实来源 · " + (edited ? "此条已手改，请复核事实出处" : "暂无对应的事实来源记录"),
        !edited && trace?.insightTerm ? "   - 知乎转译 · " + md(trace.insightTerm) + " → " + md(trace.insightLocalized || bullet || "") +
          " · [知乎](<" + zhihuLink(trace.insightTerm, trace.zhihuUrl) + ">)" : "   - 知乎转译 · 暂无对应记录",
      ];
    }),
    "",
    "## Technical specifications",
    "| 规格 | 核验结果 | 事实来源 |",
    "| --- | --- | --- |",
    ...[...confirmed, ...review.pendingFacts].map((fact) => markdownRow(fact.label, factDecision(fact), fact.source)),
    ...(!confirmed.length && !review.pendingFacts.length ? [markdownRow("暂无规格记录", "—", "—")] : []),
    "",
    "## CTA",
    currentValue(copy?.cta),
    "",
    "## Disclaimer",
    currentValue(copy?.disclaimer),
  ];
  return lines.join("\n");
}

function zhihuDraft(p: ProjectData, review: ExportReview, active: InsightItem[]) {
  const decisions = p.facts.filter((fact) => fact.kind === "conflict" && fact.selectedOption);
  const copy = p.productCopy;
  const copyTraces = (copy?.bulletTraces ?? []).slice(0, 3).flatMap((trace, i) =>
    copy?.bullets[i] && !copy.userEditedFields?.includes("bullet:" + i) ? [{ trace, value: copy.bullets[i] }] : []);
  const translations = active.map((item) => {
    const applied = copyTraces.find(({ trace }) => trace.insightTerm === item.term && trace.insightLocalized === item.localized);
    return "- 「" + md(item.term) + "」的直译是 “" + md(item.literal) + "”。本次启用的口径为 “" +
      md(item.localized) + "”。" + (item.reason ? md(item.reason) + "。" : "") +
      (applied ? "当前成稿采用 “" + md(applied.value) + "”。" : "") + " " + terminologyLink(item);
  });
  const findings = [...review.adLaw, ...review.cultural];
  // Keep a short article while the full report retains every finding.
  const examples = [...findings.filter(chosenTreatment), ...review.blockers].slice(0, 6);
  const edits = !copy ? [] : (copy.userEditedFields ?? []).map((field) => {
    const value = readProductField(copy, field as ProductTextField);
    return "- " + md(field) + (value ? " 调整为 “" + md(value) + "”。" : " 已清空。");
  });

  return [
    "# 从中文初稿到海外广告 · " + md(p.name) + " 的改稿记录",
    "",
    "这次面向 " + md(MARKET_META[p.market].label) + " 整理广告稿，投放渠道是 " + md(p.channel) + "。",
    "",
    "## 先拍板事实，再写卖点",
    ...(decisions.length ? decisions.map((fact) => "- " + md(fact.label) + " · 本次拍板为「" + md(factDecision(fact)) + "」，依据为「" + md(fact.source) + "」。")
      : ["当前项目暂无冲突拍板记录。"]),
    ...(review.pendingFacts.length ? ["还有 " + review.pendingFacts.length + " 项事实待确认，交付文档保留了待确认标记。"] : []),
    "",
    "## 把工程术语转成读者能理解的英文",
    ...(translations.length ? translations : ["当前项目暂无启用的转译口径。"]),
    "",
    "## 记录被拦下的说法与处理方式",
    ...(examples.length ? examples.map((finding) => {
      const choice = chosenTreatment(finding);
      return "- 「" + md(finding.title) + "」命中 “" + md(finding.copyMatch || finding.excerpt) + "”。" +
        md(finding.reason) + "。" + (choice ? "本次选择「" + md(choice.label) + "」" +
          (choice.preview ? "，改写建议为 “" + md(choice.preview) + "”。" : "。") : "这项风险仍未解除。");
    }) : ["当前项目暂无已选改写或未解除的阻断项。"]),
    ...(!p.productGuardHistory?.length ? [] : ["", "### 成稿守门记录",
      ...p.productGuardHistory.slice(-5).map((event) => "- " + md(event.field) + " 命中 “" + md(event.excerpt) +
        "”。" + (event.replacement === undefined ? "润色候选已被拦下。" : event.replacement
          ? "已换成 “" + md(event.replacement) + "”。" : "已清空命中字段。"))]),
    ...(!edits.length ? [] : ["", "### 当前人工改稿", ...edits]),
    ...(review.warnings.length ? ["", "当前成稿终检仍有 " + review.warnings.length + " 条告警，原文和原因见体检报告。"] : []),
    "",
    privacyNote + "。",
  ].join("\n");
}

function knowledgeDocuments(p: ProjectData, review: ExportReview) {
  const active = normalizeProductInsights(p.insights).filter((item) => item.enabled);
  const draft = p.zhihuFeedback?.draft?.trim() || zhihuDraft(p, review, active);
  const full = [
    "# 中英术语口径表 · " + md(p.name),
    "",
    "| 中文原词 | 常见踩坑直译 | 推荐英文表达 | 来源标注 | 知乎链接 |",
    "| --- | --- | --- | --- | --- |",
    ...active.map((item) => markdownRow(item.term, item.literal, item.localized, sourceLabels[item.sourceMode ?? "seed"], terminologyLink(item))),
    ...(!active.length ? [markdownRow("暂无启用规则", "—", "—", "—", "—")] : []),
    "",
    "---",
    "",
    "## 知乎出海避坑草稿",
    "",
    draft,
  ].join("\n");
  return { full, draft };
}

function reviewBanner(p: ProjectData, review: ExportReview) {
  const groups: [number, string, StepKey, boolean][] = [
    [review.pendingFacts.length, "待确认", "materials", false],
    [review.blockers.length, "未解除阻断", "review", true],
    [review.warnings.length, "终检告警", "content", true],
  ];
  if (p.productCopy && groups.every(([count]) => !count)) {
    return '<p class="rounded-lg bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground">可安全交付 · 当前规则检查通过</p>';
  }
  const route = (step: StepKey) => {
    const target = [step, ...(step === "content" ? ["review"] as const : []), "insights", "materials"] as const;
    return target.find((item) => store.isStepUnlocked(p, item)) ?? "materials";
  };
  const focusByStep: Record<StepKey, string> = {
    materials: '[data-conflict-pending="1"], [data-source-unreadable="1"]',
    insights: "[data-rule-id]",
    review: '[data-finding-blocker="1"]',
    content: "[data-product-guard-alert], [data-product-guard]",
  };
  return `<aside class="space-y-1 rounded-lg bg-muted px-3 py-2 text-sm">
    <p class="font-medium">可继续下载与复制，请在投放前复核</p>
    ${!p.productCopy ? '<p class="text-muted-foreground">文案尚未生成</p>' : ""}
    ${groups.filter(([count]) => count).map(([count, label, step, risk]) => {
      const targetStep = route(step);
      return `
      <div class="flex flex-wrap items-center gap-x-2">
        <span class="${risk ? "text-destructive" : "text-muted-foreground"}">${count} 项${label}</span>
        <a class="font-medium text-primary hover:underline" data-export-fix data-fix-focus="${esc(focusByStep[targetStep])}" href="#/workbench/${encodeURIComponent(p.id)}/${targetStep}"
          aria-label="去处理${label}">去处理</a>
      </div>`;
    }).join("")}
  </aside>`;
}

function posterPanel(copy: ProductAdCopy, project: ProjectData) {
  const theme = productPosterThemes.find(([key]) => key === copy.posterTheme)?.[1] ?? productPosterThemes[0][1];
  const layout = productPosterLayouts.find(([key]) => key === copy.posterLayout)?.[1] ?? productPosterLayouts[0][1];
  const ratio = productPosterRatios.find(([key]) => key === copy.posterRatio)?.[1] ?? "4:5 竖版";
  return `
    <div class="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <figure class="min-w-0 rounded-lg border border-border bg-muted/50 p-3">
        <div id="export-poster-svg" data-poster-zoom title="点击放大查看" class="flex justify-center [&>svg]:h-auto [&>svg]:max-h-60 [&>svg]:max-w-full [&>svg]:w-auto">
          ${buildPosterSvg(copy, "export-poster", project)}
        </div>
        <figcaption class="mt-2 text-center text-xs text-muted-foreground">${ratio} · ${theme} · ${layout} · 点击放大</figcaption>
      </figure>
      <div class="min-w-0 space-y-2">
        ${productPosterRatios.map(([key, label]) => {
          const [width, height] = productPosterSize(key);
          return `<div class="space-y-1 rounded-lg border border-border p-2.5">
            <p class="text-sm font-medium">${label} <span class="text-xs text-muted-foreground">${width}×${height}</span></p>
            <div class="flex flex-wrap gap-2">
              ${exportButton("png", "2× 高清 PNG", { ratio: key, aria: label + " 2× 高清 PNG" })}
              ${exportButton("svg", "矢量 SVG", { ratio: key, aria: label + " 矢量 SVG" })}
              ${exportButton("pdf", "高清 PDF", { ratio: key, aria: label + " 高清 PDF" })}
            </div>
          </div>`;
        }).join("")}
        <div class="flex flex-wrap gap-2">
          ${exportButton("all-png", `一键下载全部 ${productPosterRatios.length} 种画幅 PNG`, { primary: true })}
          ${exportButton("zip-kit", icon("download", "size-3.5") + " 导出全平台 ZIP 投放包")}
        </div>
      </div>
    </div>`;
}

function exportButton(action: string, label: string, options: { source?: string; file?: string; ratio?: string; primary?: boolean; aria?: string } = {}) {
  return `<button type="button" class="btn max-w-full whitespace-normal" data-variant="${options.primary ? "primary" : "outline"}" data-size="sm"
    data-product-export-action="${action}"
    ${options.source ? `data-source="${options.source}"` : ""}
    ${options.file ? `data-file="${options.file}"` : ""}
    ${options.ratio ? `data-ratio="${options.ratio}"` : ""}
    ${options.aria ? `aria-label="${options.aria}"` : ""}>${label}</button>`;
}

function markdownPreview(content: string) {
  const html = esc(content).replaceAll("🔴 **" + unresolvedProductRisk + "**",
    '<span class="font-semibold text-destructive">🔴 **' + unresolvedProductRisk + '**</span>');
  return `<pre id="${previewId}" tabindex="0" class="max-h-64 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-muted/50 p-3 text-xs">${html}</pre>`;
}

export function renderProductExportModal(projectId: string, rawTab: string | null = "primary"): string {
  const p = store.get(projectId);
  const tab: ProductExportTab = tabs.find(([key]) => key === rawTab)?.[0] ?? "primary";
  const review = readProductExportReview(p);
  const primary = primaryDocument(p, review);
  const compliance = productComplianceReport(p, review);
  const knowledge = knowledgeDocuments(p, review);
  const content = tab === "primary" ? primary : tab === "compliance" ? compliance : knowledge.full;
  const body = tab === "posters" ? p.productCopy ? posterPanel(p.productCopy, p)
    : '<p class="rounded-lg bg-muted p-3 text-sm text-muted-foreground">进入文案与海报后可预览并下载海报。</p>'
    : `${tab === "primary" ? reviewBanner(p, review) : ""}
      ${tab === "knowledge" ? `
        <div class="space-y-2 rounded-lg border border-primary/25 bg-secondary/30 p-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold text-secondary-foreground">回流知乎社区 · 匹配相关问题并生成实战复盘</span>
            <button type="button" id="zhihu-feedback-gen-btn" class="btn h-8 whitespace-nowrap" data-variant="secondary" data-size="sm"
              onclick="window.zbGenerateZhihuFeedback?.('${esc(p.id)}')">${icon("sparkles", "size-3.5")} 匹配知乎问题 & AI 撰写复盘</button>
          </div>
          ${p.zhihuFeedback?.questions?.length ? `
            <ul class="space-y-1 pt-1">
              ${p.zhihuFeedback.questions.map((q) => `<li><a href="${esc(q.url)}" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline font-medium">${esc(q.title)} ↗</a></li>`).join("")}
            </ul>` : '<p class="text-muted-foreground">点击上方按钮，自动发现知乎最匹配的出海讨论问题，并基于本次拍板、避坑与海外压力测试记录生成可直接发布的复盘回答。</p>'}
        </div>` : ""}
      ${markdownPreview(content)}
      <div class="flex flex-wrap gap-2">
        ${exportButton("copy", tab === "knowledge" ? "复制全部" : "复制内容", { source: previewId })}
        ${exportButton("text", "下载 .md", { source: previewId, file: tab })}
        ${tab === "knowledge" ? `
          ${exportButton("copy", "复制知乎草稿", { source: draftId })}
          <a href="${creatorUrl}" target="_blank" rel="noopener noreferrer" class="btn" data-variant="outline" data-size="sm">打开知乎创作页 ↗</a>
        ` : ""}
      </div>
      ${tab === "knowledge" ? `<p class="text-xs text-muted-foreground">${privacyNote}</p>` : ""}`;

  return wrapDialog("导出交付包 · " + p.name, "产品广告与海报 · " + MARKET_META[p.market].label, `
    <div data-product-export="${esc(p.id)}" class="min-w-0 space-y-3">
      <nav aria-label="交付内容" class="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:grid-cols-4">
        ${tabs.map(([key, label]) => `<button type="button" id="product-export-tab-${key}"
          aria-pressed="${tab === key}" hx-get="/hx/modal/export/${encodeURIComponent(p.id)}?tab=${key}" hx-target="#modal-root" hx-swap="innerHTML"
          class="min-h-9 cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors
          ${tab === key ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-card hover:text-foreground"}">${label}</button>`).join("")}
      </nav>
      <div class="min-w-0 space-y-3">${body}</div>
      <div class="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
        ${p.productCopy ? exportButton("zip-kit", icon("download", "size-3.5") + " 一键打包全平台素材 (.zip)") : ""}
        ${exportButton("text", icon("download", "size-3.5") + " 下载完整交付文档 (.md)", { source: fullId, file: "delivery" })}
      </div>
      <pre id="${fullId}" hidden>${esc([primary, compliance, knowledge.full].join("\n\n---\n\n"))}</pre>
      ${tab === "knowledge" ? `<pre id="${draftId}" hidden>${esc(knowledge.draft)}</pre>` : ""}
    </div>`, "max-w-2xl");
}

export { downloadBlob };

function safeFilename(id: string) {
  // The letter prefix also avoids reserved Windows device names.
  return "zhihu-" + (id.replace(/[^a-z0-9_-]/gi, "-").slice(0, 80) || "product");
}

export async function handleProductExportAction(event: MouseEvent, toast: (message: string) => void) {
  const fixLink = (event.target as HTMLElement).closest<HTMLAnchorElement>("[data-product-export] [data-export-fix]");
  if (fixLink) {
    const selector = fixLink.dataset.fixFocus;
    if (selector) {
      const focusTarget = () => {
        const el = document.querySelector<HTMLElement>(selector);
        if (!el) return false;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
        el.classList.add("ring-2", "ring-primary");
        setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 1800);
        return true;
      };
      requestAnimationFrame(() => {
        if (!focusTarget()) setTimeout(() => { focusTarget(); }, 260);
      });
    }
    return;
  }

  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-product-export-action]");
  const panel = button?.closest<HTMLElement>("[data-product-export]");
  const p = panel && store.get(panel.dataset.productExport ?? "");
  if (!button || !p || p.scenario !== "product" || p.id !== panel?.dataset.productExport || button.disabled) return;
  const action = button.dataset.productExportAction;
  const filename = safeFilename(p.id);
  const content = button.dataset.source ? document.getElementById(button.dataset.source)?.textContent ?? "" : "";

  if (action === "copy") {
    try {
      await navigator.clipboard.writeText(content);
      toast("已复制");
    } catch {
      toast("无法写入剪贴板，可选中预览文字或下载文档");
    }
    return;
  }
  if (action === "text") {
    const suffix = button.dataset.file?.replace(/[^a-z-]/g, "") || "delivery";
    downloadBlob(filename + "-" + suffix + ".md", new Blob([content], { type: "text/markdown;charset=utf-8" }));
    toast("已发起文档下载");
    return;
  }

  const copy = p.productCopy;
  const aiModeActive = Boolean(copy && (copy.posterSource === "ai" || (copy.posterSource !== "vector" && Object.keys(copy.aiPosters ?? {}).length > 0)));
  const fallbackNote = (ratiosExported: PosterRatio[]) => {
    if (!copy || !aiModeActive) return "";
    const missing = ratiosExported.filter((r) => !copy.aiPosters?.[r]);
    if (!missing.length) return "";
    if (ratiosExported.length === 1) return "（该画幅未单独生成概念海报，已使用高精矢量版式兜底）";
    const labels = missing.map((r) => productPosterRatios.find(([k]) => k === r)?.[1] ?? r).join("、");
    return `（${labels} 未单独生图，已使用高精矢量版式兜底）`;
  };

  if (action === "zip-kit") {
    if (!copy) return;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    try {
      const enc = new TextEncoder();
      const review = readProductExportReview(p);
      const knowledge = knowledgeDocuments(p, review);
      const entries: ZipEntry[] = [
        { name: "01-ad-copy.md", data: enc.encode(primaryDocument(p, review)) },
        { name: "02-compliance-report.md", data: enc.encode(productComplianceReport(p, review)) },
        { name: "03-zhihu-feedback-draft.md", data: enc.encode(knowledge.full) },
      ];
      const allRatios: PosterRatio[] = productPosterRatios.map(([key]) => key);
      for (const ratioKey of allRatios) {
        const svg = buildPosterSvg({ ...copy, posterRatio: ratioKey }, "export-poster", p);
        if (ratioKey === copy.posterRatio) {
          entries.push({ name: `posters/poster-${ratioKey}.svg`, data: enc.encode(await inlinePosterAssets(svg)) });
        }
        const pngBlob = await posterPng(svg);
        entries.push({
          name: `posters/poster-${ratioKey}-2x.png`,
          data: new Uint8Array(await pngBlob.arrayBuffer()),
        });
      }
      const zipBlob = buildZipBlob(entries);
      downloadBlob(`${filename}-campaign-kit.zip`, zipBlob);
      toast(`已打包下载全平台 ZIP 投放包（4 画幅 2× PNG + SVG + 3 份文档）${fallbackNote(allRatios)}`);
    } catch (error) {
      const detail = error instanceof Error && error.message ? `：${error.message}` : "";
      toast(`ZIP 打包失败${detail}`);
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
    return;
  }

  const ratio = productPosterRatios.find(([key]) => key === button.dataset.ratio);
  const sizes: readonly (readonly [PosterRatio, string])[] = action === "all-png" ? productPosterRatios : ratio ? [ratio] : [];
  if (!copy || !sizes.length) return;
  const buttons = [...panel.querySelectorAll<HTMLButtonElement>('[data-product-export-action="png"], [data-product-export-action="svg"], [data-product-export-action="pdf"], [data-product-export-action="all-png"], [data-product-export-action="zip-kit"]')];
  buttons.forEach((item) => { item.disabled = true; });
  button.setAttribute("aria-busy", "true");
  let completed = 0;
  try {
    for (const [key] of sizes) {
      const svg = buildPosterSvg({ ...copy, posterRatio: key }, "export-poster", p);
      const extension = action === "svg" || action === "pdf" ? action : "png";
      const blob = extension === "svg" ? new Blob([await inlinePosterAssets(svg)], { type: "image/svg+xml;charset=utf-8" })
        : extension === "pdf" ? await posterPdf(svg, key) : await posterPng(svg);
      downloadBlob(filename + "-poster-" + key + "." + extension, blob);
      completed++;
    }
    const note = fallbackNote(sizes.map(([key]) => key));
    toast(completed > 1 ? `已发起 ${completed} 张海报下载，请查看浏览器下载列表${note}` : `已发起海报下载${note}`);
  } catch (error) {
    const detail = error instanceof Error && error.message ? `：${error.message}` : "";
    toast(completed ? `已发起 ${completed} 张下载，其余失败${detail}` : `海报导出失败${detail}`);
  } finally {
    buttons.forEach((item) => { item.disabled = false; });
    button.removeAttribute("aria-busy");
  }
}
