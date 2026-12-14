import "./landingDrama.css";
import film from "../drama/remake/films.json";
import { GATE, GATE_NAME, position } from "../drama/remake/project";
import { filmPath, leadsAt } from "../drama/remake/story";
import { icon } from "../ui/icons";
import { escapeHtml } from "./home";

// The red lines illustrate a literal translation. The green lines come from the finished US cut.
const examples = [
  [26, "If you want to join the Lin family, cut ties with her!", "把家族门槛改成父女二选一"],
  [22, "Take a family photo for us.", "让养母拍照，也把她排除在合影外"],
  [23, "After the photo, leave through the back door.", "压短逐客令，保留后门这条伏笔"],
  [37, "Just now, you told my mother to go out the back door.", "女儿复述刚才的羞辱"],
  [44, "Please take a photo of my daughter and me.", "谁是一家人，交给递手机的动作来回答"],
  [46, "Make sure my mother's name is in the picture too.", "让母亲和门楣上的名字一起入镜"],
] as const;

const lines = examples.map(([index, literal, note]) => {
  const { cn, us } = film.lines[index - 1];
  const source = leadsAt(index - 1)[0];
  return { index, zh: cn.zh, literal, localized: us.en, note,
    scene: `${filmPath}landing-us-${index}.webp`, source };
});
export const featured = lines[0];
export const filmLink = `hx-get="/hx/workbench/${GATE}/films" hx-target="#main-view" data-gate-line="${featured.index}"`;

export function renderDramaShowcase(): string {
  const first = featured;
  return `
  <section id="drama-showcase" class="zb-sc scroll-mt-28 px-3 pt-10 sm:px-5" aria-label="短剧出海放映厅示例">
    <div class="zb-sc-shell mx-auto max-w-6xl">
      <div class="zb-sc-head">
        <span class="zb-kicker zb-sc-kicker">${icon("sparkles", "size-3.5")}短剧出海放映厅</span>
        <h2 class="zb-sc-title">同一句台词，<span>直译</span>与<span class="ok">本地化</span>是两种命运</h2>
        <p class="zb-sc-sub">${GATE_NAME} · 第 8 集。父亲逼女儿和养母断亲。看美版怎样把「进林家」改成「做我女儿」，再看最后谁能站进全家福。</p>
      </div>

      <div class="zb-sc-grid">
        <div class="zb-sc-stage-wrap">
          <div class="zb-sc-phone" data-mode="literal">
            <div class="zb-sc-island" aria-hidden="true"></div>
            <div class="zb-sc-scenes">
              ${lines.map((l, i) => `<img src="${l.scene}" alt="" loading="${i ? "lazy" : "eager"}" decoding="async" class="${i === 0 ? "on" : ""}" data-i="${i}" />`).join("")}
            </div>
            <div class="zb-sc-vignette" aria-hidden="true"></div>
            <div class="zb-sc-badge" aria-live="polite">
              <span class="lit">${icon("alert", "size-3.5")}直译</span>
              <span class="loc">${icon("check", "size-3.5")}美版成片</span>
            </div>
            <div class="zb-sc-misread"><b>改编取舍　</b><span>${escapeHtml(first.note)}</span></div>
            <div class="zb-sc-subs">
              <p class="zb-sc-en lit">${escapeHtml(first.literal)}</p>
              <p class="zb-sc-en loc">${escapeHtml(first.localized)}</p>
              <p class="zb-sc-zh">${escapeHtml(first.zh)}</p>
            </div>
            <div class="zb-sc-progress" aria-hidden="true"><i></i></div>
          </div>
          <div class="zb-sc-toggle" role="radiogroup" aria-label="字幕显示">
            <button type="button" role="radio" aria-checked="true" data-sc-mode="auto">自动对照</button>
            <button type="button" role="radio" aria-checked="false" data-sc-mode="literal">只看直译</button>
            <button type="button" role="radio" aria-checked="false" data-sc-mode="localized">只看美版</button>
          </div>
        </div>

        <ol class="zb-sc-list">
          ${lines.map((l, i) => `
          <li>
            <button type="button" class="zb-sc-item ${i === 0 ? "on" : ""}" data-sc-pick="${i}">
              <span class="zb-sc-num">#${String(l.index).padStart(2, "0")}</span>
              <span class="zb-sc-body">
                <span class="zb-sc-term">「${escapeHtml(l.zh)}」</span>
                <span class="zb-sc-line"><s>${escapeHtml(l.literal)}</s><em>${escapeHtml(l.note)}</em></span>
                <span class="zb-sc-line ok">${escapeHtml(l.localized)}</span>
              </span>
            </button>
            ${l.source ? `<a class="zb-sc-cite" href="${escapeHtml(l.source.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(l.source.title)}">
              ${icon("book", "size-3")}<span>知乎延伸阅读 · ${escapeHtml(l.source.title)}</span>
            </a>` : ""}
          </li>`).join("")}
        </ol>
      </div>

      <div class="zb-sc-cta">
        <button type="button" ${filmLink} class="zb-banner-btn">
          <span>看中美成片 · 第 <b data-sc-current>${first.index}</b> 句</span>${icon("arrowRight", "size-4")}
        </button>
        <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML" class="zb-sc-ghost">
          上传我的 SRT，让 AI 通读
        </button>
      </div>
    </div>
  </section>`;
}

const LINE_MS = 5600;
const FLIP_MS = 2400;
let stopShowcase: (() => void) | undefined;

/** Drives the showcase while it is on screen; stops itself once the landing page is swapped out. */
export function installDramaShowcase(): void {
  // HTMX swaps synchronously. Set the destination cue before it mounts the player.
  document.addEventListener("click", event => {
    const cue = (event.target as Element).closest<HTMLElement>("[data-gate-line]")?.dataset.gateLine;
    if (cue) position(GATE, Number(cue));
  }, true);
  const start = () => {
    const root = document.getElementById("drama-showcase");
    if (root?.dataset.bound) return;
    stopShowcase?.();
    stopShowcase = undefined;
    if (!root) return;
    root.dataset.bound = "1";
    const open = root.querySelector<HTMLElement>("[data-gate-line]")!;
    const phone = root.querySelector<HTMLElement>(".zb-sc-phone")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0;
    let mode: "auto" | "literal" | "localized" = "auto";
    let visible = false;
    let flip = 0;
    let cycle = 0;

    const setText = (sel: string, text: string) => { const el = root.querySelector(sel); if (el) el.textContent = text; };
    const show = () => {
      const l = lines[current];
      open.dataset.gateLine = String(l.index);
      setText("[data-sc-current]", String(l.index));
      root.querySelectorAll<HTMLImageElement>(".zb-sc-scenes img").forEach((img) => img.classList.toggle("on", Number(img.dataset.i) === current));
      root.querySelectorAll<HTMLElement>("[data-sc-pick]").forEach((b) => b.classList.toggle("on", Number(b.dataset.scPick) === current));
      setText(".zb-sc-en.lit", l.literal);
      setText(".zb-sc-en.loc", l.localized);
      setText(".zb-sc-zh", l.zh);
      setText(".zb-sc-misread span", l.note);
      phone.dataset.mode = mode === "localized" ? "localized" : "literal";
      const bar = phone.querySelector<HTMLElement>(".zb-sc-progress i");
      if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
    };
    const pause = () => {
      window.clearTimeout(flip);
      window.clearTimeout(cycle);
    };
    const restartCycle = () => {
      pause();
      show();
      if (!visible || mode !== "auto") return;
      flip = window.setTimeout(() => { phone.dataset.mode = "localized"; }, FLIP_MS);
      if (!reduce) cycle = window.setTimeout(() => {
        current = (current + 1) % lines.length;
        restartCycle();
      }, LINE_MS);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) restartCycle();
      else pause();
    });
    stopShowcase = () => { pause(); observer.disconnect(); };

    root.addEventListener("click", (event) => {
      const target = event.target as HTMLElement;
      const pick = target.closest<HTMLElement>("[data-sc-pick]");
      const modeBtn = target.closest<HTMLElement>("[data-sc-mode]");
      if (pick) {
        current = Number(pick.dataset.scPick);
        restartCycle();
      } else if (modeBtn) {
        mode = modeBtn.dataset.scMode as typeof mode;
        root.querySelectorAll<HTMLElement>("[data-sc-mode]").forEach((b) => b.setAttribute("aria-checked", String(b === modeBtn)));
        phone.classList.toggle("paused", mode !== "auto");
        restartCycle();
      }
    });
    // Reduced motion: hold the literal line still; the user flips it with the toggle.
    if (reduce) {
      mode = "literal";
      root.querySelectorAll<HTMLElement>("[data-sc-mode]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.scMode === "literal")));
    }
    show();
    observer.observe(phone);
  };
  document.addEventListener("htmx:afterSettle", start);
  start();
}

export function renderDramaPhone(): string {
  return `
  <div class="zb-duo-phone">
    <button type="button" class="zb-duo-screen" ${filmLink} aria-label="播放中美成片第 26 句，父亲逼女儿做选择">
      <span class="zb-duo-device">
        <img src="${featured.scene}" alt="" width="540" height="960" loading="eager" decoding="async" />
        <span class="zb-duo-island" aria-hidden="true"></span>
        <span class="zb-duo-subs">
          <span class="zh">${escapeHtml(featured.zh)}</span>
          <s class="lit" lang="en">${escapeHtml(featured.literal).replace(", ", ",<br>")}</s>
          <span class="loc" lang="en">${escapeHtml(featured.localized).replace(" or ", "<br>or ")}</span>
        </span>
      </span>
      <span class="zb-duo-play"><svg viewBox="0 0 16 16" width="13" aria-hidden="true"><path d="M2 1.5v13l12-6.5Z" fill="currentColor"/></svg>看中美成片 <time datetime="PT1M59S">01:59</time></span>
    </button>
  </div>`;
}

export function renderHeroDuo(): string {
  return `
    <div class="zb-duo" aria-label="两条出海业务：AI 短剧字幕与产品广告海报">
      <figure class="zb-duo-poster">
        <img src="/assets/landing-poster-dingtalk.webp" alt="钉钉 DingTalk A1 AI 商业海报：Every Meeting, Captured. With Everyone's Consent." width="880" height="1100" loading="eager" decoding="async" />
        <figcaption><span class="zb-duo-tag">产品广告与海报</span><span class="zb-duo-note">「无感记录」→ With Everyone's Consent</span></figcaption>
      </figure>
      ${renderDramaPhone()}
    </div>`;
}

/** 「评委 3 分钟」: every step names what to click and what appears, each one a direct link. */
export function renderJudgePath(): string {
  const steps: { time: string; title: string; detail: string; attrs: string }[] = [
    { time: "30 秒", title: "放映厅里看一句台词怎么翻车", detail: "按播放，00:08 第 3 句出现红点；点开证据卡：原句 → 逐字直译 → 海外理解 → 本地化 → 知乎原帖。",
      attrs: `hx-get="/hx/workbench/heir-ep01/content" hx-target="#main-view" hx-swap="innerHTML"` },
    { time: "30 秒", title: "直译对照与一剧四市场", detail: "切到「直译对照」，风险句字幕闪红；打开「四市场对照」，英、阿、日、西四块屏同步播放。",
      attrs: `hx-get="/hx/workbench/heir-ep01/content" hx-target="#main-view" hx-swap="innerHTML"` },
    { time: "60 秒", title: "上传你自己的字幕", detail: "新建短剧项目，上传任意 .srt；约 30 秒后 AI 标出直译会翻车的台词，建议由你一键采用或逐条决定。",
      attrs: `hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"` },
    { time: "45 秒", title: "科技产品：推广初稿 × 官方原件逐句对账", detail: "钉钉 AI 录音卡首屏：「无感记录」照搬官方中文宣传语，在美国十余州违法；点「按此试改」看风险分实时下降。",
      attrs: `hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML"` },
    { time: "15 秒", title: "回知乎去", detail: "任一项目点「写回知乎」：匹配知乎上适合回答的问题，用本项目真实改写记录生成回答草稿，由你确认后发布。",
      attrs: `hx-get="/hx/workbench/heir-ep01/insights" hx-target="#main-view" hx-swap="innerHTML"` },
  ];
  return `
  <section id="judge-path" class="zb-jp scroll-mt-28 px-3 pt-10 sm:px-5" aria-label="评委 3 分钟体验路径">
    <div class="mx-auto max-w-6xl">
      <div class="zb-jp-head"><span class="zb-kicker text-primary">3 分钟看懂</span><h2>免登录，五步走完两条业务和知乎闭环</h2></div>
      <ol class="zb-jp-list">
        ${steps.map((s, i) => `<li><button type="button" class="zb-jp-step" ${s.attrs}>
          <span class="zb-jp-num">${i + 1}</span>
          <span class="zb-jp-body"><span class="zb-jp-title">${s.title}<em>${s.time}</em></span><span class="zb-jp-detail">${s.detail}</span></span>
        </button></li>`).join("")}
      </ol>
    </div>
  </section>`;
}
