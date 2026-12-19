import htmx from "htmx.org";
import { callLlmChat, cutoutProductImage, generateProductHeroImage, hasLiveLlm, isOfflineMode, parseLlmJson } from "../engine/llm";
import { MARKET_META, store, type ProjectData, type ReviewTab, type StepKey } from "../mock/store";
import { runWithAiTransition } from "../ui/aiLoader";
import { confirmedProductFacts, getDraftSourcesText, getProductWorkflowMode, isDraftEvidence } from "./evidence";
import { assembleProductCopy } from "./generator";
import { buildPosterSvg, encodeProductImage } from "./posterPro";
import { editProductFields, productTextFields, scanProductCopyGuard } from "./relapseGuard";
import { renderProductGuard } from "./step4View";
import { renderLiveGuardRecord } from "./livePanel";

function refreshStudio(projectId: string) {
  if (document.querySelector("[data-product-studio]")?.getAttribute("data-product-studio") !== projectId) return;
  htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/content`, { target: "#main-view", swap: "innerHTML" });
}

export function handleProductEdit(event: Event) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) return;
  const field = productTextFields.find((key) => key === input.dataset.productField);
  const studio = input.closest<HTMLElement>("[data-product-studio]");
  if (!field || !studio?.dataset.productStudio) return;
  const p = store.get(studio.dataset.productStudio);
  if (p.scenario !== "product" || !p.productCopy) return;
  const editedCopy = editProductFields(p.productCopy, { [field]: input.value });
  const copy = field === "brand" || field === "headline" || field === "cta" || field.startsWith("bullet:")
    ? { ...editedCopy, aiPosterText: undefined }
    : editedCopy;
  store.updateProductCopy(p.id, copy);
  const preview = document.getElementById("live-poster-canvas");
  if (preview) preview.innerHTML = buildPosterSvg(copy, "live-poster", p);
  const record = document.querySelector("[data-live-guard-record]");
  if (record) record.innerHTML = renderLiveGuardRecord(p, copy);
  const warningsCount = scanProductCopyGuard({ ...p, productCopy: copy }).length;
  const telemetryCount = studio.querySelector<HTMLElement>("[data-telemetry-count]");
  if (telemetryCount) telemetryCount.textContent = String(warningsCount);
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
  if (isOfflineMode()) {
    const warnings = scanProductCopyGuard(p);
    refreshStudio(projectId);
    toast(warnings.length
      ? `已检查文案，检出 ${warnings.length} 处风控告警，请点下方按钮一键换回`
      : "已检查文案并确认符合合规规则");
    return;
  }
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
        const parsed = parseLlmJson<Record<string, unknown>>(reply ?? "") ?? {};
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
          store.updateProductCopy(projectId, { ...copy, aiPosterText: undefined });
          if (!message.startsWith("守门器")) message = "实时 AI 润色完成并已刷新海报";
        }
        store.recordProductGuard(p, rejected);
      } catch (error) {
        const detail = error instanceof Error && error.message ? `（${error.message}）` : "";
        message = `AI 润色未完成${detail}，已重新检查文案`;
      }
    },
  );
  refreshStudio(projectId);
  toast(message);
}

export async function generateOrAuditProductCopy(projectId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || p.scenario !== "product") return;
  const mode = getProductWorkflowMode(p);
  const draftText = getDraftSourcesText(p);
  const market = p.market;
  const verifiedFacts = confirmedProductFacts(p)
    .filter((f) => !isDraftEvidence(p, f))
    .map((f) => `- ${f.label}: ${f.value}（来源：${f.source}）`)
    .slice(0, 12)
    .join("\n");
  const insightsText = p.insights
    .filter((i) => i.enabled)
    .map((i) => `- ${i.term} → ${i.localized}（${i.reason}）`)
    .slice(0, 8)
    .join("\n");

  if (isOfflineMode()) {
    const baseCopy = assembleProductCopy(p, { preserveUserEdits: false });
    store.updateProductCopy(projectId, { ...baseCopy, aiPosterText: undefined });
    refreshStudio(projectId);
    toast(mode === "audit"
      ? "已按原始素材与合规规则完成推广文案审核改写"
      : "已按原始素材与知乎转译生成合规推广文案");
    return;
  }

  let message = mode === "audit"
    ? "已按原始素材与合规规则完成推广文案审核改写"
    : "已根据原始素材与知乎转译从零生成海外推广文案";

  await runWithAiTransition(
    mode === "audit" ? "正在对照原始素材审核并修改您的宣传推广文案…" : "正在根据原始产品素材从零生成海外宣传推广文案…",
    mode === "audit"
      ? ["读取已核验原始素材事实", "逐句比对用户上传的宣传推广文案与法规红线", "输出合规改写版英文海报文案并执行风控守门"]
      : ["读取已核验原始素材事实与知乎语境策略", "从零撰写高转化海外英文推广文案", "执行实时风控守门并刷新实时海报"],
    async () => {
      const baseCopy = assembleProductCopy(p, { preserveUserEdits: false });
      if (!hasLiveLlm()) {
        store.updateProductCopy(projectId, { ...baseCopy, aiPosterText: undefined });
        return;
      }
      try {
        const systemPrompt = mode === "audit"
          ? `You are a senior cross-border product copy compliance auditor for ${MARKET_META[market].label} (${MARKET_META[market].lawFramework}).
Review the user's promotional draft strictly against the Verified Ground-Truth Facts.
1. Remove or rewrite every exaggerated, unverified, or legally risky claim (e.g., false waterproof claims, superlatives like "#1/best", unverified medical diagnosis claims).
2. Preserve the core marketing intent of the draft while keeping EVERY number and boundary 100% faithful to the Verified Facts.
3. Tone: ${p.tone}. Output natural, idiomatic English (no Chinese characters) in strict JSON:
{"headline":"...","subheadline":"...","bullets":["...","...","..."],"cta":"...","disclaimer":"..."}`
          : `You are a senior cross-border hardware marketing copywriter for ${MARKET_META[market].label} (${MARKET_META[market].lawFramework}).
No promotional draft was provided. Generate a compelling, compliant overseas ad & poster copy FROM SCRATCH using ONLY the Verified Ground-Truth Facts and Zhihu Localization Insights below.
1. Never invent specs, numbers, certifications, or superlatives not in Verified Facts.
2. Include appropriate units for ${MARKET_META[market].label} (e.g. ft/oz for US when relevant) and an accurate short disclaimer if boundaries exist.
3. Tone: ${p.tone}. Output natural, idiomatic English (no Chinese characters) in strict JSON:
{"headline":"...","subheadline":"...","bullets":["...","...","..."],"cta":"...","disclaimer":"..."}`;

        const userPayload = [
          `Product: ${p.name}`,
          `Verified Ground-Truth Facts:\n${verifiedFacts || "(No confirmed facts yet; keep copy conservative)"}`,
          insightsText ? `Zhihu Localization Rules:\n${insightsText}` : "",
          mode === "audit" ? `User's Promotional Draft to Audit & Revise:\n${draftText.slice(0, 3500)}` : "",
        ].filter(Boolean).join("\n\n");

        const reply = await callLlmChat(systemPrompt, userPayload, 700);
        const parsed = parseLlmJson<{
          headline?: string;
          subheadline?: string;
          bullets?: string[];
          cta?: string;
          disclaimer?: string;
        }>(reply ?? "") ?? {};

        const nextCopy = { ...baseCopy, bullets: [...baseCopy.bullets], userEditedFields: [] as string[], aiPosterText: undefined };
        const rejected: NonNullable<ProjectData["productGuardHistory"]> = [];
        const cleanEn = (v: unknown) => typeof v === "string" && v.trim() && !/\p{Script=Han}/u.test(v) ? v.trim() : "";

        for (const field of ["headline", "subheadline", "cta", "disclaimer"] as const) {
          const val = cleanEn(parsed[field]);
          if (!val) continue;
          const candidate = { ...nextCopy, [field]: val };
          const warn = scanProductCopyGuard({ ...p, productCopy: candidate }).find((w) => w.fieldKey === field);
          if (warn) {
            rejected.push({ field, excerpt: warn.excerpt });
          } else {
            nextCopy[field] = val;
          }
        }
        if (Array.isArray(parsed.bullets)) {
          parsed.bullets.slice(0, 3).forEach((b, idx) => {
            const val = cleanEn(b);
            if (!val) return;
            const bullets = [...nextCopy.bullets];
            bullets[idx] = val;
            const candidate = { ...nextCopy, bullets };
            const warn = scanProductCopyGuard({ ...p, productCopy: candidate }).find((w) => w.fieldKey === `bullet:${idx}`);
            if (warn) {
              rejected.push({ field: `bullet:${idx}`, excerpt: warn.excerpt });
            } else {
              nextCopy.bullets[idx] = val;
            }
          });
        }
        store.updateProductCopy(projectId, nextCopy);
        if (rejected.length) {
          store.recordProductGuard(p, rejected);
          message = mode === "audit"
            ? "AI 审核修改完成（风控守门器额外拦截了高风险词）"
            : "AI 已按原始素材生成文案（风控守门器额外拦截了高风险词）";
        } else {
          message = mode === "audit"
            ? "AI 已对照原始素材完成推广文案审核与合规改写"
            : "AI 已基于原始素材从零生成海外推广文案并刷新海报";
        }
      } catch (error) {
        const detail = error instanceof Error && error.message ? `（${error.message}）` : "";
        store.updateProductCopy(projectId, { ...baseCopy, aiPosterText: undefined });
        message = mode === "audit"
          ? `在线 AI 调用失败${detail}，已由确定性规则引擎完成推广文案合规改写`
          : `在线 AI 调用失败${detail}，已由确定性规则引擎依据原始素材生成推广文案`;
      }
    }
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
  if (isOfflineMode()) {
    toast("已启用内置官方实拍图与概念海报引擎，亦可直接上传本地产品图");
    return;
  }
  const promptInput = document.getElementById("hero-gen-prompt") as HTMLInputElement | null;
  const modelSelect = document.getElementById("hero-gen-model") as HTMLSelectElement | null;
  const customPrompt = promptInput?.value.trim() || "";
  const imageModel = modelSelect?.value.trim() || "";
  const facts = p.facts
    .filter((f) => f.kind !== "unverified_claim" && f.value)
    .map((f) => `${f.label}: ${f.value}`)
    .slice(0, 8);

  let msg = "产品主视觉生成失败，请确认后端已配置模型 Key";
  let ok = false;
  await runWithAiTransition(
    "正在生成产品透明主视觉…",
    ["读取已核验材质与规格", "调用文生图模型棚拍渲染", "自动去除棚拍背景并合成产品海报"],
    async () => {
      try {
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
      } catch (error) {
        msg = error instanceof Error && error.message ? `产品图生成失败：${error.message}` : msg;
      }
    }
  );
  if (ok) {
    htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/${step}?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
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
    ["分析边缘背景色", "剥离纯色背景并抗锯齿羽化", "重绘实时海报"],
    async () => {
      try {
        const res = await cutoutProductImage(current);
        if (res.ok && res.dataUrl) {
          ok = store.setProductImage(projectId, res.dataUrl);
          msg = ok ? "已完成自动去背并刷新海报" : "去背成功，但浏览器存储空间不足";
        } else if (res.detail) {
          msg = res.detail;
        }
      } catch (error) {
        msg = error instanceof Error && error.message ? `智能去背失败：${error.message}` : msg;
      }
    }
  );
  if (ok) {
    htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/${step}?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
  }
  toast(msg);
}
