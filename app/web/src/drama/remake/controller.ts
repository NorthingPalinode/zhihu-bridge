import { GATE, position, archiveKey } from "./project"
import { key } from "./storage"
import { askDramaZhida, recommendDramaQuestions, callLlmChat, hasLiveLlm, isOfflineMode, searchZhihuInternal, type DramaAdvice } from "../../engine/llm"
import { store, LANG_META } from "../../mock/store"
import { escapeHtml as e } from "../../ui/html"
import { dramaLoopStats } from "../../zhihu/loopBar"
import { gateCard, promiseConflict } from "../adaptation/delivery"
import { offerForm, openForm, resultSources } from "../adaptation/forms"
import { postUrl, currentOffer } from "../adaptation/model"
import { brokenChains, drillLine, applyPlan, undoPlan, chainInstruction, parseChain, adjacent, change, invalidate, isCurrent, complete, impact, initialDraft, loadDraft, parseLinks, parseSuggestion, pasted, prompt } from "./model"
import { readerFields, answers, blindInput, screeningInstruction, parseViewers, offlineSimulateViewers } from "./screening"
import { localProfile, scriptLines, stageFor, stages } from "../conflict"
import { markup, type Ui } from "./view"
import { exportDraft } from "./output"
import { clock, timeline } from "./timeline"
import { gateLeads, gateMarkByLine, leadsAt, lineCount, shots, type Beat } from "./story"
import { buildCrossEpisodeMocks, detectEpisodePlan } from "./episodes"
import film from "./films.json"
import { copyVisible } from "../../ui/copyVisible"
import { drillCuts, referenceFor, framing, familyFraming, omitted, compact, doorLine, doorChain, checkDoors, loopStats, publicRecap, remakeSrt, topic } from "./review"
import { downloadBlob } from "../../ui/download"
import { openDirector, takeEvidenceRequest } from "./director"

const value=(f:FormData,k:string)=>String(f.get(k)??"").trim()
const field=(id:string,label:string,v="",rows=0,optional=false,max=800)=> {
  const attrs=`name="${id}" maxlength="${max}" ${optional?"":"required"}`
  return `<label>${e(label)}${rows?`<textarea rows="${rows}" ${attrs}>${e(v)}</textarea>`:`<input ${attrs} value="${e(v)}">`}</label>`
}
function linksOf(f:FormData,i:number,len:number) {
  return parseLinks(value(f,"links").split(/[\s,，、]+/).filter(Boolean).map(Number),i,len)
}
let clear=()=>{}
export function mountRemake(view:HTMLElement) {
  clear()
  const root=view.querySelector<HTMLElement>("#rm")
  if(!root)return
  const host=root
  const p=store.get(host.dataset.project!)
  const loaded=loadDraft(p)
  let d=loaded.draft
  const start=position(p.id)
  if(p.id===GATE&&d.demo&&start>0&&start<=lineCount)d.focus=start-1
  let archived=false
  try{archived=p.id===GATE && !!localStorage.getItem(archiveKey)}catch{/* Storage unavailable */}
  const u:Ui={stage:stageFor(p),tier:stageFor(p).mode,immutable:(p.conflictProfile??localProfile(scriptLines(p))).immutable,maxCps:p.dramaMaxCps??LANG_META.en.maxCps,voice:"cn",archived,canSync:d.demo&&initialDraft(p).demo,tab:0,playing:false,speed:1,fraction:0,project:false,literal:false,query:"",hits:[],message:"",busy:false,stale:loaded.stale,storageError:false,matrixOpen:false,conflictsOpen:false}
  const simKey="zb-simulation:"+p.id
  if(takeEvidenceRequest(p.id))u.tab=2
  try{
    const openTab=sessionStorage.getItem("zb-remake-open-tab:"+p.id)
    if(openTab!=null){
      sessionStorage.removeItem("zb-remake-open-tab:"+p.id)
      const parsedTab=Number(openTab)
      if(parsedTab>=0&&parsedTab<=3)u.tab=parsedTab
    }
  }catch{/* optional */}
  try{
    const saved=JSON.parse(sessionStorage.getItem(simKey)||"null")
    if(saved)u.simulation={input:saved.input,revision:saved.revision,viewers:parseViewers(JSON.stringify({viewers:saved.viewers})),offline:Boolean(saved.offline)}
  }catch{ /* Ignore malformed or unavailable session cache. */ }
  let frame=0, lastTick=0
  let track=timeline(d,u.literal,u.voice)
  let drag:{x:number;left:number;width:number;pointer:number;active:boolean;resume:boolean}|undefined
  const listeners=new AbortController()
  let movies:HTMLVideoElement[]=[]
  let muted=false, attempt=0
  const stop=()=>{
    attempt++
    cancelAnimationFrame(frame)
    u.playing=false
    movies.forEach(v=>v.pause())
  }
  function release(){
    for(const v of movies){v.onerror=null;v.pause();v.removeAttribute("src");v.load()}
    movies=[]
  }
  clear=()=>{stop();release();listeners.abort();clear=()=>{}}
  document.addEventListener("htmx:afterSwap",()=>{
    if(!host.isConnected)clear()
  },{signal:listeners.signal})
  function voice(){
    movies.forEach((v,i)=>{
      const k=i?"us":"cn"
      v.muted=!!u.trial||muted||u.voice!==k
      v.playbackRate=u.speed
      const button=v.parentElement!.querySelector("button")!
      const label=i?"美式版":"中式版"
      button.disabled=!!u.trial
      button.textContent=label
      button.setAttribute("aria-pressed",String(!v.muted))
      button.setAttribute("aria-label",v.muted?"切换到"+label+"原声":"静音")
    })
  }
  function captions(ms:number){
    movies.forEach((v,i)=>{
      const k=i?"us":"cn"
      const at=film.lines.findIndex(l=>ms>=l[k].startMs && ms<l[k].endMs)
      const drill=u.trial===drillLine
      if(i){
        const badge=v.parentElement!.querySelector<HTMLElement>(".rm-badge")!
        const echo=d.beats[36].target.match(/\b(?:service entrance|back door)\b/i)?.[0]
        const label=ms<drillCuts.firstEnd?"#23 · 已删除后门":ms<film.lines[37].us.startMs?
          echo?"#37 · 此处引用了已删除的 "+echo:"#37 · 请核对反击对象":"#38 · 核对正门反击的前因"
        if(badge.textContent!==(drill?label:""))badge.textContent=drill?label:""
      }
      const b=d.beats[at]
      const cnDrill=drill&&!i&&ms>=drillCuts.firstStart&&ms<film.lines[doorLine].cn.endMs
      const text=drill&&i&&ms>=drillCuts.firstStart&&ms<drillCuts.firstEnd?drillLine:cnDrill?(u.literal?d.beats[doorLine].literal:d.beats[doorLine].source.split("　").at(-1)!):!b?"":i?(at===doorLine&&u.trial?u.trial:b.target):u.literal?b.literal:b.source.split("　").at(-1)!
      const line=v.parentElement!.querySelector("strong")!
      if(line.textContent!==text)line.textContent=text
    })
  }
  function setTime(ms:number){
    for(const v of movies)v.currentTime=ms/1000
  }
  function currentMs(){
    const clip=track.clips[d.focus]
    return clip?clip.start+clip.duration*u.fraction:0
  }
  function mediaError(){
    if(!host.isConnected)return
    stop()
    render("无法播放成片，请检查视频加载情况后重试。")
  }
  const adviceBody=()=>{
    const {source,target,function:purpose}=d.beats[d.focus]
    return {source,target,function:purpose,market:d.market}
  }
  const adviceKey=()=>"zb-zhida:"+p.id+":"+d.focus
  function restoreAdvice(){
    u.advice=undefined;u.adviceOffline=false;u.cached=false
    if(!d.beats[d.focus])return
    try{
      const saved=JSON.parse(sessionStorage.getItem(adviceKey())||"null")
      if(saved?.input===JSON.stringify(adviceBody())){u.advice=saved.advice;u.adviceOffline=Boolean(saved.offline);u.cached=true}
    }catch{ /* Optional session cache. */ }
  }
  function localDramaAdvice(i:number):DramaAdvice{
    const b=d.beats[i]
    const ref=referenceFor(i)
    const leads=d.demo?leadsAt(i):[]
    const broken=brokenChains(d).filter(x=>x.at===i||x.affected.includes(i))
    const linked=adjacent(d,i).map(n=>"#"+(n+1)).join("、")||"暂无直接关联场"
    if(d.demo&&doorChain.includes(i)){
      return {
        reading:`北美观众会把「后门逐客 (#23) → 原词复述 (#37) → 正门刻名 (#38)」视为一条完整空间反击弧线；当前稿聚焦：${b.target||b.literal}。`,
        risk:broken.length?`本地因果链检出断裂：${broken[0].message}`:`若为压短读速删去 back door 或随意更改入口词，第 37 句反击和第 38 句门楣揭牌会瞬间失锚（参考原帖《${ref.title}》）。`,
        suggestion:`保留 back door / front door 镜像锚点，同时控制第 23 句 ≤ ${u.maxCps} 字/秒（推荐「Use the back door.」或「Then use the back door.」），并与关联场次 ${linked} 联动核对。`
      }
    }
    if(d.demo&&[25,26,27].includes(i)){
      return {
        reading:`海外观众能通过「血缘认亲 vs 养育恩情」读懂冲突，但对中文「姓林」的家族名号门槛感较弱，更吃当场二选一的压迫感。`,
        risk:broken.length?`本地因果链检出问题：${broken[0].message}`:`直译「be a Lin」易弱化威胁力度；美版用 maid 贬低养母虽能放大羞辱，却会改变父亲原设定，需结合后文 ${linked} 权衡。`,
        suggestion:`推荐将逼选条件明确化（如「Choose us or your mom.」），保持父亲施压与女儿牵养母离场的动作连贯（知乎线索：${leads[0]?.title||ref.title}）。`
      }
    }
    if(d.demo&&[21,41,43,45].includes(i)){
      return {
        reading:`两次合影呼应构成对称反转：前场把养母留在画外掌镜，结尾由养母递手机把继母请出画框，并把门楣全名收入镜头。`,
        risk:broken.length?`本地因果链检出问题：${broken[0].message}`:`第 44 句「our family」单看字幕易被误读为全员合影，强依赖「养母递出银色手机」特写镜头（参考《${ref.title}》）。`,
        suggestion:`若保留递手机特写，可用「our family」保留讽刺回扣；若剪掉交接镜头，建议改为「Your turn. Just the two of us.」并核对 ${linked}。`
      }
    }
    return {
      reading:`当前第 ${i+1} 场承担「${b.role}」作用：${b.function||"推动核心冲突与情绪转折"}。`,
      risk:broken.length?`本地因果链检出断裂：${broken[0].message}`:`需防止直译削弱人物立场或造成读速超标（预算 ≤ ${u.maxCps} 字/秒），并核对关联场次（${linked}）是否同步。`,
      suggestion:`紧扣不可改动红线「${b.keep||"保留人物核心动机"}」，优先用口语短句承接镜头动作（参考：${leads[0]?.title||ref.title}）。`
    }
  }
  function localZhihuHits(query:string,i:number){
    const ref=referenceFor(i)
    const pool=[
      ...leadsAt(i).map(l=>({title:l.title,url:l.url,excerpt:l.ask,origin:"cache" as const})),
      {title:ref.title,url:ref.url,excerpt:`“${ref.quote}” — ${ref.reason}`,origin:"cache" as const},
      ...gateLeads.map(l=>({title:l.title,url:l.url,excerpt:l.ask,origin:"cache" as const})),
      {title:"短剧出海字幕本地化与节奏控制实操讨论",url:topic,excerpt:"围绕单句读速（CPS）、前后伏笔锚点与跨文化改写边界的实操讨论。",origin:"cache" as const}
    ]
    const seen=new Set<string>()
    const dedup=pool.filter(item=>{if(seen.has(item.url))return false;seen.add(item.url);return true})
    const tokens=query.toLowerCase().split(/[\s,，、]+/).filter(t=>t.length>=2)
    const scored=dedup.map((item,idx)=>{
      const hay=(item.title+" "+item.excerpt).toLowerCase()
      const score=tokens.reduce((s,t)=>s+(hay.includes(t)?3:0),0)+(idx===0?2:0)
      return {item,score}
    }).sort((a,b)=>b.score-a.score)
    return scored.slice(0,4).map(x=>x.item)
  }
  const refreshQuery=()=>{
    restoreAdvice()
    u.query=d.beats[d.focus]?.query||""
    u.hits=[]
  }
  refreshQuery()
  function render(message="",save=false,focus="") {
    if(!host.isConnected)return
    if(save)try{localStorage.setItem(key(p.id),JSON.stringify(d));u.storageError=false}catch{u.storageError=true}
    if(save)restoreAdvice()
    u.card=d.demo?gateCard(p):undefined
    u.message=message
    track=timeline(d,u.literal,u.voice)
    const current=host.querySelector(".rm-wrap")
    const offset=current?.querySelector(".rm-track")?.scrollLeft||0
    const pane=host.closest<HTMLElement>("#workspace-scroll")
    const savedScrollTop=pane?pane.scrollTop:window.scrollY
    const savedInspectorTop=current?.querySelector<HTMLElement>(".rm-inspector")?.scrollTop||0
    const next=document.createElement("template")
    next.innerHTML=markup(d,u)
    // Keep the video nodes connected when changing cues so decoding and audio continue.
    if(current && movies.length && next.content.querySelector(".rm-movies")){
      const grid=current.querySelector(".rm-grid")!
      const nextGrid=next.content.querySelector(".rm-grid")!
      grid.querySelector(".rm-inspector")!.replaceWith(nextGrid.querySelector(".rm-inspector")!)
      for(const child of Array.from(current.children))if(!child.matches(".rm-grid"))child.remove()
      while(nextGrid.previousElementSibling)current.prepend(nextGrid.previousElementSibling)
      while(nextGrid.nextElementSibling)current.append(nextGrid.nextElementSibling)
    }else{
      release()
      if(current)current.replaceWith(next.content)
      else host.prepend(next.content)
      movies=Array.from(host.querySelectorAll<HTMLVideoElement>(".rm-movies video"))
      for(const v of movies)v.onerror=mediaError
      if(movies.length)setTime(currentMs())
    }
    const drawer=host.querySelector<HTMLDetailsElement>(".rm-matrix-drawer")
    if(drawer){
      drawer.addEventListener("toggle",()=>{
        u.matrixOpen=drawer.open
        const chev=drawer.querySelector(".rm-matrix-chevron")
        if(chev)chev.textContent=drawer.open?"收起 ▴":"展开对比 ▾"
      })
    }
    const conflictBar=host.querySelector<HTMLDetailsElement>(".rm-conflict-bar")
    if(conflictBar){
      conflictBar.addEventListener("toggle",()=>{
        u.conflictsOpen=conflictBar.open
        const tog=conflictBar.querySelector(".rm-conflict-toggle")
        if(tog)tog.textContent=conflictBar.open?"收起 ▴":"展开 10 处 ▾"
      })
    }
    const nextInspector=host.querySelector<HTMLElement>(".rm-inspector")
    if(nextInspector)nextInspector.scrollTop=savedInspectorTop
    if(pane)pane.scrollTop=savedScrollTop
    else window.scrollTo(0,savedScrollTop)
    requestAnimationFrame(()=>{
      if(!host.isConnected)return
      if(pane)pane.scrollTop=savedScrollTop
      else window.scrollTo(0,savedScrollTop)
    })
    voice()
    if(p.id===GATE && d.demo && d.focus<lineCount)position(p.id,d.focus+1)
    const update=(selector:string,text:string)=>{const el=view.querySelector(selector);if(el)el.textContent=text}
    update("[data-rm-market]",d.market)
    update("[data-rm-progress]",u.stale?"原稿已变更":d.approved.length+"/"+d.beats.length+" 场已复核")
    update("[data-rm-status] [data-count]",u.stale?"原稿已变更":d.approved.length+"/"+d.beats.length+" 场已复核")
    const stats=loopStats(d,u.stale)
    if(!host.dataset.counted||save){
      const totals=dramaLoopStats(p)
      update("[data-rm-notes]",`${totals.posts} 篇原帖线索 · 涉及 ${totals.lines} 句 · 已核对 ${totals.reviewed} 条${stats.expired?" · "+stats.expired+" 待重核":""}`)
      host.dataset.counted="true"
    }
    view.querySelectorAll<HTMLButtonElement>("[data-workspace-header] [data-rm],.zb-studio-flow [data-rm]").forEach(b=>b.disabled=!d.beats.length)
    host.toggleAttribute("data-projecting",u.project)
    const scroller=host.querySelector(".rm-track")
    if(scroller)scroller.scrollLeft=offset
    paint(!drag)
    if(focus)host.querySelector<HTMLElement>(`[data-rm="${focus}"]`)?.focus({preventScroll:true})
  }
  function paint(reveal=false){
    const clip=track.clips[d.focus]
    const needle=host.querySelector<HTMLElement>(".rm-needle")
    if(!clip||!needle)return
    const t=currentMs()
    captions(t)
    needle.style.left=100*t/track.total+"%"
    const time=host.querySelector("time")
    if(time&&time.textContent!==clock(t))time.textContent=clock(t)
    if(reveal){
      const el=host.querySelector(".rm-track")!
      const x=t/track.total*el.scrollWidth
      if(x<el.scrollLeft+4||x>el.scrollLeft+el.clientWidth-20)el.scrollLeft=x-el.clientWidth/3
    }
  }
  function seek(t:number,focus="",fromVideo=false,redraw=false){
    if(!fromVideo)setTime(t)
    const j=track.clips.findIndex(c=>c.end>t)
    const target=j<0?track.clips.length-1:j
    const clip=track.clips[target]
    if(!clip)return
    const changed=target!==d.focus,finished=t>=track.total
    const wasFinished=u.fraction===1
    u.fraction=finished?1:Math.max(0,(t-clip.start)/clip.duration)
    if(changed){d.focus=target;refreshQuery();u.tab=0}
    if(finished)stop()
    if(redraw||changed||finished!==wasFinished)render(finished?"本段试播完毕":"",false,focus)
    else paint()
  }
  function tick(now:number){
    const c=track.clips[d.focus]
    if(!u.playing||!host.isConnected||!c)return
    const delta=Math.max(0,now-lastTick)*u.speed
    lastTick=now
    const focused=host.querySelector('[data-rm="play"]:focus')?"play":""
    if(movies.length){
      const master=movies[u.voice==="cn"?0:1],other=movies[u.voice==="cn"?1:0]
      if(!master.seeking&&!other.seeking&&Math.abs(master.currentTime-other.currentTime)>.15)
        other.currentTime=master.currentTime
      const nowMs=master.currentTime*1000
      const drill=u.trial===drillLine
      if(u.trial && !master.seeking && nowMs>=(drill?drillCuts.lastEnd:film.lines[37].us.endMs)){
        stop()
        cueTrial()
        render("对照结束 · 第 23 句仍为试改，尚未写入。")
        return
      }
      // Two silent cuts, 2.95 s + 9.05 s including reaction shots.
      if(drill && !master.seeking && nowMs>=drillCuts.firstEnd && nowMs<drillCuts.lastStart){
        seek(drillCuts.lastStart)
      }else if(u.trial && !drill && !master.seeking && nowMs>=film.lines[doorLine].us.endMs+120 && nowMs<film.lines[36].us.startMs){
        seek(Math.max(film.lines[36].us.startMs,film.lines[36].cn.startMs))
      }else seek(master.ended?track.total:nowMs,focused,true)
    }else seek(currentMs()+delta,focused)
    if(u.playing)frame=requestAnimationFrame(tick)
  }
  function startPlayback(focus:string){
    if(!track.clips[d.focus])return
    if(u.fraction>=1){d.focus=0;u.fraction=0;setTime(0);refreshQuery()}
    u.playing=true;u.tab=0
    render("",false,focus)
    const id=++attempt
    Promise.all(movies.map(v=>v.play())).catch(()=>{if(id===attempt)mediaError()})
    lastTick=performance.now()
    frame=requestAnimationFrame(tick)
  }
  function cueTrial(){
    d.focus=doorLine
    const t=u.trial===drillLine?film.lines[doorLine].us.startMs:Math.max(film.lines[doorLine].us.startMs,film.lines[doorLine].cn.startMs)+20
    setTime(t)
    u.fraction=(t-track.clips[doorLine].start)/track.clips[doorLine].duration
    refreshQuery()
  }
  function go(j:number,focus="") {
    u.trial=undefined
    stop()
    if(!d.beats[j])return
    d.focus=j
    u.fraction=0
    if(track.clips[j])setTime(track.clips[j].start)
    refreshQuery()
    u.tab=0
    render("",false,focus)
  }
  function replace(next:typeof d) {
    d=next;u.fraction=0
    u.stale=false;u.literal=false;u.tab=0
    setTime(0)
    refreshQuery();render("翻拍副本已更新，原片字幕未改动。",true)
  }
  function edit(b:Beat,ai=false) {
    const i=d.focus
    const dialog=openForm(host,ai?"核对 AI 提议 · 保存才会替换本场":"编辑翻拍稿 · "+b.location,
      `<p>原剧　${e(b.source)}</p>${ai?`<p>当前稿　${e(d.beats[i].target||"暂未编写")}</p><p>AI 提议　${e(b.target)}</p><p>关联场号　${d.beats[i].links.map(n=>n+1).join("、")||"无"} → ${b.links.map(n=>n+1).join("、")||"无"}</p>`:""}`+field("role","剧情功能",b.role,0,false,40)+
      field("function","冲突与改编理由",b.function,2)+field("keep","不能改掉的内容",b.keep,2)+
      field("target","英文台词",b.target,3)+'<div hidden data-anchor-warning class="rm-break" role="status"></div>'+field("gloss","中文回译与人物",b.gloss,2,true)+
      field("shot","镜头、道具与拍摄条件",b.shot,3)+
      field("links","本场指向的场号，用逗号分隔",b.links.map(j=>j+1).join(", "),0,true)+
      `<small>改动会让本场与相关场次回到待复核。原片与原声保持不变。</small>`,
      "保存翻拍稿",f=>{
        const updated={...b,links:linksOf(f,i,d.beats.length)}
        const fieldNames:Record<"role"|"function"|"keep"|"target"|"gloss"|"shot",string>={
          role:"剧情功能",function:"冲突与改编理由",keep:"不能改掉的内容",
          target:"英文翻拍稿",gloss:"中文回译与人物",shot:"镜头、道具与拍摄条件"
        }
        for(const k of ["role","function","keep","target","gloss","shot"] as const) {
          updated[k]=value(f,k)
          if(!updated[k]&&k!=="gloss")throw Error("请补全「"+fieldNames[k]+"」")
        }
        change(d,i,updated);u.literal=false;u.tab=0
        render("已保存翻拍稿 · 请核对 "+impact(d,i).size+" 个关联场次。",true)
      })
    const target=dialog.querySelector<HTMLTextAreaElement>("[name=target]")!
    const warning=dialog.querySelector<HTMLElement>("[data-anchor-warning]")!
    const check=()=>{
      const beats=d.beats.slice()
      beats[i]={...b,target:target.value}
      const failures=brokenChains({...d,beats}).filter(x=>x.at===i||x.affected.includes(i))
      warning.hidden=!failures.length
      warning.textContent="因果断裂警报 · "+failures.map(x=>x.message).join("。")
    }
    target.oninput=check
    check()
  }
  function recap(){
    const stats=loopStats(d,u.stale)
    const form=openForm(host,"写给知乎同行的审片复盘",
      `<p>本版已复核 ${stats.reviewed.length} 条判断，来自 ${stats.posts} 篇原帖。待复核和过期判断不进入草稿。</p>
      <small>本机生成，省略片名、台词、手填链接、摘录、编辑备注和读者回答。复制前请复查自行补充的内容。</small>
      <textarea id="rm-public" aria-label="知乎复盘草稿" rows="10">${e(publicRecap(d,u.stale))}</textarea>
      <div data-questions></div>
      <a class="rm-link" href="https://www.zhihu.com/search?type=content&amp;q=短剧出海字幕本地化" target="_blank" rel="noopener noreferrer">检索知乎相关问题 ↗</a>
      <div class="rm-row"><button type="button" class="rm-btn blue" data-copy>复制分享稿</button>
        <a class="rm-link" href="${topic}" target="_blank" rel="noopener noreferrer">去知乎讨论短剧创作 ↗</a></div>
      <small>不会自动发布。若已手动发布，可登记回答或文章链接，供下一场复核。登记仅作本地记录。</small>
      <label>已发布链接（选填）<input name="published" type="url" placeholder="https://www.zhihu.com/question/…/answer/…"></label>`,
      "完成",f=>{
        if(!value(f,"published"))return
        const url=postUrl(value(f,"published"))
        if(!url||!/(?:\/answer|\/p)\/\d+\/?$/.test(url))throw Error("请填写知乎回答或文章的完整链接。")
        d.shared=[{url,revision:d.revision,beat:d.focus},...(d.shared??[]).filter(s=>s.url!==url)]
        u.tab=2
        render("已在本机登记。核对新反馈后，可在其他场次引用。",true)
      })
    const qHost=form.querySelector<HTMLElement>("[data-questions]")!
    if(isOfflineMode()){
      qHost.innerHTML=`<small>相关知乎讨论推荐</small>`+
        gateLeads.map(l=>`<a class="rm-link block text-primary text-sm" href="${e(l.url)}" target="_blank" rel="noopener noreferrer">${e(l.title)} ↗</a>`).join("")
    }else if(d.demo){
      void recommendDramaQuestions(qHost)
    }
    form.querySelector<HTMLButtonElement>("[data-copy]")!.onclick=()=>void copyVisible("rm-public","分享稿已复制，尚未发布。")
  }
  function note(j?:number,url="") {
    const index=d.focus
    const old=j==null?d.notes.find(n=>n.url===url&&n.beat===index):d.notes[j]
    const source=referenceFor(index)
    const preset=d.demo&&url===source.url
    openForm(host,"核对知乎原帖",field("url","原帖链接",old?.url||url)+field("quote","原文短摘 · 确认 AI 拆戏时才发送",old?.quote||(preset?source.quote:""),2,false,120)+
      `<label>对这版的判断<select name="stance">${["支持","反对","限定条件"].map(s=>`<option ${(old?.stance||(preset?"限定条件":"支持"))===s?"selected":""}>${s}</option>`).join("")}</select></label>`+
      field("reason","它影响了哪个动作或决定？",old?.reason||(preset&&(doorChain.includes(index)||source===framing||source===familyFraming)?source.reason:""),3)+
      '<label><input required type="checkbox"> 我已打开原帖，核对上下文和摘录</label>',"保存依据",f=>{
        const url=postUrl(value(f,"url")),quote=value(f,"quote"),reason=value(f,"reason")
        if(!url||!quote||!reason)throw Error("请填写有效知乎原帖链接、摘录与判断。")
        if(d.focus!==index)throw Error("场次已变化，请重新打开核对。")
        const n={url,quote,reason,stance:value(f,"stance"),beat:d.focus,checked:JSON.stringify(d.beats[d.focus])}
        const slot=j??d.notes.findIndex(v=>v.beat===d.focus&&v.url===url)
        if(d.notes.some((v,k)=>k!==slot&&v.beat===index&&v.url===url))throw Error("本场已记录这个原帖，请重新核对已有判断。")
        if(slot<0)d.notes.push(n);else d.notes[slot]=n
        d.approved=d.approved.filter(n=>n!==d.focus)
        render("判断已记录，请复核当前稿。",true)
      })
  }
  async function analyze(){
    if(u.stale){render("原稿已变更，请同步后再拆戏。");return}
    const i=d.focus,body=prompt(d,i,store.get(p.id)),payload=JSON.stringify(body)
    if(isOfflineMode()||!hasLiveLlm()){
      const b=d.beats[i]
      const offline=isOfflineMode()
      const example=d.demo&&i===doorLine&&!u.literal
      const issues=brokenChains(d).filter(x=>x.at===i||x.affected.includes(i))
      const dialog=openForm(host,offline?"AI 拆戏 · 因果链分析":example?"AI 拆戏示例 · 预先生成":"拆戏思路 · "+(d.demo?"编剧预置":"规则分析"),
        `<p>${offline?"已基于因果链与知乎原帖线索生成本场拆戏建议。":"以下是本场的拆戏检查起点。"}</p>
        <p><b>保留什么</b>　${e(b.keep)}</p><p><b>要检查的动作</b>　${e(b.shot||b.function)}</p>
        <p>直接关联　${adjacent(d,i).map(j=>"#"+(j+1)).join("、")||"待标记"}</p>
        ${issues.length?`<div class="rm-break"><b>因果链告警</b><p>${e(issues.map(x=>x.message).join("；"))}</p></div>`:`<p><b>因果链状态</b>　当前锚点未检测到断裂，可继续核对口型与读速。</p>`}
        ${example?`<div class="rm-rule"><b>原始美版　${e(film.lines[i].us.en)}</b>
        <p>只追求短　${omitted} 第 37 句会多出前文没说过的离场方向。</p>
        <p>保留伏笔　${compact} 删掉 Then，靠交出手机的动作承接上句。若剪掉这个动作，建议保留 Then。</p>
        <p>核对第 37 句的复述和第 38 句的揭牌。示例按原始台本生成，未读取后续编辑和笔记。</p>
        <button class="rm-btn blue" type="button" data-example>静音试播保留伏笔版</button></div>`:""}
        ${body.notes.length?"<b>另附本场编辑判断</b>":""}
        ${body.notes.map(n=>`<p>${e(n.stance)} · ${e(n.reason)}</p>`).join("")}
        <small>${offline?"可直接采用上述建议或继续手动编辑。":"连接模型后，须确认发送本场、全剧大纲与本场有效判断。当前可继续手动编辑。"}</small>`,
        "去核对知乎依据",()=>{u.tab=2;render()})
      dialog.querySelector("[data-example]")?.addEventListener("click",()=>{dialog.close();handle("keep")})
      return
    }
    if(payload.length>30000){render("大纲超出本次分析范围，请分批导入。未发送剧本。");return}
    openForm(host,"交给当前模型分析？",`<p>将发送当前场景、${d.beats.length} 场剧情大纲与 ${body.notes.length} 条本场有效摘录及判断。请确认你有权使用这些内容。不会自动采纳。</p>`,"发送并拆解",()=>{
      u.busy=true;render("正在分析冲突和相关场次…")
      void callLlmChat(body.instruction,payload,1800,{jsonMode:true,temperature:0.3}).then(raw=>{
        if(!host.isConnected)return
        u.busy=false
        if(host.querySelector("dialog[open]")){render("另一个编辑窗口已打开，本次建议未写入。");return}
        if(d.focus!==i||JSON.stringify(prompt(d,i,store.get(p.id)))!==payload){render("内容已变化，旧建议已丢弃。");return}
        if(!raw)throw Error()
        const suggestion=parseSuggestion(raw,d,i)
        stop();render();edit(suggestion,true)
      }).catch(()=>{u.busy=false;render("无法取得完整的改编建议，请稍后重试。当前稿未变更。")})
    })
  }
  function consult(){
    if(u.busy||u.stale)return
    const input=JSON.stringify(adviceBody()),cache=adviceKey()
    if(isOfflineMode()){
      const advice=localDramaAdvice(d.focus)
      u.advice=advice;u.adviceOffline=true;u.cached=false
      try{sessionStorage.setItem(cache,JSON.stringify({input,advice,offline:true}))}catch{/* Keep in memory. */}
      render("已基于知乎原帖线索与因果链生成本场诊断。")
      return
    }
    openForm(host,"向知乎直答提问？",`<p>仅发送当前场次原文、英文翻拍台词、剧情功能和目标市场。请确认你有权发送，建议仅供人工核对。本标签页会缓存建议。</p>`,"确认发送",()=>{
      u.busy=true;render("正在询问知乎直答…")
      void askDramaZhida(JSON.parse(input)).then(advice=>{
        if(!host.isConnected||cache!==adviceKey()||input!==JSON.stringify(adviceBody())){render("场次已变化，旧建议已丢弃。");return}
        u.advice=advice;u.adviceOffline=false;u.cached=false
        try{sessionStorage.setItem(cache,JSON.stringify({input,advice,offline:false}))}catch{/* Keep in memory. */}
        render("直答建议已生成，请对照原帖。")
      }).catch(err=>{
        restoreAdvice()
        const msg=["budget","rate_limit"].includes(err.message)?"限流或额度已用完":["disabled","auth"].includes(err.message)?"未配置或鉴权失败":"网络或回答格式异常"
        render("直答"+msg+"。"+(u.advice?"保留缓存建议。":"")+"可手动核对原帖。")
      }).finally(()=>{u.busy=false;render(u.message)})
    })
  }
  function extract(){
    if(d.demo||u.stale||u.busy)return
    if(isOfflineMode()){
      d.extracted=true
      u.tab=1
      render("已按因果与母题规则更新全剧关联。",true)
      return
    }
    if(!hasLiveLlm()){render("未连接模型，未发送剧本。保留本地规则关联和手动编辑。");return}
    const base=d,revision=d.revision
    const limit=Math.min(500,Math.floor(9300/d.beats.length))
    const outline=d.beats.map((b,i)=>[i+1,(b.source+" "+(b.target||b.literal)).slice(0,limit)])
    const batchSize=6 // Keep structured output within the public 1500-token ceiling.
    const batches=Math.ceil(outline.length/batchSize)
    openForm(host,"允许 AI 提取全剧因果链？",`<p>向当前模型发送 ${outline.length} 场大纲（原文与英文，每场最多 ${limit} 字）及市场，共 ${batches} 次请求。不含笔记或试读。确认有权发送后，将替换副本的剧情功能、保留项、锚点与关联，撤回复核。原稿和台词不变。</p>`,"确认发送并提取",()=>{
      u.busy=true
      const run=async()=>{
        const beats:Beat[]=[]
        for(let n=0;n<batches;n++){
          if(!host.isConnected||d!==base||revision!==d.revision)throw Error()
          render("提取全剧因果链 "+(n+1)+" / "+batches)
          const requested=outline.slice(n*batchSize,(n+1)*batchSize).map(row=>Number(row[0]))
          const payload=JSON.stringify({market:d.market,outline,requested})
          if(payload.length>12000)throw Error()
          const raw=await callLlmChat(chainInstruction,payload,4096,{jsonMode:true,temperature:0.1})
          beats.push(...parseChain(raw||"",d,requested))
        }
        if(!host.isConnected||d!==base||revision!==d.revision||host.querySelector("dialog[open]"))throw Error()
        d.beats=beats;d.extracted=true
        invalidate(d,new Set(beats.keys()))
        u.busy=false;u.tab=1;stop();render("已提取 "+beats.length+" 场。请核对关联与锚点。",true)
      }
      void run().catch(()=>{u.busy=false;render("未取得完整有效的因果链或副本已变化。保留原有规则关联与编辑。")})
    })
  }
  function simulate(){
    if(u.busy||u.stale)return
    const literal=u.literal,revision=d.revision,draft=d,input=blindInput(d,literal)
    const warning="AI 模拟预检 · 不替代真人海外调研"
    if(isOfflineMode()){
      const viewers=offlineSimulateViewers(d,literal)
      u.simulation={input,revision,viewers,offline:true}
      try{sessionStorage.setItem(simKey,JSON.stringify(u.simulation))}catch{/* optional */}
      render("AI 模拟预检完成 · 未计入真人试映。")
      return
    }
    if(!hasLiveLlm()){
      openForm(host,warning,"<p>未连接模型。未发送台词，也未生成模拟反馈。请先配置可用模型。</p>","知道了",()=>{})
      return
    }
    if(!input||input.length>30000){
      render(input?"英文台词过长，请分集预检。":"请先补齐英文台词并移除中文。未发送任何内容。")
      return
    }
    openForm(host,warning,`<p>仅将当前${literal?"译制稿":"翻拍稿"}的英文台词发送至当前模型，不含中文原稿、编剧剧透、笔记或真人回答。模拟两位北美竖屏短剧观众盲看后的理解、疑虑与续看意愿。</p>
      <b>仅作编剧自检参考，不计入真人试映统计。结果仅缓存在本机当前标签页。</b>`,"确认发送英文台词",()=>{
      u.busy=true;render("正在模拟两位观众盲读…")
      void callLlmChat(screeningInstruction,input,1800,{jsonMode:true,temperature:0.4}).then(raw=>{
        if(!host.isConnected)return
        u.busy=false
        if(d!==draft||u.literal!==literal||revision!==d.revision||blindInput(d,literal)!==input){render("版本已变更，已丢弃旧预检。");return}
        u.simulation={input,revision,viewers:parseViewers(raw??"")}
        try{sessionStorage.setItem(simKey,JSON.stringify(u.simulation))}
        catch{render("预检完成，本次结果未能缓存。");return}
        render("AI 模拟预检完成 · 未计入真人试映。")
      }).catch(()=>{u.busy=false;render("预检失败，模型不可用或未返回两份有效结果。未更新缓存。")})
    })
  }
  function handle(id:string) {
    const i=d.focus,b=d.beats[i],j=Number(id.split("-")[1]),wasPlaying=u.playing
    const keepPlaying=id==="approve"||id.startsWith("tab-")||id==="compare"||id.startsWith("tier-")
    if(!keepPlaying)stop()
    if(id==="films"&&d.demo){
      position(GATE,d.focus+1)
      const hx=(window as unknown as {htmx?:{ajax:(m:string,u:string,o:{target:string;swap:string})=>void}}).htmx
      hx?.ajax("get","/hx/workbench/heir-gate/films",{target:"#main-view",swap:"innerHTML"})
      return
    }
    if(id==="poster"){
      void import("../../views/release").then(({openRelease})=>openRelease("drama",d,d.focus,false,store.get(p.id)))
      return
    }
    if(id==="director"&&!u.busy&&!u.stale){
      u.trial=undefined
      render()
      const base=d
      const revision=d.revision
      openDirector(d,p,i,(next,at,showSource)=>{
        if(!host.isConnected||base!==d||d.revision!==revision)throw Error("项目有变化，请重新试映。")
        if(next)d=next
        d.focus=at
        u.tab=showSource?2:0
        u.literal=false;u.fraction=0;u.voice="us"
        refreshQuery()
        render(next?"已写入选段。请复核镜头与关联判断，可整组撤销。":"",!!next)
        setTime(currentMs())
      })
      return
    }
    const tier=stages.find(s=>id==="tier-"+s.mode)
    if(tier){
      u.tier=tier.mode
      render("",false,id)
      return
    }
    if(id==="compare"){
      u.matrixOpen=!u.matrixOpen
      render()
      if(u.matrixOpen){
        requestAnimationFrame(()=>{
          host.querySelector<HTMLElement>(".rm-matrix-drawer")?.scrollIntoView({behavior:"smooth",block:"nearest"})
        })
      }
      return
    }
    if(d.demo&&(id==="drill"||id==="chain-play")){
      u.trial=drillLine;u.literal=false;u.tab=0;u.speed=1;u.voice="us"
      track=timeline(d,false,"us")
      cueTrial()
      if(id==="chain-play")startPlayback(id)
      else render()
      return
    }
    const plan=stages.find(s=>id==="fix-"+s.mode)
    if(!u.stale&&(plan||id==="undo-fix")){
      if(u.trial){u.trial=undefined;cueTrial()}
      u.tab=0;u.literal=false
      if(plan){
        if(!applyPlan(d,plan.mode,d.focus,store.get(p.id))){render("没有可写入的变化，保留现有稿件和撤销记录。");return}
        u.tier=plan.mode
      }else undoPlan(d)
      render((plan?"已写入方案 "+plan.letter+" · "+plan.plan:"已整组撤销")+"，关联场次需重新复核。",true)
      host.querySelector(".rm-matrix")?.scrollIntoView({block:"start"})
      return
    }
    if(d.demo&&(id==="omit"||id==="keep")){
      u.trial=id==="omit"?omitted:compact
      u.literal=false
      u.voice="us"
      track=timeline(d,false,"us")
      cueTrial()
      startPlayback(id)
      return
    }
    if(id==="apply-trial"&&u.trial===compact&&!u.stale){
      u.trial=undefined
      cueTrial()
      const old=d.beats[doorLine]
      if(old.target===compact){render("当前稿已是这句，未重复写入。");return}
      change(d,doorLine,{...old,target:compact,gloss:"走后门。"})
      render("已写入第 23 句。请核对第 37、38 句，成片原声保持不变。",true)
      return
    }
    if(u.trial && id!=="play"&&!id.startsWith("speed-")){
      u.trial=undefined
      if(id==="cancel-trial"||id==="tab-2"||id==="recap")cueTrial()
      render()
      if(id==="cancel-trial")return
    }
    if(id==="recap"){if(wasPlaying)render();recap();return}
    if(id==="archive"){
      const raw=localStorage.getItem(archiveKey)
      if(raw)downloadBlob("正门-旧版草稿备份.json",new Blob([raw],{type:"application/json"}))
      if(wasPlaying&&!keepPlaying)render()
      return
    }
    if(id==="list"){
      if(wasPlaying&&!keepPlaying)render()
      if(!d.beats.length){render("请先导入剧本。");return}
      const dlg=document.createElement("dialog")
      dlg.className="ad-dialog rm-toc-dialog"
      const pad2=(n:number)=>String(n).padStart(2,"0")
      let bodyHtml=""
      if(d.demo){
        const plan=detectEpisodePlan(d)
        const mainCount=Math.min(lineCount,d.beats.length)
        const mainReviewed=d.beats.slice(0,mainCount).filter((_,idx)=>d.approved.includes(idx)).length
        const epSections=plan.episodes.map(ep=>{
          const sceneCards=shots.map(([,title,summary],artIdx)=>{
            const indices=d.beats.slice(ep.startIdx,ep.endIdx+1).map((_,k)=>ep.startIdx+k).filter(idx=>(d.beats[idx].art??0)===artIdx)
            if(!indices.length)return ""
            const firstIdx=indices[0], lastIdx=indices[indices.length-1]
            const doneInScene=indices.filter(idx=>d.approved.includes(idx)).length
            const isCurrentScene=indices.includes(i)
            const marks=indices.map(idx=>gateMarkByLine.get(idx)).filter((m):m is NonNullable<typeof m>=>Boolean(m))
            return `<div class="rm-toc-scene${isCurrentScene?" active":""}">
              <button type="button" class="rm-toc-scene-head" data-toc-go="${firstIdx}">
                <span class="rm-toc-no">${pad2(artIdx+1)}</span>
                <span class="rm-toc-info">
                  <strong>${e(title)}<em>#${pad2(firstIdx+1)}–#${pad2(lastIdx+1)}（共 ${indices.length} 句）</em></strong>
                  <small>${e(summary)}</small>
                </span>
                <span class="rm-toc-stat${doneInScene===indices.length?" ok":""}">${doneInScene}/${indices.length} 已复核</span>
              </button>
              ${marks.length?`<div class="rm-toc-marks">${marks.map(m=>`<button type="button" class="rm-toc-chip is-${m.kind}${d.approved.includes(m.index)?" ok":""}" data-toc-go="${m.index}"><i class="mk-${m.kind}"></i>#${pad2(m.index+1)} ${e(m.short)}${d.approved.includes(m.index)?" ✓":""}</button>`).join("")}</div>`:""}
            </div>`
          }).join("")
          return `<div class="rm-toc-section">
            <h4>第 ${ep.ep} 集 · ${e(ep.title)}（${ep.timeRange} · #${pad2(ep.startIdx+1)}–#${pad2(ep.endIdx+1)}）</h4>
            <div class="rm-toc-hook">${e(ep.hook)}</div>
            <div class="rm-toc-grid">${sceneCards}</div>
          </div>`
        }).join("")
        const mocks=buildCrossEpisodeMocks(d,plan,i)
        const mockHtml=`<div class="rm-toc-section">
          <h4>延伸跨集推演（${mocks.length} 集 · 基于本片自动补全）</h4>
          <div class="rm-toc-prequels">${mocks.map(m=>`<button type="button" class="rm-toc-prequel" data-toc-go="${m.linkedBeats[0]??0}">
            <div><strong>${e(m.epLabel)} · ${e(m.title)}</strong><small>${e(m.speaker)}：${e(m.zh)}</small></div>
            <span class="rm-toc-stat">跳转关联句</span>
          </button>`).join("")}</div>
        </div>`
        bodyHtml=`<div class="rm-toc-summary">${e(plan.methodNote)} · 已复核 ${mainReviewed}/${mainCount} 句 · 点击任意场次或伏笔立即跳转</div>${epSections}${mockHtml}`
      }else{
        bodyHtml=`<div class="rm-toc-summary">共 ${d.beats.length} 场 · 已复核 ${d.approved.length} 场 · 点击任意场次直接跳转</div>
          <div class="rm-toc-prequels">${d.beats.map((b0,idx)=>{
            const done=d.approved.includes(idx)
            return `<button type="button" class="rm-toc-prequel${i===idx?" active":""}" data-toc-go="${idx}">
              <div><strong>#${pad2(idx+1)} · ${e(b0.location||b0.role)}</strong><small>${e(b0.source)}</small></div>
              <span class="rm-toc-stat${done?" ok":""}">${done?"✓ 已复核":"待复核"}</span>
            </button>`
          }).join("")}</div>`
      }
      dlg.innerHTML=`<header class="rm-toc-head"><div><h3>全剧目录</h3><span>按场次与跨集线索快速定位</span></div><button type="button" class="rm-btn" data-toc-close>← 返回审片编辑</button></header><div class="rm-toc-body">${bodyHtml}</div>`
      host.append(dlg)
      dlg.addEventListener("click",ev=>{
        const target=ev.target as HTMLElement
        if(target.closest("[data-toc-close]")){dlg.close();return}
        const goBtn=target.closest<HTMLElement>("[data-toc-go]")
        if(goBtn){
          const nextIdx=Number(goBtn.dataset.tocGo)
          dlg.close()
          go(nextIdx)
        }
      })
      dlg.addEventListener("close",()=>dlg.remove())
      dlg.showModal()
      return
    }
    if(id==="play"){
      if(wasPlaying)render("",false,id)
      else startPlayback(id)
      return
    }
    if(id.startsWith("speed-")){
      u.speed=j
      if(wasPlaying)startPlayback(id)
      else render("",false,id)
      return
    }
    if((id==="next"||id==="back")&&(!track.clips[i]||!track.clips[i+(id==="next"?1:-1)])){
      if(wasPlaying&&!keepPlaying)render()
      return
    }
    if(id==="next"||id==="back"||id.startsWith("go-")){
      go(id==="next"?i+1:id==="back"?i-1:j,id)
      return
    }
    if(wasPlaying&&!keepPlaying)render()
    if(id==="project"){u.project=!u.project;render("",false,id);return}
    if(id==="literal"||id==="remake"){u.literal=id==="literal";render("",false,id);return}
    if(id.startsWith("tab-")){
      u.tab=j;render("",false,id)
      host.querySelector(".rm-inspector")?.scrollIntoView({block:"nearest"})
      return
    }
    if(id==="zhida")return consult()
    if(id==="extract")return extract()
    if(id.startsWith("lead-"))return note(undefined,leadsAt(i)[j].url)
    if(id==="offer"&&d.demo){
      offerForm(host,p,()=>{
        const saved=store.save(p.id),card=gateCard(p)!
        render((saved?"":"条件仅在内存生效，请检查存储。")+(card.conflict?"正式交付已拦截 · "+card.conflict+" 可导出审阅稿。":"片尾承诺核对通过 · "+card.offer))
      })
      return
    }
    if(id==="edit")return edit(b)
    if(id==="ai"){void analyze();return}
    if(id==="links"){
      const both=adjacent(d,i)
      openForm(host,"调整直接关联 · 第 "+(i+1)+" 场",field("links","与本场直接相关的场号，清空可断开",both.map(n=>n+1).join(", "),0,true)+
        `<ol>${d.beats.map((s,n)=>`<li>${n+1}　${e(s.location)} · ${e(s.source.slice(0,42))}</li>`).join("")}</ol>`,
        "保存关联",f=>{
          const links=linksOf(f,i,d.beats.length)
          if(links.join()===both.join())return
          const before=impact(d,i)
          for(const n of both) d.beats[n].links=d.beats[n].links.filter(v=>v!==i)
          d.beats[i].links=links
          const after=impact(d,i)
          invalidate(d,new Set([i,...before.keys(),...after.keys()]))
          render("关联已更新，请复核受影响的场次。",true)
        })
      return
    }
    if(id==="craft")return note(undefined,referenceFor(i).url)
    if(id.startsWith("reuse-"))return note(undefined,d.shared![j].url)
    if(id.startsWith("unshare-")){openForm(host,"确认移除已登记链接？","<p>将从本机移除这条知乎复盘链接记录（不会影响知乎原帖）。</p>","确认移除",()=>{d.shared?.splice(j,1);render("已移除本机登记，知乎原帖不受影响。",true)});return}
    if(id==="approve"){
      if(u.stale||u.literal)return
      if(!complete(b)){render("请先补上英文台词与镜头，再确认本场。");return}
      const concerns=d.notes.filter(n=>n.beat===i&&isCurrent(n,d)&&n.stance==="反对")
      const warning=d.demo&&doorChain.includes(i)?checkDoors(d):""
      if(!d.approved.includes(i)&&(concerns.length||warning)){
        openForm(host,"复核仍有分歧的改法",`<p>${e(warning)}</p>${concerns.map(n=>`<p>反对 · ${e(n.reason)}</p>`).join("")}
          <label><input type="checkbox" required> 我已回看关联镜头，仍决定保留这版。</label>`,"确认保留",()=>{
          d.approved.push(i);render("已复核并保留分歧。",true)
        })
        return
      }
      d.approved=d.approved.includes(i)?d.approved.filter(n=>n!==i):[...d.approved,i]
      render(d.approved.includes(i)?"已确认本场 · 原片未改动":"已撤回复核",true,id);return
    }
    if(id==="note")return note()
    if(id.startsWith("hit-"))return note(undefined,u.hits[j].url)
    if(id.startsWith("revise-"))return note(j)
    if(id.startsWith("remove-")){openForm(host,"确认撤回这条知乎依据？","<p>撤回后该场次的复核状态将重置，需要重新核对。</p>","确认撤回",()=>{d.notes.splice(j,1);d.approved=d.approved.filter(n=>n!==i);render("已撤回，请重新复核。",true)});return}
    if(id==="simulate")return simulate()
    if(id==="read"||id==="blind"){
      const variant=id==="blind"&&crypto.getRandomValues(new Uint8Array(1))[0]<128?"literal":"target"
      const cast=film.lines.map(l=>variant==="literal"?l.cn.speaker:l.us.speaker)
      const lines=(d.demo?d.beats.slice(0,lineCount):d.beats).map((b,n)=>b[variant]&&d.demo?cast[n]+"　"+b[variant]:b[variant])
      if(lines.some(s=>!s.trim())){render("请先为本段每场填写翻拍台词。");return}
      openForm(host,"Reader copy",`<div lang="en" class="rm-read">${lines.map(s=>`<p>${e(s)}</p>`).join("")}</div>`+
        field("answer","What happened? Tell it in your own words.","",3)+field("payoff","How did the ending make you feel? Why?","",3)+readerFields()+
        '<small>Do not enter personal details. Your answers stay in this browser.</small>',"Save response",f=>{
          const answer=value(f,"answer"),payoff=value(f,"payoff")
          if(!answer||!payoff)throw Error("Please complete both questions.")
          d.reads.push({...answers(f),answer,payoff,revision:d.revision,variant});render("本版试读记录已保存。",true)
        })
      host.querySelector("dialog[open]")?.classList.add("rm-blind")
      return
    }
    if(id.startsWith("forget-")){openForm(host,"确认删除这条试读记录？","<p>删除后无法恢复该条匿名读者反馈。</p>","确认删除",()=>{d.reads.splice(j,1);render("已删除试读记录。",true)});return}
    if(id==="export"){
      const conflict=()=>gateCard(p)?.conflict||d.beats.slice(0,lineCount).map(b=>promiseConflict(b.target,currentOffer(p))).find(Boolean)||brokenChains(d)[0]?.message||checkDoors(d)||(u.stale?"原片变更待同步":"")
      const block=d.demo?conflict():""
      const asset="/assets/drama/remake/films/"
      const mediaSection=d.demo?`<section class="rm-export-box">
          <b>成片视频 MP4 与独立字幕 SRT</b>
          <div class="rm-export-row">
            <span>中式版</span>
            <div>
              <a class="rm-export-link" download="豪门认亲-中式版-带字幕.mp4" href="${asset}cn.mp4">带字幕 MP4</a>
              <a class="rm-export-link" download="豪门认亲-中式版-无字幕原片.mp4" href="${asset}cn-clean.mp4">无字幕原片 MP4</a>
              <a class="rm-export-link" download="豪门认亲-中式版.srt" href="${asset}cn.srt">中文字幕 SRT</a>
            </div>
          </div>
          <div class="rm-export-row">
            <span>美式翻拍版</span>
            <div>
              <a class="rm-export-link" download="豪门认亲-美式版-带字幕.mp4" href="${asset}us.mp4">带字幕 MP4</a>
              <a class="rm-export-link" download="豪门认亲-美式版-无字幕原片.mp4" href="${asset}us-clean.mp4">无字幕原片 MP4</a>
              <button type="button" class="rm-export-link" data-dl-us-srt>英文字幕 SRT（同步改稿）</button>
            </div>
          </div>
        </section>`:""
      const dialog=openForm(host,"导出海报、视频与字幕",`
        <section class="rm-export-poster">
          <div>
            <b>投放与剧宣海报工作台</b>
            <small>支持 9:16 / 4:5 / 3:4 / 1:1 / 16:9 切割、剧照画面选择、台词微调与发行承诺核对</small>
          </div>
          <button type="button" class="rm-btn blue" data-open-poster>打开海报定制界面 →</button>
        </section>
        ${mediaSection}
        <section class="rm-export-box">
          <b>翻拍制作稿与时间轴（${d.beats.length} 场 · ${d.approved.length} 场已复核）</b>
          ${u.card?`<div class="rm-export-offer">
            <span>片尾投流承诺：${e(u.card.text)} · ${e(u.card.offer)}</span>
            <p class="${block?"rm-break":""}">${block?"正式交付已拦截 · "+e(block)+" 可先下载审阅稿。":"未发现片尾或因果冲突，仍需人工复核。"}</p>
            <button type="button" class="rm-btn" data-offer>核对投放条件</button>
          </div>`:""}
          <label>文档与字幕格式<select name="format"><option value="html">分镜本 HTML · 可打印</option><option value="json">结构化剧本 JSON</option>${d.demo?'<option value="srt">英文审片字幕 SRT · 美版时码 / 46 句</option><option value="final" '+(block?"disabled":"")+'>正式交付 SRT · 美版 46 句</option>':""}</select></label>
        </section>`,"下载制作稿",f=>{
        if(value(f,"format")==="final"){
          if(!d.demo||conflict())throw Error("暂缓正式交付，请先核对冲突。")
          downloadBlob("正门-翻拍交付-v"+d.revision+".srt",new Blob([remakeSrt(d)],{type:"application/x-subrip;charset=utf-8"}));return
        }
        if(value(f,"format")==="srt"){downloadBlob("正门-翻拍审片稿-v"+d.revision+".srt",new Blob([remakeSrt(d)],{type:"application/x-subrip;charset=utf-8"}));return}
        void exportDraft(structuredClone(d),u.stale,value(f,"format"),p,u.card).catch(()=>render("导出失败，请重试或选择 JSON。"))
      })
      dialog.classList.add("rm-export-dialog")
      dialog.querySelector("[data-open-poster]")?.addEventListener("click",()=>{
        dialog.close()
        void import("../../views/release").then(({openRelease})=>openRelease("drama",d,d.focus,false,store.get(p.id)))
      })
      dialog.querySelector("[data-dl-us-srt]")?.addEventListener("click",()=>{
        downloadBlob("豪门认亲-美式版-v"+d.revision+".srt",new Blob([remakeSrt(d)],{type:"application/x-subrip;charset=utf-8"}))
      })
      dialog.querySelector("[data-offer]")?.addEventListener("click",()=>{dialog.close();handle("offer")})
      return
    }
    if(id==="sync"){
      const base=initialDraft(p)
      if(!u.stale||!d.demo||!base.demo)return
      const changes=base.beats.slice(0,lineCount).map((b,n)=>({b,n})).filter(({b,n})=>b.source!==d.beats[n].source||b.literal!==d.beats[n].literal)
      openForm(host,"核对原片改动",`<p>保留已写的翻拍台词和分镜。受影响的场次需要重新复核。</p>${changes.map(({b})=>`<div class="rm-rule"><b>${e(b.location)}</b><p>${e(b.source)}</p><p>${e(b.literal)}</p></div>`).join("")}`,"同步原片参考",()=>{
        for(const {b,n} of changes)change(d,n,{...d.beats[n],source:b.source,literal:b.literal})
        d.snapshot=base.snapshot
        u.stale=false
        render("已同步原片，翻拍台词和分镜已保留。",true)
      })
      return
    }
    if(id==="reset"||id==="import"){
      const add=id==="import"
      openForm(host,add?"导入分集剧本":"重载项目初稿", (add?field("title","片名",d.title,0,false,80)+field("market","目标市场 · 英语翻拍",d.market,0,false,60)+
        field("script","每行一场，格式为「第 1 集 | 原剧台词或情节」","",7,false,120000)+
        "<small>本地按剧情词找关联，支持 150 场，每场 800 字。不会发给模型。</small>":"")+
        '<label><input type="checkbox" required> 替换本项目的翻拍副本、依据和试读记录。原片不受影响。</label>',add?"导入":"确认重载",f=>{
          if(add&&(!value(f,"title")||!value(f,"market")))throw Error("请填写片名和市场。")
          replace(add?pasted(value(f,"script"),value(f,"title"),value(f,"market")):initialDraft(p))
        });return
    }
  }
  // Keep capture on the persistent host when a seek replaces the scene DOM.
  const point=(x:number)=>{
    if(!drag)return
    seek(Math.round(track.total*Math.min(1,Math.max(0,(x-drag.left)/drag.width))))
  }
  host.addEventListener("pointerdown",evt=>{
    const strip=(evt.target as Element).closest(".rm-strip")
    if(!strip||!evt.isPrimary||evt.button!==0)return
    if(evt.pointerType==="touch"&&strip.scrollWidth>strip.parentElement!.clientWidth)return
    const {left,width}=strip.getBoundingClientRect()
    drag={x:evt.clientX,left,width,pointer:evt.pointerId,active:false,resume:u.playing}
  })
  host.addEventListener("pointermove",evt=>{
    if(!drag||drag.pointer!==evt.pointerId)return
    if(!drag.active){
      if(Math.abs(evt.clientX-drag.x)<4)return
      drag.active=true;host.setPointerCapture(evt.pointerId)
      stop();u.trial=undefined;render()
    }
    point(evt.clientX)
  })
  const endDrag=(evt:PointerEvent)=>{
    if(drag?.pointer!==evt.pointerId)return
    const {active,resume}=drag
    if(active&&evt.type==="pointerup")point(evt.clientX)
    drag=undefined
    // Touch browsers may suppress the synthetic click immediately after a scrub.
    if(!active&&evt.pointerType==="touch"&&evt.type==="pointerup"){
      const target=(evt.target as Element).closest<HTMLElement>(".rm-strip [data-rm]")
      if(target?.dataset.rm)handle(target.dataset.rm)
    }
    if(active&&resume&&u.fraction<1)startPlayback("")
  }
  host.addEventListener("pointerup",endDrag)
  host.addEventListener("pointercancel",endDrag)
  host.addEventListener("pointerleave",evt=>{if(!drag?.active)endDrag(evt)})
  view.addEventListener("click",evt=>{
    const target=evt.target as Element
    if(target.matches(".rm-movies video")){handle("play");return}
    const k=target.closest<HTMLElement>("[data-voice]")?.dataset.voice
    if(k==="cn"||k==="us"){
      const t=currentMs()
      muted=u.voice===k?!muted:false
      u.voice=k
      track=timeline(d,u.literal,u.voice)
      seek(t,"",true,true)
      return
    }
    const id=target.closest<HTMLElement>("[data-rm]")?.dataset.rm
    if(id)handle(id)
  },{signal:listeners.signal})
  host.addEventListener("change",evt=>{
    const input=evt.target as HTMLSelectElement
    if(input.matches("[data-scenes]"))go(Number(input.value))
  })
  host.addEventListener("input",evt=>{
    const input=evt.target as HTMLInputElement
    if(input.matches("[name=q]")){
      u.query=input.value
      const link=host.querySelector<HTMLAnchorElement>("[data-search-link]")
      if(link)link.href="https://www.zhihu.com/search?type=content&q="+encodeURIComponent(u.query)
    }
  })
  host.addEventListener("submit",evt=>{
    const form=evt.target as HTMLFormElement
    if(!form.matches("[data-search]"))return
    evt.preventDefault()
    const q=u.query.trim(),i=d.focus
    if(!q||u.busy)return
    stop();u.hits=[]
    if(isOfflineMode()){
      u.hits=localZhihuHits(q,i)
      render("已匹配相关知乎原帖线索，可核对并记录立场。")
      return
    }
    u.busy=true;render("正在检索知乎…")
    void searchZhihuInternal(q).then(items=>{
      u.busy=false
      if(d.focus!==i||u.query.trim()!==q){render();return}
      u.hits=resultSources(items).slice(0,5)
      render(u.hits.length?"已找到原帖线索，请打开核对。":"未取到可核对的原帖。可手动记录链接。")
    })
  })
  document.addEventListener("keydown",evt=>{
    if(evt.defaultPrevented||evt.altKey||evt.ctrlKey||evt.metaKey||evt.isComposing||!host.isConnected||!d.beats.length||document.querySelector("dialog[open]"))return
    const el=evt.target as HTMLElement
    if(el.closest("input,select,textarea,[contenteditable=true],[role=tablist]"))return
    if(!u.project&&el!==document.body&&!host.contains(el))return
    const space=evt.code==="Space"&&(!el.closest("a,button")||!!el.closest(".rm-deck"))
    const id=u.project&&evt.key==="Escape"?"project":evt.key==="ArrowLeft"?"back":evt.key==="ArrowRight"?"next":space?"play":""
    if(id){evt.preventDefault();if(!space||!evt.repeat)handle(id)}
  },{signal:listeners.signal})
  render()
}
