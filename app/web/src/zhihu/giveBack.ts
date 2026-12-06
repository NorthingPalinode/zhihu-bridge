import { generateZhihuFeedback } from "../engine/llm";
import { store, type ProjectData } from "../mock/store";
import { wrapDialog } from "../views/modals";
import { currentZhihuUser } from "./auth";

/**
 * 「回知乎去」: turns this project's real decisions into a Zhihu answer draft and matches real Zhihu
 * questions to post it under. Nothing is published automatically — the user copies the draft and posts it.
 */

declare global {
  interface Window {
    zbZhihuGiveBack: (projectId: string) => void;
    zbZhihuCopyDraft: () => void;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const isPost = (url: string) => /zhihu\.com\/question\/\d+/.test(url);

function collect(p: ProjectData) {
  const insights = p.insights
    .filter((i) => i.enabled)
    .slice(0, 8)
    .map((i) => `「${i.term}」直译 ${i.literal || "（无）"} → 改为 ${i.localized.replace(/\n/g, " ")}${i.reason ? `（${i.reason}）` : ""}`);
  const decided = [...p.culturalFindings, ...p.adLawFindings];
  const complianceFixes = decided
    .slice(0, 8)
    .map((f) => {
      const chosen = f.options.find((o) => o.id === f.selectedOption);
      return `${f.title}：${chosen ? `采用「${chosen.preview}」` : "待决定"}${f.reason ? `（${f.reason}）` : ""}`;
    });
  const decisions = p.facts.filter((f) => f.status === "confirmed").slice(0, 6).map((f) => `${f.label}：${f.value}`);
  return { insights, complianceFixes, decisions };
}

function open(html: string): void {
  const root = document.getElementById("modal-root");
  if (!root) return;
  root.innerHTML = html;
  (window as unknown as { htmx?: { process: (el: Element) => void } }).htmx?.process(root);
}

function body(p: ProjectData, state: "loading" | "ready", data?: ProjectData["zhihuFeedback"]): string {
  const user = currentZhihuUser();
  const who = user
    ? `<p class="text-xs text-muted-foreground">已用知乎账号「${esc(user.name)}」登录：草稿按你的身份整理，仍需你确认后在知乎发布。</p>`
    : `<p class="text-xs text-muted-foreground">草稿只基于本项目真实的改写与排查记录生成，不会自动发布，由你确认后在知乎发布。</p>`;
  if (state === "loading") {
    return `${who}<div class="zb-gb-loading"><span class="zb-gb-spin" aria-hidden="true"></span>正在匹配知乎上的相关问题，并整理复盘草稿…</div>`;
  }
  const questions = data?.questions ?? [];
  const live = questions.some((q) => q.source !== "zhihu_search_link");
  return `
    ${who}
    <section class="mt-3 space-y-2">
      <h3 class="text-sm font-semibold text-foreground">适合回答的知乎问题 <span class="ml-1 text-[11px] font-normal text-muted-foreground">${live ? "知乎问题推荐实时匹配" : "暂未匹配到问题，先给出知乎检索入口"}</span></h3>
      <ul class="space-y-1.5">
        ${questions.map((q) => `<li><a class="zb-gb-q" href="${esc(q.url)}" target="_blank" rel="noopener noreferrer">
          <span class="zb-gb-q-mark">${isPost(q.url) ? "问" : "搜"}</span><span class="min-w-0 truncate">${esc(q.title)}</span></a></li>`).join("")}
      </ul>
    </section>
    <section class="mt-4 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm font-semibold text-foreground">复盘回答草稿（可直接修改）</h3>
        <button type="button" class="btn" data-variant="primary" data-size="xs" onclick="window.zbZhihuCopyDraft()">复制草稿</button>
      </div>
      <textarea id="zb-gb-draft" class="textarea w-full font-mono text-xs leading-relaxed" rows="14">${esc(data?.draft ?? "")}</textarea>
      <p class="text-[11px] text-muted-foreground">${esc(p.name)} · 草稿已保存到项目，可在导出交付包中再次找到。</p>
    </section>`;
}

window.zbZhihuGiveBack = async (projectId) => {
  const p = store.list().find((project) => project.id === projectId);
  if (!p) return;
  const title = "写回知乎";
  const sub = "从知乎来，回知乎去：把这次的改写经验整理成回答，留给下一个出海团队";
  if (p.zhihuFeedback?.draft) {
    open(wrapDialog(title, sub, body(p, "ready", p.zhihuFeedback), "max-w-2xl"));
    return;
  }
  open(wrapDialog(title, sub, body(p, "loading"), "max-w-2xl"));
  const { insights, complianceFixes, decisions } = collect(p);
  const res = await generateZhihuFeedback({
    projectId: p.id,
    productName: p.name.replace(/\s*·\s*短剧字幕\s*$/, ""),
    market: p.market,
    decisions,
    insights,
    complianceFixes,
    redteamFindings: [],
    scenario: p.scenario,
  });
  if (!res.ok || !res.draft) {
    open(wrapDialog(title, sub, `<p class="text-sm text-muted-foreground">暂时没能生成草稿，请稍后再试。</p>`, "max-w-2xl"));
    return;
  }
  p.zhihuFeedback = { mode: res.mode ?? "seed", questions: res.questions ?? [], draft: res.draft };
  store.save(p.id);
  if (document.getElementById("modal-root")?.childElementCount) {
    open(wrapDialog(title, sub, body(p, "ready", p.zhihuFeedback), "max-w-2xl"));
  }
};

window.zbZhihuCopyDraft = () => {
  const text = (document.getElementById("zb-gb-draft") as HTMLTextAreaElement | null)?.value ?? "";
  void navigator.clipboard?.writeText(text).then(
    () => window.zbToast?.("草稿已复制，去知乎问题下粘贴发布即可"),
    () => window.zbToast?.("复制失败，请手动全选复制"),
  );
};
