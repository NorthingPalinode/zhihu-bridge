import "./landingDrama.css";
import { HEIR_CUES, HEIR_CULTURAL, HEIR_INSIGHTS, HEIR_SCENES } from "../drama/demoHeir";
import { icon } from "../ui/icons";
import { escapeHtml } from "./home";

/**
 * Landing showcase for the short-drama module: one phone that keeps replaying the same line twice —
 * first as a word-for-word translation (what overseas viewers would misread), then as the localized line —
 * next to the Zhihu evidence for each fix. Everything comes from the built-in 34-line demo episode.
 */

interface ShowcaseLine {
  index: number;
  term: string;
  zh: string;
  literal: string;
  termLiteral: string;
  misread: string;
  localized: string;
  reason: string;
  zhihuTitle: string;
  zhihuUrl: string;
  scene: string;
}

const PICKS = [3, 2, 5, 6, 13, 21];

function showcaseLines(): ShowcaseLine[] {
  return PICKS.map((index) => {
    const cue = HEIR_CUES[index - 1];
    const insight = HEIR_INSIGHTS.find((i) => i.sourceQuote === cue.zh);
    const finding = HEIR_CULTURAL.find((f) => f.location.endsWith(`#${String(index).padStart(2, "0")}`));
    const start = Number(cue.timecode.slice(6, 8)) + Number(cue.timecode.slice(3, 5)) * 60;
    const scene = HEIR_SCENES.find((s) => start >= s.startSec && start < s.endSec) ?? HEIR_SCENES[0];
    return {
      index,
      term: insight?.term ?? "跪下磕头",
      zh: cue.zh,
      literal: cue.literal ?? insight?.literal ?? "",
      termLiteral: insight?.literal ?? "kneel down and kowtow",
      misread: insight?.misread ?? "若删去下跪动作，下一句的反问需要一起改",
      localized: cue.en,
      reason: insight?.reason ?? finding?.reason ?? "",
      zhihuTitle: insight?.zhihuTitle ?? finding?.zhihuCite ?? "",
      zhihuUrl: insight?.zhihuUrl ?? finding?.zhihuUrl ?? "",
      scene: scene.src,
    };
  });
}

export function renderDramaShowcase(): string {
  const lines = showcaseLines();
  const first = lines[0];
  return `
  <section id="drama-showcase" class="zb-sc scroll-mt-28 px-3 pt-10 sm:px-5" aria-label="短剧出海放映厅示例">
    <div class="zb-sc-shell mx-auto max-w-6xl">
      <div class="zb-sc-head">
        <span class="zb-kicker zb-sc-kicker">${icon("sparkles", "size-3.5")}短剧出海放映厅</span>
        <h2 class="zb-sc-title">一句台词，<span>直译示意</span>与<span class="ok">改编稿</span>差在哪？</h2>
        <p class="zb-sc-sub">《豪门真千金归来》是 34 句原创示例。点选下方六处台词，比较预置版本，再打开对应的知乎讨论。原帖标题提供线索，具体改法需要编审核对。</p>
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
              <span class="loc">${icon("check", "size-3.5")}已本地化</span>
            </div>
            <div class="zb-sc-misread"><b>可能误读</b>　<span>${escapeHtml(first.misread)}</span></div>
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
            <button type="button" role="radio" aria-checked="false" data-sc-mode="localized">只看本地化</button>
          </div>
        </div>

        <ol class="zb-sc-list">
          ${lines.map((l, i) => `
          <li>
            <button type="button" class="zb-sc-item ${i === 0 ? "on" : ""}" data-sc-pick="${i}">
              <span class="zb-sc-num">#${String(l.index).padStart(2, "0")}</span>
              <span class="zb-sc-body">
                <span class="zb-sc-term">「${escapeHtml(l.term)}」</span>
                <span class="zb-sc-line"><s>${escapeHtml(l.termLiteral)}</s><em>${escapeHtml(l.misread)}</em></span>
                <span class="zb-sc-line ok">${escapeHtml(l.localized)}</span>
              </span>
            </button>
            <a class="zb-sc-cite" href="${escapeHtml(l.zhihuUrl)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(l.zhihuTitle)}">
              ${icon("book", "size-3")}<span>知乎线索 · ${escapeHtml(l.zhihuTitle)}</span>
            </a>
          </li>`).join("")}
        </ol>
      </div>

      <div class="zb-sc-cta">
        <button type="button" data-sc-entry class="zb-banner-btn">
          <span>在工作台继续审这句</span>${icon("arrowRight", "size-4")}
        </button>
        <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML" class="zb-sc-ghost">
          上传我的 SRT
        </button>
      </div>
    </div>
    <script type="application/json" id="drama-showcase-data">${JSON.stringify(lines).replace(/</g, "\\u003c")}</script>
  </section>`;
}

const LINE_MS = 5600;
const FLIP_MS = 2400;
let timer = 0;

/** Drives the showcase while it is on screen; stops itself once the landing page is swapped out. */
export function installDramaShowcase(): void {
  const start = () => {
    const root = document.getElementById("drama-showcase");
    if (!root || root.dataset.bound) return;
    window.clearTimeout(timer);
    root.dataset.bound = "1";
    const data = JSON.parse(document.getElementById("drama-showcase-data")?.textContent || "[]") as ShowcaseLine[];
    const phone = root.querySelector<HTMLElement>(".zb-sc-phone")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0;
    let mode: "auto" | "literal" | "localized" = "auto";
    let flipAt = 0;

    const setText = (sel: string, text: string) => { const el = root.querySelector(sel); if (el) el.textContent = text; };
    const show = (i: number) => {
      current = (i + data.length) % data.length;
      const l = data[current];
      root.querySelectorAll<HTMLImageElement>(".zb-sc-scenes img").forEach((img) => img.classList.toggle("on", Number(img.dataset.i) === current));
      root.querySelectorAll<HTMLElement>("[data-sc-pick]").forEach((b) => {
        const on = Number(b.dataset.scPick) === current;
        b.classList.toggle("on",on); b.setAttribute("aria-pressed", String(on));
      });
      setText("[data-sc-entry] span", "继续审第 "+String(l.index).padStart(2,"0")+" 句");
      setText(".zb-sc-en.lit", l.literal);
      setText(".zb-sc-en.loc", l.localized);
      setText(".zb-sc-zh", l.zh);
      setText(".zb-sc-misread span", l.misread);
      phone.dataset.mode = mode === "localized" ? "localized" : "literal";
      const bar = phone.querySelector<HTMLElement>(".zb-sc-progress i");
      if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
      flipAt = performance.now() + FLIP_MS;
    };
    const tick = () => {
      if (!root.isConnected) return;
      if (mode === "auto" && phone.dataset.mode === "literal" && performance.now() >= flipAt) phone.dataset.mode = "localized";
      timer = window.setTimeout(tick, 200);
    };
    let cycle = 0;
    /** One scheduler for start and for clicks; it stops itself once the landing page is swapped out. */
    const restartCycle = () => {
      window.clearInterval(cycle);
      if (reduce || mode !== "auto") return;
      cycle = window.setInterval(() => {
        if (!root.isConnected) { window.clearInterval(cycle); return; }
        show(current + 1);
      }, LINE_MS);
    };

    root.addEventListener("click", (event) => {
      const target = event.target as HTMLElement;
      if (target.closest("[data-sc-entry]")) {
        void window.htmx.ajax("get","/hx/workbench/heir-ep01/content?cue="+data[current].index,{target:"#main-view",swap:"innerHTML"});
        return;
      }
      const pick = target.closest<HTMLElement>("[data-sc-pick]");
      const modeBtn = target.closest<HTMLElement>("[data-sc-mode]");
      if (pick) {
        show(Number(pick.dataset.scPick));
        restartCycle();
      } else if (modeBtn) {
        mode = modeBtn.dataset.scMode as typeof mode;
        root.querySelectorAll<HTMLElement>("[data-sc-mode]").forEach((b) => b.setAttribute("aria-checked", String(b === modeBtn)));
        phone.dataset.mode = mode === "localized" ? "localized" : mode === "literal" ? "literal" : phone.dataset.mode!;
        phone.classList.toggle("paused", mode !== "auto");
        restartCycle();
      }
    });
    // Reduced motion: hold the literal line still; the user flips it with the toggle.
    if (reduce) {
      mode = "literal";
      root.querySelectorAll<HTMLElement>("[data-sc-mode]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.scMode === "literal")));
    }
    show(0);
    tick();
    restartCycle();
  };
  document.addEventListener("htmx:afterSettle", start);
  start();
}

/**
 * Hero visual: both product lines side by side at first glance — a playing short-drama phone
 * (literal line struck out, then the localized line) and a verified product poster.
 */
export function renderHeroDuo(): string {
  return `
    <div class="zb-duo" aria-label="两条出海业务：AI短剧与产品广告海报">
      <figure class="zb-duo-poster">
        <img src="/assets/landing-poster-dingtalk.webp" alt="钉钉 DingTalk A1 AI 商业海报：Every Meeting, Captured. With Everyone's Consent." width="880" height="1100" loading="eager" decoding="async" />
        <figcaption><span class="zb-duo-tag">产品广告与海报</span><span class="zb-duo-note">原件标注 45 小时续航</span></figcaption>
      </figure>
      <figure class="zb-duo-phone">
        <div class="zb-duo-screen">
          <img src="/assets/drama/remake/films/us.webp" alt="《豪门认亲：别动我保洁养母》美式版母女合影" width="720" height="1280" loading="eager" decoding="async" />
          <div class="zb-duo-island" aria-hidden="true"></div>
          <div class="zb-duo-subs" aria-hidden="true">
            <p lang="en">She gave me a home.</p>
            <p class="zh">她给了我一个家。</p>
          </div>
        </div>
        <figcaption><span class="zb-duo-tag">海外翻拍</span><span class="zb-duo-note">《豪门认亲：别动我保洁养母》美式版</span></figcaption>
      </figure>
    </div>`;
}

/** 「评委 3 分钟」: every step names what to click and what appears, each one a direct link. */
export function renderJudgePath(): string {
  const steps: { time: string; title: string; detail: string; attrs: string }[] = [
    { time: "45 秒", title: "中美两版成片，删掉「后门」会怎样？", detail: "点「试改第 23 句」，演练删掉后门，连播 12 秒，再比较原片译制和海外翻拍。",
      attrs: `hx-get="/hx/workbench/heir-gate/films" hx-target="#main-view" hx-swap="innerHTML"` },
    { time: "45 秒", title: "问知乎直答，核对片尾付费墙", detail: "在「知乎依据」查原帖。点「片尾核对」，把前 3 集免费改为前 2 集，看哪条承诺拦住交付。",
      attrs: `hx-get="/hx/workbench/heir-gate/remake" hx-target="#main-view" hx-swap="innerHTML"` },
    { time: "25 秒", title: "导出审阅稿，写知乎复盘", detail: "导出 46 句审阅稿。点「写知乎复盘」，核对反例、分歧和适用边界，再选择知乎问题。",
      attrs: `hx-get="/hx/workbench/heir-gate/remake" hx-target="#main-view" hx-swap="innerHTML"` },
    { time: "35 秒", title: "钉钉录音卡能录 100h 还是 45h？", detail: "把核对承诺的方法用到硬件广告。对照模拟初稿与产品资料，定位续航数字冲突。",
      attrs: `hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML"` },
    { time: "30 秒", title: "上传自己的剧本", detail: "导入获准使用的 SRT，在海外翻拍中提取全剧因果链，核对伏笔和反转。",
      attrs: `hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"` },
  ];
  return `
  <section id="judge-path" class="zb-jp scroll-mt-28 px-3 pt-10 sm:px-5" aria-label="评委 3 分钟体验路径">
    <div class="mx-auto max-w-6xl">
      <div class="zb-jp-head"><span class="zb-kicker text-primary">3 分钟看懂</span><h2>从一场反击开始，走一遍交付流程</h2></div>
      <ol class="zb-jp-list">
        ${steps.map((s, i) => `<li><button type="button" class="zb-jp-step" ${s.attrs}>
          <span class="zb-jp-num">${i + 1}</span>
          <span class="zb-jp-body"><span class="zb-jp-title">${s.title}<em>${s.time}</em></span><span class="zb-jp-detail">${s.detail}</span></span>
        </button></li>`).join("")}
      </ol>
    </div>
  </section>`;
}
