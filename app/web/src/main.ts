import { GATE, GATE_NAME, gateProject, rememberStudio, stepRoute } from "./drama/remake/project";
import { stages } from "./drama/conflict";
import { matchDramaScenesWithAi, runDramaAiTranslation, syncDramaView } from "./drama/actions";
import { allowAutomaticDramaAnalysis, automaticDramaAnalysis } from "./drama/permissions";
import { A1_SOURCES } from "./product/realDemoDingtalk.sources";
import { DINGTALK_A1_PROJECT } from "./product/realDemoDingtalk";
import "./styles.css";
import { installAutoRiskScan, riskScanKey, runDramaRiskScan } from "./drama/riskScan";
import { installDramaShowcase } from "./views/landingDrama";
import { installZhihuAuth } from "./zhihu/auth";
import "./zhihu/giveBack";
import htmx from "htmx.org";
import {
  callLlmChat,
  fetchRuntimeConfig,
  getBackendCapabilities,
  getRuntimeMode,
  hasLiveLlm,
  hydrateBackendCapabilities,
  isOfflineMode,
  parseLlmJson,
  setRuntimeMode,
  testRuntimeConnectivity,
  type ConnectivityTestResult,
  type RuntimeMode,
} from "./engine/llm";
import { renderRuntimeModeButton, renderSettingsModal } from "./views/modals";
import { type UploadedFilePayload } from "./engine/parser";
import { installHtmxMockAdapter } from "./mock/htmxAdapter";
import { LANG_META, MARKET_META, PLATFORM_META, store, type LangKey, type MarketKey, type PlatformKey, type ReviewTab, type ScenarioKey, type StepKey } from "./mock/store";
import { runWithAiTransition } from "./ui/aiLoader";
import { copyVisible } from "./ui/copyVisible";
import { mountAiAssistant } from "./ui/assistant";
import { parseProductFiles, PRODUCT_FILE_ACCEPT } from "./product/fileParser";
import { refreshProductInsights } from "./product/insights";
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
    zbApplyGateDramaPreset: () => void;
    zbApplyDingtalkPreset: () => void;
    zbCreateProject: (event: Event, form: HTMLFormElement) => Promise<void>;
    zbTriggerWorkbenchUpload: (projectId: string, role: "evidence" | "draft", accept: string, category: string) => void;
    zbAppendProjectFiles: (projectId: string, input: HTMLInputElement) => Promise<void>;
    zbReconcileTry: (projectId: string, findingId: string) => void;
    zbReconcileZhihu: (projectId: string, findingId: string) => void;
    zbReconcileLaw: (projectId: string, findingId: string) => void;
    zbReconcileGuideDismiss: () => void;
    zbAdvanceStep: (projectId: string, nextStep: StepKey, currentStep?: StepKey) => Promise<void>;
    zbConfirm: (title: string, message: string, confirmLabel?: string) => Promise<boolean>;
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
    zbOpenSettings: () => Promise<void>;
    zbCloseSettings: () => void;
    zbSetRuntimeMode: (mode: RuntimeMode) => Promise<void>;
    zbTestConnectivity: () => Promise<void>;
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

window.zbConfirm = (title: string, message: string, confirmLabel = "确认删除"): Promise<boolean> => {
  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  const existing = document.getElementById("zb-confirm-dialog");
  if (existing) existing.remove();
  const dialog = document.createElement("dialog");
  dialog.id = "zb-confirm-dialog";
  dialog.setAttribute("aria-labelledby", "zb-confirm-title");
  dialog.className = "m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:bg-black/45 backdrop:backdrop-blur-[2px]";
  dialog.innerHTML = `
    <div class="space-y-2">
      <h2 id="zb-confirm-title" class="text-base font-bold text-foreground">${escapeHtml(title)}</h2>
      <p class="text-xs leading-relaxed text-muted-foreground">${escapeHtml(message)}</p>
    </div>
    <form method="dialog" class="mt-5 flex flex-wrap justify-end gap-2">
      <button type="submit" value="cancel" autofocus class="btn" data-variant="outline" data-size="sm">取消</button>
      <button type="submit" value="confirm" class="btn bg-destructive text-white hover:opacity-90" data-size="sm">${escapeHtml(confirmLabel)}</button>
    </form>`;
  document.body.append(dialog);
  return new Promise((resolve) => {
    dialog.addEventListener(
      "close",
      () => {
        resolve(dialog.returnValue === "confirm");
        dialog.remove();
      },
      { once: true }
    );
    dialog.showModal();
  });
};

// Intercept every HTMX hx-confirm across the app with our crisp custom confirmation dialog
document.addEventListener("htmx:confirm", (event) => {
  const detail = (event as CustomEvent<{ question?: string; issueRequest: (skipConfirmation?: boolean) => void }>).detail;
  if (!detail?.question) return;
  event.preventDefault();
  const isReset = /重置/.test(detail.question);
  const isUndo = /撤销/.test(detail.question);
  const title = isReset ? "确认重置示例数据" : isUndo ? "确认撤销修改" : "确认删除操作";
  const label = isReset ? "确认重置" : isUndo ? "确认撤销" : "确认删除";
  void window.zbConfirm(title, detail.question, label).then((ok) => {
    if (ok) detail.issueRequest(true);
  });
});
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

async function readFilesAsPayloads(fileList: FileList | File[]): Promise<UploadedFilePayload[]> {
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
  if (name) name.placeholder = select.value === "drama" ? "例如：《豪门认亲：别动我保洁养母》" : "例如：DJI Osmo Action 5 Pro 北美投放";
  const drama = select.value === "drama";
  const heading = select.form?.querySelector("#proj-source-heading");
  const format = select.form?.querySelector("#proj-format-note");
  const paste = select.form?.querySelector('label[for="proj-text"]');
  if (heading) heading.textContent = drama ? "上传剧本或字幕（可多选或追加）" : "① 原始产品素材";
  if (format) format.textContent = drama ? "支持直接上传整包 .zip 自动解包字幕、大纲、证件照与原片 MP4" : "支持 .pdf / .docx / .md / .txt / .csv";
  if (paste) paste.textContent = drama ? "短剧字幕 / 剧本内容" : "或直接粘贴原始产品资料（可选）";
  const fields = select.form?.querySelector<HTMLFieldSetElement>("#proj-drama-settings");
  if (fields) {
    fields.disabled = select.value !== "drama";
    fields.classList.toggle("hidden", fields.disabled);
  }
  const input = select.form?.querySelector<HTMLInputElement>("#proj-file-input");
  if (input) input.accept = select.value === "drama" ? ".zip,.srt,.md,.txt,.csv" : PRODUCT_FILE_ACCEPT;
  const label = select.form?.querySelector("#proj-file-label");
  const stored = select.form?.querySelector<HTMLInputElement>("#proj-files-json");
  if (label && stored?.value === "[]") {
    label.textContent = drama
      ? "点击选择 .zip 原始素材包，或单/多份 .srt / .md / .txt / .csv"
      : "点击选择一份或多份原始素材文件（不限类别对应格式）";
  }
};

// Multi-file FileReader for New Project modal (evidence materials)
async function parseDramaZipFile(file: File): Promise<{
  suggestedName: string;
  files: UploadedFilePayload[];
  portraits: { name: string; stem: string; size?: string; url: string }[];
  videos: { name: string; url: string; isClean?: boolean; size?: string }[];
  primaryVideoUrl?: string;
}> {
  const resp = await fetch(`/api/drama/parse-zip?filename=${encodeURIComponent(file.name)}`, {
    method: "POST",
    headers: { "Content-Type": "application/octet-stream" },
    body: file,
  });
  let payload: Record<string, unknown> = {};
  try {
    payload = (await resp.json()) as Record<string, unknown>;
  } catch {
    payload = {};
  }
  if (!resp.ok || !payload.ok) {
    throw new Error(String(payload.detail || payload.message || `ZIP 解析失败（HTTP ${resp.status}）`));
  }
  const rawFiles = Array.isArray(payload.files) ? (payload.files as Record<string, unknown>[]) : [];
  const files: UploadedFilePayload[] = rawFiles
    .filter((f) => String(f.category || "") !== "readme")
    .map((f) => ({
      name: String(f.name || "未命名文件"),
      type: String(f.type || "txt").toUpperCase(),
      content: String(f.content || ""),
      size: String(f.size || "0 B"),
      status: "parsed" as const,
      category: String(f.category || "doc"),
    }));
  const portraits = Array.isArray(payload.portraits)
    ? (payload.portraits as { name: string; stem: string; size?: string; url: string }[])
    : [];
  const videos = Array.isArray(payload.videos)
    ? (payload.videos as { name: string; url: string; isClean?: boolean; size?: string }[])
    : [];
  return {
    suggestedName: String(payload.suggestedName || file.name.replace(/\.zip$/i, "")),
    files,
    portraits,
    videos,
    primaryVideoUrl: typeof payload.primaryVideoUrl === "string" ? payload.primaryVideoUrl : undefined,
  };
}

// Read uploaded files in New Project modal (supports .zip auto-unpack for drama + PDF/DOCX for product)
window.zbReadUploadFiles = async (input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const selected = Array.from(input.files);
  const form = input.form;
  const scenario = form?.querySelector<HTMLSelectElement>("#proj-scenario");
  const product = scenario?.value === "product";
  const hidden = document.getElementById("proj-files-json") as HTMLInputElement | null;
  const zipMetaEl = document.getElementById("proj-zip-meta") as HTMLInputElement | null;
  const zipSummaryEl = document.getElementById("proj-zip-summary") as HTMLElement | null;
  const label = document.getElementById("proj-file-label");
  const textarea = document.getElementById("proj-text") as HTMLTextAreaElement | null;
  const category = input.dataset.uploadCategory || "";
  const explicitRole = input.dataset.uploadRole === "evidence" ? ("evidence" as const) : undefined;
  delete input.dataset.uploadCategory;
  delete input.dataset.uploadRole;
  if (product) input.accept = PRODUCT_FILE_ACCEPT;
  const nameInput = form?.querySelector<HTMLInputElement>("#proj-name");

  let existing: UploadedFilePayload[] = [];
  try {
    existing = JSON.parse(hidden?.value || "[]");
  } catch {
    existing = [];
  }
  let zipMeta: {
    portraits: { name: string; stem: string; url: string }[];
    videos: { name: string; url: string; isClean?: boolean; size?: string }[];
    primaryVideoUrl?: string;
  } = { portraits: [], videos: [] };
  try {
    if (zipMetaEl?.value) zipMeta = { portraits: [], videos: [], ...JSON.parse(zipMetaEl.value) };
  } catch {
    zipMeta = { portraits: [], videos: [] };
  }

  let newFiles: UploadedFilePayload[] = [];
  if (product) {
    if (nameInput && !nameInput.value.trim()) nameInput.value = selected[0].name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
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
    const zipFiles = selected.filter((f) => /\.zip$/i.test(f.name));
    const regularFiles = selected.filter((f) => !/\.zip$/i.test(f.name));
    if (zipFiles.length > 0) {
      const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
      input.disabled = true;
      if (submit) submit.disabled = true;
      if (label) label.textContent = "正在自动解包 ZIP 原始素材…";
      try {
        for (const zf of zipFiles) {
          const res = await parseDramaZipFile(zf);
          newFiles.push(...res.files);
          zipMeta.portraits.push(...res.portraits);
          zipMeta.videos.push(...res.videos);
          if (res.primaryVideoUrl && !zipMeta.primaryVideoUrl) zipMeta.primaryVideoUrl = res.primaryVideoUrl;
          if (nameInput && !nameInput.value.trim() && res.suggestedName) {
            nameInput.value = res.suggestedName.replace(/_/g, "：");
          }
        }
      } catch (error) {
        if (label) label.textContent = "点击选择 .zip 素材包或单/多份文本文件";
        showToast(error instanceof Error ? error.message : "ZIP 解包失败");
        return;
      } finally {
        input.disabled = false;
        if (submit) submit.disabled = false;
        input.value = "";
      }
      if (!input.isConnected) return;
    }
    if (regularFiles.length > 0) {
      if (nameInput && !nameInput.value.trim()) nameInput.value = regularFiles[0].name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
      newFiles.push(...(await readFilesAsPayloads(regularFiles)));
    }
  }
  const merged = [...existing, ...newFiles];
  if (hidden) hidden.value = JSON.stringify(merged);
  if (zipMetaEl && (zipMeta.portraits.length || zipMeta.videos.length || zipMeta.primaryVideoUrl)) {
    zipMetaEl.value = JSON.stringify(zipMeta);
    if (zipSummaryEl) {
      const parts = [
        `${merged.length} 份文稿`,
        zipMeta.portraits.length ? `${zipMeta.portraits.length} 张角色证件照` : "",
        zipMeta.videos.length ? `${zipMeta.videos.length} 条原片视频${zipMeta.primaryVideoUrl ? "（已自动绑定无字幕干净轨）" : ""}` : "",
      ].filter(Boolean);
      zipSummaryEl.textContent = `✓ ZIP 已自动解包并识别：${parts.join(" · ")}`;
      zipSummaryEl.classList.remove("hidden");
    }
  }
  if (label) label.textContent = `已解析 ${merged.length} 份文稿${zipMeta.portraits.length ? ` · ${zipMeta.portraits.length} 张证件照` : ""}${zipMeta.videos.length ? ` · ${zipMeta.videos.length} 条视频` : ""}（可继续追加）`;
  renderModalFileChips("evidence", merged);
  if (textarea && !product) {
    const srtFirst = merged.find((f) => /\.srt$/i.test(f.name))?.content;
    const joined = srtFirst || merged.map((f) => f.content).filter(Boolean).join("\n\n");
    if (joined) textarea.value = joined.slice(0, 10000);
  }
  input.value = "";
  showToast(`已自动解析 ${newFiles.length} 份原始素材${zipMeta.portraits.length ? `、${zipMeta.portraits.length} 张证件照` : ""}${zipMeta.videos.length ? `与 ${zipMeta.videos.length} 条原片视频` : ""}`);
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
window.zbAppendProjectFiles = async (rawProjectId: string, input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const projectId = decodeURIComponent(rawProjectId);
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
    const selected = Array.from(input.files);
    const zipFiles = selected.filter((f) => /\.zip$/i.test(f.name));
    const regularFiles = selected.filter((f) => !/\.zip$/i.test(f.name));
    files = [];
    if (zipFiles.length > 0) {
      input.disabled = true;
      showToast("正在自动解包 ZIP 短剧素材…");
      try {
        for (const zf of zipFiles) {
          const res = await parseDramaZipFile(zf);
          files.push(...res.files);
          store.applyDramaZipAssets(projectId, {
            portraits: res.portraits,
            videos: res.videos,
            primaryVideoUrl: res.primaryVideoUrl,
          });
        }
      } catch (error) {
        showToast(error instanceof Error ? error.message : "ZIP 解包失败");
        return;
      } finally {
        input.disabled = false;
        input.value = "";
      }
    }
    if (regularFiles.length > 0) {
      files.push(...(await readFilesAsPayloads(regularFiles)));
    }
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

window.zbApplyGateDramaPreset = () => {
  const sample = gateProject();
  const setVal = (id: string, val: string) => {
    const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (el) el.value = val;
  };
  setVal("proj-name", GATE_NAME);
  setVal("proj-market", "US");
  setVal("proj-lang", "en");
  setVal("proj-platform", "tiktok");
  setVal("proj-tone", "强冲突快节奏");
  setVal("proj-stage", "overseas_remake");
  setVal("proj-mock-preset", "gate");

  const files: UploadedFilePayload[] = sample.sources.map((s) => ({
    name: s.name,
    size: s.size,
    type: s.type.toUpperCase(),
    content: s.content ?? "",
    category: s.name.endsWith(".srt") ? "原片字幕" : "剧集文稿",
  }));
  const zipMeta = {
    portraits: [
      { name: "linwan.webp", stem: "linwan", size: "128 KB", url: "/assets/drama/remake/characters/linwan.webp" },
      { name: "xiulan.webp", stem: "xiulan", size: "118 KB", url: "/assets/drama/remake/characters/xiulan.webp" },
      { name: "jiancheng.webp", stem: "jiancheng", size: "124 KB", url: "/assets/drama/remake/characters/jiancheng.webp" },
      { name: "fangqin.webp", stem: "fangqin", size: "132 KB", url: "/assets/drama/remake/characters/fangqin.webp" },
      { name: "zhou.webp", stem: "zhou", size: "115 KB", url: "/assets/drama/remake/characters/zhou.webp" },
    ],
    videos: [
      { name: "正门_中文原片_无字幕干净轨.mp4", size: "9.5 MB", url: "/assets/drama/remake/films/cn-clean.mp4", isClean: true },
      { name: "正门_美式翻拍_无字幕干净轨.mp4", size: "9.2 MB", url: "/assets/drama/remake/films/us-clean.mp4", isClean: true },
    ],
    primaryVideoUrl: "/assets/drama/remake/films/cn-clean.mp4",
  };
  const hidden = document.getElementById("proj-files-json") as HTMLInputElement | null;
  if (hidden) hidden.value = JSON.stringify(files);
  const zipMetaEl = document.getElementById("proj-zip-meta") as HTMLInputElement | null;
  if (zipMetaEl) zipMetaEl.value = JSON.stringify(zipMeta);
  const zipSummaryEl = document.getElementById("proj-zip-summary") as HTMLElement | null;
  if (zipSummaryEl) {
    zipSummaryEl.textContent = "✓ 示例素材已装配：4 份文稿 · 5 张角色证件照 · 2 条成片视频（已自动绑定无字幕干净轨）";
    zipSummaryEl.classList.remove("hidden");
  }
  const label = document.getElementById("proj-file-label");
  if (label) label.textContent = "已载入示例素材：4 文稿 · 5 证件照 · 2 视频（可继续追加）";
  renderModalFileChips("evidence", files);

  const textarea = document.getElementById("proj-text") as HTMLTextAreaElement | null;
  if (textarea) textarea.value = sample.sources[0]?.content ?? "";

  document.querySelectorAll<HTMLButtonElement>("[data-drama-sample]").forEach((btn) => {
    btn.classList.remove("border-primary", "ring-1", "ring-primary/35", "bg-secondary/45");
  });
  const featBtn = document.querySelector<HTMLButtonElement>('[data-featured-preset="gate"]');
  featBtn?.classList.add("border-primary", "ring-2", "ring-primary/35", "bg-secondary/45");
  const cta = featBtn?.querySelector("[data-preset-cta]");
  if (cta) cta.textContent = "已载入 ✓";

  showToast("已载入示例项目《豪门认亲：别动我保洁养母》，点击「创建并进入工作台」开始体验");
};

window.zbApplyDingtalkPreset = () => {
  const setVal = (id: string, val: string) => {
    const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (el) el.value = val;
  };
  setVal("proj-name", DINGTALK_A1_PROJECT.name);
  setVal("proj-market", "US");
  setVal("proj-mock-preset", "dingtalk-a1");

  const evidenceFiles: UploadedFilePayload[] = A1_SOURCES.filter((s) => s.role !== "draft").map((s) => ({
    name: s.name,
    size: s.size,
    type: s.type,
    content: s.content ?? "",
    status: "parsed",
    role: "evidence",
    category: s.category ?? "原始产品素材",
  }));
  const draftFiles: UploadedFilePayload[] = A1_SOURCES.filter((s) => s.role === "draft").map((s) => ({
    name: s.name,
    size: s.size,
    type: s.type,
    content: s.content ?? "",
    status: "parsed",
    role: "draft",
    category: s.category ?? "待审宣传文案",
  }));

  const evHidden = document.getElementById("proj-files-json") as HTMLInputElement | null;
  if (evHidden) evHidden.value = JSON.stringify(evidenceFiles);
  const drHidden = document.getElementById("proj-draft-files-json") as HTMLInputElement | null;
  if (drHidden) drHidden.value = JSON.stringify(draftFiles);

  const label = document.getElementById("proj-file-label");
  if (label) label.textContent = `已载入 ${evidenceFiles.length} 份钉钉官方原始文档（可继续追加本地文件）`;
  renderModalFileChips("evidence", evidenceFiles);
  renderModalFileChips("draft", draftFiles);
  window.zbSyncModalModeBadge?.();

  const featBtn = document.querySelector<HTMLButtonElement>('[data-featured-preset="dingtalk-a1"]');
  featBtn?.classList.add("border-primary", "ring-2", "ring-primary/35", "bg-secondary/45");
  const cta = featBtn?.querySelector("[data-preset-cta]");
  if (cta) cta.textContent = "已载入 ✓";

  showToast("已载入示例项目「钉钉 DingTalk A1」，点击「创建并进入工作台」开始体验");
};

window.zbCreateProject = async (event: Event, form: HTMLFormElement) => {
  event.preventDefault();
  const fd = new FormData(form);
  const name = String(fd.get("name") ?? "").trim();
  if (!name) {
    form.reportValidity();
    return;
  }
  const scenario: ScenarioKey = fd.get("scenario") === "drama" ? "drama" : "product";
  const mkRaw = String(fd.get("market") ?? "US");
  const market: MarketKey = mkRaw === "GCC" || mkRaw === "JP" || mkRaw === "EU" ? mkRaw : "US";
  const rawText = String(fd.get("rawText") ?? "");
  const draftText = String(fd.get("draftText") ?? "");
  const mockPreset = String(fd.get("mockPreset") ?? "").trim() || undefined;

  let uploadedFiles: UploadedFilePayload[] = [];
  let draftFiles: UploadedFilePayload[] = [];
  try {
    const parsed = JSON.parse(String(fd.get("filesJson") ?? "[]"));
    if (Array.isArray(parsed)) uploadedFiles = parsed;
  } catch {
    uploadedFiles = [];
  }
  try {
    const parsed = JSON.parse(String(fd.get("draftFilesJson") ?? "[]"));
    if (Array.isArray(parsed)) draftFiles = parsed;
  } catch {
    draftFiles = [];
  }

  const probe = [name, rawText.slice(0, 600), draftText.slice(0, 400), ...uploadedFiles.map((f) => f.name), ...draftFiles.map((f) => f.name)].join("\n");
  const isGate = scenario === "drama" && (mockPreset === "gate" || /豪门认亲|保洁养母|陈秀兰|正门\s*[·_-]\s*第\s*8\s*集|\bcn\.srt\b/i.test(probe));
  const isDingtalk = scenario === "product" && (mockPreset === "dingtalk-a1" || /dingtalk[\s_-]*a1|钉钉.{0,8}a1|BES2800|录音卡/i.test(probe));

  const modalRoot = document.getElementById("modal-root");
  if (modalRoot) modalRoot.innerHTML = "";

  const loaderCfg = isGate
    ? {
        title: "正在解析短剧剧本与视频素材…",
        subtitle: "短剧出海工作台 · 素材解析与设定整理",
        stages: [
          "解析原始字幕时间轴与剧情大纲",
          "绑定原片视频轨并抽取场景关键帧",
          "梳理人物关系、身份设定与剧情主线",
          "装配资料与设定核验工作台",
        ],
        minStepMs: 740,
      }
    : isDingtalk
      ? {
          title: "正在解析产品原始素材与待审文案…",
          subtitle: "产品出海工作台 · 官方原件与初稿对账",
          stages: [
            "读取已提交的原始产品文档与宣传文案",
            "比对核心规格口径并识别潜在冲突",
            "筛查未证实宣称与目标市场合规风险",
            "载入产品视觉素材并装配核验工作台",
          ],
          minStepMs: 740,
        }
      : scenario === "drama"
        ? {
            title: `正在解析短剧《${name}》素材与设定…`,
            subtitle: "短剧出海工作台 · 素材解析引擎",
            stages: ["读取上传字幕与剧本文本并校验时间码", "提取角色关系与核心剧情设定", "装配资料与设定核验清单"],
            minStepMs: 600,
          }
        : {
            title: `正在解析「${name}」原始产品素材…`,
            subtitle: "产品出海工作台 · 规格提取与对账引擎",
            stages: ["读取已上传原始文档与推广文案", "提取可核验规格参数并检查口径冲突", "装配事实核验与实时海报工作台"],
            minStepMs: 600,
          };

  const proj = await runWithAiTransition(
    loaderCfg.title,
    loaderCfg.stages,
    async () => {
      let zipMeta: {
        portraits?: { name: string; stem: string; size?: string; url: string }[];
        videos?: { name: string; size?: string; url: string; isClean?: boolean }[];
        primaryVideoUrl?: string;
      } | undefined;
      try {
        const rawZipMeta = String(fd.get("zipMetaJson") ?? "").trim();
        if (rawZipMeta) zipMeta = JSON.parse(rawZipMeta);
      } catch {
        zipMeta = undefined;
      }
      const created = store.createProject(
        name,
        scenario,
        market,
        rawText,
        uploadedFiles,
        draftText,
        draftFiles,
        scenario === "drama"
          ? {
              productionStage: stages.find((s) => s.id === String(fd.get("productionStage") ?? ""))?.id,
              sync: fd.get("dramaSync") === "yes",
              lang: (Object.keys(LANG_META) as LangKey[]).find((key) => key === String(fd.get("targetLang") ?? "")),
              platform: (Object.keys(PLATFORM_META) as PlatformKey[]).find((key) => key === String(fd.get("platform") ?? "")),
              tone: String(fd.get("tone") ?? "") || undefined,
              mockPreset,
              zipMeta,
            }
          : { mockPreset }
      );
      if (scenario === "drama") allowAutomaticDramaAnalysis(created.id, fd.get("automaticDrama") === "yes");
      return created;
    },
    { minStepMs: loaderCfg.minStepMs, subtitle: loaderCfg.subtitle }
  );

  htmx.ajax("get", `/hx/workbench/${proj.id}/materials`, { target: "#main-view", swap: "innerHTML" });
  const hasDraft = draftFiles.length > 0 || Boolean(draftText.trim()) || proj.sources.some((s) => s.role === "draft");
  const dramaAssetTotal =
    proj.sources.length + (proj.dramaUploadedPortraits?.length ?? 0) + (proj.dramaUploadedVideos?.length ?? 0);
  const dramaAssetDetail = [
    `${proj.sources.length} 文稿`,
    proj.dramaUploadedPortraits?.length ? `${proj.dramaUploadedPortraits.length} 证件照` : "",
    proj.dramaUploadedVideos?.length ? `${proj.dramaUploadedVideos.length} 视频` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  showToast(
    scenario === "product"
      ? `已创建「${proj.name}」（${hasDraft ? "文案审核修改模式" : "从原始素材生成文案模式"} · 共 ${proj.sources.length} 份文件）`
      : `已创建项目「${proj.name}」（共 ${dramaAssetTotal} 项素材：${dramaAssetDetail}，请先核验事实后进入下一步）`
  );
};

// Smooth AI Step Progression with Strict Step-Gate Enforcement & Non-Spoiler Stage Copy
window.zbAdvanceStep = async (projectId: string, nextStep: StepKey, currentStep?: StepKey) => {
  const p = store.get(projectId);
  const stepOrder: StepKey[] = ["materials", "insights", "review", "content"];
  const activeStep: StepKey =
    currentStep ?? stepOrder[Math.max(0, stepOrder.indexOf(nextStep) - 1)] ?? "materials";
  const blocker = store.getStepBlockers(p, activeStep);
  if (blocker.blocked) {
    showToast(blocker.reason);
    if (blocker.focusSelector) {
      const targetEl = document.querySelector<HTMLElement>(blocker.focusSelector);
      if (targetEl) {
        if (targetEl instanceof HTMLDetailsElement) targetEl.open = true;
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        targetEl.classList.add("ring-2", "ring-destructive", "ring-offset-2");
        window.setTimeout(() => targetEl.classList.remove("ring-2", "ring-destructive", "ring-offset-2"), 2000);
      }
    }
    return;
  }
  const isGate = p.id === GATE;
  const isDingtalk = p.id === "dingtalk-a1";
  const stageMap: Record<StepKey, { title: string; subtitle?: string; stages: string[]; minStepMs: number }> = {
    materials: {
      title: "正在整理项目素材与事实…",
      stages: ["读取已上传文件", "提取结构化核心设定", "准备核验清单"],
      minStepMs: 560,
    },
    insights: isGate
      ? {
          title: "正在分析知乎跨文化语境与时间轴…",
          subtitle: "知乎跨文化语境转译",
          stages: [
            "汇总已核验人物设定与原片台词",
            "检索知乎短剧出海相关语境讨论",
            "执行字幕时间轴健康体检与角色称谓整理",
            "生成本地化转译策略与原帖线索",
          ],
          minStepMs: 660,
        }
      : isDingtalk
        ? {
            title: "正在分析知乎跨文化语境…",
            subtitle: "知乎社区共识 · 出海语境转译",
            stages: [
              "汇总已确认的产品事实与原始资料",
              "按核心术语检索知乎出海实操讨论",
              "生成本地化转译策略与证据卡",
            ],
            minStepMs: 700,
          }
        : {
            title: "正在分析知乎跨文化语境…",
            stages: [
              "汇总已核验事实与原始素材",
              p.scenario === "product" ? "按术语检索知乎讨论" : "匹配知乎高赞海外踩坑经验",
              "生成本地化转译策略",
            ],
            minStepMs: 620,
          },
    review: {
      title: `正在执行 ${MARKET_META[p.market].short} 合规与礼节排查…`,
      subtitle: p.scenario === "drama" ? "平台规范与文化语境双引擎体检" : "广告法规与当地礼节双引擎体检",
      stages: [
        `加载 ${MARKET_META[p.market].short} 目标市场监管与平台规则`,
        "扫描文案与台词中的合规红线及文化礼节风险",
        "整理待处理项并生成可选改写方案",
      ],
      minStepMs: 680,
    },
    content: isGate
      ? {
          title: "正在生成场景改编与双语成片工作台…",
          subtitle: "场景改编 · 字幕与双版成片同步",
          stages: [
            "应用已启用的知乎转译规则与排查方案",
            "优化目标语台词节奏、读速与前后伏笔衔接",
            "同步双版视频轨道与逐句时间轴",
            "装配成片放映厅与场景改编工作台",
          ],
          minStepMs: 800,
        }
      : isDingtalk
        ? {
            title: "正在生成英文广告文案与商业海报…",
            subtitle: "成稿守门 · 多画幅海报实时渲染",
            stages: [
              "融合已核验规格事实、知乎转译与合规改写方案",
              "生成目标市场英文广告文案与免责声明",
              "载入产品视觉素材并渲染多画幅商业海报",
              "执行成稿风控守门并准备交付包",
            ],
            minStepMs: 760,
          }
        : {
            title: p.scenario === "drama" ? "正在生成海外双语字幕与放映厅预览…" : "正在生成英文广告文案与海报…",
            stages:
              p.scenario === "drama"
                ? ["应用启用中的知乎语境规则与排查方案", "优化海外台词节奏与字幕读速", "同步匹配竖屏放映厅场景预览"]
                : ["融合已确认事实与转译规则", "撰写目标市场英文广告文案", "实时渲染高清宣传海报"],
            minStepMs: 700,
          },
  };

  const cfg = stageMap[nextStep];
  let aiNote = "";

  await runWithAiTransition(
    cfg.title,
    cfg.stages,
    async () => {
      if (nextStep === "insights" && p.scenario === "product") {
        await refreshProductInsights(p);
        store.save();
      } else if (nextStep === "insights") {
        const lang = store.getTargetLang(p);
        const langMeta = LANG_META[lang];
        store.syncCorpusInsights(projectId);
        if (!isGate && automaticDramaAnalysis(projectId) && hasLiveLlm()) {
          try {
            const sampleLines = (p.dramaCues ?? []).slice(0, 8).map((c) => c.zh).join(" / ");
            const reply = await callLlmChat(
              `Give 1 concise cultural localization tip in JSON {"term":"...","literal":"...","localized":"...","reason":"..."} (Chinese reason <= 28 chars) translating into ${langMeta.englishName} (${langMeta.label}) for ${MARKET_META[p.market].label} based on an actual idiom/slang in the input. IMPORTANT: "localized" MUST be written in ${langMeta.englishName}.`,
              `Project: ${p.name}, Target Language: ${langMeta.englishName}, Facts: ${p.facts.map((f) => f.value).filter(Boolean).join("; ").slice(0, 220)}, Sample lines: ${sampleLines.slice(0, 320)}`,
              200,
              { jsonMode: true }
            );
            if (reply) {
              const parsed = parseLlmJson<{
                term?: string;
                literal?: string;
                localized?: string;
                reason?: string;
              }>(reply);
              if (parsed?.term && parsed.localized && sampleLines.includes(parsed.term) && !p.insights.some(i => i.term === parsed.term)) {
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
        if (p.scenario === "drama" && !p.isDemo && automaticDramaAnalysis(projectId) && hasLiveLlm() && !p.riskScan && p.riskScanKey !== riskScanKey(p)) {
          const scanRes = await runDramaRiskScan(projectId);
          if (!scanRes.ok) aiNote = "（扫描未完成，可重试未完成批次）";
          else if (scanRes.count) aiNote = `（AI 标记 ${scanRes.count} 处待核对项）`;
        }
        store.rescanProject(projectId);
      } else if (nextStep === "content" && p.scenario === "product" && !store.isStepUnlocked(p, "content")) {
        store.updateProductCopy(projectId, assembleProductCopy(p, { preserveUserEdits: true }));
      }
      if (nextStep === "content" && p.scenario === "drama" && !store.isStepUnlocked(p, "content")) {
        if (isGate) {
          aiNote = "（已同步中美双版成片与 46 句逐句对照）";
        } else if (automaticDramaAnalysis(projectId) && hasLiveLlm()) {
          const [translated, sceneRes] = await Promise.all([runDramaAiTranslation(p), matchDramaScenesWithAi(p)]);
          if (translated && sceneRes.generatedCount > 0) {
            aiNote = `（已精译双语字幕并 AI 生成 ${sceneRes.generatedCount} 张 9:16 视频示意图）`;
          } else if (translated) {
            aiNote = "（已调用 AI 精译双语字幕并匹配 9:16 视频示意图）";
          } else if (sceneRes.generatedCount > 0) {
            aiNote = `（已同步 AI 生成 ${sceneRes.generatedCount} 张 9:16 视频示意图）`;
          }
        }
      }
      store.unlockStep(projectId, nextStep);
    },
    { minStepMs: cfg.minStepMs, subtitle: cfg.subtitle }
  );

  htmx.ajax("get", `/hx/workbench/${projectId}/${stepRoute(p,nextStep)}`, { target: "#main-view", swap: "innerHTML" });
  showToast(`已进入下一步${aiNote}`);
};

window.zbRescanWithAi = async (projectId: string, reviewTab: ReviewTab) => {
  const p = store.get(projectId);
  let aiCount = 0;
  const offline = isOfflineMode();
  await runWithAiTransition(
    offline
      ? `正在按 ${MARKET_META[p.market].short} 规则复扫当前内容…`
      : `正在按 ${MARKET_META[p.market].short} 规则重新扫描当前内容…`,
    ["读取当前最新文案与字幕", "校验目标市场法规与平台要求", "更新礼节与风俗排查清单"],
    async () => {
      if (p.scenario === "drama" && !offline && hasLiveLlm()) {
        const res = await runDramaRiskScan(projectId);
        if (res.ok) aiCount = res.count;
      }
      store.rescanProject(projectId);
    }
  );
  htmx.ajax("get", `/hx/workbench/${projectId}/review?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
  showToast(
    offline
      ? "已完成规则与礼节复扫"
      : aiCount > 0
        ? `AI 已重新扫描并检出 ${aiCount} 处高风险/转译项`
        : "已完成最新内容合规与礼节扫描"
  );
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
try {
  sidebarCollapsed = localStorage.getItem("zb-sidebar-collapsed") === "1";
} catch {
  sidebarCollapsed = false;
}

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

mainView.addEventListener("htmx:afterSwap", (event) => {
  const { target, xhr } = (event as CustomEvent<{ target: HTMLElement; xhr: XMLHttpRequest }>).detail;
  if (target !== mainView) return;
  const previous = mainSwaps.get(xhr);
  mainSwaps.delete(xhr);
  const view = mainView.firstElementChild as HTMLElement | null;
  const route = view?.dataset.viewRoute;
  if (!view || !route) return;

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
  onOpenModal: (html) => {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot) {
      modalRoot.innerHTML = html;
      htmx.process(modalRoot);
    }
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
  const cut = target.closest<HTMLElement>("[data-direct],[data-cut-reference]");
  if (cut) {
    const cueIndex = Number(cut.dataset.direct ?? 22);
    const openRef = cut.hasAttribute("data-cut-reference");
    void import("./drama/remake/director").then(({openSample})=>openSample(cueIndex, openRef));
    return;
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
    try {
      localStorage.setItem("zb-sidebar-collapsed", sidebarCollapsed ? "1" : "0");
    } catch {
      // ignore storage errors
    }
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

// Global Runtime Mode & Settings Modal Controls
let lastConnectivityTest: ConnectivityTestResult | null = null;
let connectivityTesting = false;

function refreshRuntimeModeButtons(): void {
  document.querySelectorAll<HTMLElement>("[data-runtime-mode-btn]").forEach((btn) => {
    const placement = btn.dataset.runtimeModeBtn === "sidebar" ? "sidebar" : "header";
    btn.outerHTML = renderRuntimeModeButton(placement);
  });
}

function redrawSettingsModalIfOpen(): void {
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot || !document.getElementById("settings-modal")) return;
  modalRoot.innerHTML = renderSettingsModal(lastConnectivityTest, connectivityTesting);
  htmx.process(modalRoot);
}

window.zbOpenSettings = async () => {
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot) return;
  modalRoot.innerHTML = renderSettingsModal(lastConnectivityTest, connectivityTesting);
  htmx.process(modalRoot);
  await fetchRuntimeConfig();
  refreshRuntimeModeButtons();
  redrawSettingsModalIfOpen();
};

window.zbCloseSettings = () => {
  const modalRoot = document.getElementById("modal-root");
  if (modalRoot) modalRoot.innerHTML = "";
};

window.zbSetRuntimeMode = async (mode: RuntimeMode) => {
  const res = await setRuntimeMode(mode);
  lastConnectivityTest = null;
  refreshRuntimeModeButtons();
  redrawSettingsModalIfOpen();
  if (!res.ok) {
    showToast(res.error || "运行模式切换失败");
    return;
  }
  showToast(
    res.runtimeMode === "offline"
      ? "已切换至「离线模式」（彩排推荐 · 零外网请求）"
      : "已切换至「在线模式」（真实大模型 API）"
  );
  const current = hashToHxUrl(window.location.hash);
  if (current.startsWith("/hx/workbench/") || current.startsWith("/hx/projects")) {
    htmx.ajax("get", current, { target: "#main-view", swap: "innerHTML show:none" });
  }
};

window.zbTestConnectivity = async () => {
  if (connectivityTesting) return;
  connectivityTesting = true;
  redrawSettingsModalIfOpen();
  try {
    lastConnectivityTest = await testRuntimeConnectivity();
    showToast(lastConnectivityTest.summary);
  } finally {
    connectivityTesting = false;
    refreshRuntimeModeButtons();
    redrawSettingsModalIfOpen();
  }
};

window.addEventListener("zb-runtime-mode-change", () => {
  refreshRuntimeModeButtons();
  redrawSettingsModalIfOpen();
});

// Landing Hero Curved Grid Pointer Wave (only active when #hero-curved-grid is mounted; zero 60fps idle rAF!)
let heroPointerActive = false;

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

function tickAmbientGridTiles(): void {
  const svg = document.getElementById("hero-curved-grid");
  if (svg) {
    const tiles = Array.from(svg.querySelectorAll<SVGPathElement>(".zb-grid-tile"));
    if (tiles.length > 0) {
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
  window.setTimeout(tickAmbientGridTiles, 2400);
}
window.setTimeout(tickAmbientGridTiles, 400);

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
    return;
  }
  heroPointerActive = true;
  updateHeroGridForPointer(e.clientX, e.clientY);
});

const initialUrl = hashToHxUrl(window.location.hash);
htmx.ajax("get", initialUrl, { target: "#main-view", swap: "innerHTML" });
mountAiAssistant({ onToast: showToast });

// 异步同步后端能力状态与 SQLite 持久化项目，不阻塞首屏渲染；仅在远端确有新数据或能力变更时重绘
const capsSignature = () => {
  const c = getBackendCapabilities();
  return [getRuntimeMode(), c.siliconflowConfigured, c.llmKeyConfigured, c.arkPosterConfigured, c.zhihuLive, c.zhihuSearchLeft].join("|");
};
const capsBefore = capsSignature();
void Promise.all([hydrateBackendCapabilities(), store.hydrateFromBackend()]).then(([, hydrated]) => {
  const changed = capsSignature() !== capsBefore;
  if (changed) {
    refreshRuntimeModeButtons();
    redrawSettingsModalIfOpen();
  }
  if (!hydrated && !(changed && document.getElementById("ai-poster-panel"))) return;
  const current = hashToHxUrl(window.location.hash);
  if (current.startsWith("/hx/projects") || current.startsWith("/hx/workbench/")) {
    htmx.ajax("get", current, { target: "#main-view", swap: "innerHTML show:none" });
  }
});
