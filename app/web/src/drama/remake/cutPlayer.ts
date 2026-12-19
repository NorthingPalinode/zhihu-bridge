import { cleanFilm, framePath } from "./story"
import type { Draft } from "./model"
import { timeRange } from "./cut"
import { clock } from "./timeline"
import type { ProjectData } from "../../mock/store"

// Each edit is auditioned on the clean print. Never leave original speech
// playing under a replacement line, even for one frame between cuts.
export function cutPlayer(el:HTMLElement,d:Draft,p:ProjectData,cues:number[],onSelect:(i:number)=>void){
  const video=el.querySelector<HTMLVideoElement>("video")
  const play=el.querySelector<HTMLButtonElement>("[data-roll]")!
  const label=el.querySelector<HTMLElement>("[data-stamp]")!
  const progress=el.querySelector<HTMLElement>("[data-playhead]")!
  const still=el.querySelector<HTMLImageElement>("[data-still]")
  const status=el.querySelector<HTMLElement>("[data-media]")!
  let idx=0,playing=false,raf=0,started=0,failed=false,token=0,timeout=0
  let pendingSeek:number|null=null
  const range=()=>timeRange(d,p,cues[idx])
  const paint=(f:number)=>progress.style.transform="scaleX("+((idx+Math.min(1,Math.max(0,f)))/cues.length)+")"
  const networkBroken=(v:HTMLVideoElement)=>
    Boolean(v.error) ||
    v.networkState===HTMLMediaElement.NETWORK_NO_SOURCE ||
    v.networkState===HTMLMediaElement.NETWORK_IDLE ||
    (typeof navigator!=="undefined"&&navigator.onLine===false)
  function armPlayTimeout(){
    clearTimeout(timeout)
    if(!video||failed||!playing)return
    timeout=window.setTimeout(()=>{
      if(!el.isConnected||!playing||!video||failed)return
      if(video.readyState===0&&networkBroken(video))fallback()
    },8000)
  }
  function pause(){
    ++token
    playing=false
    clearTimeout(timeout)
    cancelAnimationFrame(raf)
    raf=0
    video?.pause()
    play.textContent=d.demo?"▶  连看这 "+cues.length+" 句":"▶  连读这 "+cues.length+" 场"
    play.setAttribute("aria-pressed","false")
  }
  function fallback(){
    if(failed||!el.isConnected)return
    clearTimeout(timeout)
    failed=true
    if(video){video.pause();video.hidden=true}
    if(still)still.hidden=false
    status.textContent="视频加载异常 · 剧照试读（点播放可重试）"
    started=performance.now()
    if(playing){cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
  }
  function select(i:number){
    const found=cues.indexOf(i)
    idx=found>=0?found:0
    const cueIndex=cues[idx]
    const t=range()
    if(still)still.src=framePath(d.beats[cueIndex].art??0,true)
    if(video&&!failed&&t){
      const sec=t.startMs/1000
      if(video.readyState>=1){
        pendingSeek=null
        video.currentTime=sec
      }else{
        pendingSeek=sec
      }
      if(playing)armPlayTimeout()
    }
    label.textContent="#"+(cueIndex+1)+(t?"　"+clock(t.startMs)+"."+Math.floor(t.startMs%1000/100):"　试读")
    onSelect(cueIndex)
    started=performance.now()
    paint(0)
  }
  function tick(now:number){
    if(!el.isConnected||!playing){pause();return}
    const t=range(),live=video&&!failed
    const elapsed=live?video.currentTime*1000-(t?.startMs??0):now-started
    const fraction=elapsed/(t?t.endMs-t.startMs:3400)
    if(!(live&&video.seeking)){
      paint(fraction)
      if(fraction>=1||(live&&video.ended)){
        if(idx===cues.length-1){pause();play.textContent="▶  再看一次";return}
        select(cues[idx+1])
      }
    }
    raf=requestAnimationFrame(tick)
  }
  async function roll(){
    if(playing){pause();return}
    const attempt=++token
    if(video&&failed){
      failed=false
      video.hidden=false
      if(still)still.hidden=true
      status.textContent="正在重试加载视频…"
      video.src=cleanFilm("us")
      video.load()
    }
    playing=true
    select(cues[0])
    play.textContent="Ⅱ  暂停"
    play.setAttribute("aria-pressed","true")
    if(video&&!failed){
      armPlayTimeout()
      try{
        await video.play()
        if(token===attempt&&!failed){
          clearTimeout(timeout)
          status.textContent=d.demo?"原画面 · 静音试改":"文本预览"
        }
      }catch{
        if(token===attempt&&video.readyState===0&&networkBroken(video)){fallback();return}
        if(token===attempt&&!playing)return
        if(token===attempt){fallback();return}
      }
    }
    if(token===attempt&&!raf)raf=requestAnimationFrame(tick)
  }
  if(video){
    video.onerror=fallback
    video.onloadedmetadata=()=>{
      if(pendingSeek!=null&&!failed){
        video.currentTime=pendingSeek
        pendingSeek=null
      }
    }
    video.oncanplay=()=>{
      if(!failed){
        clearTimeout(timeout)
        status.textContent=d.demo?"原画面 · 静音试改":"文本预览"
      }
    }
    video.onplaying=()=>{
      clearTimeout(timeout)
      if(!failed)status.textContent=d.demo?"原画面 · 静音试改":"文本预览"
    }
    video.onwaiting=()=>{
      if(!playing||failed)return
      armPlayTimeout()
    }
    video.muted=true
    video.src=cleanFilm("us")
  }
  play.onclick=roll
  pause()
  return {pause,select,dispose:()=>{
    pause()
    clearTimeout(timeout)
    if(video){
      video.onerror=null;video.onwaiting=null;video.onloadedmetadata=null;video.oncanplay=null;video.onplaying=null
      video.removeAttribute("src");video.load()
    }
  }}
}
