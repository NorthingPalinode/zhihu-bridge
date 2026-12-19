import { GATE, position } from "../remake/project";
import { productionPackage } from "./production";
import { downloadBlob } from "../../ui/download";
import { hasUnsavedCues, mountCueEdits } from "./cueEdits";
import { renderZhihuLoopBar } from "../../zhihu/loopBar";
import { type ProjectData, type DramaScene, store, LANG_META } from "../../mock/store";
import { escapeHtml as e } from "../../ui/html";
import { analyzeDramaCue } from "../../engine/parser";
import { hasLiveLlm, isOfflineMode, searchZhihuInternal } from "../../engine/llm";
import { experimentRecord, generateCandidate } from "./experiment";
import { type Scene, type Mode, MODES, MODE_LABELS, cueNo, cueRange, sceneFor, sceneNotes, fingerprint,
  isOfferCue, isPlaceholder, sameScene, applyChoice, undoDecision, type Analysis, type Picture, PICTURE, pictureWarning, lastReversible, latestDecisions, repeatedQuestion } from "./model";
import { analysisFor } from "./analysis";
import { handoff, inspectDelivery, shotListMarkdown, downloadSubtitles, likelyWrongLanguage } from "./delivery";
import { lookupQuery, offerForm, openForm, resultSources, reviewForm, sceneSources, sourcePanel, type SearchState } from "./forms";
import { startReading, responses, removeResponses, responseSummary, type Pair, type Versions } from "./feedback";
import { deliveryPanel, editPanel, panelHeader, presets, rehearsal, type Tab } from "./panels";

interface StudioControls {
  current: () => number;
  seek: (index:number) => void;
  preview: (scene:Scene, texts:string[], label:string) => void;
  stop: () => void;
  scenes: DramaScene[];
}
interface Selection {
  project:string;
  id:string;
  count:number;
  mode:Mode;
  tab:Tab;
  pair:Pair;
  focus?:string;
}

let selection:Selection|undefined;
declare global {
  interface Window {
    zbEditScene: (idx:number) => void;
  }
}

function currentVersions(p:ProjectData, scene:Scene, analysis:Analysis) {
  const notes = p.adaptation?.scenes[scene.key];
  return Object.fromEntries(MODES.map(m => {
    const draft = notes?.draftSignature === scene.signature ? notes.drafts?.[m] : undefined;
    return [m,draft ?? analysis.variants[m].lines];
  })) as Versions;
}

export function mountStudio(el:HTMLElement, p:ProjectData, controls:StudioControls, sameRoute:boolean) {
  const cues = p.dramaCues ?? [];
  const host = el.closest<HTMLElement>("#zb-drama-theater")!;
  if (!cues.length) { el.textContent = "先在资料与设定中添加台词。"; return; }
  const dock = host.querySelector<HTMLElement>(".ad-dock")!;
  const phone = host.querySelector<HTMLElement>(".zb-th-phone-column")!;
  const workspace = host.closest<HTMLElement>("#workspace-scroll");
  const showView = (target:HTMLElement) => {
    target.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  };
  const old = sameRoute && selection?.project === p.id ? selection : undefined;
  const requested = Number(host.closest<HTMLElement>("[data-initial-cue]")?.dataset.initialCue);
  const options = presets(p);
  const which = cues.findIndex(c => c.index === requested);
  const sample = which < 0 ? options[0] : options.find(opt => opt.start === which) ?? { start:which,count:1 };
  const previous = cues.findIndex(c => c.id === old?.id);
  let start = previous >= 0 ? previous : sample?.start ?? 0;
  let count = previous >= 0 ? old!.count : sample?.count ?? Math.min(2,cues.length);
  let mode:Mode = old?.mode ?? (which >= 0 && isOfferCue(cues[which]) ? "local" : "faithful");
  let tab:Tab = old?.tab ?? "edit";
  let pair:Pair = old?.pair ?? ["faithful","local"];
  let search:SearchState = {key:"",query:"",hits:[]};
  let generating = "";
  let trial = false;
  let message = "";
  let scene:Scene;
  let analysis:Analysis;
  let versions:Versions;
  const live = () => el.isConnected && store.get(p.id) === p;
  const remember = (focus?:string) => {
    selection = {project:p.id,id:cues[start].id,count,mode,tab,pair,focus};
  };
  const say = (text:string) => {
    const status = el.querySelector(".ad-status");
    if (status) status.textContent = text;
    if (!status) message = text;
  };
  const save = () => {
    p.zhihuFeedback = undefined;
    if (!store.save(p.id)) window.zbToast("本地存储空间不足，请及时下载交接单。");
  };
  const update = (focus:string) => {
    save();
    remember(focus);
    window.htmx.ajax("get","/hx/workbench/"+p.id+"/content",{target:"#main-view",swap:"innerHTML show:none"});
  };
  const pause = () => controls.stop();
  const scroll = (target:HTMLElement) => target.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  const syncDock = () => {
    // The workbench scroll area can be replaced by HTMX. Bound the listener to this workspace.
    if (!workspace) return;
    const top = workspace.getBoundingClientRect().top;
    const editing = el.getBoundingClientRect().top < top + workspace.clientHeight * .4;
    const label = dock.querySelector("button[data-view]");
    if (label && (label.getAttribute("data-view") !== (editing ? "phone" : "script") || !label.textContent)) {
      label.setAttribute("data-view",editing ? "phone" : "script");
      label.textContent = editing ? "回到画面" : tab === "edit" ? "去改编" : "查看"+({evidence:"依据",delivery:"交付",read:"反馈"} as const)[tab];
    }
  };
  workspace?.addEventListener("scroll",syncDock,{passive:true});
  const dockLayout = new ResizeObserver(() => {
    if (!host.isConnected) { dockLayout.disconnect(); return; }
    syncDock();
  });
  dockLayout.observe(host);
  dock.onclick = event => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!button) return;
    if (button.dataset.view !== undefined) {
      const target = button.dataset.view === "phone" ? phone : el;
      showView(target);
      target.querySelector<HTMLElement>(target === phone ? "#zb-th-screen" : ".ad-nav button[aria-pressed=true]")?.focus({preventScroll:true});
    } else if (button.dataset.shortcut) {
      el.querySelector<HTMLButtonElement>(`button[data-act="${button.dataset.shortcut}"]`)?.click();
    }
  };
  function drawDock() {
    const preview = el.querySelector<HTMLButtonElement>('[data-act="preview"]');
    const rehearsal = el.querySelector<HTMLButtonElement>('[data-act="rehearse"]');
    const repair = el.querySelector<HTMLButtonElement>('[data-act="repair"]');
    dock.innerHTML = `<span>${cueRange(scene.cues)}</span>
      ${rehearsal && !repair ? '<button data-shortcut="rehearse">看反例</button>' : ""}
      ${repair ? `<button data-shortcut="repair">${count > 1 ? "试播联动" : "试播保真"}</button>` : preview && !preview.disabled ? `<button data-shortcut="preview">试播${({faithful:"保真",local:"适配",remake:"翻拍"})[mode]}</button>` : ""}
      <button data-view="" class="ad-btn main">去改编</button>`;
    syncDock();
  }
  const draw = (focus?:string) => {
    if (!live()) return;
    scene = sceneFor(p,start,count);
    analysis = analysisFor(p,scene);
    versions = currentVersions(p,scene,analysis);
    if (search.key !== scene.key) search = {key:scene.key,query:lookupQuery(scene),hits:[]};
    const issues = inspectDelivery(p);
    const badge = host.closest("[data-view-route]")?.querySelector("[data-delivery-status]");
    if (badge) {
      const stops = issues.filter(i => i.severity === "stop").length;
      const open = store.openCount(p);
      badge.classList.toggle("zb-tone-warn",!!(stops || open));
      badge.classList.toggle("zb-tone-ok",!(stops || open));
      badge.querySelector("[data-count]")!.textContent = stops ? "交付冲突 "+stops : open ? "待处理 "+open : "可导出";
    }
    const content = tab === "edit" ? editPanel(p,scene,analysis,mode,versions,!!generating,trial)
      : tab === "evidence" ? sourcePanel(p,scene,search)
      : tab === "read" ? responseSummary(p,scene,versions,pair)
      : deliveryPanel(p,issues);
    if (p.id===GATE) position(p.id,cues[start].index);
    el.innerHTML = panelHeader(p,scene,tab,issues)+`<section class="ad-pane ad-stack">${content}</section><div class="ad-status" role="status">${e(message)}</div>`;
    message = "";
    drawDock();
    remember();
    el.querySelector(`[data-listen="${controls.current()}"]`)?.setAttribute("aria-current","true");
    if (focus) el.querySelector<HTMLElement>(focus)?.focus({preventScroll:true});
  };
  const jump = (index:number, length?:number, intoView=false) => {
    if (!cues[index]) return;
    pause();
    trial = false;
    window.zbTheaterCloseEvidence();
    start = index;
    count = length ?? presets(p).find(a => a.start === index)?.count ?? 1;
    if (!length && repeatedQuestion(cues[index-1],cues[index])) {
      start--; count = 2;
    } else if (!length && repeatedQuestion(cues[index],cues[index+1])) count = 2;
    mode = isOfferCue(cues[start]) ? "local" : "faithful";
    tab = "edit";
    controls.seek(index);
    draw('[data-act="select"]');
    if (intoView) { if (matchMedia("(max-width: 640px)").matches) showView(el); else scroll(el); }
  };
  window.zbEditScene = index => { if (live()) jump(index,undefined,true); };
  const conflict = () => {
    if (!hasUnsavedCues()) return false;
    say("下方逐句编辑有未保存内容。请先保存或还原，再改编和交付。");
    return true;
  };
  function submit(confirmed:boolean) {
    if (conflict()) return;
    const texts = versions[mode];
    if (texts.some(t => likelyWrongLanguage(t,scene.lang))) throw new Error("台词与目标语不符，请先检查。");
    const identical = texts.every((t,i) => t === scene.cues[i].en);
    const entry = applyChoice(p,scene,analysis,mode,texts,confirmed);
    pause();
    controls.seek(start);
    window.zbToast(cueRange(scene.cues)+(identical ? " 已锁定，台词未变 · " : " 已写入并锁定 · ")+MODE_LABELS[entry.mode]+"，可撤销");
    update('[data-act="undo"]');
  }
  function apply() {
    if (conflict()) return;
    pause();
    const warning = pictureWarning(scene,mode,versions[mode]);
    const against = scene.reviews.filter(r => r.mode === mode && r.verdict === "against");
    const locked = scene.cues.some((c,i) => c.approvedText?.[scene.lang] && c.en !== versions[mode][i]);
    const altered = scene.cues.some((c,i) => c.en !== versions[mode][i]);
    if (!altered && !warning && !against.length && !locked && mode !== "remake") { submit(true); return; }
    openForm(host,(altered ? "确认写入 · " : "确认锁定 · ")+cueRange(scene.cues),`
      <p>${MODE_LABELS[mode]} · ${e(analysis.invariant)}</p>
      ${scene.cues.map((c,i) => `<div class="ad-box"><small>${cueNo(c.index)}　${e(c.speaker)}</small>${c.en === versions[mode][i] ? "<small>　保留原句</small>" : `<p><del><bdi>${e(c.en)}</bdi></del></p>`}<p><strong><bdi>${e(versions[mode][i])}</bdi></strong></p></div>`).join("")}
      ${locked ? '<p class="ad-warn">将替换已确认的字幕，可以撤销这次写入。</p>' : ""}
      <p><b>镜头</b>　${e(analysis.variants[mode].shot)}</p>
      ${against.map(r => `<p class="ad-warn">反对意见 · ${e(r.note)}</p>`).join("")}
      ${warning ? `<p class="ad-warn">${e(warning)}</p><label class="ad-radio"><input type="checkbox" required>我已复核镜头，同意保留这个例外</label>` : ""}
      ${scene.shotNote ? `<p>剪辑批注 · ${e(scene.shotNote)}</p>` : ""}
      ${mode === "remake" || against.length ? `<label class="ad-radio"><input type="checkbox" required>${mode === "remake" ? "我已确认翻拍权限和镜头变化" : "我已复核反对意见，保留此次改法"}</label>` : ""}
      <small>原始中文和时间码保留。AI 批量处理将跳过本次确认的台词。</small>`,
      (altered ? "确认写入 " : "锁定这 ")+scene.cues.length+" 句",()=>submit(true));
  }
  function picture() {
    pause();
    const kneel = scene.cues.some(c => /跪下|下跪|磕头/.test(c.zh));
    const keys = (Object.keys(PICTURE) as Picture[]).filter(k => kneel || !["kneel","verbal"].includes(k));
    openForm(host,"核对镜头 · "+cueRange(scene.cues),`
      <p>${kneel ? "镜头里看到下跪了吗？导演是否要求保留羞辱感？" : "画面里已经拍了什么？这次改编能不能补拍？"}</p>
      <small>剧照只作示意。请按原片或导演要求选择。</small>
      <div class="ad-stack">${keys.map(k => `<label class="ad-radio"><input type="radio" required name="picture" value="${k}" ${k === scene.picture ? "checked" : ""}>${PICTURE[k]}</label>`).join("")}</div>
      <label>给剪辑或视频制作的批注（可选）
        <textarea maxlength="320" rows="3" name="shotNote" placeholder="例如，沿用门口中景，反打时保持视线方向，不加字幕贴纸。">${e(scene.shotNote)}</textarea>
      </label><small>确认台词后，条件和批注会进入分镜交接单。变更条件后需要重新确认。</small>`,"保存镜头条件",data => {
        const notes = sceneNotes(p,scene);
        notes.picture = data.get("picture") as Picture;
        notes.shotNote = String(data.get("shotNote") ?? "").trim();
        save();
        draw('[data-act="picture"]');
        say("已保存镜头条件。请核对候选，确认后再交付。");
      });
  }
  function edit() {
    pause();
    const dialog = openForm(host,"编辑候选 · "+MODE_LABELS[mode],`<p>${e(analysis.invariant)}</p>
      ${scene.cues.map((c,i) => `<label>${cueNo(c.index)} · ${e(c.speaker)}　${e(c.zh)}
        <textarea maxlength="500" rows="2" data-line="${i}" dir="auto" required name="line${i}" lang="${scene.lang}">${e(versions[mode][i])}</textarea>
        <small data-metric="${i}"></small></label>`).join("")}
      <small>只更新候选方案，不会替换当前交付稿。</small>`,"保存候选",data => {
        const lines = scene.cues.map((_,i) => String(data.get("line"+i) ?? "").trim());
        if (lines.some(isPlaceholder)) throw new Error("请写完整每句台词，去掉占位符。");
        if (!sameScene(p,scene)) throw new Error("片段已更改，请重新选择。");
        const notes = sceneNotes(p,scene);
        if (notes.draftSignature !== scene.signature) notes.drafts = {};
        notes.draftSignature = scene.signature;
        (notes.drafts ??= {})[mode] = lines;
        save(); draw('[data-act="edit"]');
        say("候选已保存。试播后再写入交付稿。");
      });
    dialog.querySelectorAll<HTMLTextAreaElement>("[data-line]").forEach((input,i) => {
      const sync = () => {
        const m = analyzeDramaCue({...scene.cues[i],en:input.value},undefined,scene.lang,{maxCps:p.dramaMaxCps,maxCpl:p.dramaMaxCpl});
        const meter = dialog.querySelector<HTMLElement>(`[data-metric="${i}"]`)!;
        meter.textContent = `${m.cps} / ${p.dramaMaxCps ?? LANG_META[scene.lang].maxCps} 字每秒 · 最长行 ${m.cpl} 字 · ${m.durationSec} 秒`;
        meter.classList.toggle("ad-warn",m.needsFix);
      };
      input.oninput = sync; sync();
    });
  }
  function select() {
    const dialog = openForm(host,"选择连续台词",`<label>起始句<select name="index">${cues.map((c,i) =>
      `<option value="${i}" ${i === start ? "selected" : ""}>${cueNo(c.index)} · ${e(c.speaker)} · ${e(c.zh.slice(0,34))}</option>`).join("")}</select></label>
      <label>连续句数<select name="count">${[1,2,3,4].map(n => `<option value="${n}" ${n === count ? "selected" : ""}>${n} 句</option>`).join("")}</select></label>
      <div class="ad-box" data-group></div>`,"切换片段",data => jump(Number(data.get("index")),Number(data.get("count"))));
    const [from,size] = dialog.querySelectorAll("select");
    const sync = () => {
      const a = Number(from.value);
      const n = Math.min(cues.length-a,Number(size.value));
      for (const option of size.options) option.disabled = +option.value > cues.length-a;
      size.value = String(n);
      dialog.querySelector("[data-group]")!.innerHTML = cues.slice(a,a+n).map(c => `<p>${cueNo(c.index)}　${e(c.zh)}</p>`).join("");
    };
    from.onchange = size.onchange = sync;
    sync();
  }
  function generate() {
    pause();
    if (conflict() || generating) return;
    openForm(host,"AI 改编 · "+cueRange(scene.cues),`<p>根据角色、时码、前后文、已确认事实和 ${scene.reviews.length} 条编辑判断生成三种方案。</p>
      <label>编审要求<textarea rows="3" name="instruction" maxlength="460" placeholder="例如，原片已经拍到下跪，保留羞辱感。">${e(scene.instruction)}</textarea></label>
      ${hasLiveLlm() && scene.reviews.length ? `<label class="ad-radio"><input type="checkbox" name="baseline">同时生成不带知乎摘录和判断的对照版（再调用一次模型）</label>
      <small>对照仅供检查两次生成的差异，不能说明哪一版更好。</small>` : ""}
      <small>请求会发送相关剧本片段和判断给当前配置的模型。生成失败会保留原方案，手改稿可在撤回手动改动后显示新版本。</small>
      ${hasLiveLlm() ? "" : '<p class="ad-warn">当前未连接模型，可先保存要求，使用手动编辑。</p>'}`,
      hasLiveLlm() ? "生成三版" : "保存编审要求",data => {
        const instruction = String(data.get("instruction") ?? "").trim();
        if (hasLiveLlm()) {
          void runAi(scene,instruction,data.has("baseline"));
          return;
        }
        sceneNotes(p,scene).instruction = instruction;
        save();
        draw('[data-act="generate"]');
        say("编审要求已保存，可继续手动编辑。");
      });
  }
  async function runAi(request:Scene,instruction:string,compare:boolean) {
    const token = fingerprint(p,request);
    const input = {...request,instruction};
    generating = request.key;
    draw();
    say("正在核对上下文和时码，原稿保持不变。");
    const checked = () => {
      const offset = cues.findIndex(c => c.id === request.cues[0].id);
      const next = sceneFor(p,offset,request.cues.length);
      if (offset < 0 || token !== fingerprint(p,next)) throw new Error("输入已变化，本次结果未写入。请重新生成。");
      return next;
    };
    try {
      const analysis = await generateCandidate(p,input);
      if (!live()) return;
      checked();
      let baseline:Analysis|undefined;
      if (compare && input.reviews.length) {
        say("已生成带依据的候选。正在去掉摘录和判断，保持其他输入一致。");
        try { baseline = await generateCandidate(p,{...input,reviews:[]}); }
        catch { /* A failed secondary call must not discard the reviewed result. */ }
      }
      if (!live()) return;
      const next = checked();
      // Commit the new instructions only with a validated result. A failed run leaves the old proposal available.
      const notes = sceneNotes(p,next);
      notes.instruction = instruction;
      notes.proposal = {fingerprint:fingerprint(p,{...next,instruction}),analysis,baseline};
      save();
      message = cueRange(next.cues)+" 三版已生成，未写入交付稿。"+(compare && !baseline ? "无摘录对照生成失败，已保留带依据的候选。" : "");
      if (scene.key === request.key && tab === "edit") { pause(); trial = false; }
    } catch (err) {
      message = err instanceof Error && /^(AI |输入|模型|生成)/.test(err.message) ? err.message : "生成失败，原稿未改动。请检查连接后重试。";
    } finally {
      generating = "";
      if (live()) {
        if (tab === "edit") draw();
        else { say(message); message = ""; }
      }
    }
  }
  function refreshLoop() {
    const loop = document.querySelector<HTMLElement>(".zb-drama-loop");
    if (loop) loop.outerHTML = renderZhihuLoopBar(p);
  }
  function source(i?:number,reviewIndex?:number) {
    const previous = reviewIndex === undefined ? undefined : scene.reviews[reviewIndex];
    const candidate = previous ?? (i === undefined ? undefined : sceneSources(p,scene,search)[i]);
    reviewForm(host,scene,previous?.mode ?? mode,candidate,r => {
      const notes = sceneNotes(p,scene);
      const others = scene.reviews.filter(v => v !== previous);
      if (others.some(v=>v.url === r.url && v.mode === r.mode)) throw new Error("这篇原帖已有针对该版本的判断，请在原记录上点击「再核对」。");
      if (others.length >= 12) throw new Error("此片段已有 12 条判断，请先撤回不再适用的记录。");
      notes.reviews = [...others,r];
      mode = r.mode;
      save();
      draw();
      say("已记录判断。切回场景改编查看影响，或让 AI 按新依据重写。");
      refreshLoop();
    });
  }
  el.onsubmit = async event => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    if (!form.matches("[data-search]") || search.loading) return;
    const query = String(new FormData(form).get("query") ?? "").trim();
    if (!query) return;
    const current = search;
    current.query = query;
    if (isOfflineMode()) {
      current.hits = [];
      current.loading = false;
      current.searched = true;
      message = "已展示相关知乎原帖线索，请点击下方卡片逐条核对。";
      if (tab === "evidence") draw("[name=query]");
      return;
    }
    current.loading = true; draw();
    const hits = await searchZhihuInternal(query);
    if (!live() || current !== search) return;
    current.hits = resultSources(hits);
    current.loading = false; current.searched = true;
    if (tab === "evidence") draw("[name=query]");
  };
  el.onchange = event => {
    const target = event.target as HTMLSelectElement;
    if (!target.matches("[data-pair]")) return;
    const i = Number(target.dataset.pair);
    const next = target.value as Mode;
    if (pair[1-i] === next) pair[1-i] = pair[i];
    pair[i] = next;
    draw(`[data-pair="${i}"]`);
  };
  el.onclick = async event => {
    const btn = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!btn || btn.disabled) return;
    const d = btn.dataset;
    try {
      if (d.tab) { pause(); trial=false; tab = d.tab as Tab; draw(`[data-tab="${tab}"]`); return; }
      if (d.jump !== undefined) { jump(+d.jump,d.count ? +d.count : undefined,true); return; }
      if (d.listen !== undefined) { controls.seek(+d.listen); return; }
      if (d.mode) {
        pause();
        trial = false;
        mode = d.mode as Mode;
        draw(`[data-mode="${mode}"]`);
        return;
      }
      switch (d.act) {
        case "open-remake": {
          pause();
          host.closest("[data-workspace-shell]")?.querySelector<HTMLButtonElement>('.zb-drama-modes [aria-label="海外翻拍"][hx-get]')?.click();
          break;
        }
        case "select": pause(); select(); break;
        case "here": jump(controls.current()); break;
        case "rehearse": {
          const mixed = rehearsal(scene,analysis);
          if (!mixed || conflict()) return;
          trial = true;
          draw('[data-act="repair"]');
          controls.preview(scene,mixed,"反例 · 仅试播");
          if (matchMedia("(max-width: 640px)").matches) showView(phone);
          break;
        }
        case "repair":
          trial = false;
          mode = scene.cues.length === 2 ? "local" : "faithful";
          draw('[data-act="preview"]');
          controls.preview(scene,versions[mode],MODE_LABELS[mode]+" · 试播");
          if (matchMedia("(max-width: 640px)").matches) showView(phone);
          break;
        case "experiment": {
          if (conflict()) return;
          const record = experimentRecord(p,scene,analysis);
          if (!record) throw new Error("当前页面没有原始请求记录，请在生成后、刷新前下载。");
          const both = record.order.length === 2;
          const scope = both
            ? record.comparable ? "两次返回的模型名一致，已核对除摘录和判断外的输入。" : "未确认两次模型名与输入一致，不能作为严格配对结果。"
            : record.C ? "仅含带摘录和判断的一次生成，没有无摘录对照。" : "仅含无摘录的生成，可供 A、B 两组复核。";
          openForm(host,both ? "下载内部对照记录" : "下载单次生成记录",`<p>含剧本、编审要求、${record.C ? "摘录来源、" : ""}模型输入输出与耗时。请仅在授权团队内保存。刷新后不保留原始请求。</p>
            <p>${scope}</p>`,
            "下载 JSON",()=>window.zbDownloadText(p.id+(both ? "-对照-" : "-生成记录-")+scene.cues[0].index+".json",JSON.stringify(record,null,2)));
          break;
        }
        case "baseline": {
          const plain = p.adaptation?.scenes[scene.key]?.proposal?.baseline;
          if (conflict() || !plain || analysis.origin !== "ai") break;
          controls.preview(scene,plain.variants[mode].lines,"无摘录对照 · 试播");
          if (matchMedia("(max-width: 640px)").matches) showView(phone);
          break;
        }
        case "preview":
        case "original":
          if (conflict()) return;
          controls.preview(scene, d.act === "original" ? scene.cues.map(c => c.en) : versions[mode],
            d.act === "original" ? "当前交付稿" : MODE_LABELS[mode]+" · 试播");
          if (matchMedia("(max-width: 640px)").matches) showView(phone);
          break;
        case "apply": apply(); break;
        case "picture": picture(); break;
        case "edit": edit(); break;
        case "discard":
          pause();
          if (sceneNotes(p,scene).drafts) delete sceneNotes(p,scene).drafts![mode];
          save(); draw(); say("已恢复初始候选。"); break;
        case "undo": {
          if (conflict()) return;
          const target = tab === "delivery" ? lastReversible(p) : latestDecisions(p).find(d => d.key === scene.key);
          if (!target) throw new Error("没有可撤销的改编。");
          const entry = undoDecision(p,target);
          pause();
          start = cues.findIndex(c => c.id === entry.changes[0].id);
          count = entry.changes.length;
          mode = entry.mode;
          controls.seek(start);
          window.zbToast("已还原 "+cueRange(cues.slice(start,start+count)));
          update('[data-tab="'+tab+'"]');
          break;
        }
        case "markers": {
          const panel = document.getElementById("zb-th-idle-panel")!;
          el.hidden = true;
          panel.classList.remove("hidden");
          panel.querySelector("button")?.focus();
          break;
        }
        case "offer":
          offerForm(host,p,()=>{
            pause(); save();
            if (tab === "edit") mode = "local";
            draw('[data-act="offer"]');say("条件已更新，旧承诺需复核。确认新字幕后再交付。");
          }); break;
        case "generate": generate(); break;
        case "manual-source": source(); break;
        case "source": source(Number(d.i)); break;
        case "revise-review": source(undefined,Number(d.i)); break;
        case "remove-review":
          sceneNotes(p,scene).reviews = scene.reviews.filter((_,i) => i !== Number(d.i));
          save(); draw(); say("已撤回。依赖该判断的 AI 候选已失效，交付稿保持不变。");
          refreshLoop();
          break;
        case "read":
          pause(); startReading(host,p,scene,versions,pair,controls.scenes,()=>{
            draw('[data-act="read"]'); say("已保存一份本机反馈。");
          }); break;
        case "responses":
          window.zbDownloadText(p.id+"-试读.json",JSON.stringify(responses(p).filter(r => r.scene === scene.signature).map(({scene:_,...r})=>r),null,2)); break;
        case "clear-responses":
          openForm(host,"清除此段反馈","<p>会删除这个片段当前条件下所有版本的本机试读记录。此操作不可撤回。</p>","确认清除",()=>{
            removeResponses(p,scene); draw(); say("已清除此段反馈。");
          }); break;
        case "publish":
          if (!conflict()) downloadSubtitles(p,"srt-en");
          break;
        case "proof":
        case "final":
          if (!conflict()) downloadSubtitles(p,"srt-bi",d.act === "proof");
          break;
        case "package": {
          if (conflict()) return;
          const old = btn.innerHTML;
          btn.disabled = true;
          btn.textContent = "打包中…";
          const version = p.dramaSavedAt;
          try {
            const data = await productionPackage(p);
            if (!live()) return;
            if (p.dramaSavedAt !== version || hasUnsavedCues()) throw new Error("打包期间稿件有变动，请按新稿重新下载。");
            downloadBlob("ZhihuBridge-"+p.id.replace(/[^a-z\d_-]/gi,"-").slice(0,80)+"-"+store.getTargetLang(p)+".zip",data);
            say("制作包已备好。解压后打开 storyboard.html 可离线审片或打印。");
          } finally {
            btn.innerHTML = old;
            btn.disabled = false;
          }
          break;
        }
        case "shots":
        case "json":
          if (!conflict()) window.zbDownloadText(p.id+"-分镜交接单."+(d.act === "json" ? "json" : "md"),d.act === "json" ? JSON.stringify(handoff(p),null,2) : shotListMarkdown(p));
          break;
      }
    } catch (err) {
      say(err instanceof Error ? err.message : "操作失败，请重试。");
    }
  };
  if (workspace) mountCueEdits(workspace,p,()=>{
    remember();
    window.htmx.ajax("get","/hx/workbench/"+p.id+"/content",{target:"#main-view",swap:"innerHTML show:none"});
  });
  draw(old?.focus);
  if (!old) controls.seek(start);
}
