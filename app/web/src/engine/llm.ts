import { visitorHeaders } from "../mock/store"

export type LlmProvider = "siliconflow" | "codex-cli" | "gemini" | "openai";

export interface LlmConfig {
  provider: LlmProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
  imageModel: string;
  zhihuSecret: string;
}

export interface BackendCapabilities {
  checked: boolean;
  siliconflowConfigured: boolean;
  siliconflowModel: string;
  siliconflowImageModel: string;
  zhihuLive: boolean;
  zhihuSecretConfigured: boolean;
  supportedImageModels: { id: string; label: string }[];
  /** Volcengine Ark Seedream is configured on the server (AI commercial posters). */
  arkPosterConfigured: boolean;
  arkImageModel: string;
  /** Remaining shared Zhihu search quota today (-1 = unlimited, undefined = unknown). */
  zhihuSearchLeft?: number;
}

export interface ZhihuSearchHit {
  title: string;
  url: string;
  excerpt: string;
  source: string;
}

const DEFAULT_IMAGE_MODELS = [
  { id: "Kwai-Kolors/Kolors", label: "Kolors 快手可图（快速 · 棚拍质感）" },
  { id: "Tongyi-MAI/Z-Image-Turbo", label: "Z-Image-Turbo 通义极速（高精度细节）" },
  { id: "Qwen/Qwen-Image", label: "Qwen-Image 通义千问图像" },
];

let backendCaps: BackendCapabilities = {
  checked: false,
  siliconflowConfigured: false,
  siliconflowModel: "deepseek-ai/DeepSeek-V3",
  siliconflowImageModel: "Kwai-Kolors/Kolors",
  zhihuLive: false,
  zhihuSecretConfigured: false,
  supportedImageModels: DEFAULT_IMAGE_MODELS,
  arkPosterConfigured: false,
  arkImageModel: "",
};

export function getBackendCapabilities(): BackendCapabilities {
  return backendCaps;
}

export async function hydrateBackendCapabilities(): Promise<BackendCapabilities> {
  if (typeof fetch === "undefined") return backendCaps;
  try {
    const resp = await fetch("/api/health");
    if (!resp.ok) return backendCaps;
    const data = (await resp.json()) as Partial<BackendCapabilities> & { ok?: boolean };
    if (data.ok) {
      backendCaps = {
        checked: true,
        siliconflowConfigured: Boolean(data.siliconflowConfigured),
        siliconflowModel: data.siliconflowModel || "deepseek-ai/DeepSeek-V3",
        siliconflowImageModel: data.siliconflowImageModel || "Kwai-Kolors/Kolors",
        zhihuLive: Boolean(data.zhihuLive),
        zhihuSecretConfigured: Boolean(data.zhihuSecretConfigured),
        supportedImageModels:
          Array.isArray(data.supportedImageModels) && data.supportedImageModels.length
            ? data.supportedImageModels
            : DEFAULT_IMAGE_MODELS,
        arkPosterConfigured: Boolean(data.arkPosterConfigured),
        arkImageModel: data.arkImageModel || "",
        zhihuSearchLeft: typeof data.zhihuSearchLeft === "number" ? data.zhihuSearchLeft : undefined,
      };
    }
  } catch {
    // 静态预览或离线单测模式下跳过
  }
  return backendCaps;
}

export async function searchZhihuInternal(query: string): Promise<ZhihuSearchHit[]> {
  const cfg = loadLlmConfig();
  try {
    const resp = await fetch("/api/zhihu-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, accessSecret: cfg.zhihuSecret || "" }),
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as { ok?: boolean; items?: ZhihuSearchHit[] };
    return data.ok && Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

const STORAGE_KEY = "zb-llm-config-v4";

export function loadLlmConfig(): LlmConfig {
  // Models are configured on the server only. Clear any key the old settings dialog kept in this browser.
  try {
    if (typeof localStorage !== "undefined") localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return {
    provider: "siliconflow",
    baseUrl: "https://api.siliconflow.cn/v1",
    apiKey: "",
    model: backendCaps.siliconflowModel,
    imageModel: backendCaps.siliconflowImageModel,
    zhihuSecret: "",
  };
}

export function hasLiveLlm(): boolean {
  const cfg = loadLlmConfig();
  if (cfg.provider === "siliconflow") {
    return Boolean(cfg.apiKey.trim() || backendCaps.siliconflowConfigured);
  }
  if (cfg.provider === "codex-cli") return true;
  return Boolean(cfg.apiKey.trim() && cfg.model.trim());
}

export function activeEngineLabel(): string {
  const cfg = loadLlmConfig();
  if (cfg.provider === "siliconflow") {
    if (cfg.apiKey.trim() || backendCaps.siliconflowConfigured) {
      return `AI 引擎 · ${(cfg.model || backendCaps.siliconflowModel).split("/").pop()}`;
    }
    return "本地稳态规则引擎";
  }
  if (cfg.provider === "codex-cli") return "Codex Agent · 本地后台 CLI";
  if (!cfg.apiKey.trim()) return "本地稳态规则引擎";
  return cfg.provider === "gemini" ? `Gemini · ${cfg.model}` : `LLM · ${cfg.model}`;
}

export async function callLlmChat(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 480,
  options?: { jsonMode?: boolean; temperature?: number; task?: string; imageDataUrl?: string; onTruncated?: () => void; onModel?: (model:string) => void }
): Promise<string | null> {
  const cfg = loadLlmConfig();
  const checkFinish = (reason?:string) => {
    if (!reason || !["truncated","length","max_tokens"].includes(reason.toLowerCase())) return;
    if (!options?.onTruncated) throw new Error("模型输出被截断，请缩短输入后重试。");
    options.onTruncated();
  };

  // 1. 默认 AI 引擎（通过 FastAPI 后端代理，优先复用服务端环境变量 Key，避免密钥暴露在前端）
  if (cfg.provider === "siliconflow") {
    if (!cfg.apiKey.trim() && !backendCaps.siliconflowConfigured) return null;
    const resp = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemPrompt,
        userPrompt,
        model: cfg.model.trim() || backendCaps.siliconflowModel,
        maxTokens,
        temperature: options?.temperature ?? 0.3,
        jsonMode: Boolean(options?.jsonMode),
        apiKey: cfg.apiKey.trim(),
      }),
    });
    const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; content?: string; detail?: string; mode?:string; model?:string };
    if (!resp.ok || !data.ok || !data.content) {
      throw new Error(data.detail || `AI 引擎请求失败 (HTTP ${resp.status})`);
    }
    checkFinish(data.mode);
    if (typeof data.model === "string") options?.onModel?.(data.model);
    return data.content.trim();
  }

  // 2. Local Codex CLI Agent via Vite local middleware
  if (cfg.provider === "codex-cli") {
    const resp = await fetch("/api/local-agent/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemPrompt, userPrompt }),
    });
    if (!resp.ok) throw new Error(`Codex Agent HTTP ${resp.status}`);
    const data = (await resp.json()) as { ok?: boolean; content?: string; error?: string };
    if (!data.ok || !data.content) throw new Error(data.error || "Empty response");
    return data.content.trim();
  }

  if (!cfg.apiKey.trim()) return null;

  // 3. Google Gemini native REST API
  if (cfg.provider === "gemini") {
    const base = (cfg.baseUrl.trim() || "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, "");
    const model = cfg.model.trim() || "gemini-2.5-flash";
    const endpoint = `${base}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey.trim())}`;

    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: options?.temperature ?? 0.3, maxOutputTokens: maxTokens },
      }),
    });
    if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
    const data = (await resp.json()) as {
      candidates?: { finishReason?:string; content?: { parts?: { text?: string }[] } }[];
    };
    checkFinish(data.candidates?.[0]?.finishReason);
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
  }

  // 4. Generic OpenAI-compatible endpoint
  const base = (cfg.baseUrl.trim() || "https://api.siliconflow.cn/v1").replace(/\/+$/, "");
  const resp = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: cfg.model.trim(),
      temperature: options?.temperature ?? 0.3,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) throw new Error(`API HTTP ${resp.status}`);
  const data = (await resp.json()) as { choices?: { finish_reason?:string; message?: { content?: string } }[] };
  checkFinish(data.choices?.[0]?.finish_reason);
  return data.choices?.[0]?.message?.content?.trim() ?? null;
}

export async function generateProductHeroImage(params: {
  projectId: string;
  productName: string;
  facts: string[];
  customPrompt?: string;
  imageModel?: string;
  forceRefresh?: boolean;
}): Promise<{ ok: boolean; dataUrl?: string; model?: string; mode?: string; promptUsed?: string; detail?: string }> {
  const cfg = loadLlmConfig();
  const resp = await fetch("/api/product/generate-hero", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      projectId: params.projectId,
      productName: params.productName,
      facts: params.facts.slice(0, 10),
      customPrompt: params.customPrompt?.trim() || "",
      imageModel: params.imageModel?.trim() || cfg.imageModel || backendCaps.siliconflowImageModel,
      apiKey: cfg.provider === "siliconflow" ? cfg.apiKey.trim() : "",
      forceRefresh: Boolean(params.forceRefresh),
    }),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    dataUrl?: string;
    model?: string;
    mode?: string;
    promptUsed?: string;
    detail?: string;
  };
  if (!resp.ok || !data.ok || !data.dataUrl) {
    return { ok: false, detail: data.detail || `产品图生成失败 (HTTP ${resp.status})` };
  }
  return { ok: true, ...data };
}

export async function cutoutProductImage(
  imageDataUrl: string
): Promise<{ ok: boolean; dataUrl?: string; detail?: string }> {
  const resp = await fetch("/api/product/cutout-image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageDataUrl }),
  });
  const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; dataUrl?: string; detail?: string };
  if (!resp.ok || !data.ok || !data.dataUrl) {
    return { ok: false, detail: data.detail || `智能抠图失败 (HTTP ${resp.status})` };
  }
  return { ok: true, dataUrl: data.dataUrl };
}

export async function testAiConnectivity(params: {
  apiKey: string;
  textModel: string;
  imageModel: string;
  zhihuSecret: string;
}): Promise<{
  ok: boolean;
  siliconflow?: { ok?: boolean; textModel?: string; imageModel?: string; detail?: string };
  zhihu?: { ok?: boolean; mode?: string; detail?: string };
}> {
  const resp = await fetch("/api/ai/config/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await resp.json().catch(() => ({ ok: false }));
  return data;
}

export async function fetchZhihuConsensus(params: {
  projectId: string;
  productName: string;
  market: string;
  terms: { id: string; term: string; literal: string; localized: string; reason: string }[];
}): Promise<{
  ok: boolean;
  mode?: string;
  consensusSummary?: string;
  items?: {
    id: string;
    term: string;
    localized: string;
    reason: string;
    zhihuCite: string;
    zhihuTitle?: string;
    zhihuExcerpt?: string;
    zhihuUrl: string;
    sourceMode: "live" | "cache" | "seed" | "ai_inferred" | "custom";
  }[];
  detail?: string;
}> {
  const cfg = loadLlmConfig();
  const resp = await fetch("/api/product/zhihu-consensus", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...params,
      apiKey: cfg.provider === "siliconflow" ? cfg.apiKey.trim() : "",
      zhihuSecret: cfg.zhihuSecret || "",
    }),
  });
  return (await resp.json().catch(() => ({ ok: false, detail: "知乎共识深析请求失败" }))) as {
    ok: boolean;
    mode?: string;
    consensusSummary?: string;
    items?: {
      id: string;
      term: string;
      localized: string;
      reason: string;
      zhihuCite: string;
      zhihuTitle?: string;
      zhihuExcerpt?: string;
      zhihuUrl: string;
      sourceMode: "live" | "cache" | "seed" | "ai_inferred" | "custom";
    }[];
    detail?: string;
  };
}

export async function runProductRedTeam(params: {
  projectId: string;
  productName: string;
  market: string;
  tone: string;
  copy: Record<string, unknown>;
  facts: string[];
  forceRefresh?: boolean;
}): Promise<{
  ok: boolean;
  mode?: string;
  overallScore?: number;
  summary?: string;
  reviews?: {
    id: string;
    persona: string;
    roleTag: string;
    riskLevel: "high" | "medium" | "low";
    misreading: string;
    targetField: "headline" | "subheadline" | "bullet:0" | "bullet:1" | "bullet:2" | "cta" | "disclaimer";
    excerpt: string;
    suggestedFix: string;
    zhihuTopic: string;
  }[];
  detail?: string;
}> {
  const cfg = loadLlmConfig();
  const resp = await fetch("/api/product/redteam", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...params,
      apiKey: cfg.provider === "siliconflow" ? cfg.apiKey.trim() : "",
    }),
  });
  return await resp.json().catch(() => ({ ok: false, detail: "海外受众压力测试失败" }));
}

export async function generateZhihuFeedback(params: {
  projectId: string;
  productName: string;
  market: string;
  decisions: string[];
  insights: string[];
  complianceFixes: string[];
  redteamFindings: string[];
  scenario?: "product" | "drama";
}): Promise<{
  ok: boolean;
  mode?: string;
  questions?: { title: string; url: string; source: string }[];
  draft?: string;
  detail?: string;
}> {
  const cfg = loadLlmConfig();
  const resp = await fetch("/api/product/zhihu-feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...params,
      apiKey: cfg.provider === "siliconflow" ? cfg.apiKey.trim() : "",
      zhihuSecret: cfg.zhihuSecret || "",
    }),
  });
  return await resp.json().catch(() => ({ ok: false, detail: "生成知乎复盘失败" }));
}

export type DramaAdvice = {reading:string; risk:string; suggestion:string}
export type SceneRequest = {source:string; target:string; market:string; function:string}

async function dramaZhihu(path:"questions"|"zhida", body?:SceneRequest) {
  const res=await fetch("/api/drama/"+path,{
    method:"POST",headers:{"Content-Type":"application/json",...visitorHeaders()},
    body:JSON.stringify(body??{}), signal:AbortSignal.timeout(30000)
  })
  const data=await res.json()
  if(!res.ok||!data.ok)throw Error(res.status===429?"rate_limit":data.kind||"offline")
  return data
}

export async function askDramaZhida(body:SceneRequest):Promise<DramaAdvice>{
  const {advice}=await dramaZhihu("zhida",body)
  if(!["reading","risk","suggestion"].every(k=>typeof advice?.[k]==="string"&&advice[k].trim()))throw Error("bad_response")
  return advice
}

export async function recommendDramaQuestions(host:HTMLElement){
  try {
    const {questions}=await dramaZhihu("questions")
    if(!host.isConnected||!Array.isArray(questions))return
    for(const q of questions.slice(0,3)){
      if(!/^https:\/\/www\.zhihu\.com\/question\/\d+$/.test(q?.url)||typeof q.title!=="string"||!q.title.trim())continue
      const a=document.createElement("a")
      a.href=q.url
      a.textContent=q.title+" ↗"
      a.className="rm-link block text-primary text-sm"
      a.target="_blank"
      a.rel="noopener noreferrer"
      host.append(a)
    }
  }catch{ /* The local search link stays available. */ }
}
