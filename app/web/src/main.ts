import "./styles.css";
import htmx from "htmx.org";
import { callLlmChat, hasLiveLlm, searchZhihuInternal } from "./engine/llm";
import {
  analyzeDramaCue,
  localCondenseEnglish,
  localTranslateLine,
  type DramaExportFormat,
  type UploadedFilePayload,
} from "./engine/parser";
import { installHtmxMockAdapter } from "./mock/htmxAdapter";
import { LANG_META, MARKET_META, PLATFORM_META, store, type ProjectData, type ReviewTab, type StepKey } from "./mock/store";
import { runWithAiTransition } from "./ui/aiLoader";

declare global {
  interface Window {
    htmx: typeof htmx;
    zbToast: (msg: string) => void;
    zbDownloadText: (filename: string, content: string) => void;
    zbDownloadPosterPng: (filename: string, svgHtml: string) => void;
    zbReadUploadFiles: (input: HTMLInputElement) => Promise<void>;
    zbAppendProjectFiles: (projectId: string, input: HTMLInputElement) => Promise<void>;
    zbAiExtractFacts: (projectId: string) => Promise<void>;
    zbAdvanceStep: (projectId: string, nextStep: StepKey) => Promise<void>;
    zbRescanWithAi: (projectId: string, reviewTab: ReviewTab) => Promise<void>;
    zbAiRewriteProduct: (projectId: string) => Promise<void>;
    zbAiTranslateDrama: (projectId: string) => Promise<void>;
    zbCondenseDramaCue: (projectId: string, cueId: string) => Promise<void>;
    zbTlVizSetMode: (mode: "conflict" | "planA" | "planB") => void;
    zbTlVizToggleAuto: () => void;
    zbExportDrama: (projectId: string, format: DramaExportFormat) => void;
    zbDramaSelectCue: (idx: number) => void;
    zbDramaLiveEdit: (idx: number, field: "zh" | "en", val: string) => void;
    zbDramaLoadVideo: (input: HTMLInputElement) => void;
    zbDramaOnVideoTime: (currentTime: number) => void;
    zbDramaSetDisplay: (mode: "bi" | "en") => void;
    zbDramaToggleSafeZone: () => void;
    zbDramaStepCue: (delta: number) => void;
    zbDramaTogglePlay: () => void;
    zbDramaApplyStyle: () => void;
    zbDramaResetStyle: (safeZoneOn: boolean) => void;
    zbDramaOpenFullscreen: () => void;
    zbDramaCloseFullscreen: () => void;
    zbDramaFsSetRatio: (ratio: "9:16" | "16:9") => void;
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

// Dev-only visible AI diagnostic error reporter (NEVER rendered in production build!)
function reportDevAiError(stage: string, err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err || "Unknown AI error");
  if (!import.meta.env.DEV) return msg;
  console.error(`[Zhihu Bridge DEV AI ERROR] ${stage}:`, err);

  let box = document.getElementById("zb-dev-ai-error-box");
  if (!box) {
    box = document.createElement("div");
    box.id = "zb-dev-ai-error-box";
    box.className =
      "fixed top-16 right-4 z-[70] w-[min(92vw,440px)] rounded-xl border border-destructive/50 bg-card/95 p-3.5 shadow-xl backdrop-blur text-xs space-y-1.5";
    document.body.appendChild(box);
  }
  box.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <span class="font-semibold text-destructive">⚠ 测试期 AI 报错 · ${stage}</span>
      <button type="button" onclick="this.closest('#zb-dev-ai-error-box')?.remove()" class="text-muted-foreground hover:text-foreground cursor-pointer px-1">✕</button>
    </div>
    <div class="font-mono text-[11px] text-foreground break-all bg-destructive/10 rounded-md px-2.5 py-1.5">${msg.replace(/</g, "&lt;")}</div>
    <div class="text-[10px] text-muted-foreground">日志路径：app/web/.codex-logs/（仅 Dev 模式可见，正式部署自动关闭）</div>
  `;
  return msg;
}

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

// Real client-side SVG -> PNG export via Canvas
window.zbDownloadPosterPng = (filename: string, svgHtml: string) => {
  const cleanSvg = svgHtml.trim();
  if (!cleanSvg.startsWith("<svg")) {
    showToast("海报尚未就绪");
    return;
  }
  const blob = new Blob([cleanSvg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 720;
    canvas.height = img.naturalHeight || 900;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((pngBlob) => {
        if (pngBlob) {
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pngUrl;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(pngUrl);
          showToast(`已导出高清海报 ${filename}`);
        }
      }, "image/png");
    }
    URL.revokeObjectURL(url);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    showToast("PNG 渲染失败，请改用 SVG 下载");
  };
  img.src = url;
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

// Multi-file FileReader for New Project modal (supports selecting multiple files or appending)
window.zbReadUploadFiles = async (input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const newFiles = await readFilesAsPayloads(input.files);
  const hidden = document.getElementById("proj-files-json") as HTMLInputElement | null;
  const listEl = document.getElementById("proj-file-list");
  const label = document.getElementById("proj-file-label");
  const textarea = document.getElementById("proj-text") as HTMLTextAreaElement | null;

  let existing: UploadedFilePayload[] = [];
  try {
    existing = JSON.parse(hidden?.value || "[]");
  } catch {
    existing = [];
  }
  const merged = [...existing, ...newFiles];
  if (hidden) hidden.value = JSON.stringify(merged);
  if (label) label.textContent = `已选择 ${merged.length} 份文件（可继续点击追加）`;
  if (listEl) {
    listEl.innerHTML = merged
      .map(
        (f) =>
          `<span class="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">${f.name} (${f.size})</span>`
      )
      .join("");
  }
  if (textarea) {
    const joined = merged.map((f) => f.content).filter(Boolean).join("\n\n");
    if (joined) textarea.value = joined.slice(0, 10000);
  }
  input.value = "";
  showToast(`已读取 ${newFiles.length} 份文件（共 ${merged.length} 份）`);
};

// Append additional files directly inside Step 1 Materials
window.zbAppendProjectFiles = async (projectId: string, input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const files = await readFilesAsPayloads(input.files);
  store.appendSources(projectId, files);
  input.value = "";
  htmx.ajax("get", `/hx/workbench/${projectId}/materials`, { target: "#main-view", swap: "innerHTML show:none" });
  showToast(`已追加 ${files.length} 份素材，正在调用 AI 提取核心事实…`);
};

// Real Live AI Agent Core Fact Extraction (Step 01 — reads actual SRT/document content, surfaces Dev errors visibly!)
const activeFactExtractions = new Set<string>();

window.zbAiExtractFacts = async (projectId: string) => {
  if (activeFactExtractions.has(projectId)) return;
  activeFactExtractions.add(projectId);
  const p = store.get(projectId);

  // Build representative excerpt across all uploaded files / cues (opening, middle, climax)
  let excerpt = "";
  if (p.scenario === "drama" && p.dramaCues && p.dramaCues.length > 0) {
    const cues = p.dramaCues;
    const step = Math.max(1, Math.floor(cues.length / 36));
    const sampled = cues.filter((_, idx) => idx % step === 0 || idx < 10 || idx >= cues.length - 6).slice(0, 42);
    excerpt = sampled.map((c) => `#${c.index} [${c.speaker}] ${c.zh}`).join("\n");
  } else {
    excerpt = p.sources
      .map((s) => `【${s.name}】\n${(s.content || "").slice(0, 1200)}`)
      .join("\n\n");
  }
  excerpt = excerpt.slice(0, 2600).trim();

  if (!excerpt) {
    activeFactExtractions.delete(projectId);
    showToast("当前素材为空，无法提取核心事实");
    return;
  }

  let extractedCount = 0;
  let errorMsg = "";

  try {
    await runWithAiTransition(
      "正在调用 AI Agent 深度提取核心事实与设定…",
      [
        `读取全部 ${p.sources.length} 份真实素材内容`,
        p.scenario === "drama" ? "识别人物关系、主线冲突与称谓设定" : "提炼产品核心参数、卖点与合规事实",
        "生成可逐条矫正的核验清单",
      ],
      async () => {
        if (!hasLiveLlm()) {
          throw new Error("未配置可用的实时 AI 引擎（请确认本地 Codex CLI 或在顶栏配置 API Key）");
        }
        const sysPrompt =
          p.scenario === "drama"
            ? `你是资深短剧本地化制片统筹。请从用户上传的中文短剧字幕中，精准提取 4 到 6 条「翻译前必须锁定的核心事实与剧情设定」。
严格要求：
1. 只返回合法 JSON 数组，格式：[{"label":"简短类别(4-10字)","value":"具体可核验的剧情/人物/设定描述(15-65字)"}]，不要输出任何额外文字或解释。
2. 类别建议涵盖：主角与人物关系、核心剧情冲突、故事背景与行业设定、固定称谓/口吻规则、关键道具或反转线索。
3. 严禁出现时间码（如 00:00:03）或编造原文不存在的信息，全部依据给定台词提炼。`
            : `你是资深出海产品文案与合规审核官。请从用户提供的产品资料中提取 4 到 6 条核心可核验事实。
严格要求：只返回合法 JSON 数组：[{"label":"简短类别(4-10字)","value":"具体参数或事实描述(15-65字)"}]，不要输出额外解释。`;

        const userPrompt = `项目名称：${p.name}\n目标地区：${MARKET_META[p.market].label}\n目标语种：${LANG_META[store.getTargetLang(p)].label}\n素材文件：${p.sources.map((s) => s.name).join("、")}\n\n真实素材节选：\n${excerpt}`;

        const reply = await callLlmChat(sysPrompt, userPrompt, 700, "extract-facts");
        if (!reply) throw new Error("AI Agent 返回空内容");

        const cleaned = reply.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
        const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error(`AI 返回格式不是 JSON 数组：${cleaned.slice(0, 140)}`);

        const parsed = JSON.parse(jsonMatch[0]) as { label?: string; value?: string }[];
        const valid = (Array.isArray(parsed) ? parsed : []).filter(
          (x) =>
            x &&
            typeof x.label === "string" &&
            typeof x.value === "string" &&
            x.label.trim().length >= 2 &&
            x.value.trim().length >= 4 &&
            !x.value.includes("-->")
        ) as { label: string; value: string }[];

        if (valid.length === 0) throw new Error("AI 提取结果为空或未通过校验");

        store.replaceAiExtractedFacts(
          projectId,
          valid.slice(0, 6).map((v) => ({ label: v.label, value: v.value, source: "AI Agent 提取" }))
        );
        extractedCount = Math.min(valid.length, 6);
      }
    );
  } catch (err) {
    errorMsg = reportDevAiError("Step 01 核心事实提取", err);
    store.setAiFactExtractError(projectId, errorMsg);
  } finally {
    activeFactExtractions.delete(projectId);
  }

  htmx.ajax("get", `/hx/workbench/${projectId}/materials`, { target: "#main-view", swap: "innerHTML show:none" });
  if (errorMsg) {
    showToast(import.meta.env.DEV ? `AI 提取失败（详见右上角诊断报错）：${errorMsg.slice(0, 48)}` : "AI 核心事实提取暂时不可用，请稍后重试或手动添加");
  } else {
    showToast(`AI Agent 已提取 ${extractedCount} 条核心事实（可点击「编辑」直接矫正）`);
  }
};

// Smooth AI Step Progression (with optional lightweight Gemini/OpenAI call)
window.zbAdvanceStep = async (projectId: string, nextStep: StepKey) => {
  const p = store.get(projectId);
  const stageMap: Record<StepKey, { title: string; stages: string[] }> = {
    materials: {
      title: "正在整理项目素材与事实…",
      stages: ["读取已上传文件", "提取结构化核心设定", "准备核验清单"],
    },
    insights: {
      title: "正在分析知乎跨文化语境…",
      stages: ["汇总已核验事实与原始素材", "匹配知乎高赞海外踩坑经验", "生成本地化转译策略"],
    },
    content: {
      title: p.scenario === "drama" ? "正在生成海外双语 SRT 字幕…" : "正在生成英文广告文案与海报…",
      stages:
        p.scenario === "drama"
          ? ["应用启用中的知乎语境规则", "优化海外台词节奏与 CPS 语速", "装配双语时间轴字幕"]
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
    if (nextStep === "insights") {
      const lang = store.getTargetLang(p);
      const langMeta = LANG_META[lang];
      const matchedCount = store.syncCorpusInsights(projectId);
      const q =
        p.scenario === "drama"
          ? `${p.name} ${langMeta.short} 短剧字幕 成语 本地化`
          : `${p.name} ${langMeta.short} 产品出海 本地化 翻译`;
      const hits = await searchZhihuInternal(q);
      const liveHit = hits.find((h) => h.source === "zhihu_open_api");
      if (hasLiveLlm()) {
        try {
          const sample =
            p.scenario === "drama"
              ? (p.dramaCues ?? []).slice(0, 6).map((c) => c.zh).join(" / ")
              : p.facts.map((f) => f.value).join("; ").slice(0, 240);
          const reply = await callLlmChat(
            `Give 1 concise cultural localization tip in JSON {"term":"...","literal":"...","localized":"...","reason":"..."} (Chinese reason <= 30 chars) translating into ${langMeta.englishName} (${langMeta.label}) for ${MARKET_META[p.market].label} based on an actual idiom or expression in the input. IMPORTANT: "localized" MUST be written in ${langMeta.englishName}.`,
            `Project: ${p.name}, Scenario: ${p.scenario}, Target Language: ${langMeta.englishName}, Content: ${sample}`,
            180,
            "insight-extract"
          );
          if (reply) {
            const parsed = JSON.parse(reply.match(/\{[\s\S]*\}/)?.[0] ?? reply) as {
              term?: string;
              literal?: string;
              localized?: string;
              reason?: string;
            };
            if (parsed.term && parsed.localized) {
              store.addInsight(
                projectId,
                parsed.term,
                parsed.literal || parsed.term,
                parsed.localized,
                parsed.reason ?? `基于正文提炼的 ${langMeta.short} 语境表达`,
                liveHit?.title ?? `知乎站内检索：${parsed.term}`,
                liveHit?.url ?? `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(`${parsed.term} ${langMeta.short} 翻译`)}`,
                "ai"
              );
              aiNote = matchedCount > 0 ? `（命中 ${matchedCount} 条语料 + AI 提炼 1 条 ${langMeta.short} 规则）` : `（已生成 ${langMeta.short} 语境转译规则）`;
            }
          }
        } catch (err) {
          reportDevAiError("Step 02 知乎语境提炼", err);
        }
      } else if (matchedCount > 0) {
        aiNote = `（已按 ${langMeta.short} 自动命中 ${matchedCount} 条成语/黑话）`;
      }
      if (liveHit) {
        for (const ins of p.insights) {
          if (!ins.zhihuUrl) ins.zhihuUrl = liveHit.url;
        }
        store.save();
      }
    } else if (nextStep === "review") {
      store.rescanProject(projectId);
      const q =
        p.scenario === "drama"
          ? `${MARKET_META[p.market].short} 短剧出海 字幕 违禁词 文化禁忌`
          : `${p.name} ${MARKET_META[p.market].short} 广告法 合规 风俗`;
      const hits = await searchZhihuInternal(q);
      const liveHit = hits.find((h) => h.source === "zhihu_open_api");
      if (liveHit) {
        store.attachZhihuToFindings(projectId, liveHit.title, liveHit.url);
        aiNote = "（已配合知乎 OpenAPI 实时检索标注高风险依据）";
      } else {
        aiNote = "（已按预置法规与公关知识库完成精准扫描）";
      }
    } else if (nextStep === "content" && p.scenario === "product" && p.productCopy && hasLiveLlm()) {
      try {
        const reply = await callLlmChat(
          `Return ONLY JSON {"headline":"...","cta":"..."} for ${MARKET_META[p.market].label}. Keep headline concise (<55 chars).`,
          `Refine compliant headline for ${p.name}: ${p.productCopy.headline}`,
          140,
          "product-headline"
        );
        if (reply) {
          const parsed = JSON.parse(reply.match(/\{[\s\S]*\}/)?.[0] ?? reply) as { headline?: string; cta?: string };
          if (parsed.headline) {
            store.updateProductCopy(projectId, {
              headline: parsed.headline,
              cta: parsed.cta || p.productCopy.cta,
            });
            aiNote = "（已由 AI 引擎生成最终合规标题）";
          }
        }
      } catch (err) {
        reportDevAiError("Step 04 产品标题 AI 优化", err);
      }
    } else if (nextStep === "content" && p.scenario === "drama" && p.dramaCues && p.dramaCues.length > 0 && hasLiveLlm()) {
      const ok = await runDramaAiTranslation(p);
      if (ok) aiNote = "（已注入知乎术语与角色设定精译字幕）";
    }
    store.unlockStep(projectId, nextStep);
  });

  htmx.ajax("get", `/hx/workbench/${projectId}/${nextStep}`, { target: "#main-view", swap: "innerHTML" });
  showToast(`已进入下一步${aiNote}`);
};

window.zbRescanWithAi = async (projectId: string, reviewTab: ReviewTab) => {
  const p = store.get(projectId);
  await runWithAiTransition(
    `正在按 ${MARKET_META[p.market].short} 规则重新扫描…`,
    ["读取当前最新文案与字幕", "校验当地广告法条款红线", "更新 5 维礼节习俗排查清单"],
    async () => {
      store.rescanProject(projectId);
    }
  );
  htmx.ajax("get", `/hx/workbench/${projectId}/review?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
  showToast("已完成最新内容合规与礼节扫描");
};

// Live LLM or Local Engine Rewrite for Product Copy
window.zbAiRewriteProduct = async (projectId: string) => {
  const p = store.get(projectId);
  if (!p.productCopy) return;
  let usedLive = false;

  await runWithAiTransition(
    "正在润色英文广告与海报文案…",
    ["读取已核验产品事实", "优化英文表达节奏与转化力", "重绘宣传海报预览"],
    async () => {
      if (hasLiveLlm()) {
        try {
          const reply = await callLlmChat(
            `You are a senior cross-border copywriter for ${MARKET_META[p.market].label}. Return ONLY valid JSON with keys: headline, subheadline, cta.`,
            `Polish this product ad copy so it complies with ${MARKET_META[p.market].lawFramework}:\nHeadline: ${p.productCopy!.headline}\nSubheadline: ${p.productCopy!.subheadline}\nCTA: ${p.productCopy!.cta}`,
            240,
            "rewrite-product"
          );
          if (reply) {
            const parsed = JSON.parse(reply.match(/\{[\s\S]*\}/)?.[0] ?? reply) as {
              headline?: string;
              subheadline?: string;
              cta?: string;
            };
            store.updateProductCopy(projectId, {
              headline: parsed.headline || p.productCopy!.headline,
              subheadline: parsed.subheadline || p.productCopy!.subheadline,
              cta: parsed.cta || p.productCopy!.cta,
            });
            usedLive = true;
            return;
          }
        } catch (err) {
          reportDevAiError("Step 04 产品文案 AI 润色", err);
        }
      }
      store.updateProductCopy(projectId, {
        headline: localTranslateLine(p.productCopy!.headline),
        subheadline: localTranslateLine(p.productCopy!.subheadline),
      });
    }
  );

  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
  showToast(usedLive ? "实时 AI 润色完成并已刷新海报" : "已由本地规则引擎优化文案（可在顶栏「API 配置」接入 Gemini）");
};

function buildDramaBatchPrompt(
  p: ProjectData,
  batch: NonNullable<ProjectData["dramaCues"]>,
  prevContext: NonNullable<ProjectData["dramaCues"]>
): { systemPrompt: string; userPrompt: string } {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const verifiedFacts = p.facts
    .filter((f) => f.status === "confirmed")
    .slice(0, 6)
    .map((f) => `- ${f.label}: ${f.value}`)
    .join("\n");
  const characters = store
    .getCharacters(p)
    .map((ch) => `- ${ch.speaker} => Name: "${ch.targetName}", Persona: ${ch.voiceStyle}`)
    .join("\n");
  const glossary = p.insights
    .filter((i) => i.enabled)
    .slice(0, 12)
    .map((i) => `- "${i.term}" => "${i.localized}"`)
    .join("\n");
  const prevLines = prevContext.map((c) => `[Context] ${c.speaker}: ${c.zh} => ${c.en}`).join("\n");
  const lines = batch
    .map((c, i) => {
      const m = analyzeDramaCue(c, undefined, lang);
      return `${i + 1}. [${c.speaker} | ${m.durationSec}s | <= ${m.maxChars} chars] ${c.zh}`;
    })
    .join("\n");

  const platMeta = PLATFORM_META[p.platform ?? "general"];
  const systemPrompt = [
    `You are an elite short-drama subtitle localizer translating Chinese into ${langMeta.englishName} (${langMeta.label}) for ${MARKET_META[p.market].label} on ${platMeta.label}.`,
    `Style & tone: ${p.tone}. Platform rule: ${platMeta.aiStyleHint}`,
    `STRICT RULES:`,
    `1. Output strictly in ${langMeta.englishName} ONLY (never output English if ${langMeta.englishName} is not English).`,
    `2. Keep character names & voice personas consistent with the Character Bible.`,
    `3. Follow the Mandatory Glossary terms accurately.`,
    `4. Keep each line natural and within its character budget (CPS <= ${langMeta.maxCps}).`,
    `5. Return EXACTLY ${batch.length} numbered lines formatted as "1. <translation>" up to "${batch.length}. <translation>". No commentary.`,
  ].join("\n");

  const userPrompt = [
    verifiedFacts ? `Story Facts:\n${verifiedFacts}` : "",
    characters ? `Character Bible:\n${characters}` : "",
    glossary ? `Mandatory Glossary (${langMeta.englishName}):\n${glossary}` : "",
    prevLines ? `Previous Context (do not re-translate):\n${prevLines}` : "",
    `Translate these ${batch.length} lines into ${langMeta.englishName}:\n${lines}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { systemPrompt, userPrompt };
}

function normalizeDigits(s: string): string {
  // Normalize Arabic-Indic (٠-٩), Eastern Arabic-Indic (۰-۹), and Fullwidth (０-９) digits to ASCII 0-9
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[０-９]/g, (d) => String(d.charCodeAt(0) - 0xff10));
}

async function runDramaAiTranslation(p: ProjectData): Promise<boolean> {
  if (!p.dramaCues || p.dramaCues.length === 0 || !hasLiveLlm()) return false;
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const cues = p.dramaCues;
  const batchSize = 20;

  const batches: { batch: typeof cues; prevContext: typeof cues }[] = [];
  for (let start = 0; start < cues.length; start += batchSize) {
    batches.push({
      batch: cues.slice(start, start + batchSize),
      prevContext: start > 0 ? cues.slice(Math.max(0, start - 2), start) : [],
    });
  }

  let anySuccess = false;
  // Run up to 3 batches in parallel (3x faster for 30-40 cue episodes!)
  const results = await Promise.all(
    batches.map(async ({ batch, prevContext }) => {
      try {
        const { systemPrompt, userPrompt } = buildDramaBatchPrompt(p, batch, prevContext);
        const reply = await callLlmChat(systemPrompt, userPrompt, 1200, `drama-translate-${lang}`);
        if (!reply) return false;
        const lines = reply
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const mapped = new Map<number, string>();
        lines.forEach((raw, idx) => {
          const norm = normalizeDigits(raw);
          const numMatch = norm.match(/^(\d+)[\.\):：\-]\s*(.+)$/);
          if (numMatch) {
            mapped.set(Number(numMatch[1]) - 1, numMatch[2].replace(/^["'「]|["'」]$/g, "").trim());
          } else if (!mapped.has(idx)) {
            mapped.set(idx, raw.replace(/^\[[^\]]+\]\s*/, "").trim());
          }
        });
        let hit = false;
        batch.forEach((c, i) => {
          const tr = mapped.get(i);
          if (tr) {
            c.en = tr;
            c.note = `已按「${langMeta.short} · ${PLATFORM_META[p.platform ?? "general"].short}」并发精译`;
            hit = true;
          }
        });
        return hit;
      } catch (err) {
        reportDevAiError(`Step 04 短剧字幕翻译 (${langMeta.short})`, err);
        return false;
      }
    })
  );

  anySuccess = results.some(Boolean);
  if (anySuccess) store.save();
  return anySuccess;
}

// Live LLM or Local Engine Translation for Short Drama Subtitles (Chunked Batch + Target Language + Glossary)
window.zbAiTranslateDrama = async (projectId: string) => {
  const p = store.get(projectId);
  if (!p.dramaCues || p.dramaCues.length === 0) return;
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  let usedLive = false;

  await runWithAiTransition(
    `正在按「${langMeta.label}」分批精译全集字幕…`,
    [
      `注入人物一致性表与 ${langMeta.short} 术语库`,
      `按 ${PLATFORM_META[p.platform ?? "general"].short} 风格滑动窗口分批翻译`,
      `校验 ${langMeta.short} 舒适语速（CPS ≤ ${langMeta.maxCps}）`,
    ],
    async () => {
      usedLive = await runDramaAiTranslation(p);
      if (!usedLive) {
        p.dramaCues!.forEach((c) => {
          const m = analyzeDramaCue(c, undefined, lang);
          const draft = localTranslateLine(c.zh, lang);
          c.en = lang === "en" && draft.length > m.maxChars ? localCondenseEnglish(draft, m.maxChars) : draft;
          c.note = `已按本地 ${langMeta.short} 语料规则更新`;
        });
        store.save();
      }
    }
  );

  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
  showToast(
    usedLive
      ? `AI ${langMeta.short}分批精译完成（共 ${p.dramaCues.length} 条）`
      : `已按本地 ${langMeta.short} 语料更新（可在顶栏「AI 引擎」检查后台接口）`
  );
};

// Single-Cue AI Condense (Trims over-long subtitle to target language relaxed limit)
window.zbCondenseDramaCue = async (projectId: string, cueId: string) => {
  const p = store.get(projectId);
  const cue = p.dramaCues?.find((c) => c.id === cueId);
  if (!cue) return;
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const metrics = analyzeDramaCue(cue, undefined, lang);
  const targetMax = metrics.maxChars;
  let usedLive = false;

  await runWithAiTransition(
    `正在压字精简 #${String(cue.index).padStart(2, "0")} 字幕（${langMeta.short}）…`,
    [`目标上限：≤ ${targetMax} 字符（满足 ${langMeta.short} CPS ≤ ${langMeta.maxCps}）`, "保留角色戏剧冲突与口语张力"],
    async () => {
      if (hasLiveLlm()) {
        try {
          const reply = await callLlmChat(
            `You are a vertical short-drama subtitle editor. Shorten the ${langMeta.englishName} subtitle to STRICTLY <= ${targetMax} characters while keeping maximum dramatic punch in ${langMeta.englishName}. Return ONLY the shortened ${langMeta.englishName} line.`,
            `Speaker: ${cue.speaker}\nOriginal Chinese: ${cue.zh}\nCurrent ${langMeta.englishName} (${cue.en.length} chars): ${cue.en}`,
            120,
            "condense-cue"
          );
          const clean = reply?.split("\n")[0]?.replace(/^["'「]|["'」]$/g, "").trim();
          if (clean && clean.length > 2) {
            store.updateDramaCue(projectId, cueId, {
              en: clean,
              note: `已 AI 压字至 ${clean.length} 字符（参考上限 ${targetMax}）`,
            });
            usedLive = true;
            return;
          }
        } catch (err) {
          reportDevAiError("Step 04 单条 AI 压字", err);
        }
      }
      const condensed = lang === "en" ? localCondenseEnglish(cue.en, targetMax) : cue.en.slice(0, targetMax);
      store.updateDramaCue(projectId, cueId, {
        en: condensed,
        note: `已精简至 ${condensed.length} 字符（CPS ≤ ${langMeta.maxCps}）`,
      });
    }
  );

  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
  showToast(usedLive ? "单条字幕 AI 压字完成" : "已精简该条字幕至舒适长度");
};

// Multi-Format Short Drama Export (Bilingual SRT / Pure Target SRT / WebVTT / 9:16 Safe-Zone ASS)
window.zbExportDrama = (projectId: string, format: DramaExportFormat) => {
  const p = store.get(projectId);
  const out = store.buildDramaExportByFormat(p, format);
  window.zbDownloadText(`${p.id}-${format}.${out.ext}`, out.content);
};

// 9:16 + Fullscreen Short Drama Previewer & Live Typography Controller
interface DramaPreviewCue {
  id: string;
  index: number;
  timecode: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  speaker: string;
  zh: string;
  en: string;
  cps: number;
  cpl: number;
  cplOk: boolean;
  cpsOk: boolean;
  maxCps?: number;
  maxCpl?: number;
}

let dramaActiveIdx = 0;
let dramaDisplayMode: "bi" | "en" = "bi";
let dramaSimTimer: number | undefined;
let dramaVideoUrl: string | null = null;

function readDramaPreviewCues(): DramaPreviewCue[] {
  const el = document.getElementById("drama-cues-data");
  if (!el?.textContent) return [];
  try {
    return JSON.parse(el.textContent) as DramaPreviewCue[];
  } catch {
    return [];
  }
}

function renderDramaStageAt(idx: number, seekVideo = false): void {
  const cues = readDramaPreviewCues();
  if (!cues.length) return;
  const clamped = ((idx % cues.length) + cues.length) % cues.length;
  dramaActiveIdx = clamped;
  const c = cues[clamped];

  const counterText = `#${String(c.index).padStart(2, "0")} / ${String(cues.length).padStart(2, "0")}`;
  // Sync compact preview AND fullscreen lightbox simultaneously
  const syncPairs: [string, string][] = [
    ["drama-stage-en", c.en],
    ["drama-fs-en", c.en],
    ["drama-stage-zh", c.zh],
    ["drama-fs-zh", c.zh],
    ["drama-stage-speaker", c.speaker],
    ["drama-fs-speaker", c.speaker],
    ["drama-stage-tc", c.timecode],
    ["drama-fs-tc", c.timecode],
    ["drama-stage-counter", counterText],
    ["drama-fs-counter", counterText],
  ];
  for (const [id, val] of syncPairs) {
    const node = document.getElementById(id);
    if (node) node.textContent = val;
  }

  for (const zhId of ["drama-stage-zh", "drama-fs-zh"]) {
    const z = document.getElementById(zhId);
    if (z) z.style.display = dramaDisplayMode === "bi" ? "block" : "none";
  }

  const maxCps = c.maxCps ?? 22;
  const maxCpl = c.maxCpl ?? 64;
  const curCpl = Math.max(...c.en.split("\n").map((l) => l.trim().length), 0);
  const curCps = +(c.en.replace(/\n/g, " ").length / Math.max(c.durationSec, 0.4)).toFixed(1);
  const cpsEl = document.getElementById("drama-stage-cps");
  if (cpsEl) cpsEl.textContent = `${curCps} CPS · ${curCpl} 字符`;

  const safeStatusEl = document.getElementById("drama-safe-status");
  if (safeStatusEl) {
    const ok = curCps <= maxCps && curCpl <= maxCpl;
    const statusSpan = safeStatusEl.querySelector("span:last-child");
    if (statusSpan) {
      statusSpan.className = `font-medium ${ok ? "text-primary" : "text-destructive"}`;
      statusSpan.textContent = ok
        ? "阅读速率舒适达标"
        : curCpl > maxCpl
          ? `超出建议 ${maxCpl} 字符，可微调字号或压字`
          : `当前 ${curCps} CPS > ${maxCps}，建议压字`;
    }
  }

  document.querySelectorAll<HTMLElement>("[data-cue-index]").forEach((card) => {
    const active = Number(card.dataset.cueIndex) === clamped;
    card.classList.toggle("bg-secondary/20", active);
  });

  if (seekVideo) {
    for (const vidId of ["drama-preview-video", "drama-fs-video"]) {
      const vid = document.getElementById(vidId) as HTMLVideoElement | null;
      if (vid && !vid.classList.contains("hidden") && Number.isFinite(c.startSec)) {
        try {
          vid.currentTime = c.startSec;
        } catch {
          // ignore
        }
      }
    }
  }
}

window.zbDramaApplyStyle = () => {
  const enSize = Number((document.getElementById("ctl-sub-en-size") as HTMLInputElement | null)?.value || 11);
  const zhSize = Number((document.getElementById("ctl-sub-zh-size") as HTMLInputElement | null)?.value || 9.5);
  const lh = Number((document.getElementById("ctl-sub-lh") as HTMLInputElement | null)?.value || 1.22);
  const gap = Number((document.getElementById("ctl-sub-gap") as HTMLInputElement | null)?.value || 2);
  const bottom = Number((document.getElementById("ctl-sub-bottom") as HTMLInputElement | null)?.value || 13);
  const bgPct = Number((document.getElementById("ctl-sub-bg") as HTMLInputElement | null)?.value || 52);

  const setText = (id: string, v: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  setText("lbl-sub-en-size", `${enSize}px`);
  setText("lbl-sub-zh-size", `${zhSize}px`);
  setText("lbl-sub-lh", lh.toFixed(2));
  setText("lbl-sub-gap", `${gap}px`);
  setText("lbl-sub-bottom", `${bottom}%`);
  setText("lbl-sub-bg", `${bgPct}%`);

  const bgRgba = `rgba(0, 0, 0, ${(bgPct / 100).toFixed(2)})`;
  const subOverlay = document.getElementById("drama-sub-overlay");
  const enEl = document.getElementById("drama-stage-en");
  const zhEl = document.getElementById("drama-stage-zh");
  if (subOverlay) {
    subOverlay.style.bottom = `${bottom}%`;
    subOverlay.style.gap = `${gap}px`;
  }
  if (enEl) {
    enEl.style.fontSize = `${enSize}px`;
    enEl.style.lineHeight = String(lh);
    enEl.style.background = bgRgba;
  }
  if (zhEl) {
    zhEl.style.fontSize = `${zhSize}px`;
    zhEl.style.lineHeight = String(Math.max(1.05, +(lh - 0.04).toFixed(2)));
  }

  // Scale proportionally onto fullscreen lightbox (~1.6x)
  const fsOverlay = document.getElementById("drama-fs-sub-overlay");
  const fsEn = document.getElementById("drama-fs-en");
  const fsZh = document.getElementById("drama-fs-zh");
  if (fsOverlay) {
    fsOverlay.style.bottom = `${bottom}%`;
    fsOverlay.style.gap = `${Math.round(gap * 1.4)}px`;
  }
  if (fsEn) {
    fsEn.style.fontSize = `${Math.round(enSize * 1.65)}px`;
    fsEn.style.lineHeight = String(lh);
    fsEn.style.background = bgRgba;
  }
  if (fsZh) {
    fsZh.style.fontSize = `${Math.round(zhSize * 1.5)}px`;
    fsZh.style.lineHeight = String(Math.max(1.05, +(lh - 0.04).toFixed(2)));
  }
};

window.zbDramaResetStyle = (safeZoneOn: boolean) => {
  const setVal = (id: string, v: string) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.value = v;
  };
  setVal("ctl-sub-en-size", "11");
  setVal("ctl-sub-zh-size", "9.5");
  setVal("ctl-sub-lh", "1.22");
  setVal("ctl-sub-gap", "2");
  setVal("ctl-sub-bottom", safeZoneOn ? "21" : "13");
  setVal("ctl-sub-bg", "52");
  window.zbDramaApplyStyle?.();
  showToast("已恢复紧凑影院默认排版");
};

window.zbDramaOpenFullscreen = () => {
  const modal = document.getElementById("drama-fs-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  if (dramaVideoUrl) {
    const fsVid = document.getElementById("drama-fs-video") as HTMLVideoElement | null;
    const fsBg = document.getElementById("drama-fs-bg");
    if (fsVid) {
      fsVid.src = dramaVideoUrl;
      fsVid.classList.remove("hidden");
      fsBg?.classList.add("hidden");
    }
  }
  renderDramaStageAt(dramaActiveIdx, false);
  window.zbDramaApplyStyle?.();
};

window.zbDramaCloseFullscreen = () => {
  const modal = document.getElementById("drama-fs-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  document.body.style.overflow = "";
  const fsVid = document.getElementById("drama-fs-video") as HTMLVideoElement | null;
  fsVid?.pause();
};

window.zbDramaFsSetRatio = (ratio: "9:16" | "16:9") => {
  const frame = document.getElementById("drama-fs-frame");
  const b916 = document.getElementById("drama-fs-ratio-916");
  const b169 = document.getElementById("drama-fs-ratio-169");
  if (!frame) return;
  if (ratio === "16:9") {
    frame.classList.remove("aspect-[9/16]", "h-[74vh]");
    frame.classList.add("aspect-video", "w-[min(92vw,1080px)]");
  } else {
    frame.classList.remove("aspect-video", "w-[min(92vw,1080px)]");
    frame.classList.add("aspect-[9/16]", "h-[74vh]");
  }
  if (b916 && b169) {
    b916.className =
      ratio === "9:16"
        ? "px-2.5 py-1 rounded-sm font-medium bg-white text-black cursor-pointer"
        : "px-2.5 py-1 rounded-sm font-medium text-white/75 hover:text-white cursor-pointer";
    b169.className =
      ratio === "16:9"
        ? "px-2.5 py-1 rounded-sm font-medium bg-white text-black cursor-pointer"
        : "px-2.5 py-1 rounded-sm font-medium text-white/75 hover:text-white cursor-pointer";
  }
};

window.zbDramaSelectCue = (idx: number) => {
  renderDramaStageAt(idx, true);
};

window.zbDramaLiveEdit = (idx: number, field: "zh" | "en", val: string) => {
  const el = document.getElementById("drama-cues-data");
  if (!el?.textContent) return;
  try {
    const cues = JSON.parse(el.textContent) as DramaPreviewCue[];
    if (cues[idx]) {
      cues[idx][field] = val;
      el.textContent = JSON.stringify(cues);
      renderDramaStageAt(idx, false);
    }
  } catch {
    // ignore
  }
};

window.zbDramaLoadVideo = (input: HTMLInputElement) => {
  const file = input.files?.[0];
  if (!file) return;
  const vid = document.getElementById("drama-preview-video") as HTMLVideoElement | null;
  const bg = document.getElementById("drama-storyboard-bg");
  const lbl = document.getElementById("drama-video-label");
  if (!vid) return;
  if (dramaVideoUrl) URL.revokeObjectURL(dramaVideoUrl);
  dramaVideoUrl = URL.createObjectURL(file);
  vid.src = dramaVideoUrl;
  vid.classList.remove("hidden");
  bg?.classList.add("hidden");
  if (lbl) lbl.textContent = file.name.slice(0, 12);
  vid.play().catch(() => {});
  const playBtn = document.getElementById("drama-play-btn");
  if (playBtn) playBtn.textContent = "暂停预览";
  showToast(`已载入本地视频「${file.name}」并同步时间轴字幕`);
};

window.zbDramaOnVideoTime = (currentTime: number) => {
  const cues = readDramaPreviewCues();
  if (!cues.length) return;
  const found = cues.findIndex((c) => currentTime >= c.startSec && currentTime <= c.endSec);
  if (found >= 0 && found !== dramaActiveIdx) {
    renderDramaStageAt(found, false);
  }
};

window.zbDramaSetDisplay = (mode: "bi" | "en") => {
  dramaDisplayMode = mode;
  const biBtn = document.getElementById("drama-mode-bi");
  const enBtn = document.getElementById("drama-mode-en");
  if (biBtn && enBtn) {
    biBtn.className =
      mode === "bi"
        ? "px-2.5 py-1 rounded-sm font-medium bg-card text-foreground shadow-xs cursor-pointer"
        : "px-2.5 py-1 rounded-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer";
    enBtn.className =
      mode === "en"
        ? "px-2.5 py-1 rounded-sm font-medium bg-card text-foreground shadow-xs cursor-pointer"
        : "px-2.5 py-1 rounded-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer";
  }
  renderDramaStageAt(dramaActiveIdx, false);
};

window.zbDramaToggleSafeZone = () => {
  const overlay = document.getElementById("drama-safe-overlay");
  const fsOverlay = document.getElementById("drama-fs-safe-overlay");
  const sub = document.getElementById("drama-sub-overlay");
  const btn = document.getElementById("drama-safe-toggle");
  if (!overlay || !btn) return;
  const next = btn.dataset.active !== "1";
  btn.dataset.active = next ? "1" : "0";
  overlay.classList.toggle("hidden", !next);
  fsOverlay?.classList.toggle("hidden", !next);
  if (sub) {
    sub.classList.toggle("left-3", next);
    sub.classList.toggle("right-[20%]", next);
    sub.classList.toggle("inset-x-3", !next);
  }
  const bottomSlider = document.getElementById("ctl-sub-bottom") as HTMLInputElement | null;
  if (bottomSlider) {
    bottomSlider.value = next ? "21" : "13";
    window.zbDramaApplyStyle?.();
  }
  btn.textContent = next ? "平台禁区参考线：开" : "平台禁区参考线：关";
  btn.setAttribute("data-variant", next ? "secondary" : "outline");
};

window.zbDramaStepCue = (delta: number) => {
  renderDramaStageAt(dramaActiveIdx + delta, true);
};

window.zbDramaTogglePlay = () => {
  const btn = document.getElementById("drama-play-btn");
  const vid = document.getElementById("drama-preview-video") as HTMLVideoElement | null;
  if (vid && !vid.classList.contains("hidden")) {
    if (vid.paused) {
      vid.play().catch(() => {});
      if (btn) btn.textContent = "暂停预览";
    } else {
      vid.pause();
      if (btn) btn.textContent = "继续播放";
    }
    return;
  }

  if (dramaSimTimer) {
    window.clearTimeout(dramaSimTimer);
    dramaSimTimer = undefined;
    if (btn) btn.textContent = "自动试播";
    return;
  }

  if (btn) btn.textContent = "停止试播";
  const stepLoop = () => {
    const cues = readDramaPreviewCues();
    if (!cues.length || !document.getElementById("drama-cues-data")) {
      dramaSimTimer = undefined;
      return;
    }
    const cur = cues[dramaActiveIdx] ?? cues[0];
    renderDramaStageAt(dramaActiveIdx, false);
    const waitMs = Math.max(1200, Math.min(4000, Math.round(cur.durationSec * 1000)));
    dramaSimTimer = window.setTimeout(() => {
      dramaActiveIdx = (dramaActiveIdx + 1) % cues.length;
      stepLoop();
    }, waitMs);
  };
  stepLoop();
};

function updateNavActive(hxUrl: string): void {
  const path = new URL(hxUrl, window.location.origin).pathname;
  const activeKey = path.startsWith("/hx/workbench/")
    ? "workbench"
    : path.startsWith("/hx/projects")
      ? "projects"
      : "landing";
  document.querySelectorAll<HTMLElement>("[data-nav-key]").forEach((el) => {
    el.dataset.active = String(el.dataset.navKey === activeKey);
  });
  document.querySelectorAll<HTMLElement>("[data-mobile-nav-key]").forEach((el) => {
    el.setAttribute("data-variant", el.dataset.mobileNavKey === activeKey ? "secondary" : "ghost");
  });
}

function hashToHxUrl(hash: string): string {
  const clean = hash.replace(/^#\/?/, "");
  if (clean.startsWith("workbench/")) return `/hx/${clean}`;
  if (clean.startsWith("projects")) return "/hx/projects";
  return "/hx/landing";
}

function hxUrlToHash(hxUrl: string): string | null {
  const path = new URL(hxUrl, window.location.origin).pathname;
  if (path === "/hx/landing" || path === "/hx/home") return "#/landing";
  if (path === "/hx/projects") return "#/projects";
  const m = path.match(/^\/hx\/(workbench\/[^/]+\/[^/]+)$/);
  if (m) return `#/${m[1]}`;
  return null;
}

let suppressHashChange = false;

installHtmxMockAdapter({
  onToast: showToast,
  onCloseModal: () => {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot) modalRoot.innerHTML = "";
  },
  onNavigate: (hxUrl: string) => {
    const nextHash = hxUrlToHash(hxUrl);
    if (nextHash) {
      updateNavActive(hxUrl);
      if (window.location.hash !== nextHash) {
        suppressHashChange = true;
        window.location.hash = nextHash;
        queueMicrotask(() => {
          suppressHashChange = false;
        });
      }
    }
  },
});

window.addEventListener("hashchange", () => {
  if (suppressHashChange) return;
  const url = hashToHxUrl(window.location.hash);
  updateNavActive(url);
  htmx.ajax("get", url, { target: "#main-view", swap: "innerHTML" });
});

// Theme Toggle
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const isDark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("zb-theme", isDark ? "dark" : "light");
  } catch {
    // ignore
  }
});

// Mobile Nav Toggle
const mobileBtn = document.getElementById("mobile-menu-toggle");
const mobileNav = document.getElementById("mobile-nav");
mobileBtn?.addEventListener("click", () => {
  if (!mobileNav) return;
  const open = !mobileNav.classList.toggle("hidden");
  mobileBtn.setAttribute("aria-expanded", String(open));
});
mobileNav?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).closest("[data-close-mobile-nav]")) {
    mobileNav.classList.add("hidden");
    mobileBtn?.setAttribute("aria-expanded", "false");
  }
});

// Close modal / fullscreen preview on Escape; step cues with Arrow keys in fullscreen
window.addEventListener("keydown", (e) => {
  const fsModal = document.getElementById("drama-fs-modal");
  const fsOpen = Boolean(fsModal && !fsModal.classList.contains("hidden"));
  if (e.key === "Escape") {
    if (fsOpen) {
      window.zbDramaCloseFullscreen?.();
      return;
    }
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot && modalRoot.innerHTML) modalRoot.innerHTML = "";
  } else if (fsOpen && e.key === "ArrowLeft") {
    window.zbDramaStepCue?.(-1);
  } else if (fsOpen && e.key === "ArrowRight") {
    window.zbDramaStepCue?.(1);
  }
});
document.getElementById("modal-root")?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).hasAttribute("data-modal-backdrop")) {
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

// Interactive Animated Timeline Conflict Visualizer (Issue #6)
let tlVizAutoTimer: number | undefined;
const TL_VIZ_ORDER: ("conflict" | "planA" | "planB")[] = ["conflict", "planA", "planB"];

function stopTlVizAuto(): void {
  if (tlVizAutoTimer) {
    window.clearInterval(tlVizAutoTimer);
    tlVizAutoTimer = undefined;
  }
  const btn = document.getElementById("zb-tl-auto-btn");
  if (btn) btn.textContent = "▶ 自动演示";
}

window.zbTlVizSetMode = (mode: "conflict" | "planA" | "planB") => {
  const root = document.getElementById("zb-tl-viz");
  if (!root) return;
  root.dataset.tlMode = mode;

  const isMultiEp = root.dataset.multiEp === "1";
  const sampleA = root.dataset.sampleA || "#01";
  const sampleB = root.dataset.sampleB || "#02";
  const sampleShort = root.dataset.sampleShort || "短轴";

  // Update tab pill styles
  root.querySelectorAll<HTMLButtonElement>("[data-tl-tab]").forEach((btn) => {
    const active = btn.dataset.tlTab === mode;
    btn.className = `rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
      active
        ? mode === "conflict"
          ? "bg-card text-destructive shadow-xs"
          : "bg-card text-primary shadow-xs"
        : "text-muted-foreground hover:text-foreground"
    }`;
  });

  const barA = document.getElementById("zb-tl-bar-a");
  const barB = document.getElementById("zb-tl-bar-b");
  const barBTag = document.getElementById("zb-tl-bar-b-tag");
  const barShort = document.getElementById("zb-tl-bar-short");
  const shortTag = document.getElementById("zb-tl-short-tag");
  const shortDur = document.getElementById("zb-tl-short-dur");
  const shortHint = document.getElementById("zb-tl-short-hint");
  const collisionZone = document.getElementById("zb-tl-collision-zone");
  const safeGap = document.getElementById("zb-tl-safe-gap");
  const safeBadge = document.getElementById("zb-tl-safe-badge");
  const subA = document.getElementById("zb-tl-screen-sub-a");
  const subB = document.getElementById("zb-tl-screen-sub-b");
  const statusEl = document.getElementById("zb-tl-screen-status");
  const screenNote = document.getElementById("zb-tl-screen-note");
  const caption = document.getElementById("zb-tl-caption");

  if (mode === "conflict") {
    if (barA) {
      barA.style.left = "6%";
      barA.style.width = isMultiEp ? "40%" : "48%";
    }
    if (barB) {
      barB.style.left = isMultiEp ? "6%" : "36%";
      barB.style.width = "38%";
      barB.className =
        "zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden";
    }
    if (barBTag) barBTag.className = "font-mono text-[10px] font-bold text-destructive shrink-0";
    if (collisionZone) {
      collisionZone.classList.remove("is-resolved");
      collisionZone.style.opacity = "1";
      collisionZone.style.left = isMultiEp ? "6%" : "36%";
      collisionZone.style.width = isMultiEp ? "38%" : "18%";
    }
    if (safeGap) safeGap.style.opacity = "0";
    if (barShort) {
      barShort.style.left = "80%";
      barShort.style.width = "9%";
      barShort.className =
        "zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden";
    }
    if (shortTag) shortTag.className = "font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0";
    if (shortDur) shortDur.textContent = "0.4s";
    if (shortHint) {
      shortHint.textContent = "极短轴 <0.8s →";
      shortHint.className = "absolute text-[10px] text-amber-600 dark:text-amber-400 font-medium transition-opacity duration-300";
      shortHint.style.left = "56%";
    }
    if (subA) subA.style.transform = "translate(-10px, 8px)";
    if (subB) {
      subB.style.transform = "translate(10px, -6px)";
      subB.style.opacity = "0.95";
    }
    if (statusEl) {
      statusEl.textContent = "⚠ 叠字撞车";
      statusEl.className = "rounded-full bg-destructive/90 px-2 py-0.5 text-[9px] font-semibold text-white";
    }
    if (screenNote) {
      screenNote.textContent = "同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。";
    }
    if (caption) {
      caption.textContent = isMultiEp
        ? "为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。"
        : `为什么会冲突？上一条字幕（${sampleA}）尚未消失，下一条（${sampleB}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`;
    }
  } else if (mode === "planA") {
    if (barA) {
      barA.style.left = "6%";
      barA.style.width = isMultiEp ? "38%" : "29%";
    }
    if (barB) {
      barB.style.left = isMultiEp ? "47%" : "37%";
      barB.style.width = isMultiEp ? "31%" : "38%";
      barB.className =
        "zb-tl-bar absolute h-7 rounded-md border border-emerald-500/60 bg-emerald-500/15 px-2 flex items-center gap-1.5 overflow-hidden";
    }
    if (barBTag) barBTag.className = "font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0";
    if (collisionZone) {
      collisionZone.classList.add("is-resolved");
      collisionZone.style.opacity = "0";
    }
    if (safeGap) {
      safeGap.style.left = isMultiEp ? "40%" : "31%";
      safeGap.style.opacity = "1";
    }
    if (safeBadge) safeBadge.textContent = isMultiEp ? "第 2 集顺延拼接 ✓" : "尾帧裁短 40ms ✓";
    if (barShort) {
      barShort.style.left = "80%";
      barShort.style.width = "9%";
      barShort.className =
        "zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden";
    }
    if (shortTag) shortTag.className = "font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0";
    if (shortDur) shortDur.textContent = "0.4s";
    if (shortHint) {
      shortHint.textContent = "短轴原样保留";
      shortHint.className = "absolute text-[10px] text-muted-foreground font-medium transition-opacity duration-300";
      shortHint.style.left = "58%";
    }
    if (subA) subA.style.transform = "translateY(0px)";
    if (subB) {
      subB.style.transform = "translateY(26px)";
      subB.style.opacity = "0";
    }
    if (statusEl) {
      statusEl.textContent = "✓ 无叠字 · 严守音画";
      statusEl.className = "rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] font-semibold text-white";
    }
    if (screenNote) {
      screenNote.textContent = "任意时刻画面只显示 1 句干净字幕；原音画口型零偏移，但 <0.8s 极短字幕保持原速。";
    }
    if (caption) {
      caption.textContent = isMultiEp
        ? "方案 A（保守拼接）：将归零的后集整体顺延接在前一集尾帧后，彻底消除撞车；不改动任何正常或极短单句时长，最适合严格卡原片音轨的工程。"
        : `方案 A（保守去重叠）：只把 ${sampleA} 的尾帧向左裁短 40ms 让出安全间隙，彻底告别画面叠字，同时不拉长其他短轴，保持原始口型节奏。`;
    }
  } else {
    // planB
    if (barA) {
      barA.style.left = "6%";
      barA.style.width = isMultiEp ? "36%" : "29%";
    }
    if (barB) {
      barB.style.left = isMultiEp ? "44%" : "37%";
      barB.style.width = isMultiEp ? "28%" : "35%";
      barB.className =
        "zb-tl-bar absolute h-7 rounded-md border border-emerald-500/60 bg-emerald-500/15 px-2 flex items-center gap-1.5 overflow-hidden";
    }
    if (barBTag) barBTag.className = "font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0";
    if (collisionZone) {
      collisionZone.classList.add("is-resolved");
      collisionZone.style.opacity = "0";
    }
    if (safeGap) {
      safeGap.style.left = isMultiEp ? "38%" : "31%";
      safeGap.style.opacity = "1";
    }
    if (safeBadge) safeBadge.textContent = "去重叠 + 延展短轴 ✓";
    if (barShort) {
      barShort.style.left = "76%";
      barShort.style.width = "21%";
      barShort.className =
        "zb-tl-bar absolute h-7 rounded-md border border-primary/60 bg-primary/15 px-2 flex items-center gap-1.5 overflow-hidden";
    }
    if (shortTag) shortTag.className = "font-mono text-[9px] font-bold text-primary shrink-0";
    if (shortDur) shortDur.textContent = "1.1s 读得清 ✓";
    if (shortHint) {
      shortHint.textContent = "已拉长至 ≥0.9s";
      shortHint.className = "absolute text-[10px] text-primary font-medium transition-opacity duration-300";
      shortHint.style.left = "52%";
    }
    if (subA) subA.style.transform = "translateY(0px)";
    if (subB) {
      subB.style.transform = "translateY(26px)";
      subB.style.opacity = "0";
    }
    if (statusEl) {
      statusEl.textContent = "✓ 无叠字 + 易读延展";
      statusEl.className = "rounded-full bg-primary px-2 py-0.5 text-[9px] font-semibold text-white";
    }
    if (screenNote) {
      screenNote.textContent = `画面清爽无叠字，且 ${sampleShort} 等一闪而过的极短台词被延长至 ≥0.9s，海外观众读外语不费眼。`;
    }
    if (caption) {
      caption.textContent = `方案 B（去重叠 + 拉长短轴）：先完成方案 A 全部去撞车操作，再利用后方静音空隙把 ${sampleShort} 这类 <0.8s 一闪而过的极短字幕温柔拉长到 ≥0.9s，显著提升竖屏外语阅读体验。`;
    }
  }
};

window.zbTlVizToggleAuto = () => {
  if (tlVizAutoTimer) {
    stopTlVizAuto();
    return;
  }
  const btn = document.getElementById("zb-tl-auto-btn");
  if (btn) btn.textContent = "⏸ 暂停演示";
  let idx = 0;
  window.zbTlVizSetMode("planA");
  idx = 1;
  tlVizAutoTimer = window.setInterval(() => {
    if (!document.getElementById("zb-tl-viz")) {
      stopTlVizAuto();
      return;
    }
    idx = (idx + 1) % TL_VIZ_ORDER.length;
    window.zbTlVizSetMode(TL_VIZ_ORDER[idx]);
  }, 2400);
};

// Preserve scroll position & open <details data-drawer-id> states across in-page HTMX workbench mutations (Issue #4)
let pendingUiState: { scrollY: number; openDrawers: string[] } | null = null;

document.body.addEventListener("htmx:beforeRequest", (evt) => {
  const detail = (evt as CustomEvent).detail as { requestConfig?: { verb?: string; path?: string } } | undefined;
  const verb = (detail?.requestConfig?.verb || "").toUpperCase();
  const path = detail?.requestConfig?.path || "";
  if (verb === "POST" && path.startsWith("/hx/workbench/")) {
    const openDrawers = Array.from(document.querySelectorAll<HTMLDetailsElement>("details[data-drawer-id][open]"))
      .map((el) => el.dataset.drawerId || "")
      .filter(Boolean);
    pendingUiState = {
      scrollY: window.scrollY,
      openDrawers,
    };
  } else {
    pendingUiState = null;
    stopTlVizAuto();
  }
});

document.body.addEventListener("htmx:afterSwap", () => {
  // 1. Restore open <details> drawers & exact scroll position for in-page mutations
  if (pendingUiState) {
    const { scrollY, openDrawers } = pendingUiState;
    pendingUiState = null;
    for (const id of openDrawers) {
      const el = document.querySelector<HTMLDetailsElement>(`details[data-drawer-id="${id}"]`);
      if (el) el.open = true;
    }
    window.scrollTo({ top: scrollY, behavior: "instant" as ScrollBehavior });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: scrollY, behavior: "instant" as ScrollBehavior });
    });
  }

  // 2. Auto-trigger live AI fact extraction on newly created / appended Step 01 projects
  const factTrigger = document.querySelector<HTMLElement>("[data-auto-extract-facts]");
  if (factTrigger) {
    const pid = factTrigger.dataset.autoExtractFacts;
    factTrigger.removeAttribute("data-auto-extract-facts");
    if (pid) window.setTimeout(() => window.zbAiExtractFacts?.(pid), 80);
  }

  // 3. Auto-trigger live AI subtitle translation on Step 04 language switch
  const trigger = document.querySelector<HTMLElement>("[data-auto-translate-drama]");
  if (trigger) {
    const pid = trigger.dataset.autoTranslateDrama;
    trigger.removeAttribute("data-auto-translate-drama");
    if (pid) window.setTimeout(() => window.zbAiTranslateDrama?.(pid), 60);
  }
});

const initialUrl = hashToHxUrl(window.location.hash);
updateNavActive(initialUrl);
htmx.ajax("get", initialUrl, { target: "#main-view", swap: "innerHTML" });

// ZH-03: Deep-link bridge from 《揾食广东：刘看山的一天》 (?from=game&card=C1_01)
(function initCantonGameBridge() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("from") !== "game") return;
  const cardId = (params.get("card") || "C1_01").trim();
  const returnUrl = params.get("return") || (document.referrer && document.referrer.includes("3001") ? document.referrer : "http://127.0.0.1:3001/");
  const GAME_CARD_SEEDS: Record<string, { word: string; jyutping: string; seed: string }> = {
    C1_01: { word: "虾饺", jyutping: "haa1 gaau2", seed: "如何向海外食客转译广式早茶『虾饺十三道褶』与『一盅两件』背后的岭南慢生活文化？" },
    C1_02: { word: "烧卖", jyutping: "siu1 maai2", seed: "广式蟹籽干蒸烧卖与江南糯米烧麦的文化差异如何向海外读者解释？" },
    C1_03: { word: "叉烧包", jyutping: "caa1 siu1 baau1", seed: "为什么广式叉烧包讲究『高身雀笼型、顶裂三瓣开花』？如何做好海外美食文化转译？" },
    C1_04: { word: "饮茶", jyutping: "jam2 caa4", seed: "为什么广东人说『得闲饮茶』既是社交礼仪也是生活哲学？如何精准翻成地道英文？" },
    C1_05: { word: "唔该", jyutping: "m4 goi1", seed: "粤语『唔该』与『多谢』的使用边界是什么？跨文化转译时如何保留礼貌层次？" },
    C2_01: { word: "靓仔 / 靓女", jyutping: "leng3 zai2 / neoi2", seed: "为什么在广东从菜市场到茶餐厅无论老少都叫『靓仔/靓女』？这背后有什么人情味？" },
    C2_02: { word: "几多钱", jyutping: "gei2 do1 cin2", seed: "广东街市无标价菜摊问价与人情互动，如何向海外受众讲清楚粤式市井烟火？" },
    C2_03: { word: "平啲啦", jyutping: "peng4 di1 laa1", seed: "粤语街市砍价『平啲啦』为什么听起来像撒娇而不是吵架？" },
    C2_04: { word: "叉烧饭", jyutping: "caa1 siu1 faan6", seed: "从香港茶餐厅到周星驰电影『黯然销魂饭』，一碗半肥瘦叉烧饭承载了什么粤港记忆？" },
    C2_05: { word: "搭条葱", jyutping: "daap3 tiu4 cung1", seed: "为什么广东买菜喊一声『搭条葱』阿姨就大方送葱？如何向外国友人解释这种街坊默契？" },
    C3_01: { word: "鸡骨草", jyutping: "gai1 gwat1 cou2", seed: "广东人挂在嘴边的『上火/湿热』和凉茶『鸡骨草』如何跨文化转译给海外读者？" },
    C3_02: { word: "罗汉果", jyutping: "lo4 hon3 gwo2", seed: "桂林罗汉果如何走进岭南凉茶铺成为润喉护嗓国民茶饮？" },
    C3_03: { word: "菊花茶", jyutping: "guk1 faa1 caa4", seed: "大湾区熬夜年轻人与广式菊花凉茶的『赛博养生』文化该如何向海外讲述？" },
    C3_04: { word: "大火", jyutping: "daai6 fo2", seed: "粤菜与广东老火靓汤『大火滚起』的火候美学如何跨语言转译？" },
    C3_05: { word: "细火", jyutping: "sai3 fo2", seed: "『细火慢熬』如何体现广府饮食文化里的耐心与家庭温情？" },
  };
  const info = GAME_CARD_SEEDS[cardId] || GAME_CARD_SEEDS.C1_01;

  const banner = document.createElement("div");
  banner.id = "canton-game-bridge-banner";
  banner.className = "border-b border-primary/25 bg-primary/5 px-4 py-2.5 text-xs text-foreground";
  banner.innerHTML = `
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center rounded-full bg-primary px-2.5 py-0.5 font-semibold text-primary-foreground">来自《揾食广东》图鉴 · ${cardId}</span>
        <strong class="text-sm">${info.word}</strong>
        <span class="text-muted-foreground">(${info.jyutping})</span>
        <span class="hidden sm:inline text-muted-foreground">— ${info.seed}</span>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" id="zb-copy-game-seed" class="btn" data-variant="secondary" data-size="sm">复制文化转译题干</button>
        <a href="${returnUrl}" class="btn" data-variant="outline" data-size="sm">← 返回粤语游戏</a>
      </div>
    </div>
  `;
  const appEl = document.getElementById("app");
  if (appEl && appEl.firstChild) {
    appEl.insertBefore(banner, appEl.firstChild.nextSibling);
  }
  document.getElementById("zb-copy-game-seed")?.addEventListener("click", () => {
    navigator.clipboard?.writeText(info.seed).catch(() => {});
    showToast(`已预填并复制「${info.word}」跨文化转译题干，可直接新建项目！`);
    htmx.ajax("get", "/hx/projects", { target: "#main-view", swap: "innerHTML" });
  });
  showToast(`已从《揾食广东》接入「${info.word} (${info.jyutping})」深度文化转译！`);
})();
