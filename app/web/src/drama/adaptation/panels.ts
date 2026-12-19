import { escapeHtml as e } from "../../ui/html";
import { icon } from "../../ui/icons";
import { LANG_META, store, type ProjectData } from "../../mock/store";
import { analyzeDramaCue } from "../../engine/parser";
import { hasLiveLlm } from "../../engine/llm";
import { gateCard } from "./delivery";
import { type Scene, type Mode, type Analysis, type Decision, cueNo, cueRange, currentOffer, isOfferCue, isPlaceholder, linkedCues, MODE_LABELS, MODE_LIMITS, MODES, offerLabel, references, latestDecisions, lastReversible, PICTURE, pictureWarning, repeatedQuestion } from "./model";
import { type Issue, decisionIsCurrent, inspectDelivery } from "./delivery";
import { reviewStatus } from "./forms";
import { scanProgress } from "../riskScan";
import { experimentRecord } from "./experiment";
import { type Versions } from "./feedback";

export const TABS = {edit:"场景改编", evidence:"知乎依据",read:"试读反馈", delivery:"交付检查"};
export type Tab = keyof typeof TABS;
const byOrigin = {ai:"AI 生成",manual:"编辑底稿",rules:"按条件生成",sample:"预置方案"};
const play = `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="currentColor"><path d="M3 2.7a1 1 0 0 1 1.5-.86l9 5.3a1 1 0 0 1 0 1.72l-9 5.3A1 1 0 0 1 3 13.3z"/></svg>`;

export function presets(p: ProjectData) {
  const cues = p.dramaCues ?? [];
  const scenes: {start:number;count:number;label:string}[] = [];
  function add(start:number,count:number,label:string) {
    if (start < 0 || scenes.some(s => s.start === start)) return;
    scenes.push({start, count:Math.min(cues.length-start,count),label:cueNo(cues[start].index)+" "+label});
  }
  if (p.id==="heir-gate") {
    for (const [i,label] of [[0,"身世"],[22,"后门"],[25,"抉择"],[37,"正门"]] as const) if(cues[i]) add(i,1,label);
  }
  add(cues.findIndex((c,i) => /跪下磕头认错/.test(c.zh) && /跪下.*主人/.test(cues[i+1]?.zh ?? "")),2,"进门");
  add(cues.findIndex(c => /贪图彩礼和股份/.test(c.zh)),1,"彩礼");
  const echo = cues.findIndex((c,i) => !!repeatedQuestion(c,cues[i+1]));
  if (echo !== -1 && !p.isDemo) add(echo,2,"反问");
  add(cues.findIndex(isOfferCue),1,"片尾");
  const topics = [...p.culturalFindings,...p.adLawFindings].filter(f => f.market === p.market && f.excerpt);
  for (const t of topics) {
    if (scenes.length >= 3) break;
    add(cues.findIndex(c => c.zh.includes(t.excerpt)),1,t.excerpt.slice(0,4));
  }
  return scenes;
}

export function panelHeader(p:ProjectData, scene:Scene, tab:Tab, issues:Issue[]) {
  const count = issues.filter(i => i.severity === "stop").length;
  const refs = references(p,scene).length;
  return `<nav class="ad-nav" aria-label="审片工具">
    ${Object.entries(TABS).map(([key,label]) => `<button type="button" data-tab="${key}" aria-pressed="${key === tab}">${label}${key === "delivery" && count ? `<sup>${count}</sup>` : key === "evidence" && refs ? `<span>${refs}</span>` : ""}</button>`).join("")}
  </nav>
  ${tab !== "delivery" ? `<div class="ad-picks ad-row">
    <button class="ad-link" data-act="select" aria-label="选择片段，当前 ${cueRange(scene.cues)}">${cueRange(scene.cues)} ${icon("chevronDown","size-3.5")}</button>
    ${presets(p).map(({start,count,label}) => `<button class="ad-pick" data-jump="${start}" data-count="${count}" aria-pressed="${scene.cues[0] === p.dramaCues![start] && scene.cues.length === count}">${e(label)}</button>`).join("")}
    <button class="ad-link ad-quiet" data-act="here" aria-label="定位当前句" title="定位当前句"><span class="ad-locate">定位当前句</span><svg class="ad-locate-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></svg></button>
  </div>` : ""}`;
}

function historyRow(p:ProjectData,d:Decision,latest:Decision[]) {
  const ok = decisionIsCurrent(p,d,latest);
  return `<details><summary>${cueNo(d.changes[0].index)} · ${MODE_LABELS[d.mode]} · ${LANG_META[d.lang].short} · ${ok ? "已写入" : "历史版本"} · ${e(new Date(d.at).toLocaleString())}</summary>
    ${d.changes.map(c => `<p><bdi>${e(c.previous)}</bdi> → <bdi>${e(c.text)}</bdi></p>`).join("")}
    <p>${e(d.shot)}</p>
    <small>${byOrigin[d.origin]}${d.edited ? " · 手动改过" : ""} · 写入时 ${d.reviews.length} 条编辑判断</small></details>`;
}

/** This deliberately mismatched cut is only a rehearsal. It never touches the project. */
export function rehearsal(scene:Scene, analysis:Analysis):string[] | undefined {
  if (analysis.origin !== "sample") return;
  if (scene.gateDemo) {
    if (scene.cues.length===1 && scene.cues[0].index===23) return ["Then go home."];
    if (scene.cues.length===2 && scene.cues[0].index===22) return ["Join us for a family photo.", "Then go home."];
    return;
  }
  if (scene.cues.length === 2) return [analysis.variants.local.lines[0],analysis.variants.faithful.lines[1]];
  if (scene.lang === "en" && scene.cues.length === 1 && scene.cues[0].zh.includes("彩礼")) {
    return ["You wanted the prenup money and the shares, so you threw me out."];
  }
}

function highlight(line:string) {
  const words = /(Kneel(?:ing)?|Apologize|(?:the )?guest list|prenup money|betrothal gifts|wedding gifts|trust fund|1–\d+|for free|土下座|謝り?|リスト|Discúlpate|Disculparme|de rodillas|lista|اركعي|أركع|اعتذري|أعتذر|القائمة|قائمة الضيوف)/gi;
  return e(line).replace(words,"<mark>$1</mark>");
}

// Keep both readings intact, including right-to-left punctuation. Only emphasize the changed span.
export function compareLine(before:string, after:string, lang:string, sample=false) {
  if (before === after || isPlaceholder(before)) return sample ? highlight(after) : e(after);
  const tokens = (line:string) => line.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{Script=Latin}\p{Script=Arabic}\p{M}\d’']+|\s+|./gu) ?? [];
  const a = tokens(before), b = tokens(after);
  let start = 0, end = 0;
  while (start < Math.min(a.length,b.length) && a[start] === b[start]) start++;
  while (end < Math.min(a.length,b.length)-start && a[a.length-1-end] === b[b.length-1-end]) end++;
  const prev = a.slice(start,a.length-end).join("");
  const next = b.slice(start,b.length-end).join("");
  const old = prev.length > 60 ? before : prev;
  return `${old ? `<span class="ad-before"><span class="sr-only">当前稿改动处</span><del lang="${lang}" dir="auto">${e(old)}</del></span>` : ""}
    <span class="ad-after">${e(b.slice(0,start).join(""))}${next ? `<ins>${e(next)}</ins>` : ""}${e(b.slice(b.length-end).join(""))}</span>`;
}

export function editPanel(p:ProjectData, scene:Scene, analysis:Analysis, mode:Mode, versions:Versions, loading:boolean, trial=false) {
  const v = analysis.variants[mode];
  const comparison = analysis.origin === "ai" ? p.adaptation?.scenes[scene.key]?.proposal?.baseline?.variants[mode] : undefined;
  const countDiff = comparison ? comparison.lines.filter((t,i) => t !== v.lines[i]).length : 0;
  const record = analysis.origin === "ai" ? experimentRecord(p,scene,analysis) : undefined;
  const demo = rehearsal(scene,analysis);
  const preview = trial && !!demo;
  const texts = preview ? demo : versions[mode];
  const hasDraft = texts.some((t,i) => t !== v.lines[i]);
  const blank = texts.some(isPlaceholder);
  const all = p.dramaCues!;
  const offset = all.indexOf(scene.cues[0]);
  const related = linkedCues(p,scene,analysis.related);
  const adjacent = [all[offset-1],all[offset+scene.cues.length]].filter(Boolean);
  const showOffer = scene.cues.some(isOfferCue);
  const selected = new Map(scene.cues.map((c,i) => [c.id,texts[i]]));
  const affected = !blank ? inspectDelivery(p,selected).filter(issue => (issue.severity === "stop" || /反问|所有权|彩礼被改/.test(issue.message)) &&
    (scene.cues.some(c => c.index === issue.index) || issue.index === all[offset+scene.cues.length]?.index && issue.message.includes("反问"))) : [];
  const possible = affected.filter(issue => issue.severity === "stop");
  const hasBoth = scene.cues.length > 1;
  const review = reviewStatus(scene,mode);
  const prev = latestDecisions(p).find(d => d.key === scene.key);
  const warning = pictureWarning(scene,mode,texts);
  const approved = prev && prev.key === scene.key && prev.mode === mode && decisionIsCurrent(p,prev)
    && JSON.stringify(prev.reviews) === JSON.stringify(scene.reviews) && texts.every((t,i) => t === scene.cues[i].en);
  const differs = texts.some((t,i) => t !== scene.cues[i].en);
  const controls = preview ? `<div class="ad-row ad-actions">
    <button class="ad-btn" data-act="rehearse">${play}重播反例</button>
    <span class="ad-space"></span><span class="ad-state">仅演示 · 不写入</span>
    <button class="ad-btn main" data-act="repair">${play}${hasBoth ? "试播两句联动" : "试播保真版"}</button>
  </div>` : `<div class="ad-row ad-actions">
    <button class="ad-btn" data-act="edit">${icon("sliders","size-4")}编辑台词</button>
    ${prev ? `<button class="ad-link" data-act="undo" title="撤销上次写入的 ${cueNo(prev.changes[0].index)}">撤销 ${cueNo(prev.changes[0].index)}</button>` : ""}
    <span class="ad-space"></span>
    <span class="ad-state">${approved ? "已锁定 · AI 将跳过" : blank ? "候选待填写" : differs ? "候选 · 未写入" : "同当前稿 · 待锁定"}</span>
    <button class="ad-btn preview" data-act="preview" ${blank ? "disabled" : ""}>${play}试播这段</button>
    <button class="ad-btn main" data-act="apply" ${blank || approved || possible.length ? "disabled" : ""}>${icon("check","size-4")}${approved ? "已锁定" : differs ? "写入 "+texts.length+" 句" : "锁定这 "+texts.length+" 句"}</button>
  </div>`;
  return `<header class="ad-row between">
    <div class="ad-row ad-title"><h3>${e(analysis.title)}</h3><small>${e(analysis.arc)}</small></div>
    ${demo && !preview ? `<button class="ad-link ad-lesson" data-act="rehearse">${play}${hasBoth ? "只改前一句会怎样？" : "看误改反例"}</button>` : ""}
    <button class="ad-link" data-act="generate" ${loading ? "disabled" : ""}>${icon("sparkles","size-4")}${loading ? "生成中…" : hasLiveLlm() ? "AI 改编" : "编审要求"}</button>
  </header>
  ${showOffer ? offerButton(p) : ""}
  <div class="ad-row between">
    <div class="ad-modes" role="group" aria-label="字幕改编幅度">${MODES.filter(m => !(scene.gateDemo && m==="remake")).map(m =>
      `<button type="button" aria-pressed="${!preview && m === mode}" title="${MODE_LIMITS[m]}" data-mode="${m}">${MODE_LABELS[m]}${reviewStatus(scene,m).warn ? '<span class="ad-warn"> !</span>' : ""}</button>`).join("")}</div>
    ${scene.gateDemo ? '<button type="button" class="ad-link" data-act="open-remake" title="需要改剧情或重拍镜头时，切换到海外翻拍工作台">需改剧情/镜头？去海外翻拍 ↗</button>' : ""}
  </div>
  <div class="ad-lines${preview ? " is-trial" : ""}" aria-label="${preview ? "反例" : "候选台词"}">
    ${scene.cues.map((c,i) => {
      const line = texts[i];
      const missing = isPlaceholder(line);
      const m = analyzeDramaCue({...c,en:line},undefined,scene.lang,{maxCpl:p.dramaMaxCpl,maxCps:p.dramaMaxCps});
      return `<button type="button" class="ad-line" data-listen="${offset+i}" title="定位这句台词">
        <span class="ad-speaker"><b>${cueNo(c.index)}</b> ${e(c.speaker.split(" · ")[0])}</span>
        <span class="ad-body"><span class="ad-source-line">${e(c.zh)}</span>
        <bdi class="ad-translated ${missing ? "ad-muted" : ""}" lang="${scene.lang}" dir="auto">${missing ? "等待填写或使用 AI 改编" : compareLine(c.en,line,scene.lang,analysis.origin === "sample" || analysis.origin === "rules")}</bdi></span>
        <span class="ad-meter ${m.needsFix && !missing ? "ad-warn" : ""}" title="时长 ${m.durationSec} 秒 · 每行最多 ${m.cpl} 字">${missing ? "—" : m.cps+" CPS"}</span></button>`;
    }).join("")}
  </div>
  ${preview ? `<div role="status" class="ad-note is-trial">
    ${scene.gateDemo ? `<div><b>演示反例 · 第 23 句漏掉了后门</b>　${hasBoth?"第 22 句还把掌镜的人改成了入镜的人。":""}第 37 句仍在质问谁让母亲走后门，第 38 句用正门揭牌回应。试播保留门的版本，再核对这两句。</div>` : `<div><b>反例 · ${hasBoth ? "上下句脱节" : "新增了剧情事实"}</b>　${hasBoth ? "命令已经改成道歉，反问却还在说下跪。" : "原文只说彩礼和股份，这里多出了一份婚前协议。"}</div>
    <div>${hasBoth ? "先听两句能否接上，再看是否需要保留下跪的镜头。" : "字数合格也可能改错动机。先核对赠礼关系，再决定能不能移植。"}</div>`}
  </div>` : `<div class="ad-note">
    ${analysis.origin !== "ai" && p.adaptation?.scenes[scene.key]?.proposal ? '<p class="ad-warn">编审输入有变化，旧 AI 候选已失效。需要时可重新生成。</p>' : ""}
    <div><b>${byOrigin[analysis.origin]}${hasDraft ? " · 手改" : ""}</b>　${e(v.reason)}</div>
    <div><button class="ad-link ad-picture" data-act="picture">${scene.picture === "unknown" ? "核对镜头" : PICTURE[scene.picture]} ${icon("chevronDown","size-3.5")}</button>　<span class="${warning ? "ad-warn" : ""}">${e(warning || v.tradeoff)}</span></div>
    ${scene.shotNote ? `<p><b>剪辑批注</b>　${e(scene.shotNote)}</p>` : ""}
    ${review.text ? `<button class="ad-link ${review.warn ? "ad-warn" : ""}" data-tab="evidence">${e(review.text)}</button>` : ""}
    ${v.citation ? `<button class="ad-link" data-tab="evidence">引用 ${v.citation.source} · ${e(v.citation.quote)}</button>` : ""}
    ${affected.slice(0,2).map(i => `<p class="ad-warn">${cueNo(i.index)} · ${i.severity === "stop" ? "冲突" : "提醒"} · ${e(i.message)}</p>`).join("")}
    ${blank && !hasLiveLlm() ? `<p>未连接 AI。可在「编辑台词」中填写改编稿。</p>` : ""}
  </div>`}
  ${controls}
  ${comparison && !preview ? `<details class="ad-ablation">
    <summary>加上知乎摘录和判断后，${countDiff ? countDiff+" 句有变化" : "台词相同"} · 查看对照</summary>
    <div class="ad-stack">
      <small>只比较两次候选，未含手改。生成有随机性，差异不能证明摘录提高了效果。${record ? (record.comparable ? "两次模型名与其余输入一致。" : "模型名或其余输入未能核对。") : "重载后仅保留候选。"}</small>
      ${record ? '<button class="ad-link" data-act="experiment">下载内部对照记录 · 刷新前保存</button>' : ""}
      <div class="ad-grid2">
        ${[comparison,v].map((item,i) => `<div class="ad-box"><b>${i ? "带摘录和判断" : "不带摘录和判断"}</b>
          ${item.lines.map((line,n) => `<p>${cueNo(scene.cues[n].index)}　<bdi lang="${scene.lang}">${e(line)}</bdi></p>`).join("")}
          <small>${e(item.reason)}</small></div>`).join("")}
      </div>
      <div class="ad-row"><button class="ad-btn" data-act="baseline">${play}试播无摘录对照</button>
      <button class="ad-link" data-tab="evidence">查看 ${scene.reviews.length} 条编辑判断</button></div>
    </div>
  </details>` : ""}
  <details class="ad-more"><summary>${hasBoth ? "核对镜头、原稿与上下句" : "查看镜头与上下文"}${related.length ? " · "+related.length+" 处关联" : ""}</summary>
    <div class="ad-stack">
      <p><b>冲突</b>　${e(analysis.conflict)}</p><p><b>保留</b>　${e(analysis.invariant)}</p>
      <p><b>镜头</b>　${e(v.shot)}</p><p><b>试读</b>　${e(analysis.question)}</p>
      ${scene.instruction ? `<p><b>编审要求</b>　${e(scene.instruction)}</p>` : ""}
      ${record && !comparison ? '<button class="ad-link" data-act="experiment">下载单次生成记录 · 刷新前保存</button>' : ""}
      <p><b>当前交付稿</b></p>${scene.cues.map(c => `<p>${cueNo(c.index)}　<bdi>${e(c.en)}</bdi></p>`).join("")}
      <div class="ad-row"><button class="ad-btn" data-act="original">${play}试播当前稿</button>
       ${hasDraft && !preview ? `<button class="ad-link" data-act="discard">撤回手动改动</button>` : ""}
       <button class="ad-link" data-act="markers">全剧标记</button></div>
      ${[...adjacent,...related.map(r => r.cue).filter(c => !adjacent.includes(c))].map(c => `<button class="ad-related" data-jump="${all.indexOf(c)}">
      <b>${cueNo(c.index)} · ${adjacent.includes(c) ? "相邻" : e(related.find(r => r.cue === c)!.reason)}</b>　${e(c.zh)}<br><bdi>${e(c.en)}</bdi></button>`).join("")}
    </div>
  </details>`;
}

function offerButton(p:ProjectData) {
  const offer = currentOffer(p), info = p.adaptation?.offerRecord;
  const card=gateCard(p);
  return `${card?`<p>片尾投流测试卡 · 独立于 46 句字幕　${e(card.text)}</p>`:""}<div class="ad-row ad-offer"><span>${offerLabel(offer)}</span>
    ${offer.kind !== "unknown" && info ? `<small>${e(info.source)} · ${e(info.owner)}</small>` : ""}
    <button data-act="offer" class="ad-link">核对投放条件</button></div>`;
}

export function deliveryPanel(p:ProjectData, issues:Issue[]) {
  const stops = issues.filter(i => i.severity === "stop").length;
  const cues = p.dramaCues ?? [];
  const history = p.adaptation?.history ?? [];
  const latest = latestDecisions(p);
  const undo = lastReversible(p);
  const checks = issues.length-stops;
  const failed = p.riskScan?.parts.filter(part => part.status !== "ok");
  return `<div class="ad-row between">
    <h3>${cues.length} 句 · ${stops ? "有 "+stops+" 项交付冲突" : "本地规则未发现交付冲突"}</h3>
    <span class="ad-muted">另有 ${checks} 项提醒</span></div>
    ${offerButton(p)}
    ${failed?.length ? `<p class="ad-warn" role="status">AI 扫描未完成。${scanProgress(p.riskScan!.parts,cues.length)}。可在第 02 步重试。</p>`
      : !p.isDemo && !p.riskScanKey ? '<p class="ad-muted">尚未进行全剧 AI 扫描，请人工核对剧情与画面。</p>' : ""}
    <div class="ad-row">
      <button class="ad-btn main" data-act="publish" ${stops ? "disabled" : ""}>${icon("download","size-4")}纯${LANG_META[store.getTargetLang(p)].short} SRT</button>
      <button class="ad-btn" data-act="final" ${stops ? "disabled" : ""}>双语 SRT</button>
      ${stops ? '<button class="ad-btn preview" data-act="proof">下载审阅稿</button>' : ""}
      <button class="ad-btn preview" data-act="package" ${stops ? "disabled" : ""}>${icon("download","size-4")}制作包 ZIP</button>
    </div>
    <small>对外投放请用纯目标语。双语文件保留中文原稿，含原始承诺，仅供校对。</small>
    <div class="ad-row">
      ${!stops ? '<button class="ad-link" data-act="proof">下载审阅稿</button>' : ""}
      <button class="ad-link" data-act="shots">分镜交接单</button>
      <button class="ad-link" data-act="json">分镜 JSON</button>
    </div>
    <small>制作包内有两种 SRT、分镜表和离线审片页。${(p.id === "heir-ep01" || p.id === "heir-gate") && p.isDemo ? "含示例剧照。" : "不含本地视频或匹配的示意素材。"}解压后打开 storyboard.html。${stops ? "修正冲突后才能正式交付。" : "仍需人工复核画面与发行要求。"}</small>
    ${issues.length ? `<div class="ad-list">${issues.map(i => `<button class="ad-related" data-jump="${cues.findIndex(c => c.index === i.index)}"><b class="${i.severity === "stop" ? "ad-warn" : ""}">${cueNo(i.index)} · ${i.severity === "stop" ? "冲突" : "提醒"}</b>　${e(i.message)} ↗</button>`).join("")}</div>` : ""}
    ${history.length ? `<div class="ad-row between"><strong>改编历史 · 最近 ${history.length} 次</strong>${undo ? `<button class="ad-link" data-act="undo">撤销 ${cueRange(undo.changes.map(c => p.dramaCues!.find(row => row.id === c.id)!))}</button>` : "<small>当前条件下无可撤销的写入</small>"}</div>
      <div class="ad-stack">${history.map(d => historyRow(p,d,latest)).join("")}</div>` : "<p>确认写入后，这里会保留改编记录和镜头说明。</p>"}`;
}
