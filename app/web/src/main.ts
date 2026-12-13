import { rememberStudio, stepRoute } from "./drama/remake/project";
import { matchDramaScenesWithAi, runDramaAiTranslation, syncDramaView } from "./drama/actions";
import { automaticDramaAnalysis } from "./drama/permissions";
import "./styles.css";
import { installAutoRiskScan, riskScanKey, runDramaRiskScan } from "./drama/riskScan";
import { installDramaShowcase } from "./views/landingDrama";
import { installZhihuAuth } from "./zhihu/auth";
import "./zhihu/giveBack";
import htmx from "htmx.org";
import { callLlmChat, getBackendCapabilities, hasLiveLlm, hydrateBackendCapabilities } from "./engine/llm";
import { type UploadedFilePayload } from "./engine/parser";
import { installHtmxMockAdapter } from "./mock/htmxAdapter";
import { LANG_META, MARKET_META, store, type ReviewTab, type StepKey } from "./mock/store";
import { runWithAiTransition } from "./ui/aiLoader";
import { copyVisible } from "./ui/copyVisible";
import { mountAiAssistant } from "./ui/assistant";
import { parseProductFiles, PRODUCT_FILE_ACCEPT } from "./product/fileParser";
import { refreshProductInsights } from "./product/insights";
import { productBlockers } from "./product/compliance";
import { assembleProductCopy } from "./product/generator";
import {
  cutoutCurrentProductImage,
  generateHeroImageForProject,
  generateOrAuditProductCopy,
  handleProductEdit,
  rewriteProductCopy,
  uploadProductImage,
} from "./product/studio";
import {
  applyRedTeamFixForProject,
  generateZhihuFeedbackForProject,
  queueZhihuTopicForProject,
  runRedTeamForProject,
  runZhihuConsensusForProject,
} from "./product/ecosystem";
import { confirmProductRisk } from "./product/step3View";
import { downloadBlob, handleProductExportAction } from "./product/export";
import { inlinePosterAssets, posterPdf, posterPng } from "./product/posterPro";
import { generateAiPoster, saveAiPosterText } from "./product/aiPoster";
import type { PosterRatio } from "./product/posterThemes";
import { dismissReconcileGuide, loadLawForFinding, loadZhihuForFinding, renderReconcileCard, toggleReconcileTry } from "./product/reconcileView";
import { escapeHtml } from "./views/home";

declare global {
  interface Window {
    htmx: typeof htmx;
    zbToast: (msg: string) => void;
    zbCopyPreview: (review: boolean) => void;
    zbDownloadText: (filename: string, content: string) => void;
    zbDownloadPosterPng: (filename: string, svgHtml: string) => void;
    zbDownloadPosterPdf: (filename: string, svgHtml: string, ratio: PosterRatio) => Promise<void>;
    zbChangeUploadScenario: (select: HTMLSelectElement) => void;
    zbPickModalFiles: (role: "evidence" | "draft", accept: string, category: string) => void;
    zbReadUploadFiles: (input: HTMLInputElement) => Promise<void>;
    zbReadDraftFiles: (input: HTMLInputElement) => Promise<void>;
    zbRemoveModalFile: (role: "evidence" | "draft", index: number) => void;
    zbSyncModalModeBadge: () => void;
    zbTriggerWorkbenchUpload: (projectId: string, role: "evidence" | "draft", accept: string, category: string) => void;
    zbAppendProjectFiles: (projectId: string, input: HTMLInputElement) => Promise<void>;
    zbReconcileTry: (projectId: string, findingId: string) => void;
    zbReconcileZhihu: (projectId: string, findingId: string) => void;
    zbReconcileLaw: (projectId: string, findingId: string) => void;
    zbReconcileGuideDismiss: () => void;
    zbAdvanceStep: (projectId: string, nextStep: StepKey) => Promise<void>;
    zbRescanWithAi: (projectId: string, reviewTab: ReviewTab) => Promise<void>;
    zbUploadProductImage: (projectId: string, input: HTMLInputElement) => Promise<void>;
    zbGenerateHeroImage: (projectId: string, step: StepKey, reviewTab: ReviewTab) => Promise<void>;
    zbGenerateAiPoster: (projectId: string, step: StepKey, reviewTab: ReviewTab) => Promise<void>;
    zbSaveAiPosterText: (projectId: string) => void;
    zbDownloadPosterSvg: (filename: string, svgHtml: string) => Promise<void>;
    zbCutoutProductImage: (projectId: string, step: StepKey, reviewTab: ReviewTab) => Promise<void>;
    zbRunZhihuConsensus: (projectId: string) => Promise<void>;
    zbRunProductRedTeam: (projectId: string) => Promise<void>;
    zbApplyRedTeamFix: (projectId: string, reviewId: string) => void;
    zbQueueZhihuTopic: (projectId: string, reviewId: string) => void;
    zbGenerateZhihuFeedback: (projectId: string) => Promise<void>;
    zbAiRewriteProduct: (projectId: string) => Promise<void>;
    zbAiGenerateOrAuditProduct: (projectId: string) => Promise<void>;
    zbAiTranslateDrama: (projectId: string) => Promise<void>;
  }
}

window.htmx = htmx;

let toastTimer: number | undefined;

function showToast(msg: string): void {
  const root = document.getElementById("toast-root");
  if (!root) return;
  if (toastTimer) window.clearTimeout(toastTimer);
  root.innerHTML = "";

  const el = document.createElement("div");
  el.className =
    "pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-md transition-opacity duration-200";
  el.innerHTML = `<span class="size-1.5 rounded-full bg-primary shrink-0"></span><span></span>`;
  const textNode = el.querySelector("span:last-child");
  if (textNode) textNode.textContent = msg;
  root.appendChild(el);

  toastTimer = window.setTimeout(() => {
    el.style.opacity = "0";
    window.setTimeout(() => {
      if (root.contains(el)) el.remove();
    }, 200);
  }, 2200);
}

window.zbToast = showToast;
window.zbCopyPreview = review => void copyVisible("export-preview",review ? "已复制审阅内容，仍有交付冲突。" : "已复制导出内容。");
installAutoRiskScan();
installDramaShowcase();
installZhihuAuth();

// 对账卡「按此试改」：只在当前页面重算，不改项目数据，也不打断别处正在做的事
function redrawReconcileCard(projectId: string): void {
  const card = document.getElementById("zb-reconcile");
  if (!card) return;
  const open = card.querySelector("details.zb-rc-more")?.hasAttribute("open");
  card.outerHTML = renderReconcileCard(store.get(projectId));
  if (open) document.querySelector("#zb-reconcile details.zb-rc-more")?.setAttribute("open", "");
}

window.zbReconcileTry = (projectId: string, findingId: string) => {
  const id = decodeURIComponent(projectId);
  toggleReconcileTry(store.get(id), findingId);
  redrawReconcileCard(id);
};

window.zbReconcileGuideDismiss = () => {
  dismissReconcileGuide();
  document.querySelector("#zb-reconcile .zb-rc-guide")?.remove();
};

window.zbReconcileLaw = (projectId: string, findingId: string) => {
  const id = decodeURIComponent(projectId);
  void loadLawForFinding(store.get(id), findingId, () => redrawReconcileCard(id));
};

window.zbReconcileZhihu = (projectId: string, findingId: string) => {
  const id = decodeURIComponent(projectId);
  void loadZhihuForFinding(store.get(id), findingId, () => redrawReconcileCard(id));
};

window.zbDownloadText = (filename: string, content: string) => {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`已下载 ${filename}`);
};

// SVG files must carry their images: AI posters reference the server asset store, so embed them first.
window.zbDownloadPosterSvg = async (filename: string, svgHtml: string) => {
  try {
    downloadBlob(filename, new Blob([await inlinePosterAssets(svgHtml)], { type: "image/svg+xml;charset=utf-8" }));
    showToast(`已下载 ${filename}`);
  } catch {
    showToast("SVG 导出失败，请确认后端服务在运行");
  }
};

window.zbDownloadPosterPng = async (filename: string, svgHtml: string) => {
  try {
    downloadBlob(filename, await posterPng(svgHtml));
    showToast(`已导出高清海报 ${filename}`);
  } catch {
    showToast("PNG 渲染失败，请改用 SVG 下载");
  }
};

window.zbDownloadPosterPdf = async (filename, svgHtml, ratio) => {
  try {
    downloadBlob(filename, await posterPdf(svgHtml, ratio));
    showToast(`已导出高清海报 ${filename}`);
  } catch {
    showToast("PDF 导出失败，请重试");
  }
};

async function readFilesAsPayloads(fileList: FileList): Promise<UploadedFilePayload[]> {
  const arr = Array.from(fileList);
  return Promise.all(
    arr.map(
      (file) =>
        new Promise<UploadedFilePayload>((resolve) => {
          const reader = new FileReader();
          const ext = (file.name.split(".").pop() ?? "TXT").toUpperCase();
          const sizeStr = file.size >= 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${file.size} B`;
          reader.onload = () => {
            resolve({
              name: file.name,
              size: sizeStr,
              type: ext,
              content: typeof reader.result === "string" ? reader.result.slice(0, 12000) : "",
            });
          };
          reader.onerror = () => resolve({ name: file.name, size: sizeStr, type: ext, content: "" });
          reader.readAsText(file, "utf-8");
        })
    )
  );
}

function renderModalFileChips(role: "evidence" | "draft", files: UploadedFilePayload[]): void {
  const listEl = document.getElementById(role === "draft" ? "proj-draft-file-list" : "proj-file-list");
  if (!listEl) return;
  listEl.innerHTML = files
    .map(
      (f, idx) =>
        `<span class="inline-flex items-center gap-1 rounded-md ${role === "draft" ? "bg-primary/15 text-primary" : "bg-secondary text-secondary-foreground"} px-2 py-0.5 text-[11px] font-medium">${f.category ? `<span class="opacity-70">[${escapeHtml(f.category)}]</span> ` : ""}${escapeHtml(f.name)} (${escapeHtml(f.size)})${f.status && f.status !== "parsed" ? ` <span title="${escapeHtml(f.note ?? "")}" class="text-destructive">无法读出文字</span>` : ""}<button type="button" class="ml-0.5 cursor-pointer opacity-70 hover:opacity-100" aria-label="移除 ${escapeHtml(f.name)}" onclick="window.zbRemoveModalFile?.('${role}',${idx})">×</button></span>`
    )
    .join("");
}

window.zbSyncModalModeBadge = () => {
  const badge = document.getElementById("proj-mode-badge");
  if (!badge) return;
  const draftHidden = document.getElementById("proj-draft-files-json") as HTMLInputElement | null;
  const draftText = document.getElementById("proj-draft-text") as HTMLTextAreaElement | null;
  let draftCount = 0;
  try {
    const arr = JSON.parse(draftHidden?.value || "[]");
    if (Array.isArray(arr)) draftCount = arr.length;
  } catch {
    draftCount = 0;
  }
  const hasDraft = draftCount > 0 || Boolean(draftText?.value.trim());
  badge.className = `zb-chip ${hasDraft ? "zb-tone-info" : "zb-tone-ok"} text-[10px]`;
  badge.textContent = hasDraft ? "审核修改模式 · 将审改您的推广文案" : "留空 = 根据原始素材生成文案";
};

window.zbPickModalFiles = (role: "evidence" | "draft", accept: string, category: string) => {
  const input = document.getElementById(role === "draft" ? "proj-draft-file-input" : "proj-file-input") as HTMLInputElement | null;
  if (!input) return;
  input.dataset.uploadCategory = category;
  input.dataset.uploadRole = role;
  input.accept = accept || PRODUCT_FILE_ACCEPT;
  input.click();
};

window.zbRemoveModalFile = (role: "evidence" | "draft", index: number) => {
  const hidden = document.getElementById(role === "draft" ? "proj-draft-files-json" : "proj-files-json") as HTMLInputElement | null;
  if (!hidden) return;
  let arr: UploadedFilePayload[] = [];
  try {
    arr = JSON.parse(hidden.value || "[]");
  } catch {
    arr = [];
  }
  arr.splice(index, 1);
  hidden.value = JSON.stringify(arr);
  renderModalFileChips(role, arr);
  if (role === "evidence") {
    const label = document.getElementById("proj-file-label");
    if (label) label.textContent = arr.length ? `已选择 ${arr.length} 份文件（可继续点击追加）` : "点击选择一份或多份 .pdf / .csv / .md / .txt / .docx 原始素材";
  }
  window.zbSyncModalModeBadge?.();
};

window.zbChangeUploadScenario = (select: HTMLSelectElement) => {
  const name = select.form?.querySelector<HTMLInputElement>("#proj-name");
  if (name) name.placeholder = select.value === "drama" ? "例如：《逆袭千金》第 2 集" : "例如：DJI Osmo Action 5 Pro 北美投放";
  const drama = select.value === "drama";
  const heading = select.form?.querySelector("#proj-source-heading");
  const format = select.form?.querySelector("#proj-format-note");
  const paste = select.form?.querySelector('label[for="proj-text"]');
  if (heading) heading.textContent = drama ? "上传剧本或字幕（可多选或追加）" : "① 原始产品素材";
  if (format) format.textContent = drama ? "支持中文或双语字幕，已有译文会保留" : "支持 .pdf / .docx / .md / .txt / .csv";
  if (paste) paste.textContent = drama ? "短剧字幕 / 剧本内容" : "或直接粘贴原始产品资料（可选）";
  const fields = select.form?.querySelector<HTMLFieldSetElement>("#proj-drama-settings");
  if (fields) {
    fields.disabled = select.value !== "drama";
    fields.classList.toggle("hidden", fields.disabled);
  }
  const input = select.form?.querySelector<HTMLInputElement>("#proj-file-input");
  if (input) input.accept = select.value === "drama" ? ".srt,.md,.txt,.csv" : PRODUCT_FILE_ACCEPT;
  const label = select.form?.querySelector("#proj-file-label");
  const stored = select.form?.querySelector<HTMLInputElement>("#proj-files-json");
  if (label && stored?.value === "[]") label.textContent = "点击选择文件（" + input?.accept + "）";
};

// Multi-file FileReader for New Project modal (evidence materials)
window.zbReadUploadFiles = async (input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const selected = Array.from(input.files);
  const form = input.form;
  const scenario = form?.querySelector<HTMLSelectElement>("#proj-scenario");
  const product = scenario?.value === "product";
  const hidden = document.getElementById("proj-files-json") as HTMLInputElement | null;
  const label = document.getElementById("proj-file-label");
  const textarea = document.getElementById("proj-text") as HTMLTextAreaElement | null;
  const category = input.dataset.uploadCategory || "";
  const explicitRole = input.dataset.uploadRole === "evidence" ? ("evidence" as const) : undefined;
  delete input.dataset.uploadCategory;
  delete input.dataset.uploadRole;
  if (product) input.accept = PRODUCT_FILE_ACCEPT;
  // Name the project after the first file when the user has not typed one (they can still edit it).
  const nameInput = form?.querySelector<HTMLInputElement>("#proj-name");
  if (nameInput && !nameInput.value.trim()) nameInput.value = selected[0].name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

  let existing: UploadedFilePayload[] = [];
  try {
    existing = JSON.parse(hidden?.value || "[]");
  } catch {
    existing = [];
  }
  let newFiles: UploadedFilePayload[];
  if (product) {
    const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
    input.disabled = true;
    if (submit) submit.disabled = true;
    if (scenario) scenario.disabled = true;
    if (label) label.textContent = "正在读取素材…";
    try {
      newFiles = (await parseProductFiles(selected, existing)).map((f) => ({
        ...f,
        ...(explicitRole ? { role: explicitRole } : {}),
        ...(category ? { category } : {}),
      }));
    } catch (error) {
      if (label) label.textContent = "点击选择文件（可继续追加）";
      showToast(error instanceof Error ? error.message : "无法读取文件");
      return;
    } finally {
      input.disabled = false;
      if (submit) submit.disabled = false;
      if (scenario) scenario.disabled = false;
      input.value = "";
    }
    if (!input.isConnected) return;
  } else {
    newFiles = await readFilesAsPayloads(input.files);
  }
  const merged = [...existing, ...newFiles];
  if (hidden) hidden.value = JSON.stringify(merged);
  if (label) label.textContent = `已选择 ${merged.length} 份文件（可继续点击追加）`;
  renderModalFileChips("evidence", merged);
  if (textarea && !product) {
    const joined = merged.map((f) => f.content).filter(Boolean).join("\n\n");
    if (joined) textarea.value = joined.slice(0, 10000);
  }
  input.value = "";
  showToast(`已读取 ${newFiles.length} 份原始素材（共 ${merged.length} 份）`);
};

// Separate promotional draft uploader in New Project modal
window.zbReadDraftFiles = async (input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const selected = Array.from(input.files);
  const form = input.form;
  const hidden = document.getElementById("proj-draft-files-json") as HTMLInputElement | null;
  const category = input.dataset.uploadCategory || "待审宣传文案";
  delete input.dataset.uploadCategory;
  delete input.dataset.uploadRole;
  input.accept = PRODUCT_FILE_ACCEPT;

  let existing: UploadedFilePayload[] = [];
  try {
    existing = JSON.parse(hidden?.value || "[]");
  } catch {
    existing = [];
  }
  const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  input.disabled = true;
  if (submit) submit.disabled = true;
  showToast("正在解析宣传推广文案…");
  let newFiles: UploadedFilePayload[];
  try {
    newFiles = (await parseProductFiles(selected, existing)).map((f) => ({
      ...f,
      role: "draft" as const,
      category,
    }));
  } catch (error) {
    showToast(error instanceof Error ? error.message : "无法读取推广文案文件");
    return;
  } finally {
    input.disabled = false;
    if (submit) submit.disabled = false;
    input.value = "";
  }
  if (!input.isConnected) return;
  const merged = [...existing, ...newFiles];
  if (hidden) hidden.value = JSON.stringify(merged);
  renderModalFileChips("draft", merged);
  window.zbSyncModalModeBadge?.();
  showToast(`已读取 ${newFiles.length} 份宣传推广文案（将进入审核修改模式）`);
};

// Trigger the single shared workbench file input with user-selected role & category (all supported formats allowed)
window.zbTriggerWorkbenchUpload = (_projectId: string, role: "evidence" | "draft", accept: string, category: string) => {
  const input = document.getElementById("wb-upload-input") as HTMLInputElement | null;
  if (!input) return;
  input.dataset.uploadRole = role;
  input.dataset.uploadCategory = category;
  input.accept = accept || PRODUCT_FILE_ACCEPT;
  input.click();
};

// Append additional files directly inside Step 1 Materials
window.zbAppendProjectFiles = async (projectId: string, input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const product = store.get(projectId).scenario === "product";
  const role: "evidence" | "draft" = input.dataset.uploadRole === "draft" ? "draft" : "evidence";
  const category = input.dataset.uploadCategory || (role === "draft" ? "待审宣传文案" : "");
  input.dataset.uploadRole = "evidence";
  input.dataset.uploadCategory = "";
  if (product) input.accept = PRODUCT_FILE_ACCEPT;

  let files: UploadedFilePayload[];
  if (product) {
    input.disabled = true;
    showToast(role === "draft" ? "正在解析宣传推广文案…" : "正在解析原始素材…");
    try {
      files = (await parseProductFiles(Array.from(input.files))).map((f) => ({
        ...f,
        role,
        ...(category ? { category } : {}),
      }));
    } catch (error) {
      showToast(error instanceof Error ? error.message : "无法读取文件");
      return;
    } finally {
      input.disabled = false;
      input.value = "";
    }
    if (!store.list("product").some((p) => p.id === projectId)) return;
  } else {
    files = await readFilesAsPayloads(input.files);
  }
  store.appendSources(projectId, files);
  input.value = "";
  if (!product || input.isConnected) {
    htmx.ajax("get", `/hx/workbench/${projectId}/materials`, { target: "#main-view", swap: "innerHTML" });
  }
  if (!product) {
    showToast("已追加短剧素材");
    return;
  }
  const unreadable = files.filter((file) => file.status && file.status !== "parsed").length;
  showToast(
    unreadable
      ? `已追加 ${files.length} 份文件，${unreadable} 份需要补录`
      : role === "draft"
        ? `已上传 ${files.length} 份宣传推广文案，进入「审核修改模式」`
        : `已上传 ${files.length} 份原始素材并提取新事实`
  );
};

// Smooth AI Step Progression (with optional lightweight Gemini/OpenAI call)
window.zbAdvanceStep = async (projectId: string, nextStep: StepKey) => {
  const p = store.get(projectId);
  if (p.scenario === "drama" && (!automaticDramaAnalysis(projectId) || !hasLiveLlm())) {
    if (nextStep === "insights") store.syncCorpusInsights(projectId);
    if (nextStep === "review") store.rescanProject(projectId);
    store.unlockStep(projectId, nextStep);
    htmx.ajax("get", `/hx/workbench/${projectId}/${stepRoute(p,nextStep)}`, { target: "#main-view", swap: "innerHTML" });
    return;
  }
  if (p.scenario === "product" && nextStep === "content") {
    const blockers = productBlockers(p).length;
    if (blockers && !(await confirmProductRisk(blockers))) return;
  }
  const stageMap: Record<StepKey, { title: string; stages: string[] }> = {
    materials: {
      title: "正在整理项目素材与事实…",
      stages: ["读取已上传文件", "提取结构化核心设定", "准备核验清单"],
    },
    insights: {
      title: "正在分析知乎跨文化语境…",
      stages: ["汇总已核验事实与原始素材",
        p.scenario === "product" ? "按术语检索知乎讨论" : "匹配知乎高赞海外踩坑经验",
        "生成本地化转译策略"],
    },
    content: {
      title: p.scenario === "drama" ? "正在生成海外双语 SRT 字幕与 9:16 视频示意图…" : "正在生成英文广告文案与海报…",
      stages:
        p.scenario === "drama"
          ? ["应用启用中的知乎语境规则与第 3 步改法", "优化海外台词节奏与 CPS 语速", "同步生成 / 匹配 9:16 放映厅视频示意图"]
          : ["融合已确认事实与转译规则", "撰写目标市场英文广告文案", "实时渲染高清宣传海报"],
    },
    review: {
      title: `正在执行 ${MARKET_META[p.market].short} 双引擎合规排查…`,
      stages: [`加载 ${MARKET_META[p.market].short} 当地广告法条款`, "执行 5 维礼节与风俗禁忌扫描", "生成可一键应用的改写方案"],
    },
  };

  const cfg = stageMap[nextStep];
  let aiNote = "";

  await runWithAiTransition(cfg.title, cfg.stages, async () => {
    if (nextStep === "insights" && p.scenario === "product") {
      await refreshProductInsights(p);
      store.save();
    } else if (nextStep === "insights") {
      const lang = store.getTargetLang(p);
      const langMeta = LANG_META[lang];
      store.syncCorpusInsights(projectId);
      if (hasLiveLlm()) {
        try {
          const sampleLines = (p.dramaCues ?? []).slice(0, 8).map((c) => c.zh).join(" / ");
          const reply = await callLlmChat(
            `Give 1 concise cultural localization tip in JSON {"term":"...","literal":"...","localized":"...","reason":"..."} (Chinese reason <= 28 chars) translating into ${langMeta.englishName} (${langMeta.label}) for ${MARKET_META[p.market].label} based on an actual idiom/slang in the input. IMPORTANT: "localized" MUST be written in ${langMeta.englishName}.`,
            `Project: ${p.name}, Target Language: ${langMeta.englishName}, Facts: ${p.facts.map((f) => f.value).filter(Boolean).join("; ").slice(0, 220)}, Sample lines: ${sampleLines.slice(0, 320)}`,
            200,
            { jsonMode: true }
          );
          if (reply) {
            const parsed = JSON.parse(reply.match(/\{[\s\S]*\}/)?.[0] ?? reply) as {
              term?: string;
              literal?: string;
              localized?: string;
              reason?: string;
            };
            if (parsed.term && parsed.localized && sampleLines.includes(parsed.term) && !p.insights.some(i => i.term === parsed.term)) {
              store.addInsight(
                projectId,
                parsed.term,
                parsed.literal || parsed.term,
                parsed.localized,
                parsed.reason ?? `基于台词提炼的 ${langMeta.short} 语境表达`,
                "AI 候选 · 待核对原帖",
                undefined,
                "ai"
              );
              aiNote = `（已用 AI 提炼 ${langMeta.short} 转译建议）`;
            }
          }
        } catch {
          // fallback
        }
      }
    } else if (nextStep === "review") {
      if (p.scenario === "drama" && !p.isDemo && hasLiveLlm() && !p.riskScan && p.riskScanKey !== riskScanKey(p)) {
        const scanRes = await runDramaRiskScan(projectId);
        if (!scanRes.ok) aiNote = "（扫描未完成，可重试未完成批次）";
        else if (scanRes.count) aiNote = `（AI 标记 ${scanRes.count} 处待核对项）`;
      }
      store.rescanProject(projectId);
    } else if (nextStep === "content" && p.scenario === "product" && !store.isStepUnlocked(p, "content")) {
      store.updateProductCopy(projectId, assembleProductCopy(p, { preserveUserEdits: true }));
    }
    if (nextStep === "content" && p.scenario === "drama" && !store.isStepUnlocked(p, "content")) {
      const [translated, sceneRes] = await Promise.all([runDramaAiTranslation(p), matchDramaScenesWithAi(p)]);
      if (translated && sceneRes.generatedCount > 0) {
        aiNote = `（已精译双语字幕并 AI 生成 ${sceneRes.generatedCount} 张 9:16 视频示意图）`;
      } else if (translated) {
        aiNote = "（已调用 AI 精译双语字幕并匹配 9:16 视频示意图）";
      } else if (sceneRes.generatedCount > 0) {
        aiNote = `（已同步 AI 生成 ${sceneRes.generatedCount} 张 9:16 视频示意图）`;
      }
    }
    store.unlockStep(projectId, nextStep);
  });

  htmx.ajax("get", `/hx/workbench/${projectId}/${stepRoute(p,nextStep)}`, { target: "#main-view", swap: "innerHTML" });
  showToast(`已进入下一步${aiNote}`);
};

window.zbRescanWithAi = async (projectId: string, reviewTab: ReviewTab) => {
  const p = store.get(projectId);
  let aiCount = 0;
  await runWithAiTransition(
    `正在调用 AI 按 ${MARKET_META[p.market].short} 规则深度重扫…`,
    ["读取当前最新文案与字幕", "调用 AI 校验当地法规与平台红线", "更新 5 维礼节习俗排查清单"],
    async () => {
      if (p.scenario === "drama" && hasLiveLlm()) {
        const res = await runDramaRiskScan(projectId);
        if (res.ok) aiCount = res.count;
      }
      store.rescanProject(projectId);
    }
  );
  htmx.ajax("get", `/hx/workbench/${projectId}/review?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
  showToast(aiCount > 0 ? `AI 已重新扫描并检出 ${aiCount} 处高风险/转译项` : "已完成最新内容合规与礼节扫描");
};

document.addEventListener("input", handleProductEdit);
window.zbUploadProductImage = (projectId, input) => uploadProductImage(projectId, input, showToast);
window.zbAiRewriteProduct = (projectId) => rewriteProductCopy(projectId, showToast);

window.zbGenerateAiPoster = (projectId: string, step: StepKey, reviewTab: ReviewTab) => generateAiPoster(projectId, step, reviewTab, showToast);
window.zbSaveAiPosterText = (projectId: string) => saveAiPosterText(projectId);
window.zbGenerateHeroImage = (projectId: string, step: StepKey, reviewTab: ReviewTab) =>
  generateHeroImageForProject(projectId, step, reviewTab, showToast);

window.zbCutoutProductImage = (projectId: string, step: StepKey, reviewTab: ReviewTab) =>
  cutoutCurrentProductImage(projectId, step, reviewTab, showToast);

window.zbRunZhihuConsensus = (projectId: string) => runZhihuConsensusForProject(projectId, showToast);
window.zbRunProductRedTeam = (projectId: string) => runRedTeamForProject(projectId, showToast);
window.zbAiGenerateOrAuditProduct = (projectId: string) => generateOrAuditProductCopy(projectId, showToast);
window.zbApplyRedTeamFix = (projectId: string, reviewId: string) =>
  applyRedTeamFixForProject(projectId, reviewId, showToast);
window.zbQueueZhihuTopic = (projectId: string, reviewId: string) =>
  queueZhihuTopicForProject(projectId, reviewId, showToast);
window.zbGenerateZhihuFeedback = (projectId: string) => generateZhihuFeedbackForProject(projectId, showToast);

// 海报放大：点「放大」或点画面空白处，在全屏层里按屏幕尺寸重绘矢量海报（标题/卖点/脚注仍是反查）
let posterZoomResize: (() => void) | undefined;
function openPosterZoom(host: Element): void {
  const source = host.querySelector("svg");
  if (!source || document.getElementById("poster-zoom-dialog")) return;
  const w = Number(source.getAttribute("width")) || 720;
  const h = Number(source.getAttribute("height")) || 900;
  // The copy lives in the same document: give its ids a new prefix so gradients and <use> stay self-contained.
  let markup = source.outerHTML;
  for (const id of new Set([...markup.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))) {
    markup = markup.split(`"${id}"`).join(`"zoom-${id}"`).split(`#${id}"`).join(`#zoom-${id}"`).split(`#${id})`).join(`#zoom-${id})`);
  }
  const dialog = document.createElement("dialog");
  dialog.id = "poster-zoom-dialog";
  dialog.setAttribute("aria-label", "海报放大预览");
  dialog.className = "m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-[#04070d]/88 backdrop:backdrop-blur-sm";
  dialog.innerHTML = `
    <div data-zoom-stage class="flex h-full w-full cursor-zoom-out flex-col items-center justify-center gap-3 p-4">
      <div data-zoom-frame class="cursor-default overflow-hidden rounded-lg shadow-[0_30px_80px_rgba(0,0,0,.55)] [&>svg]:block">${markup}</div>
      <p class="text-xs text-white/70">${window.matchMedia("(pointer: coarse)").matches ? "点击空白处或右上角 × 关闭" : "Esc 或点击空白处关闭"}</p>
    </div>
    <button type="button" data-zoom-close aria-label="关闭放大预览" autofocus
      class="absolute right-4 top-4 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/25 hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-[#9cc6ff]">
      <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    </button>`;
  document.body.append(dialog);
  const svg = dialog.querySelector<SVGSVGElement>("[data-zoom-frame] svg")!;
  const fit = () => {
    // Vector poster: scale to the screen (upscaling too), keeping room for the hint and close button.
    const scale = Math.min((window.innerWidth - 32) / w, (window.innerHeight - 80) / h);
    svg.setAttribute("width", String(Math.round(w * scale)));
    svg.setAttribute("height", String(Math.round(h * scale)));
  };
  fit();
  posterZoomResize = fit;
  window.addEventListener("resize", fit);
  dialog.addEventListener("click", (event) => {
    const t = event.target as Element;
    if (t.closest("[data-zoom-close]") || !t.closest("[data-zoom-frame]")) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (posterZoomResize) window.removeEventListener("resize", posterZoomResize);
    posterZoomResize = undefined;
    dialog.remove();
  }, { once: true });
  dialog.showModal();
}

document.addEventListener("click", (event) => {
  const target = event.target as Element | null;
  const opener = target?.closest?.("[data-poster-zoom-open]");
  if (opener) {
    const host = document.getElementById(opener.getAttribute("data-poster-zoom-open") ?? "");
    if (host) openPosterZoom(host);
    return;
  }
  const host = target?.closest?.("[data-poster-zoom]");
  if (host && host.id !== "live-poster-canvas") openPosterZoom(host);
});

// 海报即证据：点击右侧实时海报上的标题/卖点/脚注，反查定位左侧对应输入字段与溯源抽屉
document.addEventListener("click", (event) => {
  const target = event.target as Element | null;
  const posterCanvas = target?.closest?.("#live-poster-canvas");
  if (!posterCanvas) return;
  const region = target?.closest?.("[data-poster-field]") as Element | null;
  const field = region?.getAttribute("data-poster-field");
  if (!field) {
    openPosterZoom(posterCanvas);
    return;
  }

  const input = document.querySelector<HTMLElement>(`[data-product-field="${CSS.escape(field)}"]`);
  if (input) {
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    input.focus({ preventScroll: true });
    input.classList.add("ring-2", "ring-primary", "ring-offset-1");
    window.setTimeout(() => input.classList.remove("ring-2", "ring-primary", "ring-offset-1"), 1600);
    const traceGroup = input.closest("[data-trace-group]");
    const details = traceGroup?.querySelector("details") ?? (field === "subheadline" ? input.closest("form")?.querySelector("details") : null);
    if (details instanceof HTMLDetailsElement) details.open = true;
    showToast(`已反查定位至「${field}」对应字段与证据溯源`);
  } else {
    const tabChanges = document.getElementById("live-tab-changes") as HTMLButtonElement | null;
    tabChanges?.click();
    showToast("已切换至「改动留痕」查看该海报文案的事实、知乎与法规出处");
  }
});

// 规则 ↔ 海报联动：02 的规则卡悬停/聚焦时，右侧海报只亮出该规则的落点；启停规则后闪一下变化的位置
let posterFlashTimer: number | undefined;
let posterFlashing = false;
function spotlightPoster(field?: string, flash = false): void {
  const canvas = document.getElementById("live-poster-canvas");
  if (!canvas) return;
  window.clearTimeout(posterFlashTimer);
  posterFlashing = false;
  canvas.classList.remove("zb-poster-focus");
  canvas.querySelectorAll(".zb-poster-hit").forEach((el) => el.classList.remove("zb-poster-hit"));
  const region = field ? canvas.querySelector(`[data-poster-field="${CSS.escape(field)}"]`) : null;
  if (!region) return;
  region.classList.add("zb-poster-hit");
  canvas.classList.add("zb-poster-focus");
  if (flash) {
    posterFlashing = true;
    posterFlashTimer = window.setTimeout(() => spotlightPoster(spotlightCard?.getAttribute("data-poster-target") || undefined), 1800);
  }
}
let spotlightCard: Element | null = null;
const followRuleCard = (event: Event) => {
  const card = (event.target as Element | null)?.closest?.("[data-poster-target]") ?? null;
  if (card === spotlightCard) return;
  spotlightCard = card;
  // Let a toggle's flash finish; the cursor usually still rests on the card that was just re-rendered.
  if (!posterFlashing) spotlightPoster(card?.getAttribute("data-poster-target") || undefined);
};
document.addEventListener("mouseover", followRuleCard);
document.addEventListener("focusin", followRuleCard);

let pendingRuleFlash: { ruleId: string; before: string } | undefined;
// Capture phase: the local router swaps synchronously inside htmx's own click handler.
document.addEventListener("click", (event) => {
  const card = (event.target as Element | null)?.closest?.("[data-rule-toggle]")?.closest("[data-rule-id]");
  if (card) pendingRuleFlash = { ruleId: card.getAttribute("data-rule-id") ?? "", before: card.getAttribute("data-poster-target") ?? "" };
}, true);
document.addEventListener("htmx:afterSwap", (event) => {
  if (!pendingRuleFlash || (event.target as Element | null)?.id !== "main-view") return;
  const { ruleId, before } = pendingRuleFlash;
  pendingRuleFlash = undefined;
  spotlightCard = null;
  const card = document.querySelector(`[data-rule-id="${CSS.escape(ruleId)}"]`);
  // Enabling shows where the rule now lands; disabling shows the spot it just left.
  requestAnimationFrame(() => spotlightPoster(card?.getAttribute("data-poster-target") || before, true));
});

function hashToHxUrl(hash: string): string {
  const route = hash.replace(/^#\/?/, "");
  if (route.startsWith("workbench/")) return `/hx/${route}`;
  return route.startsWith("projects") ? "/hx/projects" : "/hx/landing";
}

const desktopWorkspace = window.matchMedia("(min-width: 64rem)");
let sidebarCollapsed = false;

function syncSidebarCollapse(shell: HTMLElement): void {
  const toggle = shell.querySelector<HTMLButtonElement>("[data-workspace-collapse]");
  shell.toggleAttribute("data-sidebar-collapsed", sidebarCollapsed);
  const label = sidebarCollapsed ? "展开侧边栏" : "折叠侧边栏";
  toggle?.setAttribute("aria-label", label);
  toggle?.setAttribute("aria-expanded", String(!sidebarCollapsed));
  if (toggle) toggle.title = label;
}

function setWorkspaceDrawer(shell: HTMLElement, open: boolean): void {
  const main = shell.querySelector<HTMLElement>("[data-workspace-main]");
  const menu = shell.querySelector<HTMLButtonElement>("[data-workspace-drawer-open]");
  shell.toggleAttribute("data-drawer-open", open);
  if (main) main.inert = open;
  menu?.setAttribute("aria-expanded", String(open));
  if (open) {
    window.requestAnimationFrame(() => {
      if (shell.hasAttribute("data-drawer-open")) {
        shell.querySelector<HTMLButtonElement>("button[data-workspace-drawer-close]")?.focus({ preventScroll: true });
      }
    });
  } else if (!desktopWorkspace.matches) {
    menu?.focus({ preventScroll: true });
  }
}

desktopWorkspace.addEventListener("change", () => {
  const shell = document.querySelector<HTMLElement>("[data-workspace-shell][data-drawer-open]");
  if (shell) setWorkspaceDrawer(shell, false);
});

const mainView = document.getElementById("main-view")!;
const desktopPreview = window.matchMedia("(min-width: 80rem)");
type LiveTab = "poster" | "changes";
let activeLiveTab: LiveTab = "poster";
let desktopPreviewOpen = true;
try {
  desktopPreviewOpen = localStorage.getItem("zb-right-panel") !== "closed";
  activeLiveTab = localStorage.getItem("zb-right-panel-tab") === "changes" ? "changes" : "poster";
} catch {
  // The current session still works with storage disabled.
}

const rightPanel = () => document.getElementById("workspace-right-panel");
const rightScroll = () => document.getElementById("workspace-right-scroll");
type LiveScroll = Record<LiveTab, number>;
let liveScroll: LiveScroll = { poster: 0, changes: 0 };

function rememberLiveScroll() {
  const scroll = rightScroll();
  if (scroll?.getClientRects().length) liveScroll[activeLiveTab] = scroll.scrollTop;
}

function syncLiveTab(panel: HTMLElement) {
  for (const button of panel.querySelectorAll<HTMLButtonElement>("[data-live-tab]")) {
    const selected = button.dataset.liveTab === activeLiveTab;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
    const view = document.getElementById(button.getAttribute("aria-controls") ?? "");
    if (view) view.hidden = !selected;
  }
  const scroll = rightScroll();
  if (scroll) scroll.scrollTop = liveScroll[activeLiveTab];
}

// The desktop preview shares the row below the drama workflow. In drawer mode
// the workflow scrolls with the script, leaving space for editing on small screens.
function placeDramaWorkflow(shell: HTMLElement) {
  const flow = shell.querySelector<HTMLElement>(".zb-studio-flow");
  const parent = shell.querySelector<HTMLElement>(desktopPreview.matches ? "[data-workspace-header]" : "#workspace-scroll");
  if (!flow || !parent || flow.parentElement === parent) return;
  const focus = document.activeElement;
  if (desktopPreview.matches) parent.append(flow);
  else parent.prepend(flow);
  if (focus instanceof HTMLElement && flow.contains(focus)) focus.focus({preventScroll:true});
}

function setRightPanel(shell: HTMLElement, open: boolean, animate = false) {
  const panel = rightPanel();
  if (!panel) return;
  const overlay = open && !desktopPreview.matches;
  shell.toggleAttribute("data-right-panel-open", open);
  shell.toggleAttribute("data-right-panel-enter", overlay && animate);
  if (overlay) {
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
  } else {
    panel.removeAttribute("role");
    panel.removeAttribute("aria-modal");
  }
  for (const el of shell.querySelectorAll<HTMLElement>("#workspace-sidebar, [data-workspace-header], #workspace-scroll")) {
    el.inert = overlay;
  }
  for (const toggle of shell.querySelectorAll<HTMLButtonElement>("[data-right-panel-toggle]")) {
    toggle.setAttribute("aria-expanded", String(open));
    if (toggle.hasAttribute("data-right-panel-open-only")) toggle.hidden = open;
    const label = toggle.querySelector("[data-right-panel-label]");
    if (label) label.textContent = open ? "收起预览" : "展开预览";
  }
  if (open) syncLiveTab(panel);
}

function closeRightDrawer(shell: HTMLElement) {
  rememberLiveScroll();
  setRightPanel(shell, false);
  shell.querySelector<HTMLButtonElement>("[data-workspace-header] [data-right-panel-toggle]")?.focus({ preventScroll: true });
}

function selectLiveTab(tab: LiveTab, focus = false) {
  const panel = rightPanel();
  if (!panel) return;
  rememberLiveScroll();
  activeLiveTab = tab;
  try { localStorage.setItem("zb-right-panel-tab", tab); } catch { /* Keep the selection in this session. */ }
  syncLiveTab(panel);
  if (focus) document.getElementById("live-tab-" + tab)?.focus({ preventScroll: true });
}

desktopPreview.addEventListener("change", () => {
  const panel = rightPanel();
  const shell = mainView.querySelector<HTMLElement>("[data-workspace-shell]");
  if (!shell) return;
  placeDramaWorkflow(shell);
  if (!panel) return;
  const focusWasInPanel = panel.contains(document.activeElement);
  rememberLiveScroll();
  if (!desktopPreview.matches && focusWasInPanel) closeRightDrawer(shell);
  else setRightPanel(shell, desktopPreview.matches && desktopPreviewOpen);
});

interface ViewPosition {
  route?: string;
  windowY: number;
  workspaceY: number;
  sidebarY: number;
  tabsX: number;
  drawerOpen: boolean;
  openDramaDrawers: string[];
  rightOpen: boolean;
  rightFocus?: string;
}

const mainSwaps = new WeakMap<XMLHttpRequest, ViewPosition>();
const workspaceScroll = () => document.getElementById("workspace-scroll");
const sidebarScroll = () => document.getElementById("workspace-projects");
const workbenchTabs = () => mainView.querySelector<HTMLElement>("[data-workspace-header] [role='tablist'],.zb-studio-flow [role='tablist']");

function revealActiveWorkbenchTab(tabs = workbenchTabs()): void {
  const active = tabs?.querySelector<HTMLElement>('[aria-selected="true"]');
  if (!tabs || !active) return;
  const visible = tabs.getBoundingClientRect();
  const tab = active.getBoundingClientRect();
  if (tab.right > visible.right) tabs.scrollLeft += tab.right - visible.right;
  else if (tab.left < visible.left) tabs.scrollLeft += tab.left - visible.left;
}

window.addEventListener("resize", () => revealActiveWorkbenchTab());
history.scrollRestoration = "manual";

// Use the rendered route so local POSTs and same-step GETs restore position,
// while cross-project and cross-step navigation start at the top.
mainView.addEventListener("htmx:beforeSwap", (event) => {
  const { target, xhr } = (event as CustomEvent<{ target: HTMLElement; xhr: XMLHttpRequest }>).detail;
  if (target !== mainView) return;
  const view = mainView.firstElementChild as HTMLElement | null;
  rememberLiveScroll();
  const focused = document.activeElement;
  mainSwaps.set(xhr, {
    route: view?.dataset.viewRoute,
    windowY: window.scrollY,
    workspaceY: workspaceScroll()?.scrollTop ?? 0,
    sidebarY: sidebarScroll()?.scrollTop ?? 0,
    tabsX: workbenchTabs()?.scrollLeft ?? 0,
    openDramaDrawers: [...mainView.querySelectorAll<HTMLDetailsElement>("details[data-drawer-id][open]")].map((el) => el.dataset.drawerId ?? ""),
    drawerOpen: view?.hasAttribute("data-drawer-open") ?? false,
    rightOpen: view?.hasAttribute("data-right-panel-open") ?? false,
    rightFocus: focused && rightPanel()?.contains(focused) ? focused.id : undefined,
  });
});

const workspaceTitle = document.title;
const workspaceIcon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
const workspaceIconUrl = workspaceIcon?.href;
const landingIconUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23056DE8'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-size='18' font-family='sans-serif' font-weight='700'%3E知%3C/text%3E%3C/svg%3E";

mainView.addEventListener("htmx:afterSwap", (event) => {
  const { target, xhr } = (event as CustomEvent<{ target: HTMLElement; xhr: XMLHttpRequest }>).detail;
  if (target !== mainView) return;
  const previous = mainSwaps.get(xhr);
  mainSwaps.delete(xhr);
  const view = mainView.firstElementChild as HTMLElement | null;
  const route = view?.dataset.viewRoute;
  if (!view || !route) return;

  const landing = route === "landing";
  document.title = landing ? "Zhihu Bridge · 知乎跨文化认知转译舱" : workspaceTitle;
  if (workspaceIcon && workspaceIconUrl) {
    workspaceIcon.type = landing ? "image/svg+xml" : "image/png";
    workspaceIcon.href = landing ? landingIconUrl : workspaceIconUrl;
  }

  const hash = `#/${route}`;
  const sameRoute = route === previous?.route;
  if (location.hash !== hash) {
    if (!previous?.route || sameRoute) history.replaceState(null, "", hash);
    else history.pushState(null, "", hash);
  }

  const canvas = workspaceScroll();
  if (canvas) {
    syncSidebarCollapse(view);
    placeDramaWorkflow(view);
    const sameProject = sameRoute || (route.startsWith("workbench/") &&
      route.split("/")[1] === previous?.route?.split("/")[1]);
    if (!sameProject) liveScroll = { poster: 0, changes: 0 };
    const open = desktopPreview.matches ? desktopPreviewOpen : sameRoute && previous.rightOpen;
    setRightPanel(view, open);
    if (open && sameRoute && previous.rightFocus !== undefined) {
      const focus = document.getElementById(previous.rightFocus) ?? document.getElementById("workspace-right-dismiss");
      if (focus?.getClientRects().length) focus.focus({ preventScroll: true });
    }
    canvas.scrollTop = sameRoute ? previous.workspaceY : 0;
    const library = sidebarScroll();
    if (library) library.scrollTop = previous?.sidebarY ?? 0;
    const tabs = workbenchTabs();
    if (sameRoute && tabs) tabs.scrollLeft = previous.tabsX;
    else revealActiveWorkbenchTab(tabs);
    if (previous?.drawerOpen) {
      view.querySelector<HTMLButtonElement>("[data-workspace-drawer-open]")?.focus({ preventScroll: true });
    }
  }
  if (sameRoute) {
    for (const drawer of view.querySelectorAll<HTMLDetailsElement>("details[data-drawer-id]")) {
      if (previous.openDramaDrawers.includes(drawer.dataset.drawerId ?? "")) drawer.open = true;
    }
  }
  window.scrollTo({ top: sameRoute ? previous.windowY : 0, behavior: "instant" });
  syncDramaView(view, sameRoute);
  const [,studioId,part]=route.split("/")
  const mode=part==="retell"?"remake":part
  if((mode==="content"||mode==="remake"||mode==="films") && view.querySelector(".zb-studio-flow")) rememberStudio(studioId,mode)
  if (mode === "remake") {
    void import("./drama/remake/controller").then(({ mountRemake }) => mountRemake(view));
  }
  if (mode === "films") {
    void import("./drama/remake/films").then(({ mountFilms }) => mountFilms(view));
  }
});

installHtmxMockAdapter({
  onToast: showToast,
  onCloseModal: () => {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot) modalRoot.innerHTML = "";
  },
});

window.addEventListener("hashchange", () => {
  htmx.ajax("get", hashToHxUrl(location.hash), { target: "#main-view", swap: "innerHTML" });
});

mainView.addEventListener("click", (event) => {
  const target = event.target as Element;
  if (target.closest("[data-theme-toggle]")) {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("zb-theme", isDark ? "dark" : "light");
    } catch {
      // The theme still applies for this session without persistent storage.
    }
    return;
  }

  const section = target.closest<HTMLElement>("[data-landing-section]")?.dataset.landingSection;
  const uploaded=target.closest<HTMLElement>("[data-cut-upload]")?.dataset.cutUpload
  if(uploaded){void import("./drama/remake/director").then(({openUploaded})=>openUploaded(uploaded));return}
  const release=target.closest<HTMLElement>("[data-release]")
  if(release){
    const isProduct = release.dataset.release === "product" || release.dataset.release === "context";
    void import("./views/release").then(({openRelease})=>openRelease(isProduct?"product":"drama",undefined,27,release.dataset.release==="context"))
    return
  }
  if (section) {
    document.getElementById(section)?.scrollIntoView({ block: "start" });
    return;
  }

  const shell = target.closest<HTMLElement>("[data-workspace-shell]");
  if (!shell) return;
  if (target.closest("[data-right-panel-toggle]")) {
    rememberLiveScroll();
    const open = !shell.hasAttribute("data-right-panel-open");
    if (desktopPreview.matches) {
      desktopPreviewOpen = open;
      try { localStorage.setItem("zb-right-panel", open ? "open" : "closed"); } catch { /* Keep the preference in this session. */ }
    }
    setRightPanel(shell, open, true);
    if (open && !desktopPreview.matches) document.getElementById("workspace-right-dismiss")?.focus({ preventScroll: true });
    else if (target.closest("[data-right-panel-open-only]")) {
      shell.querySelector<HTMLButtonElement>("[data-workspace-header] [data-right-panel-toggle]")?.focus({ preventScroll: true });
    }
  } else if (target.closest("[data-right-panel-close], [data-right-panel-backdrop]") ||
    (!desktopPreview.matches && target.closest("[data-right-panel-jump]"))) {
    closeRightDrawer(shell);
  } else if (target.closest("[data-live-tab]")) {
    selectLiveTab(target.closest('[data-live-tab="changes"]') ? "changes" : "poster");
  } else if (target.closest("[data-workspace-collapse]")) {
    sidebarCollapsed = !sidebarCollapsed;
    syncSidebarCollapse(shell);
    revealActiveWorkbenchTab();
  } else if (target.closest("[data-workspace-drawer-open]")) {
    setWorkspaceDrawer(shell, true);
  } else if (target.closest("[data-workspace-drawer-close]") ||
    (shell.hasAttribute("data-drawer-open") && target.closest('[hx-target="#modal-root"]'))) {
    setWorkspaceDrawer(shell, false);
  }
});

mainView.addEventListener("keydown", (event) => {
  const panel = rightPanel();
  const target = event.target as Element;
  if (target.closest("[data-live-tab]") && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
    event.preventDefault();
    const tab = event.key === "Home" ? "poster" : event.key === "End" ? "changes" : activeLiveTab === "poster" ? "changes" : "poster";
    selectLiveTab(tab, true);
    return;
  }
  if (panel?.getAttribute("aria-modal") === "true") {
    if (event.key === "Escape") {
      event.stopPropagation();
      const shell = panel.closest<HTMLElement>("[data-workspace-shell]");
      if (shell) closeRightDrawer(shell);
    } else if (event.key === "Tab") {
      const controls = [...panel.querySelectorAll<HTMLElement>("button, a[href], [tabindex]")]
        .filter((control) => control.tabIndex >= 0 && !control.hasAttribute("disabled") && control.getClientRects().length);
      if (document.activeElement === (event.shiftKey ? controls[0] : controls.at(-1))) {
        event.preventDefault();
        (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
      }
    }
    return;
  }
  const drawer = mainView.querySelector<HTMLElement>("[data-workspace-shell][data-drawer-open]");
  if (!drawer) return;
  if (event.key === "Escape") {
    event.stopPropagation();
    setWorkspaceDrawer(drawer, false);
  } else if (event.key === "Tab") {
    const controls = Array.from(drawer.querySelectorAll<HTMLElement>("#workspace-sidebar a, #workspace-sidebar button"))
      .filter((control) => control.getClientRects().length > 0);
    const edge = event.shiftKey ? controls[0] : controls.at(-1);
    if (document.activeElement === edge) {
      event.preventDefault();
      (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
    }
  }
});

// Close modal on Escape or backdrop click
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot && modalRoot.innerHTML) modalRoot.innerHTML = "";
  }
});
document.getElementById("modal-root")?.addEventListener("click", (e) => {
  const target = e.target as HTMLElement;
  void handleProductExportAction(e, showToast);
  if (target.hasAttribute("data-modal-backdrop") || target.closest("[data-product-export] [data-export-fix]")) {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot) modalRoot.innerHTML = "";
  }
});

// Continuous 2-Act Liu Kanshan Hero Animation + Smooth 60fps Mouse-Tracking 3D Parallax
const HERO_STORY_SEQUENCE: { act: "left" | "center" | "right"; duration: number }[] = [
  { act: "left", duration: 3400 },
  { act: "center", duration: 850 },
  { act: "right", duration: 3400 },
  { act: "center", duration: 850 },
];

let storyStep = 0;
let heroPointerActive = false;
let targetNx = 0;
let targetNy = 0;
let curNx = 0;
let curNy = 0;

function setHeroAct(act: "left" | "center" | "right"): void {
  const stage = document.getElementById("hero-story-stage");
  if (!stage || stage.dataset.heroAct === act) return;
  stage.dataset.heroAct = act;
  const fLeft = document.getElementById("kanshan-f-left");
  const fCenter = document.getElementById("kanshan-f-center");
  const fRight = document.getElementById("kanshan-f-right");
  const ripple = document.getElementById("hero-tap-ripple");

  if (fLeft) fLeft.style.opacity = act === "left" ? "1" : "0";
  if (fCenter) fCenter.style.opacity = act === "center" ? "1" : "0";
  if (fRight) fRight.style.opacity = act === "right" ? "1" : "0";
  if (ripple) ripple.style.display = act === "left" ? "block" : "none";
}

function tickHeroStory(): void {
  const cur = HERO_STORY_SEQUENCE[storyStep % HERO_STORY_SEQUENCE.length];
  if (!heroPointerActive && document.getElementById("hero-story-stage")) {
    setHeroAct(cur.act);
  }
  storyStep = (storyStep + 1) % HERO_STORY_SEQUENCE.length;
  window.setTimeout(tickHeroStory, cur.duration);
}

window.setTimeout(tickHeroStory, 300);

// Delegated mouse-tracking on the Hero zone: smooth 3D tilt + gaze-following Liu Kanshan + curved grid shutter wave
function updateHeroGridForPointer(clientX: number | null, clientY: number | null): void {
  const svg = document.getElementById("hero-curved-grid");
  if (!svg) return;
  const tiles = svg.querySelectorAll<SVGPathElement>(".zb-grid-tile");
  if (!tiles.length) return;

  if (clientX === null || clientY === null) {
    tiles.forEach((tile) => {
      tile.classList.remove("is-lit");
      if (tile.dataset.outer === "1" && tile.dataset.ambient !== "1") {
        tile.classList.remove("is-open");
      }
    });
    return;
  }

  const rect = svg.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const svgX = ((clientX - rect.left) / rect.width) * 1350;
  const svgY = ((clientY - rect.top) / rect.height) * 560;

  tiles.forEach((tile) => {
    const cx = Number(tile.dataset.cx || 675);
    const cy = Number(tile.dataset.cy || 260);
    const dist = Math.hypot(svgX - cx, svgY - cy);

    if (dist < 135) {
      tile.classList.add("is-lit");
      tile.classList.remove("is-open");
    } else if (dist < 270 || tile.dataset.outer === "1") {
      tile.classList.remove("is-lit");
      tile.classList.add("is-open");
    } else if (tile.dataset.ambient !== "1") {
      tile.classList.remove("is-lit", "is-open");
    }
  });
}

// Ambient staggered tile-shutter ripple (exact tars.pro-inspired living grid motion)
function tickAmbientGridTiles(): void {
  const svg = document.getElementById("hero-curved-grid");
  if (svg) {
    const tiles = Array.from(svg.querySelectorAll<SVGPathElement>(".zb-grid-tile"));
    if (tiles.length > 0) {
      // Pick 6–8 tiles to gently open/breathe with staggered random delays
      const openCount = 7;
      const chosen = new Set<number>();
      while (chosen.size < Math.min(openCount, tiles.length)) {
        chosen.add(Math.floor(Math.random() * tiles.length));
      }
      tiles.forEach((tile, idx) => {
        const shouldOpen = chosen.has(idx);
        const delay = Math.floor(Math.random() * 480);
        window.setTimeout(() => {
          tile.dataset.ambient = shouldOpen ? "1" : "0";
          if (!heroPointerActive) {
            if (shouldOpen) {
              tile.classList.add(idx % 3 === 0 ? "is-lit" : "is-open");
              if (idx % 3 === 0) tile.classList.remove("is-open");
              else tile.classList.remove("is-lit");
            } else {
              tile.classList.remove("is-open", "is-lit");
            }
          }
        }, delay);
      });
    }
  }
  window.setTimeout(tickAmbientGridTiles, 1650);
}
window.setTimeout(tickAmbientGridTiles, 260);

window.addEventListener("pointermove", (e) => {
  const zone = document.getElementById("hero-interactive-zone");
  if (!zone) {
    heroPointerActive = false;
    return;
  }
  const rect = zone.getBoundingClientRect();
  const inside =
    e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
  if (!inside) {
    if (heroPointerActive) updateHeroGridForPointer(null, null);
    heroPointerActive = false;
    targetNx = 0;
    targetNy = 0;
    return;
  }
  heroPointerActive = true;
  targetNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
  targetNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

  if (targetNx < -0.22) setHeroAct("left");
  else if (targetNx > 0.22) setHeroAct("right");
  else setHeroAct("center");

  updateHeroGridForPointer(e.clientX, e.clientY);
});

function animateHeroParallax(): void {
  curNx += (targetNx - curNx) * 0.12;
  curNy += (targetNy - curNy) * 0.12;

  const rig = document.getElementById("hero-3d-rig");
  if (rig) {
    const rotY = +(curNx * 16).toFixed(2);
    const rotX = +(-curNy * 10).toFixed(2);
    const tx = +(curNx * 16).toFixed(2);
    const ty = +(curNy * 9).toFixed(2);
    rig.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg)`;

    const leftProp = document.getElementById("hero-prop-left");
    const rightProp = document.getElementById("hero-prop-right");
    if (leftProp) leftProp.style.transform = `translate3d(${(curNx * 6).toFixed(1)}px, calc(-50% + ${(curNy * 5).toFixed(1)}px), 24px)`;
    if (rightProp) rightProp.style.transform = `translate3d(${(curNx * 6).toFixed(1)}px, calc(-50% + ${(curNy * 5).toFixed(1)}px), 24px)`;
  }
  window.requestAnimationFrame(animateHeroParallax);
}
window.requestAnimationFrame(animateHeroParallax);

const initialUrl = hashToHxUrl(window.location.hash);
htmx.ajax("get", initialUrl, { target: "#main-view", swap: "innerHTML" });
mountAiAssistant({ onToast: showToast });

// 异步同步后端能力状态与 SQLite 持久化项目，不阻塞首屏渲染
const capsSignature = () => {
  const c = getBackendCapabilities();
  return [c.siliconflowConfigured, c.arkPosterConfigured, c.zhihuLive, c.zhihuSearchLeft].join("|");
};
const capsBefore = capsSignature();
void Promise.all([hydrateBackendCapabilities(), store.hydrateFromBackend()]).then(([, hydrated]) => {
  // The first render happens before /api/health answers. Redraw workspace views only when something the
  // view depends on actually changed (engine status, saved projects, poster panel), so first-time public
  // visitors see the real status without disturbing anything they already opened.
  const changed = capsSignature() !== capsBefore;
  if (!changed && !hydrated && !document.getElementById("ai-poster-panel")) return;
  const current = hashToHxUrl(window.location.hash);
  if (current.startsWith("/hx/projects") || current.startsWith("/hx/workbench/")) {
    htmx.ajax("get", current, { target: "#main-view", swap: "innerHTML" });
  }
});
