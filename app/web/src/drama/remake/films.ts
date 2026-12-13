import { escapeHtml as e } from "../../ui/html"
import { icon } from "../../ui/icons"
import { GATE, position } from "./project"
import { clock } from "./timeline"
import film from "./films.json"
import "./films.css"
import { openSample } from "./director"

const { lines, scenes, durationMs } = film
const editions = ["cn", "us"] as const
type Edition = typeof editions[number]
type Layout = Edition | "pair"
const labels = { cn: "中式版", us: "美式版", pair: "双片对照" }
const asset = "/assets/drama/remake/films/"
const num = (n:number) => String(n).padStart(2,"0")
const stamp = (ms:number) => clock(ms)+"."+Math.floor(ms%1000/100)
const glyph = (path:string) => `<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`
const play = glyph("M3 1.5v13l11-6.5z")+"播放"
const pause = glyph("M3 2h3.5v12H3z M9.5 2H13v12H9.5z")+"暂停"
// The two soundtracks share the picture edit, not every speech boundary.
const highlights = [
  {from:21,through:22,label:"养母被排挤"},
  {from:36,through:39,label:"正门揭牌"},
  {from:41,through:45,label:"谁进全家福"}
].map(({from,through,label})=>({
  start:Math.min(lines[from].cn.startMs,lines[from].us.startMs),
  end:Math.max(lines[through].cn.endMs,lines[through].us.endMs)+250,label
}))
const body = () => `<div class="rm-wrap film-box">
  <div class="rm-top">
    <div class="rm-scene-title"><strong>成片放映厅</strong><span>${scenes.length} 段 · ${lines.length} 句</span></div>
    <div class="rm-switch" role="group" aria-label="画面布局">
      ${(["pair",...editions] as const).map(k=>`<button class="rm-btn" data-layout="${k}">${labels[k]}</button>`).join("")}
    </div>
    <button class="rm-btn rm-expand" data-expand>${icon("expand","size-4")}<span>大屏审片</span></button>
  </div>
  <div class="film-body">
    <div class="film-stage">
      ${editions.map(k=>`<figure data-film="${k}">
        <video playsinline preload="metadata" aria-label="${labels[k]}成片" poster="${asset}${k}.webp" src="${asset}${k}.mp4"></video>
        <button class="film-audio" data-sound="${k}" aria-label="切换到${labels[k]}原声">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path class="wave" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="quiet" d="m16 9 6 6m0-6-6 6"/></svg>${labels[k]}
        </button>
      </figure>`).join("")}
    </div>
    <section class="film-dialogue" aria-label="中英台词对照">
      <header><strong>逐句对照</strong><select aria-label="定位片段">${scenes.map((s,i)=>`<option value="${i}">${num(i+1)}　${e(s.labelZh)}</option>`).join("")}</select></header>
      <div class="film-case">
        <strong>谁能站进这张全家福？</strong>
        <div><button class="rm-btn" data-highlights>连看三段</button>
        <button class="rm-btn" data-try-line>试改第 23 句 →</button>
        <button class="rm-btn blue" data-film-desk>改戏试映室</button></div>
        <small data-chapter role="status">养母被排挤 → 女儿揭牌 → 母女合影</small>
      </div>
      <div class="film-lines">${lines.map(({cn,us},i)=>`<button data-line="${i}">
        <span><b>${num(i+1)}</b>${e(cn.speaker)} · ${e(us.speaker)}<time></time></span>
        <strong>${e(cn.zh)}</strong><span lang="en">${e(us.en)}</span>
      </button>`).join("")}</div>
    </section>
    <footer class="rm-deck">
      <div class="rm-stats"><span data-caption></span><span class="film-hint">点击画面切换播放状态 · 点击版本标签切换原声</span></div>
      <div class="film-rail">
        <div class="film-cells" aria-hidden="true">${lines.map(()=>"<i></i>").join("")}</div>
        <input aria-label="成片进度" type="range" min="0" max="${durationMs}" step="1" value="0">
      </div>
      <div class="rm-controls">
        <div class="rm-play">
          <button class="rm-btn" data-prev aria-label="上一句">${glyph("M2 2h1.6v12H2z M14 2 5 8l9 6z")}</button>
          <button class="rm-btn blue" data-play>${play}</button>
          <button class="rm-btn" data-next aria-label="下一句">${glyph("M12.4 2H14v12h-1.6z M2 2l9 6-9 6z")}</button>
        </div>
        <div class="rm-clock"><b><time>00:00</time> / ${clock(durationMs)}</b><span data-speaker></span></div>
        <div class="rm-speed"><span>空格 播放　← / → 切句</span>${[1,1.5,2].map(n=>`<button class="rm-btn" data-speed="${n}" aria-pressed="${n===1}">${n}×</button>`).join("")}</div>
      </div>
      <div class="film-status" role="status"></div>
    </footer>
  </div>
</div>
<dialog class="film-download"><header><strong>下载《豪门认亲：别动我保洁养母》</strong><button class="rm-btn" aria-label="关闭">${icon("x","size-4")}</button></header>
  ${editions.map(k=>`<div><strong>${labels[k]}</strong><a download="正门-${labels[k]}.mp4" href="${asset}${k}.mp4">字幕版 MP4</a>
    <a download="正门-${labels[k]}.srt" href="${asset}${k}.srt">字幕 SRT</a></div>`).join("")}
  <a data-json download="正门-中美逐句时间轴.json">下载中美逐句时间轴 JSON</a>
</dialog>`

let detach = () => {}
export function mountFilms(view:HTMLElement) {
  if(!view.isConnected)return
  detach()
  const host = view.querySelector<HTMLElement>("#gate-films")
  if (!host) return
  host.innerHTML = body()
  const el = <T extends HTMLElement=HTMLElement>(s:string)=>host.querySelector<T>(s)!
  const list = (s:string)=>Array.from(host.querySelectorAll<HTMLButtonElement>(s))
  const videos = {cn:el<HTMLVideoElement>('[data-film=cn] video'),us:el<HTMLVideoElement>('[data-film=us] video')}
  const rows=list("[data-line]"), cells=host.querySelectorAll<HTMLElement>(".film-cells i")
  const range=el<HTMLInputElement>("input"), track=el(".film-lines"), timer=el(".rm-clock time")
  const prev=el<HTMLButtonElement>("[data-prev]"), next=el<HTMLButtonElement>("[data-next]")
  const toggle=el("[data-play]"), scene=el<HTMLSelectElement>("select"), status=el(".film-status")
  const dialog=el<HTMLDialogElement>("dialog")
  const timelineUrl=URL.createObjectURL(new Blob([JSON.stringify(film,null,2)],{type:"application/json"}))
  el<HTMLAnchorElement>("[data-json]").href=timelineUrl
  const controller=new AbortController()
  const {signal}=controller
  let layout:Layout="pair", sound:Edition="cn", active=-1, playing=false, frame=0, attempt=0, speed=1, muted=false
  const visible=()=>editions.filter(k=>layout==="pair"||layout===k)
  const current=()=>Math.round(videos[sound].currentTime*1000)
  const last=lines.length-1
  let chapter=-1
  function setChapter(i:number){
    chapter=i
    el("[data-highlights]").textContent=i<0?"连看三段":"退出连看"
    el("[data-chapter]").textContent=i<0?"养母被排挤 → 女儿揭牌 → 母女合影":`第 ${i+1} / 3 段 · ${highlights[i].label}`
  }
  let inCue=false
  function paint(ms:number,force=false) {
    const atEnd=ms>=durationMs
    range.value=String(ms)
    const text=clock(ms)
    if(timer.textContent!==text) {
      timer.textContent=text
      range.setAttribute("aria-valuetext",text)
    }
    const section=scenes.findIndex(s=>s.endMs>ms)
    const selected=section<0?scenes.length-1:section
    if(scene.selectedIndex!==selected)scene.selectedIndex=selected
    const after=lines.findIndex(l=>l[sound].startMs>ms)
    const i=after===-1?last:Math.max(0,after-1)
    if(!playing)toggle.innerHTML=atEnd?"重播":play
    const line=lines[i][sound]
    const onScreen=ms>=line.startMs&&ms<line.endMs
    if(i===active&&inCue===onScreen&&!force)return
    inCue=onScreen
    rows[active]?.removeAttribute("aria-current")
    cells[active]?.classList.remove("now")
    active=i
    position(GATE,i+1)
    if(inCue){
      rows[i].setAttribute("aria-current","true")
      cells[i].classList.add("now")
    }
    prev.disabled=!i; next.disabled=i===last
    el("[data-speaker]").textContent=inCue ? `第 ${num(i+1)} / ${lines.length} 句 · ${line.speaker}` : scenes[selected].labelZh
    const detail=inCue ? `${stamp(line.startMs)} – ${stamp(line.endMs)}` : `第 ${num(selected+1)} / ${scenes.length} 段`
    el("[data-caption]").textContent=`${labels[sound]}${muted?"静音":"原声"}　${detail}`
    const y=rows[i].offsetTop
    if(y<track.scrollTop||y+rows[i].offsetHeight>track.scrollTop+track.clientHeight)
      track.scrollTop=y-(track.clientHeight-rows[i].offsetHeight)/2
  }
  function stop(){
    ++attempt
    playing=false
    cancelAnimationFrame(frame)
    editions.forEach(k=>videos[k].pause())
    paint(current())
  }
  function seek(ms:number,keepChapter=false){
    if(!keepChapter&&chapter>=0)setChapter(-1)
    const t=Math.max(0,Math.min(durationMs,ms))
    for(const k of visible())videos[k].currentTime=t/1000
    paint(t,true)
  }
  function tick(){
    if(!playing||!host?.isConnected)return
    const master=videos[sound]
    const other=videos[sound==="cn"?"us":"cn"]
    if(chapter>=0 && !master.seeking && current()>=highlights[chapter].end){
      if(chapter===highlights.length-1){
        stop()
        setChapter(-1)
        el("[data-chapter]").textContent="再试一次，删掉第 23 句里的 back door。"
        return
      }
      setChapter(chapter+1)
      seek(highlights[chapter].start,true)
    }
    if(master.ended){stop();paint(durationMs);return}
    if(layout==="pair"&&!master.seeking&&!other.seeking&&other.readyState>=2){
      const drift=master.currentTime-other.currentTime
      if(Math.abs(drift)>.16)other.currentTime=master.currentTime
      if(other.paused&&!other.ended) void other.play().catch(()=>{})
    }
    paint(current())
    frame=requestAnimationFrame(tick)
  }
  function start(){
    if(current()>=durationMs-25)seek(0)
    const id=++attempt
    playing=true
    toggle.innerHTML=pause
    status.textContent=""
    const jobs=visible().map(k=>videos[k].play())
    Promise.all(jobs).catch(()=>{
      if(id!==attempt)return
      stop()
      status.textContent="播放未能开始，请重试或选择单版播放。"
    })
    frame=requestAnimationFrame(tick)
  }
  const switchPlay=()=>playing?stop():start()
  function updateSound(){
    for(const k of editions){
      const audible=!muted&&sound===k
      videos[k].muted=!audible
      const button=el(`[data-sound=${k}]`)
      button.setAttribute("aria-pressed",String(audible))
      button.setAttribute("aria-label",audible?"静音":`切换到${labels[k]}原声`)
    }
  }
  function configure(mode:Layout,voice:Edition){
    const t=current(),resume=playing
    stop()
    layout=mode;sound=voice
    el(".film-stage").dataset.mode=layout
    updateSound()
    list("[data-layout]").forEach(b=>{
      const selected=b.dataset.layout===layout
      b.classList.toggle("on",selected)
      b.setAttribute("aria-pressed",String(selected))
    })
    lines.forEach((l,i)=>{
      const {startMs,endMs}=l[sound]
      cells[i].style.left=startMs/durationMs*100+"%"
      cells[i].style.width=(endMs-startMs)/durationMs*100+"%"
      rows[i].querySelector("time")!.textContent=stamp(l[sound].startMs)
    })
    if(t>0||resume||visible().some(k=>videos[k].currentTime>0))seek(t,true)
    else paint(0,true)
    if(resume)start()
  }
  function jump(i:number){
    if(lines[i])seek(lines[i][sound].startMs)
  }
  function expand(on:boolean){
    host!.toggleAttribute("data-wide",on)
    el("[data-expand] span").textContent=on?"退出大屏":"大屏审片"
    paint(current(),true)
  }
  el("[data-highlights]").onclick=()=>{
    stop()
    if(chapter>=0){setChapter(-1);return}
    setChapter(0)
    seek(highlights[0].start,true)
    start()
  }
  el("[data-film-desk]").onclick=()=>{
    stop();setChapter(-1)
    openSample(current()===0?25:Math.max(0,active))
  }
  el("[data-try-line]").onclick=()=>{
    stop()
    setChapter(-1)
    jump(22)
    view.querySelector<HTMLButtonElement>('.zb-drama-modes [aria-label="海外翻拍"]')?.click()
  }
  range.oninput=()=>seek(+range.value)
  scene.onchange=()=>seek(scenes[scene.selectedIndex].startMs)
  rows.forEach((r,i)=>r.onclick=()=>jump(i))
  prev.onclick=()=>jump(active-1)
  next.onclick=()=>jump(active+1)
  toggle.onclick=switchPlay
  list("[data-speed]").forEach(b=>b.onclick=()=>{
    speed=Number(b.dataset.speed)
    editions.forEach(k=>videos[k].playbackRate=speed)
    list("[data-speed]").forEach(a=>a.setAttribute("aria-pressed",String(a===b)))
  })
  list("[data-layout]").forEach(b=>b.onclick=()=>{
    const mode=b.dataset.layout as Layout
    configure(mode,mode==="pair"?sound:mode)
  })
  el("[data-expand]").onclick=()=>expand(!host.hasAttribute("data-wide"))
  view.querySelector("[data-film-download]")?.addEventListener("click",()=>{stop();dialog.showModal()},{signal})
  el("dialog button").onclick=()=>dialog.close()
  for(const k of editions){
    const v=videos[k]
    v.onclick=switchPlay
    v.onerror=()=>{
      if(!visible().includes(k))return
      stop()
      status.textContent=labels[k]+"载入失败，请切换版本或重新加载。"
    }
    v.onended=()=>{if(k===sound&&playing){stop();paint(durationMs)}}
    el(`[data-sound=${k}]`).onclick=()=>{
      if(sound!==k){muted=false;configure(layout,k)}
      else {muted=!muted;updateSound();paint(current(),true)}
    }
  }
  document.addEventListener("keydown",evt=>{
    if(evt.defaultPrevented||evt.altKey||evt.ctrlKey||evt.metaKey||evt.isComposing||document.querySelector("dialog[open]"))return
    const target=evt.target as HTMLElement
    if(target!==document.body&&!host.contains(target)||target.closest("input,select,textarea,[contenteditable=true]"))return
    if(evt.key==="Escape")expand(false)
    else if(evt.key==="ArrowLeft")jump(active-1)
    else if(evt.key==="ArrowRight")jump(active+1)
    else if(evt.code==="Space"&&!target.closest("a,button")){if(!evt.repeat)switchPlay()}
    else return
    evt.preventDefault()
  },{signal})
  const saved=position(GATE)
  configure(layout,sound)
  if(saved>1&&saved<=lines.length)jump(saved-1)
  detach=()=>{
    controller.abort()
    stop()
    for(const v of Object.values(videos)){v.onerror=null;v.removeAttribute("src");v.load()}
    URL.revokeObjectURL(timelineUrl)
    detach=()=>{}
  }
  document.addEventListener("htmx:afterSwap",()=>{
    if(!host.isConnected)detach()
  },{signal})
}
