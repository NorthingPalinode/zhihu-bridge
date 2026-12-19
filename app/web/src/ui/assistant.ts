import { callLlmChat, hasLiveLlm, isOfflineMode } from "../engine/llm";
import { LANG_META, MARKET_META, PLATFORM_META, store, type ProjectData } from "../mock/store";

interface AssistantMessage {
  role: "user" | "assistant";
  text: string;
  quote?: string;
  imageDataUrl?: string;
  isError?: boolean;
}

export interface AssistantMountOptions {
  onDevError?: (stage: string, err: unknown) => string;
  onToast?: (msg: string) => void;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatReplyHtml(raw: string): string {
  return escapeHtml(raw)
    .replace(/\*\*(.+?)\*\*/g, "<strong class='font-semibold text-foreground'>$1</strong>")
    .replace(/`([^`]+)`/g, "<code class='rounded bg-muted px-1 py-0.5 font-mono text-[11px]'>$1</code>")
    .replace(/\n/g, "<br />");
}

function getActivePageContext(): { summary: string; badge: string; project?: ProjectData; step?: string } {
  const hash = window.location.hash || "#/landing";
  const m = hash.match(/^#\/workbench\/([^/?]+)\/([^/?]+)/);
  const modeTag = "智能引擎";
  if (m) {
    const [, projectId, part] = m;
    const step = part === "retell" ? "remake" : part;
    const p = store.get(projectId);
    const stepNames: Record<string, string> = {
      materials: "01 资料与设定（核验核心事实与人物背景）",
      insights: "02 知乎转译（时间轴与CPS体检、人物称谓一致、知乎原帖线索核对）",
      review: "03 法规与礼节排查（目标地区法规、平台防限流、文化误读直译vs改写对照）",
      remake: "04 海外翻拍（拆解剧情、比较原剧和翻拍、核对跨集伏笔与试读反馈）",
      films: "04 双版成片连看（中美双片 46 句逐句对照与打包导出）",
      content: p.scenario === "drama" ? "04 场景改编与双语字幕工作台（目标语精译、放映厅审片与导出）" : "04 英文广告与海报工作台",
    };
    const lang = LANG_META[store.getTargetLang(p)];
    const market = MARKET_META[p.market];
    const plat = PLATFORM_META[p.platform ?? "general"];
    return {
      project: p,
      step,
      badge: `${modeTag} · ${stepNames[step]?.split("（")[0] ?? step} · ${market.short} · ${lang.short}`,
      summary: [
        `当前项目：${p.name}（类型：${p.scenario === "drama" ? "AI短剧" : "产品广告与海报"}）`,
        `当前步骤：${stepNames[step] ?? step}`,
        `策略设置：目标地区=${market.label}，目标语种=${lang.label}，发布平台=${plat.label}，语气=${p.tone}`,
        `核心事实数：${p.facts.length}，转译规则数：${p.insights.length}${p.dramaCues ? `，字幕条数：${p.dramaCues.length}` : ""}`,
      ].join("\n"),
    };
  }
  if (hash.startsWith("#/projects")) {
    return {
      badge: `${modeTag} · 项目进度看板`,
      summary: "当前页面：项目进度看板（可新建 AI短剧或产品广告项目，或直接进入内置案例工作台）。",
    };
  }
  return {
    badge: `${modeTag} · 产品概览页`,
    summary: "当前页面：Zhihu Bridge 产品概览首页（点击「进入工作台」可开始四步本地化流程）。",
  };
}

function buildOfflineAssistantReply(
  userText: string,
  quote: string,
  hasImage: boolean,
  ctx: ReturnType<typeof getActivePageContext>
): string {
  const q = `${userText}\n${quote}`.toLowerCase();
  const p = ctx.project;
  const header = "";
  const imageNote = hasImage
    ? "\n\n**图片说明**：请把截图中关注的关键句或参数粘贴给我，我可立即按规则核查。"
    : "";

  // 1. #23 后门伏笔 / CPS / 反转链
  if (/#?23|后门|back\s*door|伏笔|37|38|cps|读速/.test(q)) {
    return (
      header +
      "**#23「拍完走后门」伏笔与读速核查要点**：\n" +
      "1. **伏笔因果链**：#23 的 `back door` 是 #37（`You told Mom to use the back door.`）与 #38（`walk under her name every time you use the front door`）的反转锚点。若为省字删掉 `back door`（改成 `go home`），后文反击将直接断链。\n" +
      "2. **CPS 读速压字**：原直译 `Use the back door on your way out.` 在 1.09s 内高达 **31.2 CPS**（超 22 CPS 红线）；改写为 `Then use the back door.` 可压至 **21.1 CPS**，兼顾可读性与伏笔闭环。" +
      imageNote
    );
  }

  // 2. #26 文化误读 / 林家姓氏 / maid
  if (/#?26|林家|姓林|maid|二选一|阶层|认亲/.test(q)) {
    return (
      header +
      "**#26「想进林家，就跟她断了」文化误读对照**：\n" +
      "• **保真直译**：`Cut her off if you want to be a Lin!`——保留姓氏，但欧美观众对「进家门/姓林」的压迫感偏弱。\n" +
      "• **文化适配（推荐）**：`Choose us or your mom. You can't have both.`——直接点破当场二选一的残酷条件。\n" +
      "• **深度翻拍**：`Be my daughter or go with the maid.`——强化美式阶层冲突（需同步核对画面的制服与角色情绪）。" +
      imageNote
    );
  }

  // 3. §632 隐私录音法规 & DingTalk A1 45h/60d 规格书
  if (/632|隐私|录音|双同意|consent|45\s*h|60\s*d|45小时|60天|100小时|钉钉|dingtalk|a1|规格书|续航/.test(q)) {
    return (
      header +
      "**产品规格与北美隐私合规硬核对**：\n" +
      "1. **官方规格口径（DingTalk A1）**：连续录音 **45 小时**、待机 **60 天**（绝不可将初稿中夸大的「100 小时」或「秒杀竞品」带入正式海报）。\n" +
      "2. **加州刑法 §632 双同意红线**：在加州等 Two-Party Consent 州，未经对方同意秘密录音涉嫌违法；海外宣传须避免「偷偷录音/隐蔽取证」暗示，并在海报脚注加注 `Follow local recording consent laws` 免责提示。" +
      imageNote
    );
  }

  // 4. 进一步精译对比
  if (/精译|翻译|译法|风格|对比/.test(q) && quote) {
    return (
      header +
      `针对引用内容「${quote.slice(0, 60)}${quote.length > 60 ? "…" : ""}」，建议按制作阶段从三档对比：\n` +
      "1. **保真译制**：严格保留原句动作、人物称谓与具体金额，适合已拍成片 0 补拍场景。\n" +
      "2. **文化适配**：压缩口语长度确保 CPS ≤ 22、保留核心伏笔关键词，消除海外受众直译出戏感。\n" +
      "3. **本土翻拍**：按目标市场习俗重设冲突载体（如姓氏→二选一/阶层对比），需同步核对道具与前后场回响。\n" +
      "" +
      imageNote
    );
  }

  // 5. 合规与限流解读
  if (/合规|限流|法规|红线|礼节|tiktok|youtube|meta|ftc|fda|gcc|jp|eu/.test(q)) {
    const market = p ? MARKET_META[p.market] : MARKET_META.US;
    const plat = p ? PLATFORM_META[p.platform ?? "general"] : PLATFORM_META.tiktok;
    return (
      header +
      `**${market.short} · ${plat.short} 核心避坑红线**：\n` +
      `• **适用法规**：${market.lawFramework}\n` +
      `• **平台防限流**：${plat.policyHint}\n` +
      "• **执行建议**：第 03 步采用左栏「法规与平台红线」+ 右栏「文化误读对照」同屏核查，选定改法后将实时同步至右侧预览与第 04 步交付包。" +
      imageNote
    );
  }

  // 6. 流程指引 / 默认基于当前项目状态回答
  if (p) {
    const pendingFacts = p.facts.filter((f) => f.status === "pending").length;
    const openRisks =
      store.getAdLawFindings(p).filter((f) => !f.selectedOption).length +
      store.getCulturalFindings(p).filter((f) => !f.selectedOption).length;
    const blocker = ctx.step && ["materials", "insights", "review", "content"].includes(ctx.step)
      ? store.getStepBlockers(p, ctx.step as "materials" | "insights" | "review" | "content")
      : { blocked: false, reason: "" };
    return (
      header +
      `**当前项目**：${p.name}（${MARKET_META[p.market].short} · ${LANG_META[store.getTargetLang(p)].short}）\n` +
      `**当前进度**：待确认核心事实 **${pendingFacts}** 项 · 待处理合规/礼节风险 **${openRisks}** 处。\n` +
      (blocker.blocked
        ? `**下一步解锁提示**：${blocker.reason}\n`
        : "**当前步骤已就绪**：可点击底部「下一步」推进流程，或直接导出交付包。\n") +
      "你可以直接问我：`#23 后门伏笔怎么改`、`#26 文化误读怎么选`、`加州 §632 录音合规` 或 `45h/60d 规格对账`。" +
      imageNote
    );
  }

  return (
    header +
    "我可以基于知乎跨文化语境与合规规则为你解答：\n" +
    "• **短剧出海**：#23 后门伏笔与 CPS 读速、#26 文化误读对照、四步流程指引\n" +
    "• **产品出海**：DingTalk A1 官方 45h/60d 规格对账、加州 §632 隐私录音合规、FTC/Meta 红线\n" +
    "如需深入分析，可直接贴出具体句号、台词或规格条款。" +
    imageNote
  );
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("图片读取失败"));
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return reject(new Error("空图片数据"));
      const img = new Image();
      img.onload = () => {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(dataUrl);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function mountAiAssistant(opts: AssistantMountOptions = {}): void {
  if (document.getElementById("zb-assistant-root")) return;

  let isOpen = false;
  let isBusy = false;
  let pendingQuote = "";
  let pendingImage = "";
  let latestSelection = "";

  const messages: AssistantMessage[] = [
    {
      role: "assistant",
      text: "你好！我是 **Zhihu Bridge AI 小助手**。\n你可以在页面**任意划选文本**、或**上传/粘贴截图（⌘V）**放进对话框，随时向我咨询：\n• **平台流程指引**：当前步骤该怎么操作\n• **进一步翻译与差异对比**：拆解不同英文/日文/阿语译法的细微语气差别\n• **合规与防限流答疑**：解释 TikTok / YouTube / B站 / 地区礼节红线",
    },
  ];

  // 1. Floating Selection Pill (appears ONLY while user actively highlights text, hides via inline display:none so Tailwind flex never overrides it!)
  const selPill = document.createElement("button");
  selPill.id = "zb-assistant-sel-pill";
  selPill.type = "button";
  selPill.className =
    "fixed z-[65] items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground shadow-lg hover:opacity-95 transition-transform cursor-pointer";
  selPill.style.display = "none";
  selPill.innerHTML = `<span>✨ 问 AI 小助手</span>`;
  document.body.appendChild(selPill);

  const hideSelPill = () => {
    selPill.style.display = "none";
  };
  const showSelPill = (top: number, left: number) => {
    selPill.style.top = `${top}px`;
    selPill.style.left = `${left}px`;
    selPill.style.display = "inline-flex";
  };

  // 2. Main Bottom-Right Floating Root
  const root = document.createElement("div");
  root.id = "zb-assistant-root";
  root.className = "fixed bottom-[76px] right-3 sm:bottom-4 sm:right-4 z-[60] flex flex-col items-end gap-2.5";
  root.innerHTML = `
    <!-- Expandable Chat Drawer -->
    <section
      id="zb-assistant-panel"
      aria-label="AI 小助手对话框"
      style="display:none"
      class="hidden w-[min(92vw,410px)] h-[min(74vh,560px)] flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
    >
      <!-- Header -->
      <header class="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-3 shrink-0">
        <div class="min-w-0 flex items-center gap-2.5">
          <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold shadow-xs">AI</span>
          <div class="min-w-0">
            <div class="text-xs font-semibold text-foreground leading-tight">Zhihu Bridge AI 小助手</div>
            <div id="zb-assistant-ctx-badge" class="text-[10px] text-muted-foreground truncate mt-0.5">当前页面上下文已同步</div>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button
            type="button"
            id="zb-assistant-clear"
            title="清空对话"
            class="btn text-muted-foreground"
            data-variant="ghost"
            data-size="xs"
          >清空</button>
          <button
            type="button"
            id="zb-assistant-close"
            title="收起 AI 小助手"
            aria-label="收起 AI 小助手"
            class="btn text-muted-foreground"
            data-variant="ghost"
            data-size="icon-xs"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
      </header>

      <!-- Quick Starter Prompts -->
      <div class="flex items-center gap-1.5 overflow-x-auto border-b border-border/70 bg-card px-3 py-2 shrink-0">
        <button type="button" data-zb-quick="guide" class="shrink-0 rounded-full border border-border bg-muted/40 hover:border-primary/50 hover:bg-secondary/50 px-2.5 py-1 text-[11px] text-foreground transition-colors cursor-pointer">🧭 平台流程指引</button>
        <button type="button" data-zb-quick="translate" class="shrink-0 rounded-full border border-border bg-muted/40 hover:border-primary/50 hover:bg-secondary/50 px-2.5 py-1 text-[11px] text-foreground transition-colors cursor-pointer">🌐 进一步精译对比</button>
        <button type="button" data-zb-quick="compliance" class="shrink-0 rounded-full border border-border bg-muted/40 hover:border-primary/50 hover:bg-secondary/50 px-2.5 py-1 text-[11px] text-foreground transition-colors cursor-pointer">⚖️ 合规/限流解读</button>
      </div>

      <!-- Messages List -->
      <div id="zb-assistant-messages" class="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-background/40"></div>

      <!-- Attachments Preview Strip (Selected Text Quote + Image Thumbnail) -->
      <div id="zb-assistant-attachments" class="hidden border-t border-border bg-muted/30 px-3 py-2 space-y-1.5 shrink-0"></div>

      <!-- Input Composer -->
      <form id="zb-assistant-form" class="border-t border-border bg-card p-3 space-y-2 shrink-0">
        <textarea
          id="zb-assistant-input"
          rows="2"
          placeholder="输入你的疑问，或直接划选网页文字 / 粘贴截图（⌘V）…"
          class="textarea w-full text-xs leading-relaxed resize-none min-h-[52px] max-h-[110px]"
        ></textarea>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1">
            <button
              type="button"
              id="zb-assistant-grab-sel"
              title="把网页上当前划选的文字放入对话框"
              class="btn text-[11px]"
              data-variant="ghost"
              data-size="xs"
            >📋 引用选中文字</button>
            <label
              title="上传图片或截图一起提问"
              class="btn text-[11px] cursor-pointer"
              data-variant="ghost"
              data-size="xs"
            >
              <span>🖼️ 传图</span>
              <input id="zb-assistant-file" type="file" accept="image/*" class="sr-only" />
            </label>
          </div>
          <button
            type="submit"
            id="zb-assistant-send"
            class="btn"
            data-variant="primary"
            data-size="xs"
          >发送</button>
        </div>
      </form>
    </section>

    <!-- Docked Bottom-Right Toggle Pill with Up/Down Arrow -->
    <button
      type="button"
      id="zb-assistant-toggle"
      aria-controls="zb-assistant-panel"
      aria-label="AI 小助手"
      aria-expanded="false"
      class="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-lg hover:border-primary/60 hover:shadow-xl transition-all cursor-pointer"
    >
      <span class="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">AI</span>
      <span>AI 小助手</span>
      <span id="zb-assistant-arrow" class="text-primary transition-transform duration-200 inline-flex">
        <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
      </span>
    </button>
  `;
  document.body.appendChild(root);

  const panel = document.getElementById("zb-assistant-panel")!;
  const toggleBtn = document.getElementById("zb-assistant-toggle")!;
  const closeBtn = document.getElementById("zb-assistant-close")!;
  const clearBtn = document.getElementById("zb-assistant-clear")!;
  const arrowEl = document.getElementById("zb-assistant-arrow")!;
  const ctxBadge = document.getElementById("zb-assistant-ctx-badge")!;
  const msgList = document.getElementById("zb-assistant-messages")!;
  const attachBox = document.getElementById("zb-assistant-attachments")!;
  const form = document.getElementById("zb-assistant-form") as HTMLFormElement;
  const input = document.getElementById("zb-assistant-input") as HTMLTextAreaElement;
  const sendBtn = document.getElementById("zb-assistant-send") as HTMLButtonElement;
  const grabSelBtn = document.getElementById("zb-assistant-grab-sel")!;
  const fileInput = document.getElementById("zb-assistant-file") as HTMLInputElement;

  function syncContextBadge(): void {
    ctxBadge.textContent = getActivePageContext().badge;
  }

  function renderAttachments(): void {
    if (!pendingQuote && !pendingImage) {
      attachBox.classList.add("hidden");
      attachBox.innerHTML = "";
      return;
    }
    attachBox.classList.remove("hidden");
    attachBox.innerHTML = `
      ${
        pendingQuote
          ? `<div class="flex items-start justify-between gap-2 rounded-lg border border-primary/25 bg-secondary/40 px-2.5 py-1.5 text-[11px]">
              <div class="min-w-0">
                <span class="font-semibold text-primary">引用文本：</span>
                <span class="text-foreground/90 break-words">${escapeHtml(pendingQuote.slice(0, 140))}${pendingQuote.length > 140 ? "…" : ""}</span>
              </div>
              <button type="button" id="zb-rm-quote" class="text-muted-foreground hover:text-foreground cursor-pointer shrink-0">✕</button>
            </div>`
          : ""
      }
      ${
        pendingImage
          ? `<div class="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px]">
              <div class="flex items-center gap-2 min-w-0">
                <img src="${pendingImage}" alt="待提问图片" class="size-9 rounded object-cover border border-border shrink-0" />
                <span class="text-muted-foreground truncate">已附带图片（当前文本模式暂不直接识图，请附带文字说明）</span>
              </div>
              <button type="button" id="zb-rm-image" class="text-muted-foreground hover:text-foreground cursor-pointer shrink-0">✕</button>
            </div>`
          : ""
      }
    `;
    document.getElementById("zb-rm-quote")?.addEventListener("click", () => {
      pendingQuote = "";
      renderAttachments();
    });
    document.getElementById("zb-rm-image")?.addEventListener("click", () => {
      pendingImage = "";
      renderAttachments();
    });
  }

  function renderMessages(): void {
    msgList.innerHTML = messages
      .map((m) => {
        if (m.role === "user") {
          return `
            <div class="flex justify-end">
              <div class="max-w-[88%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-xs text-primary-foreground space-y-1.5 shadow-xs">
                ${
                  m.quote
                    ? `<div class="rounded-md bg-white/15 px-2 py-1 text-[11px] leading-snug border-l-2 border-white/60">“${escapeHtml(m.quote.slice(0, 160))}${m.quote.length > 160 ? "…" : ""}”</div>`
                    : ""
                }
                ${
                  m.imageDataUrl
                    ? `<img src="${m.imageDataUrl}" alt="提问截图" class="max-h-36 rounded-lg border border-white/25 object-contain" />`
                    : ""
                }
                <div class="leading-relaxed whitespace-pre-wrap break-words">${escapeHtml(m.text)}</div>
              </div>
            </div>`;
        }
        return `
          <div class="flex justify-start">
            <div class="max-w-[92%] rounded-2xl rounded-bl-sm border ${
              m.isError ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-border bg-card text-foreground"
            } px-3.5 py-2.5 text-xs leading-relaxed break-words shadow-xs">
              ${formatReplyHtml(m.text)}
            </div>
          </div>`;
      })
      .join("");

    if (isBusy) {
      msgList.innerHTML += `
        <div class="flex justify-start">
          <div class="rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground inline-flex items-center gap-2">
            <span class="inline-block size-2 rounded-full bg-primary animate-pulse"></span>
            <span>AI 小助手正在结合当前项目思考…</span>
          </div>
        </div>`;
    }
    msgList.scrollTop = msgList.scrollHeight;
  }

  function syncAssistantButtons(): void {
    document.querySelectorAll('[aria-controls="zb-assistant-panel"]').forEach(button => {
      button.setAttribute("aria-expanded", String(isOpen));
    });
  }

  function setOpen(next: boolean): void {
    isOpen = next;
    panel.style.display = isOpen ? "flex" : "none";
    panel.classList.toggle("hidden", !isOpen);
    panel.classList.toggle("flex", isOpen);
    syncAssistantButtons();
    arrowEl.style.transform = isOpen ? "rotate(180deg)" : "rotate(0deg)";
    if (isOpen) {
      hideSelPill();
      syncContextBadge();
      renderMessages();
      input.focus({ preventScroll: true });
    } else {
      const headerButton = document.querySelector<HTMLElement>("[data-assistant-trigger]");
      const trigger = headerButton?.getClientRects().length ? headerButton : toggleBtn;
      trigger.focus({ preventScroll: true });
    }
  }

  async function sendQuestion(customPrompt?: string): Promise<void> {
    if (isBusy) return;
    const rawText = (customPrompt ?? input.value).trim();
    if (!rawText && !pendingQuote && !pendingImage) return;

    const userText =
      rawText ||
      (pendingImage
        ? "请帮我分析这张图片里的内容，并结合当前出海本地化流程给出建议。"
        : "请帮我详细解释并进一步翻译这段选中内容，给出不同风格的对比和中文差异说明。");

    const quoteToSend = pendingQuote;
    const imageToSend = pendingImage;

    messages.push({
      role: "user",
      text: userText,
      ...(quoteToSend ? { quote: quoteToSend } : {}),
      ...(imageToSend ? { imageDataUrl: imageToSend } : {}),
    });

    if (!customPrompt) input.value = "";
    pendingQuote = "";
    pendingImage = "";
    renderAttachments();
    isBusy = true;
    sendBtn.disabled = true;
    renderMessages();

    try {
      const ctx = getActivePageContext();
      if (isOfflineMode()) {
        const offlineReply = buildOfflineAssistantReply(userText, quoteToSend, Boolean(imageToSend), ctx);
        messages.push({ role: "assistant", text: offlineReply });
        return;
      }
      if (!hasLiveLlm()) {
        throw new Error("当前尚未检测到可用的模型服务配置，请打开「设置」检查连接状态。");
      }
      const recentHistory = messages
        .slice(-6, -1)
        .map((m) => `${m.role === "user" ? "用户" : "助手"}: ${m.quote ? `[引用:${m.quote.slice(0, 80)}] ` : ""}${m.text}`)
        .join("\n");

      const systemPrompt = [
        "你是 Zhihu Bridge（短剧出海改编工作台，也支持产品广告与海报）内置的右下角 AI 小助手。",
        "你的三大核心职责：",
        "1) 平台流程指引：用简洁中文告诉创作者 01资料与设定 -> 02知乎转译(含时间轴/CPS体检、人物一致与原帖核对) -> 03法规与礼节排查(含法规红线与文化误读双栏对照) -> 04场景改编与成片工作台 的操作要点。",
        "2) 进一步翻译与风格对比：当用户引用或贴出句子时，给出 2-3 种不同语气/平台风格的译法，并用中文讲清每一种之间的细微差别。",
        "3) 自由答疑：结合用户附带的文字上下文精准、简洁、友好地解答（回答控制在 220 字以内，条理分明，使用中文）。注意：你当前只接收到文本，若用户附带截图请坦诚告知暂不支持直接看图并请对方补充文字。",
      ].join("\n");

      const userPrompt = [
        `【当前网页上下文】\n${ctx.summary}`,
        recentHistory ? `【最近对话】\n${recentHistory}` : "",
        quoteToSend ? `【用户在网页上划选引用的内容】\n${quoteToSend}` : "",
        imageToSend ? "【系统提示】用户附带了一张本地截图，但当前纯文本接口无法查看图片内容，请在回复开头明确提醒用户。" : "",
        `【用户本次提问】\n${userText}`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const reply = await callLlmChat(systemPrompt, userPrompt, 900, {
        task: "ai-assistant",
      });
      if (!reply) throw new Error("AI 小助手返回了空回复");
      const finalReply = imageToSend && !/识图|看图|图片/.test(reply)
        ? `（提示：当前为纯文本模型接口，暂无法直接识别您上传的截图内容，以下基于文字问题作答）\n\n${reply}`
        : reply;
      messages.push({ role: "assistant", text: finalReply });
    } catch (err) {
      const errMsg = opts.onDevError?.("AI 小助手对话", err) || (err instanceof Error ? err.message : "请求失败");
      messages.push({
        role: "assistant",
        text: `${errMsg}\n\n提示：可打开「设置」检查模型服务配置。`,
        isError: true,
      });
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
      renderMessages();
    }
  }

  // Event bindings
  toggleBtn.addEventListener("click", () => setOpen(!isOpen));
  document.addEventListener("click", event => {
    if (event.target instanceof Element && event.target.closest("[data-assistant-trigger]")) setOpen(!isOpen);
  });
  root.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !isOpen || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
  });
  closeBtn.addEventListener("click", () => setOpen(false));
  clearBtn.addEventListener("click", () => {
    messages.splice(1);
    pendingQuote = "";
    pendingImage = "";
    renderAttachments();
    renderMessages();
    opts.onToast?.("已清空小助手对话记录");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    void sendQuestion();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      void sendQuestion();
    }
  });

  // Quick starter chips
  root.querySelectorAll<HTMLButtonElement>("[data-zb-quick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = btn.dataset.zbQuick;
      if (kind === "guide") {
        void sendQuestion("请结合我当前所在页面和项目设置，给我清晰的操作流程指引和下一步建议。");
      } else if (kind === "translate") {
        if (pendingQuote) {
          void sendQuestion("请把这段引用内容进一步精译，给出 3 种不同风格（自然口语 / 爆款网感 / 商战正剧），并用中文解释它们的区别。");
        } else {
          input.value = "请帮我把这句话进一步精译并对比不同风格（附中文差异说明）：";
          input.focus();
        }
      } else if (kind === "compliance") {
        void sendQuestion("请解释当前目标地区和发布平台最容易踩坑的限流/法规/礼节红线，以及怎么安全改写？");
      }
    });
  });

  // Capture text selection anywhere outside the assistant panel (ignore inputs/textareas so normal editing never pops up a pill!)
  document.addEventListener("mouseup", (e) => {
    const target = e.target as HTMLElement | null;
    if (!target || root.contains(target) || selPill.contains(target)) return;
    if (target.closest("input, textarea, select, [contenteditable='true']")) {
      hideSelPill();
      return;
    }
    window.setTimeout(() => {
      const sel = window.getSelection();
      const text = sel?.toString().trim() || "";
      if (text.length >= 2 && text.length <= 600 && sel && sel.rangeCount > 0) {
        latestSelection = text;
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
          const top = Math.max(12, rect.top - 36);
          const left = Math.min(window.innerWidth - 150, Math.max(12, rect.left + rect.width / 2 - 64));
          showSelPill(top, left);
          return;
        }
      }
      hideSelPill();
    }, 10);
  });

  document.addEventListener("mousedown", (e) => {
    if (!selPill.contains(e.target as Node)) hideSelPill();
  });
  document.addEventListener("scroll", hideSelPill, true);
  document.addEventListener("keydown", hideSelPill);

  selPill.addEventListener("click", () => {
    if (latestSelection) {
      pendingQuote = latestSelection;
      renderAttachments();
      setOpen(true);
      hideSelPill();
      opts.onToast?.("已将选中文本放入 AI 小助手对话框");
    }
  });

  grabSelBtn.addEventListener("click", () => {
    const liveSel = window.getSelection()?.toString().trim() || latestSelection;
    if (!liveSel) {
      opts.onToast?.("请先用鼠标在页面上划选一段文字，再点击引用");
      return;
    }
    pendingQuote = liveSel;
    renderAttachments();
    input.focus();
    opts.onToast?.("已引用选中文本");
  });

  // Image file upload
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (!file) return;
    try {
      pendingImage = await compressImageFile(file);
      renderAttachments();
      opts.onToast?.("已添加图片至 AI 小助手");
    } catch {
      opts.onToast?.("图片读取失败，请换一张 PNG/JPG 试试");
    }
  });

  // Paste screenshot directly (Cmd+V / Ctrl+V) inside input or panel
  panel.addEventListener("paste", async (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          try {
            pendingImage = await compressImageFile(file);
            renderAttachments();
            opts.onToast?.("已粘贴截图至 AI 小助手");
          } catch {
            opts.onToast?.("粘贴图片读取失败");
          }
          return;
        }
      }
    }
  });

  // Drag & drop image onto the assistant panel
  panel.addEventListener("dragover", (e) => {
    e.preventDefault();
  });
  panel.addEventListener("drop", async (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      e.preventDefault();
      try {
        pendingImage = await compressImageFile(file);
        renderAttachments();
        opts.onToast?.("已拖入图片至 AI 小助手");
      } catch {
        opts.onToast?.("图片读取失败");
      }
    }
  });

  // Keep context badge synced & dismiss any floating pill on navigation / HTMX swap / mode change
  window.addEventListener("hashchange", () => {
    hideSelPill();
    syncContextBadge();
  });
  window.addEventListener("zb-runtime-mode-change", () => {
    syncContextBadge();
  });
  document.body.addEventListener("htmx:afterSwap", () => {
    hideSelPill();
    syncAssistantButtons();
    syncContextBadge();
  });

  renderMessages();
}
