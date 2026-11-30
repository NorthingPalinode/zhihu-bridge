import { defineConfig, type Plugin, type ViteDevServer, type PreviewServer } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function findBinary(name: string): string | null {
  try {
    return execFileSync("which", [name], { encoding: "utf-8" }).trim() || null;
  } catch {
    return null;
  }
}

function runCodexPrompt(codexBin: string, prompt: string, timeoutMs = 45000): Promise<string> {
  return new Promise((resolve, reject) => {
    const dir = mkdtempSync(join(tmpdir(), "zb-codex-"));
    const outFile = join(dir, "last.txt");

    const child = spawn(
      codexBin,
      ["exec", "--ephemeral", "--sandbox", "read-only", "--skip-git-repo-check", "-o", outFile, "-"],
      { stdio: ["pipe", "ignore", "pipe"] }
    );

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

        // 2. Fallback: Curated Zhihu answers & direct Zhihu search URL (always clickable!)
        const searchUrl = `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(q || "出海 本地化 广告合规")}`;
        const curated = [
          {
            match: /硬件|主板|PCB|戒指|耳机|FDA|医疗|众筹|Kickstarter/i,
            title: "知乎高赞回答：硬件出海 Kickstarter 与 FDA 合规避坑指南",
            url: "https://www.zhihu.com/question/660654857/answer/3557939752",
            excerpt: "海外众筹与欧美硬件推广中，必须区分一般健康追踪（Wellness）与医疗器械宣称。",
          },
          {
            match: /精华|美妆|护肤|脸黄|淡纹|Meta|TikTok|广告/i,
            title: "知乎高赞回答：出海美妆投放 Meta/TikTok 常见拒审与广告法红线",
            url: "https://www.zhihu.com/question/12738104656/answer/1890340978193314383",
            excerpt: "避免直接断言用户外貌缺陷（Personal Attributes），以及无临床依据的速效承诺。",
          },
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
        res.end(JSON.stringify({ ok: true, mode: "seed", items }));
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
