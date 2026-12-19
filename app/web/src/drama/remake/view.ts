import { escapeHtml as e } from "../../ui/html"
import { icon } from "../../ui/icons"
import { brokenChains, drillLine, doorIndices, adjacent, complete, impact, isCurrent, photoRewrite, questions, type Draft } from "./model"
import { cueSeconds, referenceFor, framing, familyFraming, isDoorScene, doorLine, checkDoors, omitted, compact, elapsedText, loopStats } from "./review"
import { hasLiveLlm, isOfflineMode, type DramaAdvice } from "../../engine/llm"
import { cleanFilm, demo, filmPath, gateMarkByLine, gateTimelineMarks, leadsAt, gateEditorial, lineCount } from "./story"
import type { Source } from "../adaptation/model"
import { clock, timeline } from "./timeline"
import type { stages, Tier } from "../conflict"
import { screeningSummary, simulationPanel, type Simulation } from "./screening"
import { matrix } from "./matrix"
import { buildCrossEpisodeMocks, detectEpisodePlan, episodeOfBeat, formatBeatLocation } from "./episodes"
import "./remake.css"

export type Ui = {
  stage:typeof stages[number]; tier:Tier; immutable?:string; simulation?:Simulation
  advice?:DramaAdvice; adviceOffline?:boolean; cached?:boolean; maxCps:number; card?:{text:string;offer:string;conflict:string}
  trial?:string; voice:"cn"|"us"; archived:boolean; tab:number; playing:boolean; speed:number; fraction:number; literal:boolean; project:boolean; stale:boolean
  canSync:boolean; query:string; hits:Source[]; message:string; busy:boolean; storageError:boolean; matrixOpen?:boolean; conflictsOpen?:boolean
}
export const button=(id:string,label:string,cls="",attrs="")=>`<button type="button" data-rm="${id}" class="rm-btn ${cls}" ${attrs}>${label}</button>`
const jump=(j:number,s:string,cls="")=>button("go-"+j,s,cls)
const pad=(n:number)=>String(n).padStart(2,"0")
function stage(d:Draft,u:Ui) {
  const b=d.beats[d.focus]
  if(d.demo && d.focus<lineCount){
    return `<section class="rm-screen rm-movies" aria-label="中美成片同步播放">
      <div class="rm-pair">${(["cn","us"] as const).map(k=>`<figure data-cut="${k}">
        <video playsinline preload="metadata" poster="${filmPath+k}.webp" src="${cleanFilm(k)}" aria-label="${k==="cn"?"中式版":"美式版"}成片"></video>
        <button type="button" data-voice="${k}" class="film-audio"></button>
        <span class="rm-badge"></span><div class="rm-line"><strong></strong></div>
      </figure>`).join("")}</div>
    </section>`
  }
  const page=(label:string,text:string,gloss="")=>`<figure class="rm-page"><figcaption>${label}</figcaption>
    <div class="rm-line"><strong>${e(text)}</strong>${gloss?`<span>${e(gloss)}</span>`:""}</div></figure>`
  return `<section class="rm-screen" aria-label="剧本文字对照"><div class="rm-pair">
    ${page("原剧",b.source)}${u.literal?page("参考译文",b.literal||"暂无参考译文"):page("翻拍稿",b.target||"等待编写翻拍台词",b.gloss)}
  </div></section>`
}

function transport(d:Draft,u:Ui) {
  const i=d.focus,{clips,total}=timeline(d,u.literal,u.voice),n=clips.length
  const picker=`<select aria-label="定位场次" data-scenes>${d.beats.map((s,j)=>`<option value="${j}" ${i===j?"selected":""}>${pad(j+1)}　${e(d.demo?s.source.slice(0,24):s.location+" · "+s.role)}</option>`).join("")}</select>`
  if(!clips[i])return `<footer class="rm-deck rm-row">${jump(0,"← 回到主片分集","blue")}<span>跨集参考场次 · 不参与主戏试播</span>${picker}</footer>`
  const statuses=clips.map((_,j)=>u.stale||!complete(d.beats[j])?"missing":d.approved.includes(j)?"done":"review")
  const names={missing:u.stale?"原稿已变更":"待补全",done:"已复核",review:"待复核"}
  const count=(k:string)=>statuses.filter(s=>s===k).length
  const linked=clips.map((_,j)=>d.demo ? gateMarkByLine.has(j) : false)
  if(!d.demo){
    for(const [j,b] of d.beats.entries()){
      for(const k of b.links){
        if(j<n)linked[j]=true
        if(k<n)linked[k]=true
      }
    }
  }
  const linkLabel=d.demo?"冲突与伏笔":"场次关联"
  const glyph=(path:string)=>`<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="${path}"/></svg>`
  const finished=i===n-1&&u.fraction>=1
  return `<footer class="rm-deck" aria-label="放映进度">
    <div class="rm-stats"><span>${d.demo?"全片":"本稿"} <b>${n}</b> ${d.demo?"句":"场"}　已复核 <b>${count("done")}</b>　${linkLabel} <b>${linked.filter(Boolean).length}</b></span>
      ${n>8?picker:""}
      <div class="rm-legend">${d.demo
        ? `<span><i class="mk-danger"></i>关键冲突/伏笔 ${gateTimelineMarks.filter(m=>m.kind==="danger").length}</span><span><i class="mk-warn"></i>动作与改写点 ${gateTimelineMarks.filter(m=>m.kind==="warn").length}</span><span><i class="mk-info"></i>跨集/知乎线索 ${gateTimelineMarks.filter(m=>m.kind==="info").length}</span>${count("done")?`<span><i class="done"></i>已复核 ${count("done")}</span>`:""}`
        : `${(["missing","review","done"] as const).filter(k=>count(k)).map(k=>`<span><i class="${k}"></i>${names[k]}</span>`).join("")}${linked.some(Boolean)?`<span><i class="linked"></i>${linkLabel}</span>`:""}`
      }</div>
    </div>
    <div class="rm-track"><div class="rm-strip" role="group" aria-label="点选片段，拖动定位时间" style="min-width:${d.demo?0:n*29}px">
      ${clips.map(({start,duration},j)=>{
        const b=d.beats[j],state=statuses[j],mk=d.demo?gateMarkByLine.get(j):undefined
        const title=mk ? `${clock(start)} · ${mk.detail} · ${names[state]}` : `${clock(start)} · ${pad(j+1)} ${b.role} · ${names[state]}${linked[j]?" · "+linkLabel:""}`
        return button("go-"+j,`<span class="rm-marks">${mk?`<i class="mk-${mk.kind}"></i>`:""}${state==="done"||!d.demo?`<i class="${state}"></i>`:""}${!d.demo&&linked[j]?'<i class="linked"></i>':""}</span><span class="rm-segment"><span>${pad(j+1)}</span><span> ${e(b.role)}</span></span>`,
          state+(mk?" has-mk mk-"+mk.kind:linked[j]?" has-links":"")+(j===i?" selected":""),`style="flex:${duration} 1 0" title="${e(title)}" aria-label="${e(title)}" aria-current="${j===i?"step":"false"}"`)
      }).join("")}
      <span class="rm-needle" aria-hidden="true"></span>
    </div></div>
    <div class="rm-controls">
      <div class="rm-play">${button("back",glyph("M2 2h1.6v12H2z M14 2 5 8l9 6z"),"",`aria-label="上一${d.demo?"句":"场"}" ${i===0?"disabled":""}`)}
        ${button("play",u.playing?glyph("M3 2h3.5v12H3z M9.5 2H13v12H9.5z")+"暂停":glyph("M3 1.5v13l11-6.5z")+(finished?"重播":"播放"),"blue")}
        ${button("next",glyph("M12.4 2H14v12h-1.6z M2 2l9 6-9 6z"),"",`aria-label="下一${d.demo?"句":"场"}" ${i===n-1?"disabled":""}`)}</div>
      <div class="rm-clock"><b>${d.demo?"":"预估 "}<time>${clock(clips[i].start)}</time> / ${clock(total)}</b><span>第 ${pad(i+1)} / ${pad(n)} ${d.demo?"句":"场"} · ${e(d.beats[i].role)}</span></div>
      <div class="rm-speed"><span>空格 播放　← / → ${d.demo?"切句":"切场"}</span>${[1,2].map(speed=>button("speed-"+speed,speed+"×",u.speed===speed?"on":"","aria-pressed="+(u.speed===speed))).join("")}</div>
    </div>
  </footer>`
}

function alerts(d:Draft,u:Ui){
  const drill=u.trial===drillLine
  const issues=brokenChains(d,u.trial).filter(x=>u.trial?doorIndices.includes(x.at):x.at===d.focus||x.affected.includes(d.focus))
  if(!issues.length)return ""
  const drillCps=drillLine.length/cueSeconds
  return `<div role="alert" class="rm-break"><b>因果断裂警报</b>
    ${drill?`<div>单句 CPS ${drillCps<=u.maxCps?"合格 ✓":"超速"}（原时码 ${cueSeconds.toFixed(2)} 秒 · ${drillCps.toFixed(1)} 字符/秒 ≤ ${u.maxCps}） · 语法通顺 ✓</div>`:""}
    ${issues.map(x=>`<div>✕ 因果断裂 · ${e(x.message)}</div><b>${[x.at,...x.affected].map(i=>"#"+(i+1)).join(" ──✕──> ")}</b>`).join("")}
  </div>`
}
function doors(d:Draft,u:Ui){
  const text=u.trial??d.beats[doorLine].target
  const warning=checkDoors(d,text)
  return `<section class="rm-check" data-check="${warning?"review":"match"}">
    <div class="rm-row"><b>${u.trial?"第 23 句 · 静音试播 · 未写入":text===compact?"第 23 句 · 精简稿已写入":"第 23 句 · 当前翻拍稿"}</b><small>${elapsedText(text)}</small></div>
    <strong lang="en">${e(text)}</strong>
    ${u.trial?`<div class="rm-now">第 ${d.focus+1} 句 · ${u.playing?"播放中":"已暂停"}　${e(d.beats[d.focus].source.split("　").at(-1)!)}</div>`:""}
    ${alerts(d,u)}
    ${photoRewrite(d,text)?`<p class="rm-break">${e(warning)}</p>`:""}
    ${!u.trial?button("drill","试一试 · 台词变短，结尾还能接上吗？","blue"):""}
    ${u.trial===drillLine?`<div class="rm-row">${button("chain-play","连播断裂效果 · 12 秒","blue")}${button("compare","对比方案 A / B / C ↓")}${button("cancel-trial","退出演练")}</div>`:`<div class="rm-row">${button("omit","只留逐客语气","",`aria-pressed="${u.trial===omitted}"`)}${button("keep","试播精简稿","",`aria-pressed="${u.trial===compact}"`)}
    ${u.trial?button("cancel-trial","退出试播","link"):""}${u.trial===compact?button("apply-trial","写入第 23 句","blue",u.stale?"disabled":""):""}</div>
    ${warning?"":"<p><b>用词检查</b>　后门与正门的对应词齐全，仍要核对演员动作。</p>"}`}
    ${u.trial===drillLine?"":button("compare",u.matrixOpen?"收起多方案改编对比 ↑":"多方案改编对比（A / B / C）↓","link")}
    <div class="rm-row">${jump(22,"23 逐客","link")} → ${jump(36,"37 复述","link")} → ${jump(37,"38 揭牌","link")}${button("tab-2","看知乎依据","link")}${u.trial?"":jump(25,"26 家族逼选 →","link")}</div>
  </section>`
}

function detail(d:Draft,u:Ui) {
  const i=d.focus,b=d.beats[i]
  const check=!u.literal&&d.demo&&i===doorLine
  const choice=d.demo&&!u.literal&&[25,43].includes(i)&&b.target===demo[i].target?gateEditorial[i+1]:undefined
  const plan=detectEpisodePlan(d)
  const locText=formatBeatLocation(d,plan,i)
  if(u.trial)return `<div class="rm-prose rm-detail">${doors(d,u)}</div>`
  return `<div class="rm-prose rm-detail">
    <small class="rm-location" ${d.demo&&i<lineCount?"data-main":""}>${e(locText)} · ${d.demo&&i>=lineCount?"跨集参考":"第 "+pad(i+1)+" 句"}</small>
    <div class="rm-row"><h2>${e(choice?.title??b.role)}</h2>${button("ai",icon("sparkles","size-4")+(isOfflineMode()||hasLiveLlm()?" AI 拆戏":check?" AI 拆戏示例":" 拆戏思路"),"link",u.busy?"disabled":"")}</div>
    ${check?doors(d,u):alerts(d,u)+(!d.demo||i<lineCount?button("compare",u.matrixOpen?"收起多方案改编对比 ↑":"多方案改编对比（A / B / C）↓","link"):"")}
    ${!d.demo?button("extract","AI 提取全剧因果链","blue",u.busy||u.stale?"disabled":""):d.focus!==doorLine&&!u.literal&&i===0?button("drill","试一试 · 台词变短，结尾还能接上吗？","link"):""}
    ${check?`<details><summary>查看原剧、译制与镜头要求</summary>`:""}
    ${choice?`<p>${e(choice.remakeReason)}</p>`:`<p>${e(b.function)}</p>`}
    <div class="rm-compare">
      <span>原剧</span><div>${e(b.source)}</div>
      <span>译制</span><div class="${u.literal?"chosen":""}">${e(b.literal||"暂无参考译文")}</div>
      <span>翻拍</span><div class="${!u.literal?"chosen":""}">${e(b.target||"待编写翻拍台词")}${b.gloss?`<small>${e(b.gloss)}</small>`:""}</div>
    </div>
    <div class="rm-rule"><b>${choice?"改编代价":"保留爽点"}</b><span>${e(choice?.remakeTradeoff??b.keep)}</span>
      ${u.literal?`<b>原片约束</b><span>沿用原有事件。切回翻拍稿核对演员动作、道具和取景变化。</span>`:
      `<b>翻拍镜头</b><span>${e(b.shot||"补上动作、道具和前置条件，或让 AI 提议。")}</span>`}
    </div>
    ${choice||(d.demo&&!u.literal&&i===10)?`<div class="rm-row">${jump(10,"11 谁是家人","link")} → ${jump(25,"26 父亲逼选","link")} → ${jump(43,"44 谁入镜","link")}${jump(22,"回第 23 句","link")}</div>`:""}
    ${check?"</details>":""}
    ${u.trial?"":`<div class="rm-row rm-end">${button("edit",icon("sliders","size-4")+"编辑翻拍稿") }${button("tab-1","关联 "+adjacent(d,i).length+" 场 →","link")}${button("approve",d.approved.includes(i)?"撤回本场复核":icon("check","size-4")+"确认本场","blue",u.stale||u.literal?"disabled":"")}</div>`}
  </div>`
}
function related(d:Draft) {
  const i=d.focus,paths=impact(d,i)
  const plan=detectEpisodePlan(d)
  const curEp=episodeOfBeat(plan,i)
  const list=[...paths].sort(([a],[b])=>Number(d.beats[a].art!=null)-Number(d.beats[b].art!=null)||a-b)
  const impactedEps=new Set(list.map(([n])=>episodeOfBeat(plan,n)?.ep).filter((ep):ep is number=>Boolean(ep)&&ep!==curEp?.ep))
  const crossCount=list.filter(([n])=>{
    const targetEp=episodeOfBeat(plan,n)?.ep
    return (targetEp&&curEp&&targetEp!==curEp.ep) || (d.demo&&n>=lineCount)
  }).length
  const mocks=buildCrossEpisodeMocks(d,plan,i).sort((a,b)=>Number(b.impacted)-Number(a.impacted))
  return `<div class="rm-prose"><div class="rm-row"><h2>改动会影响哪几集？</h2>${button("links","调整关联")}</div>
    <section class="rm-ep-plan" aria-label="自动分集识别">
      <div class="rm-ep-plan-head">
        <b>自动识别分集 · 共 ${plan.totalEpisodes} 集</b>
        <span>${e(plan.methodNote)}</span>
      </div>
      <div class="rm-ep-grid">${plan.episodes.map(ep=>{
        const isCur=curEp?.ep===ep.ep
        const isHit=impactedEps.has(ep.ep)
        return `<button type="button" data-rm="go-${ep.startIdx}" class="rm-ep-card${isCur?" is-cur":""}${isHit?" is-hit":""}">
          <div class="rm-ep-card-top"><strong>第 ${ep.ep} 集</strong><em>${ep.timeRange}</em></div>
          <span>${e(ep.title)}</span>
          <small>${isCur?"当前审片集":isHit?"跨集受影响 · 点击核对":`#${pad(ep.startIdx+1)}–#${pad(ep.endIdx+1)}`}</small>
        </button>`
      }).join("")}</div>
    </section>
    <p>${e(formatBeatLocation(d,plan,i))} · 涉及 <b>${crossCount}</b> 处跨集联动（${adjacent(d,i).length} 场直接关联，${list.filter(([,path])=>path.length>2).length} 场间接关联）。修改后须重新复核。</p>
    ${d.extracted?`<div class="rm-rule"><b>AI 提取 · 待复核</b><span>${e(d.beats[i].function)} · 锚点 ${e(d.beats[i].anchors?.join(" / ")||"无")}</span></div>`:""}
    ${d.extracted?`<details open><summary>全剧因果图 · 按场号查看伏笔与回收</summary>
      <div class="rm-graph">${d.beats.map((b,j)=>{
        const next=adjacent(d,j).filter(n=>n>j)
        return next.length?`<div class="rm-row">${jump(j,"#"+(j+1)+" "+e(b.role))}<span>→</span>${next.map(n=>jump(n,"#"+(n+1)+" "+e(d.beats[n].role),"link")).join("")}</div>`:""
      }).join("")||"未提取到跨场关联，可手动调整。"}</div></details>`:""}
    ${d.demo&&i>=lineCount?jump(0,"返回主片分集","link"):""}
    ${list.length?`<h3>本片跨集 / 关联场次（点击直达对应镜头）</h3>`:""}
    ${list.map(([n,path])=>{
      const b=d.beats[n]
      const targetEp=episodeOfBeat(plan,n)
      const isCross=(targetEp&&curEp&&targetEp.ep!==curEp.ep)||(d.demo&&n>=lineCount)
      return jump(n,`<b>${e(formatBeatLocation(d,plan,n))}${isCross?" · 跨集影响":""}　${d.approved.includes(n)?"✓ 已复核":"待复核"}</b>
        <span>${e(b.source)}</span><strong>→ ${e(b.gloss||b.target||"待编写")}</strong>
        <small>${path.length>2?"间接":"直接"} · 路径 ${path.map(j=>"#"+pad(j+1)).join(" → ")}</small>`,"rm-match")
    }).join("")||"<p>当前句暂无同片内直接关联，可点「调整关联」补入。</p>"}
    <h3>延伸跨集推演（基于本片人物与伏笔自动生成）</h3>
    <div class="rm-mock-list">${mocks.map(m=>`<article class="rm-mock-card${m.impacted?" is-hit":""}">
      <div class="rm-mock-head">
        <strong>${e(m.epLabel)} · ${e(m.title)}</strong>
        <span class="rm-mock-badge${m.impacted?" is-hit":""}">${m.impacted?"受当前句影响":"全剧脉络"}</span>
      </div>
      <div class="rm-mock-quote"><span>${e(m.speaker)}</span>${e(m.zh)}<em lang="en">${e(m.en)}</em></div>
      <p>${e(m.reason)}</p>
      <div class="rm-mock-links"><span>关联主片台词：</span>${m.linkedBeats.filter(idx=>idx<d.beats.length).slice(0,5).map(idx=>jump(idx,"#"+pad(idx+1),"link")).join("")}</div>
    </article>`).join("")}</div></div>`
}
function evidence(d:Draft,u:Ui) {
  const i=d.focus
  const stats=loopStats(d,u.stale)
  const reference=referenceFor(i)
  const here=stats.current.filter(n=>n.beat===i)
  return `<div class="rm-prose rm-evidence">
    <div class="rm-row"><h2>哪条经验会改变第 ${i+1} ${d.demo&&i<lineCount?"句":"场"}？</h2>${button("tab-0","返回改编","link")}</div>
    <p>${d.approved.includes(i)&&!u.stale?"已复核":"待复核"} · ${e(d.beats[i].target||d.beats[i].source)}</p>
    ${button("zhida","问知乎直答：这场戏在海外会被怎么理解？","blue",u.busy||u.stale?"disabled":"")}
    ${u.advice?`<section class="rm-advice"><b>${u.adviceOffline?"知乎直答 · 因果链与语境诊断":`知乎直答 · zhida-fast-1p5 · ${u.cached?"已保存建议":"本次生成"}`}</b>
      <p>可能理解　${e(u.advice.reading)}</p><p>误读风险　${e(u.advice.risk)}</p><p>改编建议　${e(u.advice.suggestion)}</p>
      <small>AI 推断，未核实原文。下列线索独立提供，不作为模型引文。</small></section>`:""}
    ${d.demo?leadsAt(i).map((lead,j)=>`<section class="rm-advice"><small>知乎线索 · 待人工核对</small>
      <div><a class="rm-link" target="_blank" rel="noopener noreferrer" href="${lead.url}"><sup>[${j+1}]</sup> ${e(lead.title)} ↗</a></div>
      ${e(lead.ask)} ${button("lead-"+j,"记录立场","link")}</section>`).join(""):""}
    ${d.demo?`<div class="rm-rule">
      <small>预置原帖 · 写作方法 · ${here.some(n=>n.url===reference.url)?"判断已记录":"待核对"}</small>
      <a class="rm-link" target="_blank" rel="noopener noreferrer" href="${reference.url}">${reference.title} ↗</a>
      <p>“${reference.quote}”</p>
      <p>编辑提问　${isDoorScene(d)?"继母当时赶人走的动作，能解释女儿后来为何指着楼名反击吗？":reference===familyFraming?"只看父女的神情，你能说出父亲让她在谁和谁之间选吗？":reference===framing?"如果看不清谁接过手机，观众会以为谁也进了全家福？":"这句承接了哪个动作？删掉后，后文还能看懂吗？"}</p>
      <div class="rm-row">${button("craft",here.some(n=>n.url===reference.url)?"重新核对判断":"核对并记下判断","link")}${i===doorLine&&!u.literal?button("keep","试播保留伏笔的改法","link"):reference===familyFraming?jump(i===25?27:25,i===25?"回看女儿怎样回答":"回看父亲的条件"):reference===framing?jump(i===43?21:43,i===43?"回看 22 句谁掌镜":"看 44 句谁入镜","link"):""}</div>
    </div>
    <a class="rm-link" href="https://www.33newsnz.com/static/content/xw/gjxww/2025-08-18/1406941424938783139.html" target="_blank" rel="noopener noreferrer">行业参考 · 上观新闻编剧采访转载 ↗</a>
    ${[5,12,37,45].includes(i)?'<small><a class="rm-link" target="_blank" rel="noopener noreferrer" href="https://sjofoundation.org/blog/sharing-a-mothers-love/">美国医院基金会的冠名案例 ↗</a> 可核对现实先例，具体许可仍需另查。</small>':""}`:""}
    ${here.length?`<div class="rm-row">${button("approve",d.approved.includes(i)?"撤回复核":"复核当前稿","blue",u.stale||u.literal?"disabled":"")}${button("recap","写知乎复盘")}</div>`:""}
    <form class="rm-row" data-search><input aria-label="知乎关键词" name="q" required maxlength="100" placeholder="输入关键词检索知乎线索" value="${e(u.query)}"><button class="rm-btn" ${u.busy?"disabled":""}>查知乎</button></form>
    <small>核对原文后记录判断，标题不算依据。</small>
    <a data-search-link class="rm-link" href="https://www.zhihu.com/search?type=content&amp;q=${encodeURIComponent(u.query)}" target="_blank" rel="noopener noreferrer">在知乎站内查找 ↗</a>
    ${u.hits.map((hit,j)=>`<div><small>${hit.origin==="cache"?"知乎线索":"实时检索"} · 待核对</small><br><a class="rm-link" href="${e(hit.url)}" target="_blank" rel="noopener noreferrer">${e(hit.title)} ↗</a>${hit.excerpt?`<p>${e(hit.excerpt)}</p>`:""}${button("hit-"+j,"记下判断","link")}</div>`).join("")}
    ${button("note","手动记录原帖","blue")}
    ${d.notes.map((n,j)=>n.beat===i?`<div class="rm-rule"><a class="rm-link" target="_blank" rel="noopener noreferrer" href="${e(n.url)}">${e(n.stance)} · ${!u.stale&&isCurrent(n,d)?d.approved.includes(i)?"本版已复核":"待复核":"剧本已变，请重核"} ↗</a><p>“${e(n.quote)}”</p><p>${e(n.reason)}</p>${button("revise-"+j,"重新核对","link")}${button("remove-"+j,"撤回","link")}</div>`:"").join("")}
    ${(d.shared??[]).map((s,j)=>`<div class="rm-rule"><a class="rm-link" target="_blank" rel="noopener noreferrer" href="${e(s.url)}">v${s.revision} · 手动登记的知乎复盘 ↗</a>${button("reuse-"+j,"核对后用于本场","link")}${button("unshare-"+j,"移除记录","link")}</div>`).join("")}
    <small>只有本场且与当前版本一致的判断会带入 AI 拆戏。确认发送前，摘录保存在本机。</small></div>`
}
function feedback(d:Draft,u:Ui) {
  const reads=u.stale?[]:d.reads.filter(r=>r.revision===d.revision)
  return `<div class="rm-prose rm-screening">
    ${screeningSummary(d,u.stale)}
    ${simulationPanel(d,u.literal,u.stale,u.busy,u.simulation)}
    <h2>反击回应了哪句羞辱？</h2><p>只向读者展示${d.demo?"全片 "+lineCount+" 句":"当前剧本的"}英文，先请对方独立复述，再看编剧的复核问题。</p>
    <div class="rm-row">${button("read","试读翻拍稿","",u.stale?"disabled":"")}${(d.demo?d.beats.slice(0,lineCount):d.beats).every(b=>b.target.trim()&&b.literal.trim())?button("blind","随机盲读一版","blue",u.stale?"disabled":""):""}</div>
    <small>两稿齐全时可随机展示其中一版。每次请一名新读者独立作答，记录按版本区分。</small>
    <h3>编剧复核</h3><ol>${questions.map(q=>`<li>${q}</li>`).join("")}</ol>
    <h3>本版试读记录 · ${reads.length} 份</h3>
    ${reads.map(r=>`<div class="rm-rule"><b>${r.variant==="literal"?"译制":"翻拍"}</b><p>${e(r.answer)}</p><p>${e(r.payoff)}</p><small>${[r.power,r.humiliation,r.reversal,r.preference].filter(x=>x!==undefined).map(e).join(" · ")}</small>${button("forget-"+d.reads.indexOf(r),"删除","link")}</div>`).join("")||"<p>尚无反馈。试读记录由读者自行填写，不推算观众评分。</p>"}
    <small>修改剧本后，旧反馈不计入新版。导出仅含份数。</small></div>`
}
export function markup(d:Draft,u:Ui) {
  const n=d.beats.length
  const plan=detectEpisodePlan(d)
  return `<div class="rm-wrap">
    <div class="rm-top">
      <div class="rm-top-left">
        <div class="rm-scene-title"><strong>${d.origin==="分集文本"?e(d.title):d.demo?"海外翻拍 · 审片编辑":"短剧放映厅"}</strong>${n?`<span>${e(formatBeatLocation(d,plan,d.focus))}</span>`:""}</div>
        ${d.demo?`<div class="rm-switch rm-view-tabs" role="group" aria-label="子视图切换">${button("films","成片连看","","aria-pressed=false")}<button type="button" class="rm-btn on" aria-pressed="true" disabled>审片编辑</button></div>`:""}
      </div>
      <div class="rm-top-right">
        ${n?`<div class="rm-switch" role="group" aria-label="对照稿件切换">${button("literal",d.demo?"对照：中式英译":"参考译文",u.literal?"on":"","aria-pressed="+u.literal)}${button("remake",d.demo?"对照：美式翻拍":"翻拍对照",u.literal?"":"on","aria-pressed="+!u.literal)}</div>`:""}
        <div class="rm-row rm-tools" role="group" aria-label="审片工具">
          ${button("list",icon("book","size-4")+"全剧目录","rm-tool")}
          ${d.demo?button("offer","片尾核对",u.card?.conflict?"rm-conflict":"rm-tool"):""}
        </div>
      </div>
    </div>
    ${u.storageError?'<p class="rm-alert">无法保存到浏览器，请离开前导出。</p>':""}
    ${u.stale?`<p class="rm-alert">原片已变更。${u.canSync?button("sync","核对原片改动"):"请先导出翻拍稿备份，再重载原稿。"}</p>`:""}
    <p role="status" class="rm-message">${e(u.message)}</p>
    ${d.demo&&!u.project?(()=>{
      const doneConflicts=gateTimelineMarks.filter(m=>d.approved.includes(m.index)).length
      const curMark=gateMarkByLine.get(d.focus)
      return `<details class="rm-conflict-bar" ${u.conflictsOpen?"open":""} aria-label="关键冲突与伏笔快捷复核">
        <summary class="rm-conflict-summary">
          <span class="rm-conflict-head">
            <span class="rm-conflict-label">关键冲突与伏笔（${doneConflicts}/${gateTimelineMarks.length} 已复核）</span>
            ${curMark?`<span class="rm-conflict-cur"><i class="mk-${curMark.kind}"></i>当前 #${pad(curMark.index+1)} ${e(curMark.short)}</span>`:`<span class="rm-conflict-hint">点击展开按伏笔逐项核对</span>`}
          </span>
          <b class="rm-conflict-toggle">${u.conflictsOpen?"收起 ▴":`展开 ${gateTimelineMarks.length} 处 ▾`}</b>
        </summary>
        <div class="rm-conflict-pills" role="navigation" aria-label="关键冲突与伏笔列表">${gateTimelineMarks.map(m=>{
          const ok=d.approved.includes(m.index), active=d.focus===m.index
          return button("go-"+m.index,`<i class="mk-${m.kind}"></i>#${pad(m.index+1)} ${e(m.short)}${ok?" ✓":""}`,`rm-pill is-${m.kind}${active?" on":""}${ok?" ok":""}`,`title="${e(m.detail)}" aria-current="${active?"step":"false"}"`)
        }).join("")}</div>
      </details>`
    })():""}
    ${n?`<div class="rm-grid">${stage(d,u)}
    <section class="rm-inspector">
      <nav aria-label="翻拍工具">${["场景改编","跨集影响","知乎依据","试读验证"].map((s,j)=>button("tab-"+j,s,u.tab===j?"active":"","aria-pressed="+(u.tab===j))).join("")}</nav>
      ${[detail,related,evidence,feedback][u.tab](d,u)}
    </section></div>${transport(d,u)}${u.tab===0&&!u.project?matrix(d,u):""}`:"<p>还没有台词。请导入分集文本，或从原片译制工作台添加剧本。</p>"}
    <p class="rm-foot">翻拍稿独立存于当前浏览器，不覆盖「原片译制」字幕 · 翻拍需要改编授权${d.demo?" · 成片原声不随字幕编辑改变":""}${u.archived?button("archive","下载旧版草稿备份","link"):""}</p>
    </div>`
}
