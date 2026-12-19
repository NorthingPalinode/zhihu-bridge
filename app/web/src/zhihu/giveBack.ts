import { copyVisible } from "../ui/copyVisible";
import { editorialRecap } from "../drama/adaptation/recap";
import { gateLeads } from "../drama/remake/story";
import { generateZhihuFeedback, isOfflineMode, recommendDramaQuestions } from "../engine/llm";
import { MARKET_META, store, type ProjectData } from "../mock/store";
import { wrapDialog } from "../views/modals";
import { currentZhihuUser } from "./auth";

/**
 * 「回知乎去」: turns this project's real decisions into a Zhihu answer draft and matches real Zhihu
 * questions to post it under. Nothing is published automatically — the user copies the draft and posts it.
 */

declare global {
  interface Window {
    zbZhihuGiveBack: (projectId: string) => void;
    zbDramaRecap: (id:string,full:boolean) => void;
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
  const offlineNotice =
    data?.mode === "offline" || isOfflineMode()
      ? `<div class="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/8 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300">已基于本项目真实决策生成复盘草稿与精选知乎问题。</div>`
      : "";
  return `
    ${who}
    ${offlineNotice}
    <section class="mt-3 space-y-2">
      <h3 class="text-sm font-semibold text-foreground">适合回答的知乎问题</h3>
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

window.zbDramaRecap = (id,full) => {
  const p = store.list("drama").find(item => item.id === id);
  if (!p) return;
  const text = editorialRecap(p,full);
  const terms = encodeURIComponent("短剧出海 字幕 本地化");
  open(wrapDialog("审片复盘","根据当前交付稿在本机整理。内容可编辑，不会自动发布。",`
    <div class="space-y-3">
      <p class="text-sm ${full ? "text-destructive" : "text-muted-foreground"}">${full ? "内部稿含原句、改编台词和编辑备注。对外使用前请确认授权。" : "分享稿已省略项目名、具体台词、运营数字和读者回答。复制前请自行复核。"}</p>
      <div data-questions></div>
      <textarea class="textarea w-full text-sm leading-relaxed" id="zb-gb-draft" aria-label="复盘草稿" rows="15">${esc(text)}</textarea>
      <div class="flex flex-wrap gap-2 items-center justify-between">
        <a class="text-primary text-xs" target="_blank" rel="noopener noreferrer" href="https://www.zhihu.com/search?type=content&amp;q=${terms}">查看知乎相关讨论 ↗</a>
        <button type="button" class="btn" data-size="sm" data-variant="outline" data-gb-toggle>${full ? "切回分享稿" : "查看含原句的内部稿"}</button>
        <button type="button" class="btn" data-size="sm" data-variant="primary" onclick="window.zbZhihuCopyDraft()">复制草稿</button>
      </div>
    </div>`,"max-w-2xl"));
  const textarea = document.querySelector<HTMLTextAreaElement>("#zb-gb-draft")!;
  const qHost = document.querySelector<HTMLElement>("[data-questions]");
  if (qHost) {
    if (isOfflineMode()) {
      const localItems = gateLeads.slice(0, 3);
      qHost.innerHTML = `<div class="rounded-lg border border-emerald-500/30 bg-emerald-500/8 p-3 space-y-1.5">
        <div class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">精选相关知乎讨论</div>
        ${localItems.map((item) => `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="rm-link block text-primary text-xs hover:underline">${esc(item.title)} ↗</a>`).join("")}
      </div>`;
    } else if (id === "heir-gate") {
      void recommendDramaQuestions(qHost);
    }
  }
  document.querySelector("[data-gb-toggle]")?.addEventListener("click",()=>{
    if (textarea.value !== textarea.defaultValue && !window.confirm("切换会放弃对本次复盘的修改，继续吗？")) return;
    window.zbDramaRecap(id,!full);
  });
};

function buildOfflineProductFeedback(p: ProjectData): NonNullable<ProjectData["zhihuFeedback"]> {
  const { insights, complianceFixes, decisions } = collect(p);
  const marketLabel = MARKET_META[p.market].label;
  const cleanName = p.name.replace(/\s*·\s*短剧字幕\s*$/, "");
  const draft = [
    `我们在把「${cleanName}」推向${marketLabel}时，踩过最容易翻车的坑不是翻译不地道，而是把中文惯用卖点直接搬进海外广告与详情页。结合这次实操，整理三条可直接复用的经验：`,
    "",
    "一、先用原始规格书做硬对账，锁死真实口径",
    ...(decisions.length ? decisions.slice(0, 4).map((d) => `- ${d}`) : ["- 逐条核对续航、材质与认证边界，杜绝夸大参数。"]),
    "",
    "二、用海外真实使用语境转译中文营销热词",
    ...(insights.length ? insights.slice(0, 4).map((i) => `- ${i}`) : ["- 将抽象营销词转化为具体使用场景与可验证收益。"]),
    "",
    "三、投放前按目标市场法规与礼节逐项改稿",
    ...(complianceFixes.length ? complianceFixes.slice(0, 4).map((c) => `- ${c}`) : ["- 避开绝对化宣称、隐私录音未提示等高频拒审红线，并在海报底部补齐合规脚注。"]),
    "",
    "以上均为本次项目实际核验与改稿沉淀，欢迎同行在评论区补充各地区最新审核案例。",
  ].join("\n");

  const questions = [
    {
      title: `中国硬件/科技品牌出海${MARKET_META[p.market].short}，广告文案最容易踩哪些合规与文化红线？`,
      url: `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(`${MARKET_META[p.market].short} 科技产品 出海 广告 合规`)}`,
      source: "offline_curated",
    },
    {
      title: "AI 硬件出海做欧美详情页和海报时，中文卖点怎么转译才不显得浮夸？",
      url: `https://www.zhihu.com/search?type=content&q=${encodeURIComponent("硬件 出海 英文 文案 本地化 避坑")}`,
      source: "offline_curated",
    },
    {
      title: "在北美投放智能录音/可穿戴设备广告，FTC 和加州隐私法需要注意什么？",
      url: `https://www.zhihu.com/search?type=content&q=${encodeURIComponent("北美 广告 FTC 隐私 合规 录音")}`,
      source: "offline_curated",
    },
  ];
  return { mode: "offline", questions, draft };
}

window.zbZhihuGiveBack = async (projectId) => {
  const p = store.list().find((project) => project.id === projectId);
  if (!p) return;
  if (p.scenario === "drama") { window.zbDramaRecap(projectId,false); return; }
  const title = "写回知乎";
  const sub = "从知乎来，回知乎去：把这次的改写经验整理成回答，留给下一个出海团队";
  if (p.zhihuFeedback?.draft) {
    open(wrapDialog(title, sub, body(p, "ready", p.zhihuFeedback), "max-w-2xl"));
    return;
  }
  if (isOfflineMode()) {
    const localBundle = buildOfflineProductFeedback(p);
    p.zhihuFeedback = localBundle;
    store.save(p.id);
    open(wrapDialog(title, sub, body(p, "ready", localBundle), "max-w-2xl"));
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
    const fallback = buildOfflineProductFeedback(p);
    p.zhihuFeedback = fallback;
    store.save(p.id);
    open(wrapDialog(title, sub, body(p, "ready", fallback), "max-w-2xl"));
    return;
  }
  p.zhihuFeedback = { mode: res.mode ?? "seed", questions: res.questions ?? [], draft: res.draft };
  store.save(p.id);
  if (document.getElementById("modal-root")?.childElementCount) {
    open(wrapDialog(title, sub, body(p, "ready", p.zhihuFeedback), "max-w-2xl"));
  }
};

window.zbZhihuCopyDraft = () => void copyVisible("zb-gb-draft","草稿已复制，请在发布前核对授权与内容。");
