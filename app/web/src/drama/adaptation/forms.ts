import { gateCard } from "./delivery";
import { MARKET_META, PLATFORM_META, type ProjectData } from "../../mock/store";
import { escapeHtml as e } from "../../ui/html";
import { icon } from "../../ui/icons";
import { type Mode, type Offer, type Review, type Scene, type Source,
  MODE_LABELS, MODES, currentOffer, postUrl, references, cueRange, adaptation, offerLabel } from "./model";
import { type ZhihuSearchHit } from "../../engine/llm";

export function openForm(host:HTMLElement, title:string, fields:string, action:string, save:(data:FormData)=>void) {
  const dialog = document.createElement("dialog");
  dialog.className = "ad-dialog";
  dialog.setAttribute("aria-labelledby","ad-form-title");
  dialog.innerHTML = `<form class="ad-stack ad-form">
    <div class="ad-row between"><h3 id="ad-form-title">${e(title)}</h3>
    <button type="button" data-close class="ad-btn" aria-label="关闭">${icon("x","size-4")}</button></div>
    ${fields}<p class="ad-warn" role="alert"></p>
    <div class="ad-row end"><button type="button" data-close class="ad-btn">取消</button>
    <button type="submit" class="ad-btn main">${e(action)}</button></div>
  </form>`;
  dialog.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click",()=>dialog.close()));
  dialog.querySelector("form")!.onsubmit = event => {
    event.preventDefault();
    try {
      save(new FormData(event.currentTarget as HTMLFormElement));
      dialog.close();
    } catch (err) {
      dialog.querySelector("[role=alert]")!.textContent = err instanceof Error ? err.message : "保存失败，请检查输入。";
    }
  };
  dialog.onclose = () => dialog.remove();
  host.append(dialog);
  dialog.showModal();
  return dialog;
}

const read = (data:FormData,key:string) => String(data.get(key) ?? "").trim();
const sourceNames = {live:"实时检索摘要", cache:"缓存摘要", reference:"预置标题 · 待核对",manual:"人工摘录"};
const verdictNames = {support:"支持",against:"反对",context:"限定情境"};
export const modeOptions = (selected:Mode) => MODES.map(mode => `<option value="${mode}" ${selected === mode ? "selected" : ""}>${MODE_LABELS[mode]}</option>`).join("");
export function reviewStatus(scene:Scene, mode:Mode) {
  const reviews = scene.reviews.filter(r => r.mode === mode);
  const negative = reviews.filter(r => r.verdict === "against");
  const positive = reviews.filter(r => r.verdict === "support");
  if (negative.length) return {warn:true, text:(positive.length ? "存在分歧" : "有反对意见")+" · "+negative[0].note};
  if (positive.length) return {warn:false,text:"编辑认为有支持 · "+positive[0].note};
  return {warn:false,text:reviews.length ? "仅有情境说明 · "+reviews[0].note : ""};
}

export function lookupQuery(scene:Scene) {
  const key = scene.cues.map(c => c.zh).join("").match(/跪下|彩礼|继承|白莲花|股份|霸总|免费|离婚|道歉|庄园|信托|解约|婚约|身份|协议|绿茶|股份|背叛|契约/);
  return "短剧出海 "+(key ? key[0]+" " : "")+"字幕本地化";
}

export function resultSources(items:ZhihuSearchHit[]):Source[] {
  return items.flatMap(hit => {
    const url = postUrl(hit?.url);
    if (!url || !["zhihu_open_api","zhihu_cache"].includes(hit.source) || !hit.title?.trim()) return [];
    return [{
      url, title:hit.title.trim().slice(0,240),excerpt:hit.excerpt?.trim().slice(0,300),
      origin:hit.source === "zhihu_cache" ? "cache" as const : "live" as const, retrievedAt:new Date().toISOString(),
    }];
  });
}

export interface SearchState { key:string; query:string; hits:Source[]; loading?:boolean; searched?:boolean }
export function sceneSources(p:ProjectData, scene:Scene, search:SearchState) {
  const sources = new Map<string,Source>();
  for (const source of [...references(p,scene),...scene.reviews,...(scene.key === search.key ? search.hits : [])]) {
    if (!sources.has(source.url) || source.excerpt) sources.set(source.url,source);
  }
  return [...sources.values()];
}

export function sourcePanel(p:ProjectData, scene:Scene, search:SearchState) {
  const sources = sceneSources(p,scene,search);
  const reviewed = new Set(scene.reviews.map(r=>r.url));
  const available = sources.map((r,i)=>({r,i})).filter(({r})=>!reviewed.has(r.url));
  return `<div class="ad-row between"><h3>这条经验适用于这段戏吗？</h3>
      <button type="button" class="ad-btn" data-act="manual-source">${icon("plus","size-4")}手动附原帖</button></div>
    <p class="ad-muted">标题只作线索。核对原帖或检索摘要后，记录对哪一版适用。反对意见会在写入时提醒你。</p>
    <form class="ad-row ad-form" data-search><input required aria-label="知乎检索词" maxlength="80" name="query" value="${e(search.query)}">
      <button class="ad-btn main" ${search.loading ? "disabled" : ""}>${search.loading ? "检索中…" : "检索知乎"}</button>
    </form>
    ${search.searched && !search.hits.length && !search.loading ? `<p class="ad-warn">没有返回可核对的原帖。<a target="_blank" rel="noopener noreferrer" href="https://www.zhihu.com/search?type=content&amp;q=${encodeURIComponent(search.query)}">去知乎搜索 ↗</a>，或<button type="button" class="ad-link" data-act="manual-source">手动附原帖</button>。</p>` : ""}
    ${scene.reviews.length ? '<strong>已核对的判断</strong>' : ""}
    <div class="ad-list">${scene.reviews.map((r,i) => `<div class="ad-source">
      <div><b class="${r.verdict === "against" ? "ad-warn" : "ad-accent"}">${verdictNames[r.verdict]} · ${MODE_LABELS[r.mode]}</b>
      <p>${e(r.note)}</p>
      <details><summary>${sourceNames[r.origin]} · ${e(r.author || "作者未记录")} · 核对于 ${e((r.reviewedAt ?? r.retrievedAt ?? "").slice(0,10))}</summary>
        <blockquote>${e(r.excerpt ?? "")}</blockquote><a target="_blank" rel="noopener noreferrer" href="${e(postUrl(r.url))}">${e(r.title)} ↗</a></details></div>
      <div class="ad-stack"><button class="ad-link" data-act="revise-review" data-i="${i}">再核对</button>
      <button class="ad-link" data-act="remove-review" data-i="${i}">撤回</button></div></div>`).join("")}
    ${scene.reviews.length && available.length ? "<strong>待核对的线索</strong>" : ""}
    ${available.map(({r,i}) => `<div class="ad-source"><div><small>${sourceNames[r.origin]}${r.retrievedAt ? " · "+e(r.retrievedAt.slice(0,10)) : ""}</small>
      <p><a href="${e(r.url)}" target="_blank" rel="noopener noreferrer">${e(r.title)} ↗</a></p>
      ${r.excerpt ? `<blockquote>${e(r.excerpt)}</blockquote>` : ""}</div>
      <button class="ad-btn" data-act="source" data-i="${i}">核对</button></div>`).join("") || (scene.reviews.length ? "" : "<p>这个片段还没有原帖线索。可以调整关键词，只发送必要的检索词。</p>")}</div>`;
}

export function reviewForm(host:HTMLElement, scene:Scene, mode:Mode, source:Source|undefined, done:(value:Review)=>void) {
  const prior = source && scene.reviews.find(r=>r.url===source.url && r.mode===mode);
  const anchored = source && (source.origin === "live" || source.origin === "cache") && !!source.excerpt;
  const snippet = anchored ? source.snippet || source.excerpt! : "";
  const dialog = openForm(host,"核对知乎线索 · "+cueRange(scene.cues),`
    ${source ? `<a target="_blank" rel="noopener noreferrer" href="${e(source.url)}">${e(source.title)} ↗</a>` : `<label>原帖链接<input name="url" required type="url" placeholder="https://www.zhihu.com/question/…"></label>
      <label>文章或问题标题<input name="title" required maxlength="200"></label>`}
    <label>作者（可选）<input name="author" maxlength="64" value="${e(prior?.author ?? source?.author ?? "")}"></label>
    ${anchored ? `<small>${sourceNames[source.origin]} · 请引用以下片段中的连续原文</small><blockquote>${e(snippet)}</blockquote>` : "<small>只填写已获准使用的短摘，手工录入的内容会标明来源。</small>"}
    <label>短摘<textarea name="excerpt" rows="2" required minlength="3" maxlength="120">${e(source?.excerpt?.slice(0,120) ?? "")}</textarea></label>
    <div class="ad-grid2"><label>针对版本<select name="mode">${modeOptions(mode)}</select></label>
    <label>你的判断<select name="verdict"><option value="context">仅限定适用情境</option><option value="support">支持这项改法</option><option value="against">反对这项改法</option></select></label></div>
    <label>在什么情况下成立？<textarea name="note" rows="2" required maxlength="200" placeholder="写明具体镜头、人物关系或适用范围"></textarea></label>`,
    "保存判断", data => {
      const excerpt = read(data,"excerpt"), note = read(data,"note");
      const url = postUrl(source?.url ?? read(data,"url"));
      const title = (source?.title ?? read(data,"title")).trim();
      if (!url || !title) throw new Error("请使用真实的知乎问题、回答或文章链接，搜索页不能作为原帖。");
      if (excerpt.length < 3 || !note) throw new Error("请填写短摘和适用情境。");
      if (anchored && !snippet.includes(excerpt)) throw new Error("在检索摘要中找不到这段连续原文，请核对。");
      const target = read(data,"mode") as Mode;
      done({
        url,title,excerpt,note,reviewedAt:new Date().toISOString(),mode:target,author:read(data,"author"),verdict:read(data,"verdict") as Review["verdict"],
        origin:anchored ? source.origin : "manual",snippet:snippet || undefined,
        retrievedAt:anchored && source.retrievedAt ? source.retrievedAt : new Date().toISOString(),
      });
    });
  if (prior) {
    dialog.querySelector<HTMLSelectElement>("[name=verdict]")!.value = prior.verdict;
    dialog.querySelector<HTMLTextAreaElement>("[name=note]")!.value = prior.note;
    if (prior.excerpt && (!anchored || snippet.includes(prior.excerpt))) dialog.querySelector<HTMLTextAreaElement>("[name=excerpt]")!.value = prior.excerpt;
  }
}

export function offerForm(host:HTMLElement,p:ProjectData, done:()=>void) {
  const offer = currentOffer(p);
  const info = offer.kind !== "unknown" ? p.adaptation?.offerRecord : undefined;
  const card=gateCard(p);
  const dialog = openForm(host,"核对投放条件",`<p>${e(MARKET_META[p.market].label)} · ${e(PLATFORM_META[p.platform ?? "general"].label)}　仅用于当前项目和渠道，切换后请重新确认。</p>
    ${card?`<label>片尾投流承诺 · 独立测试卡，不写入 46 句字幕<textarea name="endCard" maxlength="240" required>${e(card.text)}</textarea></label>`:""}
    <label>实际收费范围<select name="kind">${(["unknown","first","paid","all"] as const).map(k =>
      `<option value="${k}" ${offer.kind === k ? "selected" : ""}>${k === "first" ? "前几集免费，其余付费" : offerLabel({kind:k})}</option>`).join("")}</select></label>
    <label data-episodes>免费集数<input name="episodes" type="number" min="1" max="9999" step="1" value="${offer.kind === "first" ? offer.episodes : ""}" placeholder="请输入实际数字"></label>
    <div data-basis class="ad-stack"><label>条件来源<input maxlength="140" name="source" value="${e(info?.source ?? "")}" placeholder="例如，发行简报或测试输入"></label>
    <label>确认人或岗位<input name="owner" maxlength="50" value="${e(info?.owner ?? "")}" placeholder="例如，渠道运营"></label></div>
    <small>保存后重新核对字幕，不会自动改稿。示例演示请注明「测试输入」。</small>`,
    "更新条件",data => {
      const kind = read(data,"kind") as Offer["kind"];
      const episodes = Number(read(data,"episodes")), source=read(data,"source"), owner=read(data,"owner");
      if (kind === "first" && (!Number.isInteger(episodes) || episodes < 1 || episodes > 9999)) throw new Error("请填写正确的免费集数。");
      if (kind !== "unknown" && (!source || !owner)) throw new Error("请补全条件来源和确认人。");
      if(card&&!read(data,"endCard"))throw Error("请填写片尾文案，可使用无价格承诺的文案。");
      const state = adaptation(p);
      if(card)state.endCard=read(data,"endCard");
      state.offer = kind === "first" ? {kind,episodes} : {kind};
      const same = info && info.source === source && info.owner === owner && JSON.stringify(offer) === JSON.stringify(state.offer);
      state.offerRecord = kind === "unknown" ? undefined : same ? info : {market:p.market,platform:p.platform ?? "general",source,owner,time:new Date().toISOString()};
      p.zhihuFeedback = undefined;
      done();
    });
  const select = dialog.querySelector("select")!;
  const sync = () => {
    const count = dialog.querySelector<HTMLElement>("[data-episodes]")!;
    count.hidden = select.value !== "first";
    count.querySelector("input")!.disabled = count.hidden;
    dialog.querySelector<HTMLElement>("[data-basis]")!.hidden = select.value === "unknown";
  };
  select.onchange = sync;
  sync();
}
