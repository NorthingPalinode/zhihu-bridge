import { store, type ProjectData } from "../mock/store";
import { escapeHtml as e } from "../ui/html";
import { icon } from "../ui/icons";
import { downloadBlob } from "../ui/download";
import { A1_SOURCES } from "../product/realDemoDingtalk.sources";
import { gateCard, promiseConflict } from "../drama/adaptation/delivery";
import { currentOffer, isPlaceholder, offerLabel, type Offer } from "../drama/adaptation/model";
import { initialDraft, loadDraft, type Draft } from "../drama/remake/model";
import { GATE, gateProject } from "../drama/remake/project";
import { framePath, lineCount, shots } from "../drama/remake/story";
import { drawProductRelease, drawRelease } from "./releasePoster";
import "./release.css";

type Mode = "drama" | "product";
type PosterRatio = { id: string; label: string; desc: string; w: number; h: number };

const RATIOS: PosterRatio[] = [
  { id: "9:16", label: "9:16", desc: "竖屏投流", w: 1080, h: 1920 },
  { id: "4:5", label: "4:5", desc: "社媒主图", w: 1080, h: 1350 },
  { id: "3:4", label: "3:4", desc: "封面海报", w: 1080, h: 1440 },
  { id: "1:1", label: "1:1", desc: "信息流方图", w: 1080, h: 1080 },
  { id: "16:9", label: "16:9", desc: "横版宽屏", w: 1920, h: 1080 },
];
const PRODUCT_RATIOS: PosterRatio[] = [
  { id: "4:5", label: "4:5 竖版", desc: "社媒主图", w: 1080, h: 1350 },
  { id: "16:9", label: "16:9 横版", desc: "宽屏投放", w: 1920, h: 1080 },
];

const cover = "/assets/landing-poster-dingtalk.webp";
const clip = (str: string, n: number) => (str.length > n ? str.slice(0, n) + "…" : str);
const btn = (action: string, text: string) => `<button type="button" data-rx="${action}">${text}</button>`;

function promiseFor(o: Offer): string {
  switch (o.kind) {
    case "first":
      return o.episodes === 1
        ? "Episode 1 free. Pay to unlock the rest."
        : "First " + o.episodes + " episodes free. Pay to unlock the rest.";
    case "paid":
      return "Purchase to watch.";
    case "all":
      return "Watch all episodes free.";
    default:
      return "Watch the trailer.";
  }
}

function sameOffer(a: Offer, b: Offer): boolean {
  if (a.kind !== b.kind) return false;
  return a.kind !== "first" || (b.kind === "first" && a.episodes === b.episodes);
}

export function openRelease(
  mode: Mode = "drama",
  trial?: Draft,
  at = 27,
  context = false,
  project?: ProjectData
): void {
  const storedGate = store.projects.find((item) => item.id === GATE);
  const p = project ?? storedGate ?? gateProject();
  const loaded = loadDraft(p);
  const d =
    trial ??
    (loaded.draft.beats.length > 0 && !loaded.stale
      ? loaded.draft
      : initialDraft(p));
  const initial = d.demo || d.snapshot ? currentOffer(p) : ({ kind: "unknown" } as const);
  const lab = d.demo && initial.kind === "unknown";
  const originalOffer: Offer = lab ? { kind: "first", episodes: 2 } : initial;
  let offer: Offer = originalOffer;
  let ratio: PosterRatio = RATIOS[1]; // default 4:5
  let productRatio: PosterRatio = PRODUCT_RATIOS[0]; // default 4:5 portrait

  const lineCopy = (i: number) => {
    const b = d.beats[i];
    if (!b) return "";
    if (!isPlaceholder(b.target)) return b.target;
    if (!isPlaceholder(b.literal)) return b.literal;
    return "";
  };
  const candidates = Array.from(
    new Set([at, ...(d.demo ? [27, 22, 25, 26, 35, 36, 37, 43, 45] : []), ...d.beats.map((_, i) => i)])
  ).filter((i) => (!d.demo || i < lineCount) && Boolean(lineCopy(i)));
  if (!candidates.length) return;
  let line = candidates[0];
  let selectedArt: number | null = null; // null = follow beat.art
  let foreignFrame = true;
  let focusY = 28;
  let briefFeedback = "";

  const rawOfferOptions: Array<{ value: string; label: string; offer: Offer }> = [
    {
      value: "project",
      label: lab ? "发行简报 · 前 2 集免费，其余付费" : "项目记录 · " + offerLabel(initial),
      offer: originalOffer,
    },
    { value: "two", label: "前 2 集免费，其余付费", offer: { kind: "first", episodes: 2 } },
    { value: "first", label: "前 3 集免费，其余付费", offer: { kind: "first", episodes: 3 } },
    { value: "paid", label: "全剧付费解锁", offer: { kind: "paid" } },
    { value: "all", label: "全集免费观看", offer: { kind: "all" } },
    { value: "unknown", label: "未取得发行简报（仅预告）", offer: { kind: "unknown" } },
  ];
  const offerOptions = rawOfferOptions.filter(
    (item, idx, arr) => idx === 0 || !arr.slice(0, idx).some((prev) => sameOffer(prev.offer, item.offer))
  );

  const spec = A1_SOURCES.find((s) => s.id === "a1-s1")!;
  const draft = A1_SOURCES.find((s) => s.id === "a1-s3")!;
  const claim = draft.content?.match(/连续录音\s*(\d+)\s*小时/)?.[1] ?? "100";
  const verified = spec.content?.match(/旗舰版 录音时长[：:]\s*(\d+)\s*小时连续录音/)?.[1] ?? "45";
  const liveA1 = () => store.projects.find((item) => item.id === "dingtalk-a1");
  const isA1Confirmed = (proj?: ProjectData) => {
    const rt = proj?.facts?.find((f) => f.id === "a1-f-runtime");
    return Boolean(rt && (rt.status === "confirmed" || rt.selectedOption === "a1-rt-exact"));
  };
  const a1InitialConfirmed = isA1Confirmed(liveA1());
  const initialProductHours = a1InitialConfirmed ? verified : claim;

  const dlg = document.createElement("dialog");
  dlg.className = "zb-release";
  dlg.setAttribute("aria-label", "投放海报与承诺核对");
  const q = <T extends HTMLElement = HTMLElement>(s: string) => dlg.querySelector<T>(s)!;
  const button = (id: string) => q<HTMLButtonElement>('[data-rx="' + id + '"]');

  const initialQuote = lineCopy(line);
  const initialCta = d.demo ? gateCard(p)?.text ?? promiseFor(offer) : promiseFor(offer);

  dlg.innerHTML = `<header><h2>投放海报核对</h2><div role="group" aria-label="业务场景">${btn("drama", "短剧推广")}${btn("product", "产品广告")}</div>
    <button data-rx="close" aria-label="关闭投放海报">${icon("x", "size-5")}</button></header>
    <div class="rx-body">
      <figure>
        <div class="rx-stage"><canvas width="1080" height="1350" aria-label="英文投放海报预览"></canvas></div>
        <p data-rx-preview></p>
      </figure>
      <section>
        <div data-rx-drama>
          <small data-rx-meta>${trial ? "来自试映室 · 试改稿" : loaded.draft === d ? "来自翻拍副本 · v" + d.revision : "短剧出海示例"}　/　4:5（1080×1350）</small>
          <h3>定制海报比例、画面与台词</h3>

          <div class="rx-block">
            <div class="rx-block-head"><span>1、海报切割比例</span><em data-ratio-dim>1080 × 1350</em></div>
            <div class="rx-ratios" role="group" aria-label="海报尺寸比例">
              ${RATIOS.map(
                (r) =>
                  `<button type="button" data-ratio="${r.id}" aria-pressed="${r.id === ratio.id}"><b>${r.label}</b><span>${r.desc}</span></button>`
              ).join("")}
            </div>
          </div>

          <div class="rx-block">
            <div class="rx-block-head">
              <span>2、选择海报画面</span>
              <div class="rx-frame-tools">
                ${
                  d.demo
                    ? `<button type="button" class="rx-mini-btn" data-frame-cut="us" aria-pressed="true">美式画面</button>
                       <button type="button" class="rx-mini-btn" data-frame-cut="cn" aria-pressed="false">中式画面</button>
                       <button type="button" class="rx-mini-btn" data-frame-follow="1" aria-pressed="true">跟随台词</button>`
                    : ""
                }
              </div>
            </div>
            ${
              d.demo
                ? `<div class="rx-frames" data-frame-grid>
                    ${shots
                      .map(
                        ([, name], idx) =>
                          `<button type="button" class="rx-frame-item" data-frame-idx="${idx}" aria-pressed="false" title="${e(name)}">
                            <img src="${framePath(idx, true)}" alt="${e(name)}" loading="lazy" />
                            <span>${idx + 1}.${e(name)}</span>
                          </button>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
            <div class="rx-crop-row">
              <label class="rx-inline-label">构图上下裁切<input type="range" data-focus-y min="0" max="100" step="2" value="${focusY}" /><b data-focus-val>${focusY}%</b></label>
            </div>
            <details class="rx-art"><summary>自定义片名或上传本地剧照</summary>
              <label>海报片名<input data-rx-title maxlength="42" value="${d.demo ? "THE FRONT DOOR" : e(clip(d.title, 34))}"></label>
              <label>使用自己的剧照 · 仅本地排版<input type="file" data-art accept="image/png,image/jpeg,image/webp"></label>
              <p data-art-status role="status"></p>
            </details>
          </div>

          <div class="rx-block">
            <div class="rx-block-head"><span>3、选择并微调台词</span></div>
            <label>从全剧台词选取<select data-quote>${candidates
              .map((i) => {
                const b = d.beats[i];
                const cn = b.source ? "「" + clip(b.source, 16) + "」" : "";
                return `<option value="${i}">#${i + 1} ${e(cn)} ${e(clip(lineCopy(i), 52))}</option>`;
              })
              .join("")}</select></label>
            <label>海报引句（可直接编辑）<textarea data-quote-text maxlength="180" rows="2">${e(initialQuote)}</textarea></label>
            <p class="rx-quote-cn" data-quote-preview></p>
          </div>

          <div class="rx-block">
            <div class="rx-block-head"><span>4、发行简报与观看承诺</span></div>
            <label>发行简报条件（切换后立即同步海报底部文案）<select data-offer>${offerOptions
              .map((opt) => `<option value="${opt.value}">${e(opt.label)}</option>`)
              .join("")}</select></label>
            <p class="rx-brief-feedback" data-brief-feedback hidden></p>
            <label>海报上的观看承诺（支持手动修改测试合规拦截）<textarea data-cta maxlength="180" rows="2">${e(initialCta)}</textarea></label>
            <p>观看承诺与发行简报冲突时自动锁止导出，避免海外投流误导。</p>
          </div>
        </div>
        <div data-rx-product>
          <small data-prod-meta>钉钉 A1 · 硬件规格书核验　/　${productRatio.label}</small>
          <h3>连续录音能写多少小时？</h3>
          <div class="rx-block">
            <div class="rx-block-head"><span>1、海报画幅切换</span><em data-prod-dim>${productRatio.w} × ${productRatio.h}</em></div>
            <div class="rx-frame-tools" role="group" aria-label="产品广告画幅">
              ${PRODUCT_RATIOS.map(
                (r) =>
                  `<button type="button" class="rx-mini-btn" data-prod-ratio="${r.id}" aria-pressed="${r.id === productRatio.id}">${r.label}（${r.w}×${r.h}）</button>`
              ).join("")}
            </div>
          </div>
          <div class="rx-block">
            <div class="rx-block-head">
              <span>2、连续录音时长与规格核验</span>
              <div class="rx-frame-tools">
                <button type="button" class="rx-mini-btn" data-prod-hours="${claim}" aria-pressed="${initialProductHours === claim}">${claim}h 越界拦截演示</button>
                <button type="button" class="rx-mini-btn" data-prod-hours="${verified}" aria-pressed="${initialProductHours === verified}">${verified}h 合规通过演示</button>
              </div>
            </div>
            <label>推广稿 · 连续录音时长（小时）<input type="number" data-hours min="1" max="9999" step="1" value="${initialProductHours}"></label>
            <p class="rx-brief-feedback" data-prod-sync ${a1InitialConfirmed ? "" : "hidden"}>${a1InitialConfirmed ? "已与工作台实时同步：钉钉 A1 已拍板按官方规格 45h 交付（上方可一键切换 100h 演示越界拦截）。" : ""}</p>
            <div class="rx-spec"><span>官方硬件参数表 · 旗舰版</span><b>${verified} h</b></div>
          </div>
          <p>待机天数不能换算为连续录音时长。原件、文案与海报三处数字一致后方可导出；修改数字立即联动更新左侧画布。</p>
          <details ${context ? "open" : ""}><summary>查看官方原件与知乎合规讨论</summary>
            <p>${e(spec.name)}<br>${e(spec.content?.split("\n").find((l) => l.includes("小时连续录音")) ?? "未找到对应行")}</p>
            <p>「无感记录」在欧美涉及双方知情同意法规（如加州刑法典 §632），合规成稿改为强调事先征得同意。<a href="https://www.zhihu.com/search?type=content&amp;q=录音%20知情同意" target="_blank" rel="noopener noreferrer">查看知乎讨论 ↗</a></p>
          </details>
        </div>
        <div data-rx-status role="status"></div>
        <div class="rx-acts">${btn("fix", "按依据修正")}${btn("download", "下载 PNG 海报")}</div>
        <div class="rx-links">${btn("swap", "查看产品广告核对")}${btn("go", "打开完整工作台 →")}</div>
      </section>
    </div>`;

  document.body.append(dlg);
  const quote = q<HTMLSelectElement>("[data-quote]");
  const quoteText = q<HTMLTextAreaElement>("[data-quote-text]");
  const cta = q<HTMLTextAreaElement>("[data-cta]");
  const hours = q<HTMLInputElement>("[data-hours]");
  const canvas = q<HTMLCanvasElement>("canvas");
  const status = q("[data-rx-status]");
  const caption = q("[data-rx-preview]");
  const headline = q<HTMLInputElement>("[data-rx-title]");
  const art = q<HTMLInputElement>("[data-art]");
  const focusInput = q<HTMLInputElement>("[data-focus-y]");
  const focusVal = q("[data-focus-val]");
  const briefTip = q("[data-brief-feedback]");
  const metaTag = q("[data-rx-meta]");
  const dimTag = q("[data-ratio-dim]");

  const images = new Map<string, HTMLImageElement>();
  let still = "";
  let loading = false;
  let lastDramaImg: HTMLImageElement | undefined;
  let lastProductImg: HTMLImageElement | undefined;

  function image(url: string): HTMLImageElement {
    let img = images.get(url);
    if (!img) {
      img = new Image();
      images.set(url, img);
      img.onload = img.onerror = () => {
        if (dlg.open) refresh();
      };
      img.src = url;
    }
    return img;
  }

  function syncFrameGrid(): void {
    if (!d.demo) return;
    const beat = d.beats[line];
    const activeIdx = still ? -1 : selectedArt ?? (beat.art ?? 0);
    dlg.querySelectorAll<HTMLButtonElement>("[data-frame-idx]").forEach((el) => {
      const idx = Number(el.dataset.frameIdx);
      el.setAttribute("aria-pressed", String(idx === activeIdx));
      const thumb = el.querySelector("img");
      const wanted = framePath(idx, foreignFrame);
      if (thumb && thumb.getAttribute("src") !== wanted) thumb.src = wanted;
    });
    const followBtn = dlg.querySelector<HTMLButtonElement>("[data-frame-follow]");
    if (followBtn) followBtn.setAttribute("aria-pressed", String(selectedArt === null && !still));
    dlg.querySelectorAll<HTMLButtonElement>("[data-frame-cut]").forEach((el) => {
      el.setAttribute("aria-pressed", String((el.dataset.frameCut === "us") === foreignFrame));
    });
  }

  function refresh(): void {
    const drama = mode === "drama";
    const product = mode === "product";
    for (const m of ["drama", "product"]) {
      q("[data-rx-" + m + "]").hidden = m !== mode;
      button(m).setAttribute("aria-pressed", String(m === mode));
    }
    button("swap").textContent = drama ? "独立查看：产品广告核对 →" : "独立查看：短剧海报核对 →";
    button("go").textContent = product ? "进入产品合规四步工作台 →" : "进入完整翻拍工作台 →";
    button("go").hidden = Boolean(trial) && drama;

    const targetW = product ? productRatio.w : ratio.w;
    const targetH = product ? productRatio.h : ratio.h;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    canvas.dataset.orient = targetW > targetH ? "wide" : targetH > targetW * 1.5 ? "tall" : "std";

    dlg.querySelectorAll<HTMLButtonElement>("[data-ratio]").forEach((el) => {
      el.setAttribute("aria-pressed", String(el.dataset.ratio === ratio.id));
    });
    dlg.querySelectorAll<HTMLButtonElement>("[data-prod-ratio]").forEach((el) => {
      el.setAttribute("aria-pressed", String(el.dataset.prodRatio === productRatio.id));
    });
    dlg.querySelectorAll<HTMLButtonElement>("[data-prod-hours]").forEach((el) => {
      el.setAttribute("aria-pressed", String(el.dataset.prodHours === hours.value.trim()));
    });
    q("[data-prod-meta]").textContent = `钉钉 A1 · 硬件规格书核验　/　${productRatio.label}（${productRatio.w}×${productRatio.h}）`;
    q("[data-prod-dim]").textContent = `${productRatio.w} × ${productRatio.h}`;
    metaTag.textContent =
      (trial ? "来自试映室 · 试改稿" : loaded.draft === d ? "来自翻拍副本 · v" + d.revision : d.demo ? "短剧出海示例" : p.name) +
      "　/　" +
      ratio.label +
      "（" +
      ratio.w +
      "×" +
      ratio.h +
      "）";
    dimTag.textContent = `${ratio.w} × ${ratio.h}`;
    focusVal.textContent = `${focusY}%`;
    briefTip.hidden = !briefFeedback;
    briefTip.textContent = briefFeedback;

    const beat = d.beats[line];
    const activeQuote = quoteText.value.trim();
    const text = cta.value.trim();
    const title = headline.value.trim();
    q("[data-quote-preview]").textContent = beat.source ? "中文原句：" + beat.source : "";
    syncFrameGrid();

    const frameIdx = selectedArt ?? (beat.art ?? 0);
    const url = product ? cover : still || (d.demo ? framePath(frameIdx, foreignFrame) : "");
    const img = url ? image(url) : undefined;
    const failed = Boolean(img && img.complete && !img.naturalWidth);
    const imgLoaded = Boolean(img && img.complete && img.naturalWidth > 0);
    if (imgLoaded) {
      if (product) lastProductImg = img;
      else lastDramaImg = img;
    }
    const drawImg = imgLoaded ? img : !url ? undefined : product ? lastProductImg : lastDramaImg;
    const switching = Boolean(img && !img.complete && drawImg);
    const ready = !(loading && !product) && !failed && (!img || imgLoaded);
    const canPaint = (!failed && (!url || Boolean(drawImg))) && !(loading && !product && !drawImg);

    const wording = promiseConflict(text, offer).replace("字幕写", "海报写");
    const quoteIssue = promiseConflict(activeQuote, offer);
    const dramaIssue = !title
      ? "请填写片名。"
      : !activeQuote
      ? "请填写海报引句。"
      : isPlaceholder(text)
      ? "请填写完整的观看承诺。"
      : quoteIssue
      ? "海报引句包含收费措辞，请换一句台词或复核发行条件。"
      : wording;

    const productIssue =
      !verified || verified !== "45"
        ? "原件缺失或已更新，需重新制图。"
        : !hours.value || !hours.validity.valid
        ? "请填入有效小时数。"
        : Number(hours.value) !== Number(verified)
        ? "推广稿写 " + hours.value + " 小时，官方参数表仅支持 " + verified + " 小时。"
        : "";

    let issue = product ? productIssue : dramaIssue;
    let fits = true;
    canvas.hidden = !canPaint;
    if (canPaint) {
      if (product && drawImg) {
        const a1 = liveA1();
        drawProductRelease(canvas, {
          background: drawImg,
          brand: a1?.productCopy?.brand || "DINGTALK A1",
          headline: a1?.productCopy?.headline || "Every Meeting, Captured. With Everyone's Consent.",
          hoursText: hours.value.trim(),
          verifiedHours: verified,
          passed: !productIssue,
          cta: a1?.productCopy?.cta || "Explore DingTalk A1",
        });
      } else if (!product) {
        fits = drawRelease(canvas, {
          background: drawImg,
          title,
          titleRight: d.demo ? (foreignFrame ? "US CUT" : "CN CUT") : "PREVIEW",
          line: activeQuote,
          offer: text,
          focusY: focusY / 100,
        });
      }
    }
    if (!fits) issue = "文字超出版面，请缩短片名、引句或观看承诺。";

    const fix = button("fix");
    fix.textContent = drama
      ? offer.kind === "unknown"
        ? "删去价格承诺"
        : "按发行简报修正"
      : "按原件改为 " + verified + " 小时";
    fix.disabled = drama
      ? text === promiseFor(offer) || Boolean(quoteIssue)
      : !verified || verified !== "45" || !issue;
    fix.hidden = false;
    fix.onclick = () => {
      if (drama) {
        cta.value = promiseFor(offer);
        briefFeedback = "已恢复与「" + offerLabel(offer) + "」一致的观看承诺。";
      } else {
        hours.value = verified ?? "";
      }
      refresh();
    };

    status.toggleAttribute("data-blocked", Boolean(issue) || failed);
    status.textContent = failed
      ? "素材载入失败，请更换图片或重新打开。"
      : issue
      ? "拦截投放 · " + issue
      : drama
      ? "核对通过 · " + offerLabel(offer) + " · " + ratio.label
      : "三处一致 · 连续录音 " + verified + " 小时 · " + productRatio.label;

    const sceneLabel = shots[frameIdx]?.[1] ?? "默认画面";
    caption.textContent = switching
      ? "正在切换画面…"
      : !ready
      ? failed
        ? "海报载入失败"
        : "正在读取素材…"
      : !fits
      ? "文字过长，预览不完整"
      : drama
      ? `${ratio.label}（${ratio.w}×${ratio.h}）· ${
          still ? "本地剧照" : d.demo ? `${foreignFrame ? "美式" : "中式"}剧照「${sceneLabel}」` : "纯字版式"
        }`
      : `产品合规海报 · ${productRatio.label}（${productRatio.w}×${productRatio.h}）· ${productIssue ? "已拦截越界参数" : "已通过规格核验"}`;

    button("download").disabled = !ready || Boolean(issue);
  }

  function switchTo(next: Mode): void {
    mode = next;
    refresh();
    dlg.scrollTop = 0;
  }

  // Ratio buttons
  dlg.querySelectorAll<HTMLButtonElement>("[data-ratio]").forEach((el) => {
    el.onclick = () => {
      const next = RATIOS.find((r) => r.id === el.dataset.ratio);
      if (next) {
        ratio = next;
        refresh();
      }
    };
  });

  // Product ratio & quick hours preset buttons
  dlg.querySelectorAll<HTMLButtonElement>("[data-prod-ratio]").forEach((el) => {
    el.onclick = () => {
      const next = PRODUCT_RATIOS.find((r) => r.id === el.dataset.prodRatio);
      if (next) {
        productRatio = next;
        refresh();
      }
    };
  });
  dlg.querySelectorAll<HTMLButtonElement>("[data-prod-hours]").forEach((el) => {
    el.onclick = () => {
      if (el.dataset.prodHours) {
        hours.value = el.dataset.prodHours;
        refresh();
      }
    };
  });

  // Visual frame picker
  dlg.querySelectorAll<HTMLButtonElement>("[data-frame-idx]").forEach((el) => {
    el.onclick = () => {
      if (still) {
        URL.revokeObjectURL(still);
        images.delete(still);
        still = "";
        art.value = "";
        q("[data-art-status]").textContent = "";
      }
      selectedArt = Number(el.dataset.frameIdx);
      refresh();
    };
  });
  dlg.querySelector<HTMLButtonElement>("[data-frame-follow]")?.addEventListener("click", () => {
    selectedArt = null;
    if (still) {
      URL.revokeObjectURL(still);
      images.delete(still);
      still = "";
      art.value = "";
    }
    q("[data-art-status]").textContent = "";
    refresh();
  });
  dlg.querySelectorAll<HTMLButtonElement>("[data-frame-cut]").forEach((el) => {
    el.onclick = () => {
      foreignFrame = el.dataset.frameCut === "us";
      refresh();
    };
  });
  focusInput.oninput = () => {
    focusY = Number(focusInput.value);
    refresh();
  };

  art.onchange = () => {
    const file = art.files?.[0];
    const note = q("[data-art-status]");
    if (still) {
      URL.revokeObjectURL(still);
      images.delete(still);
      still = "";
    }
    loading = false;
    note.textContent = "";
    if (!file) {
      refresh();
      return;
    }
    if (file.size > 12 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      note.textContent = "请选择 12 MB 以内的 JPEG、PNG 或 WebP 剧照。";
      art.value = "";
      refresh();
      return;
    }
    const url = URL.createObjectURL(file);
    still = url;
    loading = true;
    refresh();
    void image(url)
      .decode()
      .then(() => {
        if (still !== url || !dlg.open) return;
        loading = false;
        note.textContent = "仅本地排版预览，不上传服务器。";
        refresh();
      })
      .catch(() => {
        if (still !== url || !dlg.open) return;
        loading = false;
        still = "";
        URL.revokeObjectURL(url);
        images.delete(url);
        art.value = "";
        note.textContent = "剧照读取失败，已恢复默认背景。";
        refresh();
      });
  };

  cta.oninput = () => {
    briefFeedback = "";
    refresh();
  };
  hours.oninput = headline.oninput = quoteText.oninput = refresh;

  quote.onchange = () => {
    line = Number(quote.value);
    quoteText.value = lineCopy(line);
    refresh();
  };

  const select = q<HTMLSelectElement>("[data-offer]");
  select.onchange = () => {
    const picked = offerOptions.find((opt) => opt.value === select.value);
    offer = picked ? picked.offer : originalOffer;
    const synced = promiseFor(offer);
    cta.value = synced;
    briefFeedback = "已同步发行简报「" + offerLabel(offer) + "」→ 海报底部文案已更新为：" + synced;
    refresh();
  };

  for (const m of ["drama", "product"] as const) button(m).onclick = () => switchTo(m);
  button("swap").onclick = () => switchTo(mode === "drama" ? "product" : "drama");
  button("go").onclick = () => {
    dlg.close();
    if (mode === "drama") {
      if (p.id === GATE) store.ensureDemoProject("heir-gate");
      location.hash = `#/workbench/${encodeURIComponent(p.id)}/remake`;
    } else {
      store.ensureDemoProject("dingtalk-a1");
      location.hash = "#/workbench/dingtalk-a1/materials";
    }
  };
  button("download").onclick = () => {
    const activeRatio = mode === "product" ? productRatio : ratio;
    const ratioSlug = activeRatio.id.replace(":", "x");
    const file =
      mode === "product"
        ? `DingTalk-A1-${ratioSlug}`
        : (d.demo ? "The-Front-Door-" : `${p.id}-`) + (line + 1) + "-" + ratioSlug;
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          status.toggleAttribute("data-blocked", true);
          status.textContent = "PNG 导出失败：未能生成图像数据，请重试。";
          return;
        }
        try {
          downloadBlob(file + "-review.png", blob);
          status.toggleAttribute("data-blocked", false);
          status.textContent = `已下载 ${canvas.width}×${canvas.height} PNG 海报`;
        } catch {
          status.toggleAttribute("data-blocked", true);
          status.textContent = "PNG 下载失败，请检查浏览器下载权限后重试。";
        }
      }, "image/png");
    } catch {
      status.toggleAttribute("data-blocked", true);
      status.textContent = "PNG 导出异常，请更换本地剧照后重试。";
    }
  };
  button("close").onclick = () => dlg.close();
  const onLeave = () => dlg.close();
  window.addEventListener("hashchange", onLeave);
  dlg.onclose = () => {
    if (still) URL.revokeObjectURL(still);
    window.removeEventListener("hashchange", onLeave);
    dlg.remove();
  };
  dlg.showModal();
  refresh();
}
