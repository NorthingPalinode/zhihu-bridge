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
