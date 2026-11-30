export type LlmProvider = "codex-cli" | "gemini" | "openai";

export interface LlmConfig {
  provider: LlmProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
  zhihuSecret?: string;
}

export interface ZhihuSearchHit {
  title: string;
  url: string;
  excerpt: string;
  source: string;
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

const STORAGE_KEY = "zb-llm-config-v3";

export function loadLlmConfig(): LlmConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LlmConfig>;
      const provider: LlmProvider =
        parsed.provider === "gemini" || parsed.provider === "openai" ? parsed.provider : "codex-cli";
      return {
        provider,
        baseUrl: parsed.baseUrl ?? "https://generativelanguage.googleapis.com/v1beta",
        apiKey: parsed.apiKey ?? "",
        model: parsed.model ?? (provider === "codex-cli" ? "codex-cli (本地后台)" : "gemini-2.5-flash"),
      };
    }
  } catch {
    // ignore
  }
  return {
    provider: "codex-cli",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    apiKey: "",
    model: "codex-cli (本地后台)",
  };
}

export function saveLlmConfig(cfg: LlmConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function hasLiveLlm(): boolean {
  const cfg = loadLlmConfig();
  if (cfg.provider === "codex-cli") return true;
  return Boolean(cfg.apiKey.trim() && cfg.model.trim());
}

export function activeEngineLabel(): string {
  const cfg = loadLlmConfig();
  if (cfg.provider === "codex-cli") return "Codex Agent · 本地后台 CLI";
  if (!cfg.apiKey.trim()) return "本地智能规则引擎";
  return cfg.provider === "gemini" ? `Gemini · ${cfg.model}` : `LLM · ${cfg.model}`;
}

export async function callLlmChat(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 320
): Promise<string | null> {
  const cfg = loadLlmConfig();

  // 1. Local Codex CLI Agent via Vite local middleware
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

  // 2. Google Gemini native REST API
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
        generationConfig: { temperature: 0.3, maxOutputTokens: maxTokens },
      }),
    });
    if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
    const data = (await resp.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
  }

  // 3. OpenAI-compatible endpoint
  const base = (cfg.baseUrl.trim() || "https://api.siliconflow.cn/v1").replace(/\/+$/, "");
  const resp = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: cfg.model.trim(),
      temperature: 0.3,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) throw new Error(`API HTTP ${resp.status}`);
  const data = (await resp.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content?.trim() ?? null;
}
