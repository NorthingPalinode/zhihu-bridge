import htmx from "htmx.org";
import { callLlmChat, cutoutProductImage, generateProductHeroImage, hasLiveLlm } from "../engine/llm";
import { MARKET_META, store, type ProjectData, type ReviewTab, type StepKey } from "../mock/store";
import { runWithAiTransition } from "../ui/aiLoader";
import { buildProductPosterSvg, encodeProductImage } from "./posterPro";
import { editProductFields, productTextFields, scanProductCopyGuard } from "./relapseGuard";
import { renderProductGuard } from "./step4View";
import { renderLiveGuardRecord } from "./livePanel";

function refreshStudio(projectId: string) {
  if (document.querySelector("[data-product-studio]")?.getAttribute("data-product-studio") !== projectId) return;
  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
}

export function handleProductEdit(event: Event) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) return;
  const field = productTextFields.find((key) => key === input.dataset.productField);
  const studio = input.closest<HTMLElement>("[data-product-studio]");
  if (!field || !studio?.dataset.productStudio) return;
  const p = store.get(studio.dataset.productStudio);
  if (p.scenario !== "product" || !p.productCopy) return;
  const copy = editProductFields(p.productCopy, { [field]: input.value });
  store.updateProductCopy(p.id, copy);
  const preview = document.getElementById("live-poster-canvas");
  if (preview) preview.innerHTML = buildProductPosterSvg(copy, "live-poster", p);
  const record = document.querySelector("[data-live-guard-record]");
  if (record) record.innerHTML = renderLiveGuardRecord(p, copy);
  const guard = studio.querySelector<HTMLElement>("[data-product-guard]");
  if (guard) {
    const html = renderProductGuard(p);
    if (guard.dataset.rendered !== html) {
      guard.dataset.rendered = html;
      guard.innerHTML = html;
      htmx.process(guard);
    }
  }
  const group = input.closest("[data-trace-group]");
  if (copy.userEditedFields?.includes(field)) {
    group?.querySelector("[data-trace-badge]")?.remove();
    const status = group?.querySelector("[data-trace-status]");
    if (status) status.textContent = "卖点已手改，请查阅实时守门结果";
  }
}

const rewriteFields = ["headline", "subheadline", "cta"] as const;
const imageJobs = new WeakMap<ProjectData, symbol>();
export async function uploadProductImage(projectId: string, input: HTMLInputElement, toast: (msg: string) => void) {
  const p = store.get(projectId);
  const file = input.files?.[0];
  if (p.id !== projectId || p.scenario !== "product" || !p.productCopy || !file) return;
  const previous = p.productCopy.productImageDataUrl;
  const job = Symbol();
  imageJobs.set(p, job);
  input.value = "";
  try {
    const image = await encodeProductImage(file);
    if (imageJobs.get(p) !== job || !input.isConnected || p.productCopy.productImageDataUrl !== previous) return;
    if (!store.setProductImage(projectId, image)) {
      toast("浏览器存储空间不足，产品图未保存");
      return;
    }
    const url = input.dataset.refreshUrl;
    if (url) htmx.ajax("get", url, { target: "#main-view", swap: "innerHTML" });
    toast("已保存产品图并重绘海报");
  } catch (error) {
    if (imageJobs.get(p) === job && input.isConnected) toast(error instanceof Error && /[\p{Script=Han}]/u.test(error.message)
      ? error.message : "无法读取产品图，请检查文件格式");
  }
}

export async function rewriteProductCopy(projectId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || p.scenario !== "product" || !p.productCopy) return;
  const before = p.productCopy;
  let message = "已检查文案。连接实时 AI 引擎后可润色英文表达";
  await runWithAiTransition(
    "正在润色英文广告与海报文案…",
    ["读取已核验产品事实", "优化英文表达", "重新执行实时风控守门"],
    async () => {
      if (!hasLiveLlm()) return;
      try {
        const market = p.market;
        const reply = await callLlmChat(
          `Polish only the headline, subheadline and CTA for ${MARKET_META[market].label}. Tone: ${p.tone}. Preserve every verified fact, qualification and planned-vs-current distinction. Do not add claims or facts. Return JSON with keys headline, subheadline, cta.`,
          JSON.stringify({ headline: before.headline, subheadline: before.subheadline, cta: before.cta }),
          400,
        );
        const parsed = JSON.parse(reply?.match(/\{[\s\S]*\}/)?.[0] ?? "{}");
        if (p.market !== market || p.productCopy !== before) {
          message = "文案已更新，请重新发起润色";
          return;
        }
        const decided = p.culturalFindings.filter((item) => item.market === market && item.selectedOption);
        const copy = { ...before };
        const rejected: NonNullable<ProjectData["productGuardHistory"]> = [];
        for (const field of rewriteFields) {
          const value = parsed?.[field];
          if (typeof value !== "string" || !value.trim() || /\p{Script=Han}/u.test(value) ||
              before.userEditedFields?.includes(field)) continue;
          // This text carries decisions and source references that the model cannot reassign.
          if (field === "subheadline" && before.supplementalTraces?.length) continue;
          if (field === "headline" && decided.some((item) => item.dimension === "符号数字色彩") ||
              field === "cta" && decided.some((item) => item.dimension === "幽默与语境")) continue;
          const candidate = { ...copy, [field]: value.trim() };
          const warning = scanProductCopyGuard({ ...p, productCopy: candidate }).find((item) => item.fieldKey === field);
          if (warning) {
            rejected.push({ field, excerpt: warning.excerpt });
            message = "守门器拦截了含高风险宣称或不一致参数的润色";
            continue;
          }
          copy[field] = candidate[field];
        }
        if (rewriteFields.some((field) => copy[field] !== before[field])) {
          store.updateProductCopy(projectId, copy);
          if (!message.startsWith("守门器")) message = "实时 AI 润色完成并已刷新海报";
        }
        store.recordProductGuard(p, rejected);
      } catch {
        message = "AI 润色未完成，已重新检查文案";
      }
    },
  );
  refreshStudio(projectId);
  toast(message);
}

export async function generateHeroImageForProject(
  projectId: string,
  step: StepKey,
  reviewTab: ReviewTab,
  toast: (msg: string) => void
) {
  const p = store.get(projectId);
  if (p.id !== projectId || p.scenario !== "product") return;
  const promptInput = document.getElementById("hero-gen-prompt") as HTMLInputElement | null;
  const modelSelect = document.getElementById("hero-gen-model") as HTMLSelectElement | null;
  const customPrompt = promptInput?.value.trim() || "";
  const imageModel = modelSelect?.value.trim() || "";
  const facts = p.facts
    .filter((f) => f.kind !== "unverified_claim" && f.value)
    .map((f) => `${f.label}: ${f.value}`)
    .slice(0, 8);

  let msg = "产品主视觉生成失败，请检查 AI 引擎配置";
  let ok = false;
  await runWithAiTransition(
    "正在通过硅基流动生成产品透明主视觉…",
    ["读取已核验材质与规格", "调用硅基流动文生图模型棚拍渲染", "自动去除棚拍背景并合成 Mondo 海报"],
    async () => {
      const res = await generateProductHeroImage({
        projectId: p.id,
        productName: p.name,
        facts,
        customPrompt,
        imageModel,
      });
      if (res.ok && res.dataUrl) {
        if (store.setProductImage(projectId, res.dataUrl)) {
          ok = true;
          msg = res.mode === "cache" ? "已命中缓存并合成透明主视觉" : "AI 透明主视觉已生成并合成海报";
        } else {
          msg = "生成成功，但浏览器本地空间不足（已保留在后端资产目录）";
        }
      } else {
        msg = res.detail || msg;
      }
    }
  );
  if (ok) {
    htmx.ajax("get", `/hx/workbench/${projectId}/${step}?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
  }
  toast(msg);
}

export async function cutoutCurrentProductImage(
  projectId: string,
  step: StepKey,
  reviewTab: ReviewTab,
  toast: (msg: string) => void
) {
  const p = store.get(projectId);
  const current = p.productCopy?.productImageDataUrl;
  if (p.id !== projectId || p.scenario !== "product" || !current) return;
  let msg = "智能去背失败，请确认图片为清晰白底/纯色背景";
  let ok = false;
  await runWithAiTransition(
    "正在执行棚拍产品图智能去背…",
    ["分析边缘背景色", "剥离纯色背景并抗锯齿羽化", "重绘实时 Mondo 海报"],
    async () => {
      const res = await cutoutProductImage(current);
      if (res.ok && res.dataUrl) {
        ok = store.setProductImage(projectId, res.dataUrl);
        msg = ok ? "已完成自动去背并刷新海报" : "去背成功，但浏览器存储空间不足";
      } else if (res.detail) {
        msg = res.detail;
      }
    }
  );
  if (ok) {
    htmx.ajax("get", `/hx/workbench/${projectId}/${step}?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
  }
  toast(msg);
}
