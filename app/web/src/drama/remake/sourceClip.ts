import { cleanFilm, framePath } from "./story"
import { sequences, type Sequence } from "./cut"
import film from "./films.json"

function clip(seq:Sequence){
  if(seq===sequences[1])return {first:25,last:28,art:4,prompt:"只看神情和离场动作，能说出父亲的条件吗？"}
  if(seq===sequences[2])return {first:42,last:45,art:8,prompt:"谁拿着手机？最后是哪两个人站在一起？"}
  return {first:21,last:22,art:3,prompt:"只看递手机和逐客的动作，能确定她要从哪里走吗？"}
}
function range(seq:Sequence){
  const {first,last}=clip(seq)
  const start=film.lines[first].us.startMs/1000
  const end=last+1<film.lines.length?film.lines[last+1].us.startMs/1000-.05:film.durationMs/1000
  return {start,end}
}

export function clipMarkup(seq:Sequence,body:string){
  const {prompt,first,last,art}=clip(seq)
  const {start,end}=range(seq)
  return `<section class="cd-method">
    <div class="cd-clip">
      <video muted playsinline preload="metadata" poster="${framePath(art,true)}" aria-label="美版无字幕片段"></video>
      <button type="button" data-clip data-label="只看画面 · ${Math.round(end-start)} 秒">▶ 只看画面 · ${Math.round(end-start)} 秒</button>
      <span>美版 #${first+1}–${last+1}　静音 · 无字幕</span>
    </div>
    <div class="cd-source-text"><h4>${prompt}</h4>${body}</div>
  </section>`
}
export function attachClip(dialog:HTMLDialogElement,seq:Sequence){
  const {start,end}=range(seq)
  const video=dialog.querySelector<HTMLVideoElement>(".cd-clip video")!
  const button=dialog.querySelector<HTMLButtonElement>("[data-clip]")!
  const label=dialog.querySelector<HTMLElement>(".cd-clip span")!
  dialog.classList.add("cd-evidence")
  let frame=0,stopped=false
  const pause=(finished=false)=>{
    cancelAnimationFrame(frame)
    video.pause()
    button.setAttribute("aria-pressed","false")
    button.textContent=finished?"▶ 重新看一遍":"▶ 继续播放"
  }
  function tick(){
    if(!dialog.open||video.ended||video.currentTime>=end){pause(true);stopped=true;return}
    frame=requestAnimationFrame(tick)
  }
  const unavailable=()=>{
    if(!dialog.open)return
    pause()
    label.textContent="视频不可用 · 剧照示意"
    button.hidden=true
  }
  video.onerror=unavailable
  video.muted=true
  video.src=cleanFilm("us")
  video.currentTime=start
  button.onclick=async()=>{
    if(!video.paused){pause();return}
    if(stopped){video.currentTime=start;stopped=false}
    button.setAttribute("aria-pressed","true")
    button.textContent="Ⅱ 暂停"
    try{
      await video.play()
      if(dialog.open&&!video.paused)tick()
    }catch{if(button.getAttribute("aria-pressed")==="true")unavailable()}
  }
  dialog.addEventListener("close",()=>{
    pause()
    video.onerror=null
    video.removeAttribute("src")
    video.load()
  },{once:true})
}
