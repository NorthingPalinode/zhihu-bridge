import { callLlmChat, hasLiveLlm } from "../engine/llm";
import { LANG_META, MARKET_META, PLATFORM_META, store } from "../mock/store";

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

function getActivePageContext(): { summary: string; badge: string } {
  const hash = window.location.hash || "#/landing";
  const m = hash.match(/^#\/workbench\/([^/?]+)\/([^/?]+)/);
  if (m) {
    const [, projectId, part] = m;
    const step = part==="retell"?"remake":part;
    const p = store.get(projectId);
    const stepNames: Record<string, string> = {
      materials: "01 资料与设定（核验核心事实与人物背景）",
      insights: "02 知乎转译（时间轴体检、人物称谓一致与知乎语境语义规则）",
      review: "03 法规与礼节排查（目标地区法规、平台防限流敏感词、5维文化礼节）",
      remake: "04 海外翻拍（拆解剧情、比较原剧和翻拍、核对跨集影响与试读反馈）",
      content: p.scenario === "drama" ? "04 双语字幕成品工作台（目标语精译、排版预览与导出）" : "04 英文广告与海报工作台",
    };
    const lang = LANG_META[store.getTargetLang(p)];
    const market = MARKET_META[p.market];
    const plat = PLATFORM_META[p.platform ?? "general"];
    return {
      badge: `${stepNames[step]?.split("（")[0] ?? step} · ${market.short} · ${lang.short}`,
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
      badge: "项目进度看板",
      summary: "当前页面：项目进度看板（优先引导新建 AI短剧项目，也可新建产品广告海报，支持一次上传多份 .srt/.md/.txt 文件）。",
    };
  }
  return {
    badge: "产品概览页",
    summary: "当前页面：Zhihu Bridge 产品概览首页（点击「进入工作台」可开始四步本地化流程）。",
  };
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
                <span class="text-muted-foreground truncate">已附带图片（将连同问题一并解析）</span>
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
      if (!hasLiveLlm()) {
        throw new Error("当前未连接实时 AI 引擎，请检查本地 Codex CLI 或顶栏 AI 引擎配置。");
      }
      const ctx = getActivePageContext();
      const recentHistory = messages
        .slice(-6, -1)
        .map((m) => `${m.role === "user" ? "用户" : "助手"}: ${m.quote ? `[引用:${m.quote.slice(0, 80)}] ` : ""}${m.text}`)
        .join("\n");

      const systemPrompt = [
        "你是 Zhihu Bridge（短剧出海改编工作台，也支持产品广告与海报）内置的右下角 AI 小助手。",
        "你的三大核心职责：",
        "1) 平台流程指引：用简洁中文告诉创作者 01资料与设定 -> 02知乎转译(含时间轴体检/人物一致) -> 03法规与礼节排查(含一键最佳方案与平台防限流) -> 04双语字幕成品工作台 的操作要点。",
        "2) 进一步翻译与风格对比：当用户引用或贴出句子时，给出 2-3 种不同语气/平台风格的译法，并用中文讲清每一种之间的细微差别。",
        "3) 自由答疑与看图解答：结合用户附带的文字或截图，精准、简洁、友好地解答（回答控制在 220 字以内，条理分明，使用中文）。",
      ].join("\n");

      const userPrompt = [
        `【当前网页上下文】\n${ctx.summary}`,
        recentHistory ? `【最近对话】\n${recentHistory}` : "",
        quoteToSend ? `【用户在网页上划选引用的内容】\n${quoteToSend}` : "",
        `【用户本次提问】\n${userText}`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const reply = await callLlmChat(systemPrompt, userPrompt, 900, {
        task: "ai-assistant",
        imageDataUrl: imageToSend || undefined,
      });
      if (!reply) throw new Error("AI 小助手返回了空回复");
      messages.push({ role: "assistant", text: reply });
    } catch (err) {
      const errMsg = opts.onDevError?.("AI 小助手对话", err) || (err instanceof Error ? err.message : "请求失败");
      messages.push({
        role: "assistant",
        text: import.meta.env.DEV
          ? `请求失败（测试期诊断）：${errMsg}\n请检查后台日志 app/web/.codex-logs/ 后重试。`
          : "抱歉，AI 小助手暂时开小差了，请稍后重试。",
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

  // Keep context badge synced & dismiss any floating pill on navigation / HTMX swap
  window.addEventListener("hashchange", () => {
    hideSelPill();
    syncContextBadge();
  });
  document.body.addEventListener("htmx:afterSwap", () => {
    hideSelPill();
    syncAssistantButtons();
    syncContextBadge();
  });

  renderMessages();
}
