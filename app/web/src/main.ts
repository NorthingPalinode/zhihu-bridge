import "./styles.css";
import htmx from "htmx.org";
import { callLlmChat, hasLiveLlm, searchZhihuInternal } from "./engine/llm";
import { localTranslateLine, type UploadedFilePayload } from "./engine/parser";
import { installHtmxMockAdapter } from "./mock/htmxAdapter";
import { MARKET_META, store, type ReviewTab, type StepKey } from "./mock/store";
import { runWithAiTransition } from "./ui/aiLoader";

declare global {
  interface Window {
    htmx: typeof htmx;
    zbToast: (msg: string) => void;
    zbDownloadText: (filename: string, content: string) => void;
    zbDownloadPosterPng: (filename: string, svgHtml: string) => void;
    zbReadUploadFiles: (input: HTMLInputElement) => Promise<void>;
    zbAppendProjectFiles: (projectId: string, input: HTMLInputElement) => Promise<void>;
    zbAdvanceStep: (projectId: string, nextStep: StepKey) => Promise<void>;
    zbRescanWithAi: (projectId: string, reviewTab: ReviewTab) => Promise<void>;
    zbAiRewriteProduct: (projectId: string) => Promise<void>;
    zbAiTranslateDrama: (projectId: string) => Promise<void>;
  }
}

window.htmx = htmx;

let toastTimer: number | undefined;

function showToast(msg: string): void {
  const root = document.getElementById("toast-root");
  if (!root) return;
  if (toastTimer) window.clearTimeout(toastTimer);
  root.innerHTML = "";

  const el = document.createElement("div");
  el.className =
    "pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-md transition-opacity duration-200";
  el.innerHTML = `<span class="size-1.5 rounded-full bg-primary shrink-0"></span><span></span>`;
  const textNode = el.querySelector("span:last-child");
  if (textNode) textNode.textContent = msg;
  root.appendChild(el);

  toastTimer = window.setTimeout(() => {
    el.style.opacity = "0";
    window.setTimeout(() => {
      if (root.contains(el)) el.remove();
    }, 200);
  }, 2200);
}

window.zbToast = showToast;

window.zbDownloadText = (filename: string, content: string) => {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`已下载 ${filename}`);
};

// Real client-side SVG -> PNG export via Canvas
window.zbDownloadPosterPng = (filename: string, svgHtml: string) => {
  const cleanSvg = svgHtml.trim();
  if (!cleanSvg.startsWith("<svg")) {
    showToast("海报尚未就绪");
    return;
  }
  const blob = new Blob([cleanSvg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 720;
    canvas.height = img.naturalHeight || 900;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((pngBlob) => {
        if (pngBlob) {
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pngUrl;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(pngUrl);
          showToast(`已导出高清海报 ${filename}`);
        }
      }, "image/png");
    }
    URL.revokeObjectURL(url);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    showToast("PNG 渲染失败，请改用 SVG 下载");
  };
  img.src = url;
};

async function readFilesAsPayloads(fileList: FileList): Promise<UploadedFilePayload[]> {
  const arr = Array.from(fileList);
  return Promise.all(
    arr.map(
      (file) =>
        new Promise<UploadedFilePayload>((resolve) => {
          const reader = new FileReader();
          const ext = (file.name.split(".").pop() ?? "TXT").toUpperCase();
          const sizeStr = file.size >= 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${file.size} B`;
          reader.onload = () => {
            resolve({
              name: file.name,
              size: sizeStr,
              type: ext,
              content: typeof reader.result === "string" ? reader.result.slice(0, 12000) : "",
            });
          };
          reader.onerror = () => resolve({ name: file.name, size: sizeStr, type: ext, content: "" });
          reader.readAsText(file, "utf-8");
        })
    )
  );
}

// Multi-file FileReader for New Project modal (supports selecting multiple files or appending)
window.zbReadUploadFiles = async (input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const newFiles = await readFilesAsPayloads(input.files);
  const hidden = document.getElementById("proj-files-json") as HTMLInputElement | null;
  const listEl = document.getElementById("proj-file-list");
  const label = document.getElementById("proj-file-label");
  const textarea = document.getElementById("proj-text") as HTMLTextAreaElement | null;

  let existing: UploadedFilePayload[] = [];
  try {
    existing = JSON.parse(hidden?.value || "[]");
  } catch {
    existing = [];
  }
  const merged = [...existing, ...newFiles];
  if (hidden) hidden.value = JSON.stringify(merged);
  if (label) label.textContent = `已选择 ${merged.length} 份文件（可继续点击追加）`;
  if (listEl) {
    listEl.innerHTML = merged
      .map(
        (f) =>
          `<span class="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">${f.name} (${f.size})</span>`
      )
      .join("");
  }
  if (textarea) {
    const joined = merged.map((f) => f.content).filter(Boolean).join("\n\n");
    if (joined) textarea.value = joined.slice(0, 10000);
  }
  input.value = "";
  showToast(`已读取 ${newFiles.length} 份文件（共 ${merged.length} 份）`);
};

// Append additional files directly inside Step 1 Materials
window.zbAppendProjectFiles = async (projectId: string, input: HTMLInputElement) => {
  if (!input.files || input.files.length === 0) return;
  const files = await readFilesAsPayloads(input.files);
  store.appendSources(projectId, files);
  input.value = "";
  htmx.ajax("get", `/hx/workbench/${projectId}/materials`, { target: "#main-view", swap: "innerHTML" });
  showToast(`已追加 ${files.length} 份素材并提取新事实`);
};

// Smooth AI Step Progression (with optional lightweight Gemini/OpenAI call)
window.zbAdvanceStep = async (projectId: string, nextStep: StepKey) => {
  const p = store.get(projectId);
  const stageMap: Record<StepKey, { title: string; stages: string[] }> = {
    materials: {
      title: "正在整理项目素材与事实…",
      stages: ["读取已上传文件", "提取结构化核心设定", "准备核验清单"],
    },
    insights: {
      title: "正在分析知乎跨文化语境…",
      stages: ["汇总已核验事实与原始素材", "匹配知乎高赞海外踩坑经验", "生成本地化转译策略"],
    },
    content: {
      title: p.scenario === "drama" ? "正在生成海外双语 SRT 字幕…" : "正在生成英文广告文案与海报…",
      stages:
        p.scenario === "drama"
          ? ["应用启用中的知乎语境规则", "优化海外台词节奏与 CPS 语速", "装配双语时间轴字幕"]
          : ["融合已确认事实与转译规则", "撰写目标市场英文广告文案", "实时渲染高清宣传海报"],
    },
    review: {
      title: `正在执行 ${MARKET_META[p.market].short} 双引擎合规排查…`,
      stages: [`加载 ${MARKET_META[p.market].short} 当地广告法条款`, "执行 5 维礼节与风俗禁忌扫描", "生成可一键应用的改写方案"],
    },
  };

  const cfg = stageMap[nextStep];
  let aiNote = "";

  await runWithAiTransition(cfg.title, cfg.stages, async () => {
    if (nextStep === "insights") {
      const hits = await searchZhihuInternal(`${p.name} ${MARKET_META[p.market].short} 出海 翻译 避坑`);
      const topHit = hits[0];
      if (hasLiveLlm()) {
        try {
          const reply = await callLlmChat(
            `Give 1 concise cultural localization tip in JSON {"term":"...","localized":"...","reason":"..."} (Chinese reason <= 25 chars) for ${MARKET_META[p.market].label}.`,
            `Project: ${p.name}, Facts: ${p.facts.map((f) => f.value).join("; ").slice(0, 240)}`,
            160
          );
          if (reply) {
            const parsed = JSON.parse(reply.match(/\{[\s\S]*\}/)?.[0] ?? reply) as {
              term?: string;
              localized?: string;
              reason?: string;
            };
            if (parsed.term && parsed.localized) {
              store.addInsight(
                projectId,
                parsed.term,
                parsed.term,
                parsed.localized,
                parsed.reason ?? "实时 AI 语境洞察",
                topHit?.title ?? "知乎跨文化转译讨论",
                topHit?.url
              );
              aiNote = "（已调用 Codex + 知乎站内检索）";
            }
          }
        } catch {
          // fallback
        }
      }
      if (topHit) {
        for (const ins of p.insights) {
          if (!ins.zhihuUrl) ins.zhihuUrl = topHit.url;
        }
        store.save();
      }
    } else if (nextStep === "review") {
      store.rescanProject(projectId);
      const hits = await searchZhihuInternal(`${p.name} ${MARKET_META[p.market].short} 广告法 合规 风俗 避坑`);
      if (hits[0]) {
        store.attachZhihuToFindings(projectId, hits[0].title, hits[0].url);
        aiNote = "（已配合知乎站内检索标注高风险依据）";
      }
    } else if (nextStep === "content" && p.scenario === "product" && p.productCopy && hasLiveLlm()) {
      try {
        const reply = await callLlmChat(
          `Return ONLY JSON {"headline":"...","cta":"..."} for ${MARKET_META[p.market].label}. Keep headline concise (<55 chars).`,
          `Refine compliant headline for ${p.name}: ${p.productCopy.headline}`,
          140
        );
        if (reply) {
          const parsed = JSON.parse(reply.match(/\{[\s\S]*\}/)?.[0] ?? reply) as { headline?: string; cta?: string };
          if (parsed.headline) {
            store.updateProductCopy(projectId, {
              headline: parsed.headline,
              cta: parsed.cta || p.productCopy.cta,
            });
            aiNote = "（已由 Codex Agent 生成最终合规标题）";
          }
        }
      } catch {
        // fallback
      }
    }
    store.unlockStep(projectId, nextStep);
  });

  htmx.ajax("get", `/hx/workbench/${projectId}/${nextStep}`, { target: "#main-view", swap: "innerHTML" });
  showToast(`已进入下一步${aiNote}`);
};

window.zbRescanWithAi = async (projectId: string, reviewTab: ReviewTab) => {
  const p = store.get(projectId);
  await runWithAiTransition(
    `正在按 ${MARKET_META[p.market].short} 规则重新扫描…`,
    ["读取当前最新文案与字幕", "校验当地广告法条款红线", "更新 5 维礼节习俗排查清单"],
    async () => {
      store.rescanProject(projectId);
    }
  );
  htmx.ajax("get", `/hx/workbench/${projectId}/review?tab=${reviewTab}`, { target: "#main-view", swap: "innerHTML" });
  showToast("已完成最新内容合规与礼节扫描");
};

// Live LLM or Local Engine Rewrite for Product Copy
window.zbAiRewriteProduct = async (projectId: string) => {
  const p = store.get(projectId);
  if (!p.productCopy) return;
  let usedLive = false;

  await runWithAiTransition(
    "正在润色英文广告与海报文案…",
    ["读取已核验产品事实", "优化英文表达节奏与转化力", "重绘宣传海报预览"],
    async () => {
      if (hasLiveLlm()) {
        try {
          const reply = await callLlmChat(
            `You are a senior cross-border copywriter for ${MARKET_META[p.market].label}. Return ONLY valid JSON with keys: headline, subheadline, cta.`,
            `Polish this product ad copy so it complies with ${MARKET_META[p.market].lawFramework}:\nHeadline: ${p.productCopy!.headline}\nSubheadline: ${p.productCopy!.subheadline}\nCTA: ${p.productCopy!.cta}`,
            240
          );
          if (reply) {
            const parsed = JSON.parse(reply.match(/\{[\s\S]*\}/)?.[0] ?? reply) as {
              headline?: string;
              subheadline?: string;
              cta?: string;
            };
            store.updateProductCopy(projectId, {
              headline: parsed.headline || p.productCopy!.headline,
              subheadline: parsed.subheadline || p.productCopy!.subheadline,
              cta: parsed.cta || p.productCopy!.cta,
            });
            usedLive = true;
            return;
          }
        } catch {
          // fallback below
        }
      }
      store.updateProductCopy(projectId, {
        headline: localTranslateLine(p.productCopy!.headline),
        subheadline: localTranslateLine(p.productCopy!.subheadline),
      });
    }
  );

  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
  showToast(usedLive ? "实时 AI 润色完成并已刷新海报" : "已由本地规则引擎优化文案（可在顶栏「API 配置」接入 Gemini）");
};

// Live LLM or Local Engine Translation for Short Drama Subtitles
window.zbAiTranslateDrama = async (projectId: string) => {
  const p = store.get(projectId);
  if (!p.dramaCues || p.dramaCues.length === 0) return;
  let usedLive = false;

  await runWithAiTransition(
    "正在重译 AI 短剧双语字幕…",
    ["解析角色语气与情绪冲突", "按海外观众习惯重构台词", "校验每条字幕 CPS 阅读速率"],
    async () => {
      if (hasLiveLlm()) {
        try {
          const lines = p.dramaCues!.map((c) => `${c.index}. ${c.zh}`).join("\n");
          const reply = await callLlmChat(
            `You are a top short-drama subtitle localizer for ${MARKET_META[p.market].label}. Keep each subtitle punchy (<45 chars). Return one translated English line per input line without numbering.`,
            lines,
            320
          );
          if (reply) {
            const translated = reply
              .split("\n")
              .map((l) => l.replace(/^\d+[\.\)]\s*/, "").trim())
              .filter(Boolean);
            p.dramaCues!.forEach((c, idx) => {
              if (translated[idx]) {
                c.en = translated[idx];
                c.note = "已由实时 AI 重译";
              }
            });
            store.save();
            usedLive = true;
            return;
          }
        } catch {
          // fallback below
        }
      }
      p.dramaCues!.forEach((c) => {
        c.en = localTranslateLine(c.zh);
        c.note = "已由本地语境规则重译";
      });
      store.save();
    }
  );

  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
  showToast(usedLive ? "实时 AI 字幕重译完成" : "已由本地规则引擎重译字幕（可在顶栏「API 配置」接入 Gemini）");
};

function updateNavActive(hxUrl: string): void {
  const path = new URL(hxUrl, window.location.origin).pathname;
  const activeKey = path.startsWith("/hx/workbench/")
    ? "workbench"
    : path.startsWith("/hx/projects")
      ? "projects"
      : "landing";
  document.querySelectorAll<HTMLElement>("[data-nav-key]").forEach((el) => {
    el.dataset.active = String(el.dataset.navKey === activeKey);
  });
  document.querySelectorAll<HTMLElement>("[data-mobile-nav-key]").forEach((el) => {
    el.setAttribute("data-variant", el.dataset.mobileNavKey === activeKey ? "secondary" : "ghost");
  });
}

function hashToHxUrl(hash: string): string {
  const clean = hash.replace(/^#\/?/, "");
  if (clean.startsWith("workbench/")) return `/hx/${clean}`;
  if (clean.startsWith("projects")) return "/hx/projects";
  return "/hx/landing";
}

function hxUrlToHash(hxUrl: string): string | null {
  const path = new URL(hxUrl, window.location.origin).pathname;
  if (path === "/hx/landing" || path === "/hx/home") return "#/landing";
  if (path === "/hx/projects") return "#/projects";
  const m = path.match(/^\/hx\/(workbench\/[^/]+\/[^/]+)$/);
  if (m) return `#/${m[1]}`;
  return null;
}

let suppressHashChange = false;

installHtmxMockAdapter({
  onToast: showToast,
  onCloseModal: () => {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot) modalRoot.innerHTML = "";
  },
  onNavigate: (hxUrl: string) => {
    const nextHash = hxUrlToHash(hxUrl);
    if (nextHash) {
      updateNavActive(hxUrl);
      if (window.location.hash !== nextHash) {
        suppressHashChange = true;
        window.location.hash = nextHash;
        queueMicrotask(() => {
          suppressHashChange = false;
        });
      }
    }
  },
});

window.addEventListener("hashchange", () => {
  if (suppressHashChange) return;
  const url = hashToHxUrl(window.location.hash);
  updateNavActive(url);
  htmx.ajax("get", url, { target: "#main-view", swap: "innerHTML" });
});

// Theme Toggle
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const isDark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("zb-theme", isDark ? "dark" : "light");
  } catch {
    // ignore
  }
});

// Mobile Nav Toggle
const mobileBtn = document.getElementById("mobile-menu-toggle");
const mobileNav = document.getElementById("mobile-nav");
mobileBtn?.addEventListener("click", () => {
  if (!mobileNav) return;
  const open = !mobileNav.classList.toggle("hidden");
  mobileBtn.setAttribute("aria-expanded", String(open));
});
mobileNav?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).closest("[data-close-mobile-nav]")) {
    mobileNav.classList.add("hidden");
    mobileBtn?.setAttribute("aria-expanded", "false");
  }
});

// Close modal on Escape or backdrop click
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot && modalRoot.innerHTML) modalRoot.innerHTML = "";
  }
});
document.getElementById("modal-root")?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).hasAttribute("data-modal-backdrop")) {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot) modalRoot.innerHTML = "";
  }
});

// Continuous 2-Act Liu Kanshan Hero Animation + Smooth 60fps Mouse-Tracking 3D Parallax
const HERO_STORY_SEQUENCE: { act: "left" | "center" | "right"; duration: number }[] = [
  { act: "left", duration: 3400 },
  { act: "center", duration: 850 },
  { act: "right", duration: 3400 },
  { act: "center", duration: 850 },
];

let storyStep = 0;
let heroPointerActive = false;
let targetNx = 0;
let targetNy = 0;
let curNx = 0;
let curNy = 0;

function setHeroAct(act: "left" | "center" | "right"): void {
  const stage = document.getElementById("hero-story-stage");
  if (!stage || stage.dataset.heroAct === act) return;
  stage.dataset.heroAct = act;
  const fLeft = document.getElementById("kanshan-f-left");
  const fCenter = document.getElementById("kanshan-f-center");
  const fRight = document.getElementById("kanshan-f-right");
  const ripple = document.getElementById("hero-tap-ripple");

  if (fLeft) fLeft.style.opacity = act === "left" ? "1" : "0";
  if (fCenter) fCenter.style.opacity = act === "center" ? "1" : "0";
  if (fRight) fRight.style.opacity = act === "right" ? "1" : "0";
  if (ripple) ripple.style.display = act === "left" ? "block" : "none";
}

function tickHeroStory(): void {
  const cur = HERO_STORY_SEQUENCE[storyStep % HERO_STORY_SEQUENCE.length];
  if (!heroPointerActive && document.getElementById("hero-story-stage")) {
    setHeroAct(cur.act);
  }
  storyStep = (storyStep + 1) % HERO_STORY_SEQUENCE.length;
  window.setTimeout(tickHeroStory, cur.duration);
}

window.setTimeout(tickHeroStory, 300);

// Delegated mouse-tracking on the Hero zone: smooth 3D tilt + gaze-following Liu Kanshan + curved grid shutter wave
function updateHeroGridForPointer(clientX: number | null, clientY: number | null): void {
  const svg = document.getElementById("hero-curved-grid");
  if (!svg) return;
  const tiles = svg.querySelectorAll<SVGPathElement>(".zb-grid-tile");
  if (!tiles.length) return;

  if (clientX === null || clientY === null) {
    tiles.forEach((tile) => {
      tile.classList.remove("is-lit");
      if (tile.dataset.outer === "1" && tile.dataset.ambient !== "1") {
        tile.classList.remove("is-open");
      }
    });
    return;
  }

  const rect = svg.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const svgX = ((clientX - rect.left) / rect.width) * 1350;
  const svgY = ((clientY - rect.top) / rect.height) * 560;

  tiles.forEach((tile) => {
    const cx = Number(tile.dataset.cx || 675);
    const cy = Number(tile.dataset.cy || 260);
    const dist = Math.hypot(svgX - cx, svgY - cy);

    if (dist < 135) {
      tile.classList.add("is-lit");
      tile.classList.remove("is-open");
    } else if (dist < 270 || tile.dataset.outer === "1") {
      tile.classList.remove("is-lit");
      tile.classList.add("is-open");
    } else if (tile.dataset.ambient !== "1") {
      tile.classList.remove("is-lit", "is-open");
    }
  });
}

// Ambient staggered tile-shutter ripple (exact tars.pro-inspired living grid motion)
function tickAmbientGridTiles(): void {
  const svg = document.getElementById("hero-curved-grid");
  if (svg) {
    const tiles = Array.from(svg.querySelectorAll<SVGPathElement>(".zb-grid-tile"));
    if (tiles.length > 0) {
      // Pick 6–8 tiles to gently open/breathe with staggered random delays
      const openCount = 7;
      const chosen = new Set<number>();
      while (chosen.size < Math.min(openCount, tiles.length)) {
        chosen.add(Math.floor(Math.random() * tiles.length));
      }
      tiles.forEach((tile, idx) => {
        const shouldOpen = chosen.has(idx);
        const delay = Math.floor(Math.random() * 480);
        window.setTimeout(() => {
          tile.dataset.ambient = shouldOpen ? "1" : "0";
          if (!heroPointerActive) {
            if (shouldOpen) {
              tile.classList.add(idx % 3 === 0 ? "is-lit" : "is-open");
              if (idx % 3 === 0) tile.classList.remove("is-open");
              else tile.classList.remove("is-lit");
            } else {
              tile.classList.remove("is-open", "is-lit");
            }
          }
        }, delay);
      });
    }
  }
  window.setTimeout(tickAmbientGridTiles, 1650);
}
window.setTimeout(tickAmbientGridTiles, 260);

window.addEventListener("pointermove", (e) => {
  const zone = document.getElementById("hero-interactive-zone");
  if (!zone) {
    heroPointerActive = false;
    return;
  }
  const rect = zone.getBoundingClientRect();
  const inside =
    e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
  if (!inside) {
    if (heroPointerActive) updateHeroGridForPointer(null, null);
    heroPointerActive = false;
    targetNx = 0;
    targetNy = 0;
    return;
  }
  heroPointerActive = true;
  targetNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
  targetNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

  if (targetNx < -0.22) setHeroAct("left");
  else if (targetNx > 0.22) setHeroAct("right");
  else setHeroAct("center");

  updateHeroGridForPointer(e.clientX, e.clientY);
});

function animateHeroParallax(): void {
  curNx += (targetNx - curNx) * 0.12;
  curNy += (targetNy - curNy) * 0.12;

  const rig = document.getElementById("hero-3d-rig");
  if (rig) {
    const rotY = +(curNx * 16).toFixed(2);
    const rotX = +(-curNy * 10).toFixed(2);
    const tx = +(curNx * 16).toFixed(2);
    const ty = +(curNy * 9).toFixed(2);
    rig.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg)`;

    const leftProp = document.getElementById("hero-prop-left");
    const rightProp = document.getElementById("hero-prop-right");
    if (leftProp) leftProp.style.transform = `translate3d(${(curNx * 6).toFixed(1)}px, calc(-50% + ${(curNy * 5).toFixed(1)}px), 24px)`;
    if (rightProp) rightProp.style.transform = `translate3d(${(curNx * 6).toFixed(1)}px, calc(-50% + ${(curNy * 5).toFixed(1)}px), 24px)`;
  }
  window.requestAnimationFrame(animateHeroParallax);
}
window.requestAnimationFrame(animateHeroParallax);

const initialUrl = hashToHxUrl(window.location.hash);
updateNavActive(initialUrl);
htmx.ajax("get", initialUrl, { target: "#main-view", swap: "innerHTML" });
