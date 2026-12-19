import { visitorHeaders } from "../mock/store";

export type LlmProvider = "siliconflow" | "codex-cli" | "gemini" | "openai";
export type RuntimeMode = "offline" | "online";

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
  runtimeMode: RuntimeMode;
  siliconflowConfigured: boolean;
  llmKeyConfigured?: boolean;
  llmProvider?: string;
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

export interface ConnectivityCheckItem {
  ok: boolean;
  skipped?: boolean;
  latencyMs?: number;
  detail: string;
  model?: string;
}

export interface ConnectivityTestResult {
  ok: boolean;
  mode: RuntimeMode;
  summary: string;
  checks: Record<string, ConnectivityCheckItem>;
}

export interface ZhihuSearchHit {
  title: string;
  url: string;
  excerpt: string;
  source: string;
}

const RUNTIME_MODE_KEY = "zb-runtime-mode";

function readStoredRuntimeMode(): RuntimeMode {
  try {
    if (typeof localStorage !== "undefined") {
      const stored = localStorage.getItem(RUNTIME_MODE_KEY);
      if (stored === "online" || stored === "offline") return stored;
    }
  } catch {
    // ignore storage errors
  }
  return "offline";
}

function writeStoredRuntimeMode(mode: RuntimeMode): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(RUNTIME_MODE_KEY, mode);
    }
  } catch {
    // ignore storage errors
  }
}

const DEFAULT_IMAGE_MODELS = [
  { id: "Kwai-Kolors/Kolors", label: "Kolors 快手可图（快速 · 棚拍质感）" },
  { id: "Tongyi-MAI/Z-Image-Turbo", label: "Z-Image-Turbo 通义极速（高精度细节）" },
  { id: "Qwen/Qwen-Image", label: "Qwen-Image 通义千问图像" },
];

let backendCaps: BackendCapabilities = {
  checked: false,
  runtimeMode: readStoredRuntimeMode(),
  siliconflowConfigured: false,
  llmKeyConfigured: false,
  llmProvider: "",
  siliconflowModel: "deepseek-chat",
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

export function getRuntimeMode(): RuntimeMode {
  return backendCaps.runtimeMode;
}

export function isOfflineMode(): boolean {
  return getRuntimeMode() === "offline";
}

function dispatchRuntimeModeChange(mode: RuntimeMode): void {
  if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") {
    window.dispatchEvent(new CustomEvent("zb-runtime-mode-change", { detail: { mode } }));
  }
}

export async function setRuntimeMode(
  mode: RuntimeMode
): Promise<{ ok: boolean; runtimeMode: RuntimeMode; error?: string }> {
  const normalized: RuntimeMode = mode === "online" ? "online" : "offline";
  writeStoredRuntimeMode(normalized);
  backendCaps = { ...backendCaps, runtimeMode: normalized };

  if (typeof fetch === "undefined") {
    dispatchRuntimeModeChange(normalized);
    return { ok: true, runtimeMode: normalized };
  }

  try {
    const resp = await fetch("/api/runtime/mode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: normalized }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      runtimeMode?: string;
      mode?: string;
      detail?: string;
      error?: string;
    };
    const serverMode =
      data.runtimeMode === "online" || data.runtimeMode === "offline"
        ? data.runtimeMode
        : data.mode === "online" || data.mode === "offline"
          ? data.mode
          : normalized;
    if (!resp.ok && resp.status !== 404) {
      dispatchRuntimeModeChange(backendCaps.runtimeMode);
      return {
        ok: false,
        runtimeMode: backendCaps.runtimeMode,
        error: data.detail || data.error || `切换运行模式失败 (HTTP ${resp.status})`,
      };
    }
    backendCaps = { ...backendCaps, runtimeMode: serverMode };
    writeStoredRuntimeMode(serverMode);
    dispatchRuntimeModeChange(serverMode);
    return { ok: true, runtimeMode: serverMode };
  } catch {
    // 静态预览或后端暂未启动时仍保留本地运行模式切换
    dispatchRuntimeModeChange(normalized);
    return { ok: true, runtimeMode: normalized };
  }
}

export async function fetchRuntimeConfig(): Promise<BackendCapabilities> {
  if (typeof fetch === "undefined") return backendCaps;
  try {
    const resp = await fetch("/api/runtime/config", { signal: AbortSignal.timeout(6000) });
    if (resp.ok) {
      const data = (await resp.json().catch(() => ({}))) as Partial<BackendCapabilities> & {
        ok?: boolean;
        mode?: RuntimeMode;
        textModel?: string;
        imageModel?: string;
        provider?: string;
      };
      const mode: RuntimeMode =
        data.runtimeMode === "online" || data.runtimeMode === "offline"
          ? data.runtimeMode
          : data.mode === "online" || data.mode === "offline"
            ? data.mode
            : backendCaps.runtimeMode;
      backendCaps = {
        ...backendCaps,
        checked: true,
        runtimeMode: mode,
        siliconflowConfigured: Boolean(data.siliconflowConfigured ?? data.llmKeyConfigured ?? backendCaps.siliconflowConfigured),
        llmKeyConfigured: Boolean(data.llmKeyConfigured ?? data.siliconflowConfigured ?? backendCaps.llmKeyConfigured),
        llmProvider: data.llmProvider || data.provider || backendCaps.llmProvider,
        siliconflowModel: data.siliconflowModel || data.textModel || backendCaps.siliconflowModel,
        siliconflowImageModel: data.siliconflowImageModel || data.imageModel || backendCaps.siliconflowImageModel,
        zhihuLive: Boolean(data.zhihuLive ?? backendCaps.zhihuLive),
        zhihuSecretConfigured: Boolean(data.zhihuSecretConfigured ?? backendCaps.zhihuSecretConfigured),
        arkPosterConfigured: Boolean(data.arkPosterConfigured ?? backendCaps.arkPosterConfigured),
        arkImageModel: data.arkImageModel || backendCaps.arkImageModel,
        zhihuSearchLeft: typeof data.zhihuSearchLeft === "number" ? data.zhihuSearchLeft : backendCaps.zhihuSearchLeft,
      };
      writeStoredRuntimeMode(mode);
      return backendCaps;
    }
  } catch {
    // fallback to /api/health
  }
  return hydrateBackendCapabilities();
}

export async function testRuntimeConnectivity(): Promise<ConnectivityTestResult> {
  const mode = getRuntimeMode();
  if (typeof fetch === "undefined") {
    return {
      ok: mode === "offline",
      mode,
      summary: mode === "offline" ? "离线模式就绪（纯浏览器环境）" : "当前环境不支持网络检测",
      checks: {
        server: { ok: false, skipped: mode === "offline", detail: "非浏览器 fetch 环境" },
      },
    };
  }

  const started = Date.now();
  try {
    const resp = await fetch("/api/runtime/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode }),
      signal: AbortSignal.timeout(25000),
    });
    if (resp.ok) {
      const data = (await resp.json().catch(() => null)) as Partial<ConnectivityTestResult> | null;
      if (data && typeof data.summary === "string" && data.checks && typeof data.checks === "object") {
        const resMode: RuntimeMode = data.mode === "online" || data.mode === "offline" ? data.mode : mode;
        return {
          ok: Boolean(data.ok),
          mode: resMode,
          summary: data.summary,
          checks: data.checks,
        };
      }
    }
  } catch {
    // fall through to local /api/health fallback diagnostics
  }

  // Fallback check via /api/health when /api/runtime/test is unavailable
  try {
    const healthResp = await fetch("/api/health", { signal: AbortSignal.timeout(6000) });
    const latencyMs = Math.max(1, Date.now() - started);
    if (healthResp.ok) {
      await hydrateBackendCapabilities();
      const caps = getBackendCapabilities();
      const llmReady = Boolean(caps.siliconflowConfigured || caps.llmKeyConfigured);
      if (mode === "offline") {
        return {
          ok: true,
          mode: "offline",
          summary: "离线模式连通性正常：本地服务在线，所有外部调用已安全隔离",
          checks: {
            server: { ok: true, latencyMs, detail: `本地服务响应正常（${latencyMs}ms）` },
            llm: { ok: true, skipped: true, model: caps.siliconflowModel, detail: "离线模式已跳过外网大模型调用，走确定性本地引擎" },
            zhihu: { ok: true, skipped: true, detail: "离线模式使用内置知乎原帖线索与本地语料" },
            image: { ok: true, skipped: true, detail: "离线模式使用高清矢量海报与本地静态素材" },
          },
        };
      }
      return {
        ok: llmReady,
        mode: "online",
        summary: llmReady
          ? `在线模式就绪：已配置 ${caps.siliconflowModel}`
          : "本地服务在线，但服务端未配置可用的大模型 API Key",
        checks: {
          server: { ok: true, latencyMs, detail: `本地服务响应正常（${latencyMs}ms）` },
          llm: {
            ok: llmReady,
            model: caps.siliconflowModel,
            detail: llmReady ? `已检测到服务端模型配置（${caps.siliconflowModel}）` : "未检测到服务端 LLM API Key，请检查环境变量",
          },
          zhihu: {
            ok: caps.zhihuLive,
            detail: caps.zhihuLive ? "知乎实时检索已配置" : "知乎实时检索未配置（将自动使用内置原帖与语料）",
          },
          image: {
            ok: caps.arkPosterConfigured || caps.siliconflowConfigured,
            detail: caps.arkPosterConfigured
              ? `AI 商业海报已就绪（${caps.arkImageModel || "Seedream"}）`
              : caps.siliconflowConfigured
                ? `图像模型已就绪（${caps.siliconflowImageModel}）`
                : "未配置云端生图（可使用高清矢量海报与本地上传）",
          },
        },
      };
    }
  } catch {
    // ignore
  }

  return {
    ok: mode === "offline",
    mode,
    summary:
      mode === "offline"
        ? "未连接本地后端，但离线演示模式可正常运行（使用浏览器本地引擎与内置素材）"
        : "无法连接本地工作台后端，请确认后端服务已启动或切换至离线模式",
    checks: {
      server: { ok: false, detail: "无法访问 /api/health（当前可能处于纯静态预览模式）" },
      llm: { ok: false, skipped: mode === "offline", detail: mode === "offline" ? "离线模式已跳过" : "依赖后端代理，无法连接" },
      zhihu: { ok: false, skipped: mode === "offline", detail: mode === "offline" ? "离线模式使用本地语料" : "依赖后端代理，无法连接" },
      image: { ok: false, skipped: mode === "offline", detail: mode === "offline" ? "离线模式使用矢量海报" : "依赖后端代理，无法连接" },
    },
  };
}

export function parseLlmJson<T = unknown>(raw: string): T | null {
  if (!raw || typeof raw !== "string") return null;
  let cleaned = raw.trim();
  // Strip markdown ```json ... ``` or ``` ... ``` fences
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    cleaned = fenced[1].trim();
  } else {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Scan for the first complete balanced JSON object {...} or array [...]
  }
  for (let start = 0; start < cleaned.length; start++) {
    const open = cleaned[start];
    if (open !== "{" && open !== "[") continue;
    const close = open === "{" ? "}" : "]";
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === "\\") {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === open) {
        depth++;
      } else if (ch === close) {
        depth--;
        if (depth === 0) {
          const slice = cleaned.slice(start, i + 1);
          try {
            return JSON.parse(slice) as T;
          } catch {
            break;
          }
        }
      }
    }
  }
  return null;
}

export async function hydrateBackendCapabilities(): Promise<BackendCapabilities> {
  if (typeof fetch === "undefined") {
    backendCaps = { ...backendCaps, checked: true };
    return backendCaps;
  }
  try {
    const resp = await fetch("/api/health", { signal: AbortSignal.timeout(8000) });
    if (!resp.ok) {
      backendCaps = { ...backendCaps, checked: true };
      return backendCaps;
    }
    const data = (await resp.json()) as Partial<BackendCapabilities> & {
      ok?: boolean;
      runtimeMode?: RuntimeMode;
      llmKeyConfigured?: boolean;
      llmProvider?: string;
    };
    if (data.ok) {
      const storedMode = readStoredRuntimeMode();
      const syncedMode: RuntimeMode =
        data.runtimeMode === "online" || data.runtimeMode === "offline"
          ? data.runtimeMode
          : storedMode;
      writeStoredRuntimeMode(syncedMode);
      backendCaps = {
        checked: true,
        runtimeMode: syncedMode,
        siliconflowConfigured: Boolean(data.siliconflowConfigured),
        llmKeyConfigured: Boolean(data.llmKeyConfigured ?? data.siliconflowConfigured),
        llmProvider: data.llmProvider || "",
        siliconflowModel: data.siliconflowModel || "deepseek-chat",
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
      return backendCaps;
    }
  } catch {
    // 静态预览或离线单测模式下跳过
  }
  backendCaps = { ...backendCaps, checked: true };
  return backendCaps;
}

export const fetchBackendCapabilities = hydrateBackendCapabilities;

export async function searchZhihuInternal(query: string): Promise<ZhihuSearchHit[]> {
  if (isOfflineMode()) return [];
  const cfg = loadLlmConfig();
  try {
    const resp = await fetch("/api/zhihu-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, accessSecret: cfg.zhihuSecret || "" }),
      signal: AbortSignal.timeout(15000),
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as { ok?: boolean; items?: ZhihuSearchHit[] };
    return data.ok && Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

export const searchZhihuLive = searchZhihuInternal;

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
  if (isOfflineMode()) return false;
  const cfg = loadLlmConfig();
  if (cfg.provider === "siliconflow") {
    return Boolean(cfg.apiKey.trim() || backendCaps.siliconflowConfigured || backendCaps.llmKeyConfigured);
  }
  if (cfg.provider === "codex-cli") return true;
  return Boolean(cfg.apiKey.trim() && cfg.model.trim());
}

export function activeEngineLabel(): string {
  if (isOfflineMode()) return "智能规则引擎";
  const cfg = loadLlmConfig();
  if (cfg.provider === "siliconflow") {
    if (cfg.apiKey.trim() || backendCaps.siliconflowConfigured || backendCaps.llmKeyConfigured) {
      return `AI 在线 · ${(cfg.model || backendCaps.siliconflowModel).split("/").pop()}`;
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
  if (isOfflineMode()) return null;
  const cfg = loadLlmConfig();
  const checkFinish = (reason?:string) => {
    if (!reason || !["truncated","length","max_tokens"].includes(reason.toLowerCase())) return;
    if (!options?.onTruncated) throw new Error("模型输出被截断，请缩短输入后重试。");
    options.onTruncated();
  };

  // 1. 默认 AI 引擎（通过 FastAPI 后端代理，优先复用服务端环境变量 Key，避免密钥暴露在前端）
  if (cfg.provider === "siliconflow") {
    if (!cfg.apiKey.trim() && !backendCaps.siliconflowConfigured && !backendCaps.llmKeyConfigured) return null;
    try {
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
        signal: AbortSignal.timeout(45000),
      });
      const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; content?: string; detail?: string; mode?:string; model?:string };
      if (!resp.ok || !data.ok || !data.content) {
        throw new Error(data.detail || `AI 引擎请求失败 (HTTP ${resp.status})`);
      }
      checkFinish(data.mode);
      if (typeof data.model === "string") options?.onModel?.(data.model);
      return data.content.trim();
    } catch (err) {
      if (err instanceof Error && err.name === "TimeoutError") {
        throw new Error("AI 模型响应超时，请稍后重试。");
      }
      throw err;
    }
  }

  // 2. Local Codex CLI Agent via Vite local middleware
  if (cfg.provider === "codex-cli") {
    const resp = await fetch("/api/local-agent/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemPrompt, userPrompt }),
      signal: AbortSignal.timeout(45000),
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
      signal: AbortSignal.timeout(45000),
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
    signal: AbortSignal.timeout(45000),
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
  if (isOfflineMode()) {
    return {
      ok: false,
      mode: "offline",
      detail: "已使用本地概念海报引擎（也可直接上传产品图）",
    };
  }
  const cfg = loadLlmConfig();
  try {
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
      signal: AbortSignal.timeout(45000),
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
  } catch {
    return { ok: false, detail: "产品图生成超时或网络不可用，请重试或上传本地图片" };
  }
}

export const generateProductHero = generateProductHeroImage;

export async function cutoutProductImage(
  imageDataUrl: string
): Promise<{ ok: boolean; dataUrl?: string; detail?: string }> {
  try {
    const resp = await fetch("/api/product/cutout-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageDataUrl }),
      signal: AbortSignal.timeout(25000),
    });
    const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; dataUrl?: string; detail?: string };
    if (!resp.ok || !data.ok || !data.dataUrl) {
      return { ok: false, detail: data.detail || `智能抠图失败 (HTTP ${resp.status})` };
    }
    return { ok: true, dataUrl: data.dataUrl };
  } catch {
    return { ok: false, detail: "智能抠图请求超时或后端暂不可用" };
  }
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
  try {
    const resp = await fetch("/api/ai/config/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(20000),
    });
    const data = await resp.json().catch(() => ({ ok: false }));
    return data;
  } catch {
    return { ok: false };
  }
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
  if (isOfflineMode()) {
    return { ok: false, mode: "offline", detail: "已保留知乎语境语料" };
  }
  const cfg = loadLlmConfig();
  try {
    const resp = await fetch("/api/product/zhihu-consensus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...params,
        apiKey: cfg.provider === "siliconflow" ? cfg.apiKey.trim() : "",
        zhihuSecret: cfg.zhihuSecret || "",
      }),
      signal: AbortSignal.timeout(25000),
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
  } catch {
    return { ok: false, detail: "知乎共识深析请求超时或不可用" };
  }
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
  if (isOfflineMode()) {
    return { ok: false, mode: "offline", detail: "已使用内置受众预检结果" };
  }
  const cfg = loadLlmConfig();
  try {
    const resp = await fetch("/api/product/redteam", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...params,
        apiKey: cfg.provider === "siliconflow" ? cfg.apiKey.trim() : "",
      }),
      signal: AbortSignal.timeout(30000),
    });
    return await resp.json().catch(() => ({ ok: false, detail: "海外受众压力测试失败" }));
  } catch {
    return { ok: false, detail: "海外受众压力测试超时或网络不可用" };
  }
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
  if (isOfflineMode()) {
    return { ok: false, mode: "offline", detail: "已生成复盘草稿" };
  }
  const cfg = loadLlmConfig();
  try {
    const resp = await fetch("/api/product/zhihu-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...params,
        apiKey: cfg.provider === "siliconflow" ? cfg.apiKey.trim() : "",
        zhihuSecret: cfg.zhihuSecret || "",
      }),
      signal: AbortSignal.timeout(25000),
    });
    return await resp.json().catch(() => ({ ok: false, detail: "生成知乎复盘失败" }));
  } catch {
    return { ok: false, detail: "生成知乎复盘超时或网络不可用" };
  }
}

export const fetchZhihuFeedback = generateZhihuFeedback;

export type DramaAdvice = {reading:string; risk:string; suggestion:string}
export type SceneRequest = {source:string; target:string; market:string; function:string}

async function dramaZhihu(path:"questions"|"zhida", body?:SceneRequest) {
  if (isOfflineMode()) throw Error("offline");
  try {
    const res = await fetch("/api/drama/"+path,{
      method:"POST",headers:{"Content-Type":"application/json",...visitorHeaders()},
      body:JSON.stringify(body??{}), signal:AbortSignal.timeout(30000)
    });
    const data = await res.json().catch(() => ({}));
    if(!res.ok||!data.ok) throw Error(res.status===429?"rate_limit":data.kind||"offline");
    return data;
  } catch (err) {
    if (err instanceof Error && ["rate_limit", "offline", "bad_response"].includes(err.message)) throw err;
    throw Error("offline");
  }
}

export async function askDramaZhida(body:SceneRequest):Promise<DramaAdvice>{
  if (isOfflineMode()) throw Error("offline");
  const {advice}=await dramaZhihu("zhida",body);
  if(!["reading","risk","suggestion"].every(k=>typeof advice?.[k]==="string"&&advice[k].trim()))throw Error("bad_response");
  return advice;
}

export async function fetchDramaQuestions(): Promise<{ title: string; url: string }[]> {
  if (isOfflineMode()) return [];
  try {
    const { questions } = await dramaZhihu("questions");
    if (!Array.isArray(questions)) return [];
    return questions.filter(
      (q): q is { title: string; url: string } =>
        Boolean(q && /^https:\/\/www\.zhihu\.com\/question\/\d+$/.test(q.url) && typeof q.title === "string" && q.title.trim())
    );
  } catch {
    return [];
  }
}

export async function recommendDramaQuestions(host:HTMLElement){
  if (isOfflineMode()) return;
  try {
    const questions = await fetchDramaQuestions();
    if(!host.isConnected||!questions.length)return;
    for(const q of questions.slice(0,3)){
      const a=document.createElement("a");
      a.href=q.url;
      a.textContent=q.title+" ↗";
      a.className="rm-link block text-primary text-sm";
      a.target="_blank";
      a.rel="noopener noreferrer";
      host.append(a);
    }
  }catch{ /* The local search link stays available. */ }
}
