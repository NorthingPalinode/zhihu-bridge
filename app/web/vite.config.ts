import { defineConfig, type Plugin, type ViteDevServer, type PreviewServer } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function findBinary(name: string): string | null {
  try {
    const command = process.platform === "win32" ? "where.exe" : "which";
    return execFileSync(command, [name], { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }).trim().split(/\r?\n/)[0] || null;
  } catch {
    return null;
  }
}

function runCodexPrompt(codexBin: string, prompt: string, timeoutMs = 45000): Promise<string> {
  return new Promise((resolve, reject) => {
    const dir = mkdtempSync(join(tmpdir(), "zb-codex-"));
    const outFile = join(dir, "last.txt");

    const args = ["exec", "--ephemeral", "--sandbox", "read-only", "--skip-git-repo-check", "-o", outFile, "-"];
    const stdio = ["pipe", "ignore", "pipe"] as const;
    // Windows npm installs expose a .cmd shim, which CreateProcess cannot launch directly.
    const child = process.platform === "win32" && /\.(cmd|bat)$/i.test(codexBin)
      ? spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `""${codexBin}" ${args.map((arg) => `"${arg}"`).join(" ")}"`], {
          stdio: [...stdio], windowsVerbatimArguments: true,
        })
      : spawn(codexBin, args, { stdio: [...stdio] });

    let stderr = "";
    child.stderr.on("data", (d) => {
      stderr += d.toString();
    });

    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      rmSync(dir, { recursive: true, force: true });
      reject(new Error("Codex Agent timeout"));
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
        if (code === 0 && text) resolve(text);
        else reject(new Error(stderr.slice(-200) || `codex exited with code ${code}`));
      } catch {
        rmSync(dir, { recursive: true, force: true });
        reject(new Error(stderr.slice(-200) || `codex produced no output (code ${code})`));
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
        })
      );
      return;
    }

    if (req.url === "/api/local-agent/chat" && req.method === "POST") {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      if (!codexBin) {
        res.statusCode = 503;
        res.end(JSON.stringify({ ok: false, error: "Local codex CLI not found" }));
        return;
      }

      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf-8")) as {
          systemPrompt?: string;
          userPrompt?: string;
        };
        const fullPrompt = [
          body.systemPrompt ? `System instructions:\n${body.systemPrompt}` : "",
          body.userPrompt ? `User request:\n${body.userPrompt}` : "",
          "Do not run shell commands or inspect files. Reply directly with the final answer only.",
        ]
          .filter(Boolean)
          .join("\n\n");

        const content = await runCodexPrompt(codexBin, fullPrompt);
        res.end(JSON.stringify({ ok: true, content, engine: "Codex Agent (本地 CLI)" }));
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ ok: false, error: err instanceof Error ? err.message : "Agent error" }));
      }
      return;
    }

    const path = req.url?.split("?")[0];
    const isSearch = path === "/api/zhihu-search";
    const isBackendProxy =
      Boolean(path) &&
      (path === "/api/health" ||
        path!.startsWith("/api/projects") ||
        path!.startsWith("/api/ai/") ||
        path!.startsWith("/api/assets/"));
    if (isBackendProxy && path) {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      const bodyBuf = Buffer.concat(chunks);
      try {
        const upstream = await fetch(`http://127.0.0.1:8787${req.url}`, {
          method: req.method,
          headers: req.headers["content-type"] ? { "Content-Type": String(req.headers["content-type"]) } : undefined,
          body: req.method && !["GET", "HEAD"].includes(req.method) ? bodyBuf : undefined,
          signal: AbortSignal.timeout(60000),
        });
        const ct = upstream.headers.get("content-type");
        if (ct) res.setHeader("Content-Type", ct);
        res.statusCode = upstream.status;
        res.end(Buffer.from(await upstream.arrayBuffer()));
      } catch {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.statusCode = 503;
        res.end(JSON.stringify({ ok: false, detail: "本地 FastAPI 后端未启动" }));
      }
      return;
    }
    if (req.method === "POST" && path && (isSearch || path.startsWith("/api/product/"))) {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      const chunks: Buffer[] = [];
      const maxBytes = isSearch ? 32 * 1024 : Math.ceil((20 * 1024 * 1024) / 3) * 4 + 64 * 1024;
      let size = 0;
      for await (const chunk of req) {
        const buffer = Buffer.from(chunk);
        size += buffer.length;
        if (size <= maxBytes) chunks.push(buffer);
      }
      if (size > maxBytes) {
        res.statusCode = 413;
        res.end(JSON.stringify({ ok: false, detail: "请求体过大" }));
        return;
      }
      const payload = Buffer.concat(chunks).toString("utf-8");
      try {
        const upstream = await fetch(`http://127.0.0.1:8787${path}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          signal: AbortSignal.timeout(15000),
        });
        if (upstream.headers.get("content-type")?.includes("application/json") && upstream.status !== 404) {
          const result = await upstream.text();
          res.statusCode = upstream.status;
          res.end(result);
          return;
        }
      } catch {
        // Vite can run on its own when FastAPI is unavailable.
      }
      if (!isSearch) {
        res.statusCode = 503;
        res.end(JSON.stringify({ ok: false, detail: "本地文档解析服务未启动" }));
        return;
      }
      try {
        const body = JSON.parse(payload) as {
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
              signal: AbortSignal.timeout(5000),
            }
          ).catch(() => null);
          if (apiResp?.ok) {
            const data = (await apiResp.json().catch(() => ({}))) as { data?: { items?: { title?: string; url?: string; content?: string }[] } };
            const items = (data.data?.items ?? [])
              .filter((x) => x.url && /^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(x.url))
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

        // 2. Fallback: Curated Zhihu answers & direct Zhihu search URL (always clickable!)
        const searchUrl = `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(q || "出海 本地化 广告合规")}`;
        const curated = [

          {
            match: /短剧|字幕|跪下|磕头|彩礼|中东|香槟|晚宴|仙侠/i,
            title: "知乎高赞回答：中国短剧出海欧美与中东的文化梗改写与礼节雷区",
            url: "https://www.zhihu.com/question/656480787/answer/2056415269065643594",
            excerpt: "欧美观众反感下跪羞辱桥段，中东市场严禁酒精与暴露镜头，需按目标市场重构冲突。",
          },
        ];
        const hit = curated.find((c) => c.match.test(q));
        const items = [
          ...(hit ? [{ ...hit, source: "zhihu_seed" }] : []),
          {
            title: `在知乎站内检索「${q.slice(0, 24) || "出海合规"}」相关回答`,
            url: searchUrl,
            excerpt: "点击直接跳转知乎搜索页查看最新高赞讨论与避坑案例。",
            source: "zhihu_search_link",
          },
        ];
        res.end(JSON.stringify({ ok: true, mode: "seed", note: "本地后端未接入，已提供知乎搜索入口", items }));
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
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, "/");
          if (norm.includes("node_modules")) return "vendor";
          if (norm.includes("/src/product/posterPro") || norm.includes("/src/product/assets/")) return "product-poster";
          if (norm.includes("/src/drama/remake/")) return "drama-remake";
          if (norm.includes("/src/drama/adaptation/")) return "drama-adaptation";
          if (norm.includes("/src/product/")) return "product-workbench";
          if (norm.includes("/src/drama/")) return "drama-core";
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
});
