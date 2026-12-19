import htmx from "htmx.org";
import { getBackendCapabilities, isOfflineMode } from "../engine/llm";
import { store, type AiPosterText, type ReviewTab, type StepKey } from "../mock/store";
import { runWithAiTransition } from "../ui/aiLoader";
import { assembleProductCopy } from "./generator";
import {
  aiPosterTemplates,
  defaultAiPosterTemplate,
  defaultAiPosterText,
  posterSubject,
  productPosterSize,
  productReferenceImage,
} from "./posterPro";

const ratioLabels = { portrait: "4:5 竖版", square: "1:1 方形", landscape: "16:9 横版", story: "9:16 竖屏" } as const;

/** Read the poster-text inputs in the live panel and keep them with the project (no re-render, typing is not interrupted). */
export function saveAiPosterText(projectId: string): void {
  const panel = document.getElementById("ai-poster-panel");
  const p = store.get(projectId);
  if (!panel || p.scenario !== "product" || !p.productCopy) return;
  const value = (name: string) => panel.querySelector<HTMLInputElement>(`[name="${name}"]`)?.value.trim() ?? "";
  const text: AiPosterText = {
    name: value("ai-name"),
    headline: value("ai-headline"),
    badges: [value("ai-badge-0"), value("ai-badge-1"), value("ai-badge-2")].filter(Boolean),
    cta: value("ai-cta"),
  };
  store.updateProductCopy(projectId, { aiPosterText: text });
}

export async function generateAiPoster(projectId: string, step: StepKey, reviewTab: ReviewTab, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.scenario !== "product") return;
  if (document.getElementById("ai-poster-panel")) saveAiPosterText(projectId);
  // The live panel may show a draft before Step 4 exists; generate from the same copy it shows.
  const copy = p.productCopy ?? assembleProductCopy(p, { preserveUserEdits: true });
  const text = copy.aiPosterText ?? defaultAiPosterText(copy);
  if (!text.name.trim()) {
    toast("请先填写海报上的产品名");
    return;
  }
  const template = copy.aiPosterTemplate ?? defaultAiPosterTemplate;
  const templateLabel = aiPosterTemplates.find(([key]) => key === template)?.[1] ?? template;
  const ratio = copy.posterRatio;
  const offline = isOfflineMode();
  const caps = getBackendCapabilities();
  const useLocalConceptEngine = offline || !caps.arkPosterConfigured;

  if (useLocalConceptEngine) {
    const [w, h] = productPosterSize(ratio);
    const texts = [text.name, text.headline, ...text.badges.slice(0, 3), text.cta].filter(Boolean);
    const latest = store.get(projectId);
    if (!latest.productCopy) latest.productCopy = copy;
    store.updateProductCopy(projectId, {
      aiPosterText: text,
      aiPosters: {
        ...latest.productCopy.aiPosters,
        [ratio]: {
          assetUrl: `local-concept:${template}:${ratio}`,
          template,
          model: offline ? "local-concept-offline" : "local-concept-nokey",
          size: `${w}x${h}`,
          texts,
          createdAt: new Date().toISOString(),
        },
      },
      posterSource: "ai",
    });
    htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/${step}?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
    toast(offline
      ? `已即时生成「${templateLabel}」${ratioLabels[ratio]}概念海报`
      : `未配火山生图 Key · 本地高精模式已即时生成「${templateLabel}」${ratioLabels[ratio]}概念海报`);
    return;
  }

  const reference = productReferenceImage(copy, p);
  const regenerate = copy.aiPosters?.[ratio]?.template === template;
  const detectedSubject = posterSubject(copy, p);
  const backendSubject = detectedSubject === "recorder" ? "generic" : detectedSubject;
  const extraNotes = detectedSubject === "recorder"
    ? "Ultra-thin credit-card-sized metallic AI voice recorder card (3.8 mm thin, magnetic snap-on), executive minimalist desk aesthetic."
    : "";

  let msg = "AI 海报生成失败，请稍后重试";
  let ok = false;
  await runWithAiTransition(
    `正在生成「${templateLabel}」商业海报…`,
    [reference ? "读取产品参考图与已核验文案" : "读取已核验文案（未找到产品图，将按描述生成）", "调用火山引擎 Seedream 渲染主视觉与排版", "保存高清海报并更新预览"],
    async () => {
      try {
        const response = await fetch("/api/product/ai-poster", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(180_000),
          body: JSON.stringify({
            projectId: p.id, template, ratio, subject: backendSubject, notes: extraNotes,
            productName: text.name, headline: text.headline, badges: text.badges.slice(0, 3), cta: text.cta,
            disclaimer: copy.disclaimer ?? "", referenceImages: reference ? [reference] : [], regenerate,
          }),
        });
        const data = await response.json().catch(() => ({})) as {
          ok?: boolean; detail?: string; assetUrl?: string; template?: string; model?: string; size?: string; texts?: string[]; mode?: string;
        };
        if (!response.ok || !data.ok || !data.assetUrl) {
          // FastAPI validation errors arrive as a list; name the field instead of showing raw JSON.
          const detail = data.detail as unknown;
          msg = typeof detail === "string" ? detail
            : Array.isArray(detail) ? `海报文字有误（${String(detail[0]?.loc?.at?.(-1) ?? "字段")}），请修改后重试`
            : response.status === 404 ? "后端未启动或版本过旧：请用 start.py 启动服务后重试" : `${msg} (HTTP ${response.status})`;
          return;
        }
        const latest = store.get(projectId);
        if (!latest.productCopy) latest.productCopy = copy;
        store.updateProductCopy(projectId, {
          aiPosters: {
            ...latest.productCopy.aiPosters,
            [ratio]: {
              assetUrl: data.assetUrl, template: data.template ?? template, model: data.model ?? "", size: data.size ?? "",
              texts: data.texts ?? [], createdAt: new Date().toISOString(),
            },
          },
          posterSource: "ai",
        });
        ok = true;
        msg = data.mode === "cache"
          ? `已复用上次生成的「${templateLabel}」${ratioLabels[ratio]}海报`
          : `「${templateLabel}」${ratioLabels[ratio]}海报已生成，请核对图中文字`;
      } catch (error) {
        msg = error instanceof DOMException && error.name === "TimeoutError"
          ? "云端生图请求超时（>180s），请稍后重试或改用概念海报引擎"
          : error instanceof Error && error.message
            ? `生图连接失败：${error.message}`
            : "无法连接后端服务，请确认已用 start.py 启动";
      }
    },
  );
  if (ok) htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/${step}?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
  toast(msg);
}
