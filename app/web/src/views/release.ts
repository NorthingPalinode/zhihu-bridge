import { store, type ProjectData } from "../mock/store";
import { escapeHtml as e } from "../ui/html";
import { icon } from "../ui/icons";
import { downloadBlob } from "../ui/download";
import { A1_SOURCES } from "../product/realDemoDingtalk.sources";
import { gateCard, promiseConflict } from "../drama/adaptation/delivery";
import { currentOffer, isPlaceholder, offerLabel, type Offer } from "../drama/adaptation/model";
import { initialDraft, loadDraft, type Draft } from "../drama/remake/model";
import { GATE, gateProject } from "../drama/remake/project";
import { framePath, lineCount } from "../drama/remake/story";
import { drawRelease } from "./releasePoster";
import "./release.css";

type Mode = "drama" | "product";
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

export function openRelease(
  mode: Mode = "drama",
  trial?: Draft,
  at = 27,
  context = false,
  project?: ProjectData
): void {
  const stored = store.get(GATE);
  const p = project ?? (stored?.id === GATE ? stored : gateProject());
  const loaded = loadDraft(p);
  const d = trial ?? (loaded.draft.demo && !loaded.stale ? loaded.draft : initialDraft(gateProject()));
  const initial = d.demo || d.snapshot ? currentOffer(p) : ({ kind: "unknown" } as const);
  const lab = d.demo && initial.kind === "unknown";
  const originalOffer: Offer = lab ? { kind: "first", episodes: 2 } : initial;
  let offer = originalOffer;

  const candidates = Array.from(
    new Set([at, ...(d.demo ? [27, 22, 25, 26, 35, 36, 37, 43, 45] : []), ...d.beats.map((_, i) => i)])
  ).filter((i) => (!d.demo || i < lineCount) && d.beats[i] && !isPlaceholder(d.beats[i].target));
  if (!candidates.length) return;
  let line = candidates[0];

  const spec = A1_SOURCES.find((s) => s.id === "a1-s1")!;
  const draft = A1_SOURCES.find((s) => s.id === "a1-s3")!;
  const claim = draft.content?.match(/连续录音\s*(\d+)\s*小时/)?.[1];
  const verified = spec.content?.match(/旗舰版 录音时长[：:]\s*(\d+)\s*小时连续录音/)?.[1];

  const dlg = document.createElement("dialog");
  dlg.className = "zb-release";
  dlg.setAttribute("aria-label", "投放海报与承诺核对");
  const q = <T extends HTMLElement = HTMLElement>(s: string) => dlg.querySelector<T>(s)!;
  const button = (id: string) => q<HTMLButtonElement>('[data-rx="' + id + '"]');

  dlg.innerHTML = `<header><h2>投放海报核对</h2><div role="group" aria-label="业务场景">${btn("drama", "短剧推广")}${btn("product", "产品广告")}</div>
    <button data-rx="close" aria-label="关闭投放海报">${icon("x", "size-5")}</button></header>
    <div class="rx-body">
      <figure><canvas width="1080" height="1350" aria-label="英文投放海报预览"></canvas><p data-rx-preview></p></figure>
      <section>
        <div data-rx-drama>
          <small>${trial ? "来自试映室 · 试改稿" : loaded.draft === d ? "来自翻拍副本 · v" + d.revision : "短剧出海示例"}　/　4:5</small>
          <h3>用哪句台词打动海外观众？</h3>
          <label>海报引句<select data-quote>${candidates.map((i) => `<option value="${i}">#${i + 1}　${e(clip(d.beats[i].target, 70))}</option>`).join("")}</select></label>
          <p data-quote-preview></p>
          <details class="rx-art" ${d.demo ? "" : "open"}><summary>片名与剧照</summary>
            <label>海报片名<input data-rx-title maxlength="42" value="${d.demo ? "THE FRONT DOOR" : e(clip(d.title, 34))}"></label>
            <label>使用自己的剧照 · 仅本地排版<input type="file" data-art accept="image/png,image/jpeg,image/webp"></label>
            <p data-art-status role="status"></p>
          </details>
          <label>海报上的观看承诺<textarea data-cta maxlength="180" rows="2">${e(d.demo ? gateCard(p)?.text ?? promiseFor(offer) : promiseFor(offer))}</textarea></label>
          <label>发行简报条件<select data-offer>
            <option value="project">${lab ? "发行简报 · 前 2 集免费，其余付费" : "项目记录 · " + e(offerLabel(initial))}</option>
            <option value="unknown">未取得简报</option>
            ${lab ? "" : '<option value="two">前 2 集免费，其余付费</option>'}<option value="first">前 3 集免费，其余付费</option>
            <option value="paid">全剧付费</option><option value="all">全集免费</option>
          </select></label>
          <p>观看承诺与发行简报冲突时自动锁止导出，避免海外投流误导。</p>
        </div>
        <div data-rx-product>
          <small>钉钉 A1 · 硬件规格书核验　/　4:5</small>
          <h3>连续录音能写多少小时？</h3>
          <label>推广初稿 · 连续录音时长<input type="number" data-hours min="1" max="9999" step="1" value="${claim ?? ""}"></label>
          <div class="rx-spec"><span>官方硬件参数表 · 旗舰版</span><b>${verified ?? "待确认"} h</b></div>
          <p>待机天数不能换算为连续录音时长。原件、文案与海报三处数字一致后方可导出。</p>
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
  const cta = q<HTMLTextAreaElement>("[data-cta]");
  const hours = q<HTMLInputElement>("[data-hours]");
  const canvas = q<HTMLCanvasElement>("canvas");
  const status = q("[data-rx-status]");
  const caption = q("[data-rx-preview]");
  const headline = q<HTMLInputElement>("[data-rx-title]");
  const art = q<HTMLInputElement>("[data-art]");

  const images = new Map<string, HTMLImageElement>();
  let still = "";
  let loading = false;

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

    const beat = d.beats[line];
    const text = cta.value.trim();
    const title = headline.value.trim();
    q("[data-quote-preview]").textContent = beat.target;

    const url = product ? cover : still || (d.demo ? framePath(beat.art ?? 0, true) : "");
    const img = url ? image(url) : undefined;
    const failed = Boolean(img && img.complete && !img.naturalWidth);
    const ready = !(loading && !product) && !failed && (!img || img.complete);

    const wording = promiseConflict(text, offer).replace("字幕写", "海报写");
    const quoteIssue = promiseConflict(beat.target, offer);
    const dramaIssue = !title
      ? "请填写片名。"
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
    canvas.hidden = !ready;
    if (ready) {
      if (product) {
        canvas.getContext("2d")!.drawImage(img!, 0, 0, canvas.width, canvas.height);
      } else {
        fits = drawRelease(canvas, {
          background: img,
          title,
          titleRight: d.demo ? "EP. 08" : "PREVIEW",
          line: beat.target,
          offer: text,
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
      if (drama) cta.value = promiseFor(offer);
      else hours.value = verified ?? "";
      refresh();
    };

    status.toggleAttribute("data-blocked", Boolean(issue) || failed);
    status.textContent = failed
      ? "素材载入失败，请更换图片或重新打开。"
      : issue
      ? "拦截投放 · " + issue
      : drama
      ? "核对通过 · " + offerLabel(offer)
      : "三处一致 · 连续录音 " + verified + " 小时";

    caption.textContent = !ready
      ? failed
        ? "海报载入失败"
        : "正在读取素材…"
      : !fits
      ? "文字过长，预览不完整"
      : drama
      ? "短剧推广海报 · " + (still ? "本地剧照" : d.demo ? "原片剧照" : "纯字版式")
      : "产品合规海报 · 对照官方原件";

    button("download").disabled = !ready || Boolean(issue);
  }

  function switchTo(next: Mode): void {
    mode = next;
    refresh();
    dlg.scrollTop = 0;
  }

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

  cta.oninput = hours.oninput = headline.oninput = refresh;
  quote.onchange = () => {
    line = Number(quote.value);
    refresh();
  };
  const select = q<HTMLSelectElement>("[data-offer]");
  select.onchange = () => {
    const v = select.value;
    offer =
      v === "project"
        ? originalOffer
        : v === "first" || v === "two"
        ? { kind: "first", episodes: v === "two" ? 2 : 3 }
        : { kind: v === "paid" ? "paid" : v === "all" ? "all" : "unknown" };
    refresh();
  };

  for (const m of ["drama", "product"] as const) button(m).onclick = () => switchTo(m);
  button("swap").onclick = () => switchTo(mode === "drama" ? "product" : "drama");
  button("go").onclick = () => {
    dlg.close();
    location.hash = mode === "drama" ? "#/workbench/heir-gate/remake" : "#/workbench/dingtalk-a1/materials";
  };
  button("download").onclick = () => {
    const file = mode === "product" ? "DingTalk-A1" : (d.demo ? "The-Front-Door-" : "Drama-") + (line + 1);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(file + "-review.png", blob);
      else status.textContent = "下载失败，请重试。";
    });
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
