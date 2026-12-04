import { defineConfig, type Plugin, type ViteDevServer, type PreviewServer } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";

const CODEX_LOGS_DIR = resolve(import.meta.dirname, ".codex-logs");
const NATIVE_CODEX_SESSIONS_DIR = join(homedir(), ".codex", "sessions");

function writeAgentCallLog(record: {
  task: string;
  engine: string;
  ok: boolean;
  durationMs: number;
  systemPrompt: string;
  userPrompt: string;
  content?: string;
  error?: string;
}): string | null {
  try {
    mkdirSync(CODEX_LOGS_DIR, { recursive: true });
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
    const safeTask = record.task.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 28) || "chat";
    const statusTag = record.ok ? "ok" : "err";
    const filename = `${stamp}_${safeTask}_${statusTag}.json`;
    const fullPath = join(CODEX_LOGS_DIR, filename);
    writeFileSync(
      fullPath,
      JSON.stringify(
        {
          timestamp: now.toISOString(),
          ...record,
          nativeCodexSessionsDir: NATIVE_CODEX_SESSIONS_DIR,
        },
        null,
        2
      ),
      "utf-8"
    );
    return fullPath;
  } catch (e) {
    console.error("[zhihu-bridge] Failed to persist agent log:", e);
    return null;
  }
}

function findBinary(name: string): string | null {
  try {
    return execFileSync("which", [name], { encoding: "utf-8" }).trim() || null;
  } catch {
    return null;
  }
}

function runCodexPrompt(codexBin: string, prompt: string, timeoutMs = 90000): Promise<string> {
  return new Promise((resolvePromise, reject) => {
    const dir = mkdtempSync(join(tmpdir(), "zb-codex-"));
    const outFile = join(dir, "last.txt");

    // Persist native Codex sessions in ~/.codex/sessions/ (no --ephemeral) while staying strictly read-only
    const child = spawn(
      codexBin,
      [
        "exec",
        "--sandbox",
        "read-only",
        "--skip-git-repo-check",
        "-c",
        'model_reasoning_effort="low"',
        "-o",
        outFile,
        "-",
      ],
      { stdio: ["pipe", "ignore", "pipe"] }
    );

    let stderr = "";
    child.stderr.on("data", (d) => {
      stderr += d.toString();
    });

    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      rmSync(dir, { recursive: true, force: true });
      reject(new Error(`Codex Agent timeout after ${Math.round(timeoutMs / 1000)}s`));
    }, timeoutMs);

    child.on("error", (err) => {
      clearTimeout(timer);
      rmSync(dir, { recursive: true, force: true });
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      try {
        const text = readFileSync(outFile, "utf-8").trim();
        rmSync(dir, { recursive: true, force: true });
        if (code === 0 && text) resolvePromise(text);
        else reject(new Error(stderr.slice(-400) || `codex exited with code ${code}`));
      } catch {
        rmSync(dir, { recursive: true, force: true });
        reject(new Error(stderr.slice(-400) || `codex produced no output (code ${code})`));
      }
    });

    child.stdin.write(prompt);
    child.stdin.end();
  });
}

function attachLocalAgentMiddleware(server: ViteDevServer | PreviewServer): void {
  const codexBin = findBinary("codex");
  const geminiBin = findBinary("gemini");

  server.middlewares.use(async (req, res, next) => {
    if (req.url === "/api/local-agent/status" && req.method === "GET") {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          available: Boolean(codexBin || geminiBin),
          codex: Boolean(codexBin),
          gemini: Boolean(geminiBin),
          defaultAgent: codexBin ? "codex" : geminiBin ? "gemini" : null,
          logsDir: CODEX_LOGS_DIR,
          nativeCodexSessionsDir: NATIVE_CODEX_SESSIONS_DIR,
        })
      );
      return;
    }

    if (req.url === "/api/local-agent/chat" && req.method === "POST") {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
      const geminiModel = (process.env.GEMINI_MODEL || "gemini-4-neon-medium").trim();
      const startedAt = Date.now();

      if (!geminiKey && !codexBin) {
        const errMsg = "No local AI engine configured (set GEMINI_API_KEY or install codex CLI)";
        console.error("[zhihu-bridge AI ERROR]", errMsg);
        res.statusCode = 503;
        res.end(JSON.stringify({ ok: false, error: errMsg }));
        return;
      }

      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      let body: { systemPrompt?: string; userPrompt?: string; task?: string } = {};
      try {
        body = JSON.parse(Buffer.concat(chunks).toString("utf-8")) as {
          systemPrompt?: string;
          userPrompt?: string;
          task?: string;
        };
        const task = (body.task || "chat").trim();

        // 1. Prefer Google Gemini API (gemini-4-neon-medium) when GEMINI_API_KEY is configured in backend env
        if (geminiKey) {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
          const apiResp = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: body.systemPrompt ? { parts: [{ text: body.systemPrompt }] } : undefined,
              contents: [{ role: "user", parts: [{ text: body.userPrompt || "" }] }],
              generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
            }),
          });
          if (apiResp.ok) {
            const data = (await apiResp.json()) as {
              candidates?: { content?: { parts?: { text?: string }[] } }[];
            };
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (text) {
              const logFile = writeAgentCallLog({
                task,
                engine: `Gemini (${geminiModel})`,
                ok: true,
                durationMs: Date.now() - startedAt,
                systemPrompt: body.systemPrompt || "",
                userPrompt: body.userPrompt || "",
                content: text,
              });
              res.end(JSON.stringify({ ok: true, content: text, engine: `Gemini (${geminiModel})`, logFile }));
              return;
            }
          } else {
            console.error(`[zhihu-bridge AI WARN] Gemini HTTP ${apiResp.status}, falling back to local Codex CLI...`);
          }
        }

        // 2. Seamless zero-Key fallback: local authenticated Codex CLI
        if (!codexBin) {
          const errMsg = "Gemini API failed and local codex CLI not found";
          console.error("[zhihu-bridge AI ERROR]", errMsg);
          res.statusCode = 502;
          res.end(JSON.stringify({ ok: false, error: errMsg }));
          return;
        }
        const fullPrompt = [
          body.systemPrompt ? `System instructions:\n${body.systemPrompt}` : "",
          body.userPrompt ? `User request:\n${body.userPrompt}` : "",
          "Do not run shell commands or inspect files. Reply directly with the final answer only.",
        ]
          .filter(Boolean)
          .join("\n\n");

        const content = await runCodexPrompt(codexBin, fullPrompt);
        const logFile = writeAgentCallLog({
          task,
          engine: "Codex Agent (本地 CLI)",
          ok: true,
          durationMs: Date.now() - startedAt,
          systemPrompt: body.systemPrompt || "",
          userPrompt: body.userPrompt || "",
          content,
        });
        res.end(JSON.stringify({ ok: true, content, engine: "Codex Agent (本地 CLI)", logFile }));
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Agent error";
        const logFile = writeAgentCallLog({
          task: body.task || "chat",
          engine: codexBin ? "Codex Agent (本地 CLI)" : "unknown",
          ok: false,
          durationMs: Date.now() - startedAt,
          systemPrompt: body.systemPrompt || "",
          userPrompt: body.userPrompt || "",
          error: errMsg,
        });
        console.error(`[zhihu-bridge AI ERROR] task=${body.task || "chat"}:`, errMsg);
        res.statusCode = 500;
        res.end(JSON.stringify({ ok: false, error: errMsg, logFile }));
      }
      return;
    }

    if (req.url === "/api/zhihu-search" && req.method === "POST") {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf-8")) as {
          query?: string;
          accessSecret?: string;
        };
        const q = (body.query ?? "").trim();
        const secret = (body.accessSecret || process.env.ZHIHU_ACCESS_SECRET || "").trim();

        // 1. Live Zhihu Open Platform internal search API if Access Secret is provided
        if (secret && q) {
          const apiResp = await fetch(
            `https://developer.zhihu.com/api/v1/content/zhihu_search?query=${encodeURIComponent(q)}&count=3`,
            {
              headers: {
                Authorization: `Bearer ${secret}`,
                "X-Zhihu-Access-Secret": secret,
              },
            }
          );
          if (apiResp.ok) {
            const data = (await apiResp.json()) as { data?: { items?: { title?: string; url?: string; content?: string }[] } };
            const items = (data.data?.items ?? [])
              .filter((x) => x.url)
              .slice(0, 3)
              .map((x) => ({
                title: x.title || `知乎搜索：${q}`,
                url: x.url!,
                excerpt: (x.content || "").slice(0, 120),
                source: "zhihu_open_api",
              }));
            if (items.length > 0) {
              res.end(JSON.stringify({ ok: true, mode: "live", items }));
              return;
            }
          }
        }

        // 2. Honest fallback when ZHIHU_ACCESS_SECRET is not set:
        //    Never inject unrelated hardcoded mock answers (e.g. beauty ads for a drama project).
        //    Return an exact, live clickable Zhihu search link scoped to the actual query.
        const cleanQuery = q || "出海 本地化 合规";
        const searchUrl = `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(cleanQuery)}`;
        const items = [
          {
            title: `知乎站内检索：${cleanQuery.slice(0, 24)}`,
            url: searchUrl,
            excerpt: "点击跳转知乎站内查看该主题的真实最新高赞回答与避坑实操（配置 ZHIHU_ACCESS_SECRET 后可自动拉取摘要）。",
            source: "zhihu_search_link",
          },
        ];
        res.end(JSON.stringify({ ok: true, mode: "search_link", items }));
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ ok: false, error: err instanceof Error ? err.message : "Zhihu search error" }));
      }
      return;
    }

    next();
  });
}

function localAgentPlugin(): Plugin {
  return {
    name: "zhihu-bridge-local-agent",
    configureServer(server) {
      attachLocalAgentMiddleware(server);
    },
    configurePreviewServer(server) {
      attachLocalAgentMiddleware(server);
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), localAgentPlugin()],
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
});
