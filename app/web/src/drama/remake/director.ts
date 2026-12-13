import { escapeHtml as e } from "../../ui/html"
import { icon } from "../../ui/icons"
import { callLlmChat, hasLiveLlm, searchZhihuInternal } from "../../engine/llm"
import { downloadBlob } from "../../ui/download"
import { LANG_META, store, type ProjectData } from "../../mock/store"
import { isPlaceholder } from "../adaptation/model"
import { openForm } from "../adaptation/forms"
import { applyGroup, initialDraft, loadDraft, photoRewrite, type Draft } from "./model"
import { key } from "./storage"
import { GATE, gateProject, position } from "./project"
import { changedEdits, cps, notesFor, preview, reviewCut, sequenceFor, sequences, sourceFor, takeEdits, timeRange } from "./cut"
import { constraints, cutSheet, parseTake, pitch, subtitle, writerPrompt, type Brief } from "./cutDelivery"
import { cutPlayer } from "./cutPlayer"
import { condenseEnglishLine } from "./echo"
import { attachClip, clipMarkup } from "./sourceClip"
import { leadsAt } from "./story"
import "./director.css"

const btn=(action:string,text:string,cls="")=>`<button type="button" data-desk="${action}" class="${cls}">${text}</button>`
const action=(name:string)=>'[data-desk="'+name+'"]'
const pencil=icon("sliders","size-4")

export function openSample(i:number,reference=false){
  const p=store.get(GATE)
  const project=p?.id===GATE?p:gateProject()
  const {draft,stale}=loadDraft(project)
  // A user may have replaced the built-in remake with a private script.
  // In that case the sample is an independent read-only sandbox.
  const safe=!stale&&draft.demo&&p?.id===GATE
  const sample=safe?draft:initialDraft(gateProject())
  openDirector(sample,project,i,safe?toRemake(project):undefined,reference)
}
export function openUploaded(id:string){
  const p=store.get(id)
  if(p?.id!==id||p.isDemo||p.scenario!=="drama"||!p.dramaCues?.length)return
  const {draft,stale}=loadDraft(p)
  const safe=!stale&&!!draft.snapshot
  const sample=safe?draft:initialDraft(p)
  openDirector(sample,p,sample.focus,safe?toRemake(p):undefined)
}
function toRemake(p:ProjectData){
  const storageKey=key(p.id)
  let baseline:string|null
  try{baseline=localStorage.getItem(storageKey)}catch{return undefined}
  return (updated:Draft|null,at:number,tab:boolean)=>{
    if(localStorage.getItem(storageKey)!==baseline)throw Error("另一页已修改这份稿，请关闭后重开。")
    if(updated)localStorage.setItem(storageKey,JSON.stringify(updated))
    position(p.id,at+1)
    if(tab)pendingEvidence=p.id
    location.hash="#/workbench/"+encodeURIComponent(p.id)+"/remake"
  }
}
let pendingEvidence=""
export function takeEvidenceRequest(id:string){
  const open=pendingEvidence===id
  pendingEvidence=""
  return open
}

export function openDirector(d:Draft,p:ProjectData,focus:number,save?: (updated:Draft|null,i:number,evidence:boolean)=>void,reference=false){
  const seq=sequenceFor(d,focus),src=sourceFor(seq)
  const {cues,takes}=seq
  const hero=seq===sequences[2]?43:seq.takes.length?cues[0]:focus
  const brief:Brief={seq,visible:true,locked:true,max:p.dramaMaxCps??LANG_META.en.maxCps}
  const base=cues.map(i=>({i,after:d.beats[i]}))
  const demo=takes.length>0
  const variants=[base,...takes.map(t=>takeEdits(d,seq,t))]
  const labels=["当前稿",...takes.map(t=>t.name)]
  if(!demo&&base.some(x=>!isPlaceholder(x.after.literal)&&x.after.literal!==x.after.target)){
    variants.push(base.map(({i,after})=>({i,after:!isPlaceholder(after.literal)?{...after,target:after.literal,gloss:""}:after})))
    labels.push("参考译文")
  }
  if(!demo){
    const concise=base.map(({i,after})=>{
      const raw=after.target||after.literal
      const shorter=condenseEnglishLine(raw)
      return {i,after:shorter&&shorter!==raw?{...after,target:shorter,function:"精简口语冗余词以优化读速（CPS）"}:after}
    })
    if(concise.some((x,idx)=>x.after.target!==(base[idx].after.target||base[idx].after.literal))){
      variants.push(concise)
      labels.push("精简读速版")
    }
  }
  let aiIndex=labels.length
  const edited=new Set<number>()
  let chosen=demo&&d.revision===1?(seq===sequences[2]?2:1):!demo&&labels.length>1&&base.every(x=>!x.after.target)?1:0
  let selected=focus,edits=variants[chosen],busy=false,serial=0
  const title=()=>labels[chosen]+(edited.has(chosen)?" · 手改":"")
  const changed=()=>changedEdits(d,edits)
  const view=()=>preview(d,edits)
  const dlg=document.createElement("dialog")
  dlg.className="zb-cut"
  dlg.setAttribute("aria-labelledby","cut-title")
  const get=<T extends HTMLElement=HTMLElement>(s:string)=>dlg.querySelector<T>(s)!
  const button=(n:string)=>get<HTMLButtonElement>(action(n))
  const all=(s:string)=>Array.from(dlg.querySelectorAll<HTMLButtonElement>(s))
  const noteCount=notesFor(d,seq).length
  dlg.innerHTML=`<header class="cd-head">
    <div><img src="/assets/zhihu-bridge-mark.png" width="26" alt=""><h2 id="cut-title">改戏试映室</h2><span>${d.demo?"第 8 集":e(d.title)}　/　${e(seq.title)}</span></div>
    <div class="cd-hardware">${seq===sequences[2]?`<label><input type="checkbox" checked data-camera> 保留递手机镜头</label>`:
      `<div class="cd-segment" role="group" aria-label="制作条件">${btn("lock","不能补拍")}${btn("shoot","可以补拍")}</div>`}
      <button type="button" data-desk="close" aria-label="关闭试映室">${icon("x","size-5")}</button>
    </div></header>
    <div class="cd-main">
      <section class="cd-screen" aria-label="选段预览">
        <figure>
          ${d.demo?`<video muted playsinline preload="metadata" aria-label="美版静音试映"></video><img data-still alt="美版剧照" hidden>`:`<div class="cd-script"><b>剧本试读</b><p></p></div>`}
          <div class="cd-digits"><span data-stamp></span><span data-media>${d.demo?"原画面 · 静音试改":"文本预览"}</span></div>
          <figcaption><strong lang="en"></strong><span></span></figcaption>
          <div class="cd-progress"><i data-playhead></i></div>
        </figure>
        <div class="cd-controls"><button type="button" data-roll></button>${btn("original","对照当前稿")}</div>
      </section>
      <section class="cd-panel">
        <div class="cd-intro"><small>${demo?"编剧预置 · 可逐句改写":"项目选段 · 英语翻拍"}</small>
          ${btn("ai",icon("sparkles","size-4")+" AI 联动改写")}</div>
        <h3>${e(seq.question)}</h3>
        <div class="cd-variants" role="group" aria-label="试改方案"></div>
        ${seq.echoes?.length?`<label class="cd-echo">跨句回调与一致核对
          <select data-echo>${seq.echoes.map(({phrase,from,to,kind},j)=>`<option value="${j}">#${from+1} ↔ #${to+1}　[${kind==="cn"?"中文伏笔":kind==="num"?"数值一致":"英文回调"}] ${e(phrase)}</option>`).join("")}
            <option value="-1">忽略当前提示</option></select></label>`:""}
        <div class="cd-chain">${cues.map((i,j)=>`<div class="cd-beat" data-beat="${i}">
          <button type="button" data-select="${i}"><span><small>#${i+1}　${e(seq.roles[j])}</small><em data-rate></em></span>
          <span><small class="cd-cn">${e(d.beats[i].source)}</small><strong lang="en"></strong></span></button>
          <button type="button" data-rewrite="${i}" aria-label="编辑第 ${i+1} 句">${pencil}</button>
        </div>`).join("")}</div>
        <div class="cd-outcome" aria-live="polite"><b></b><span></span></div>
        <div class="cd-why">${btn("source",'<b>知</b> '+(demo?seq===sequences[0]?"知乎 · 伏笔怎样才算埋下？":"知乎 · 哪些话能交给镜头？":"知乎依据 · "+noteCount+" 条本版判断")+icon("arrowRight","size-4"))}
          ${btn("shots","镜头与代价")}</div>
      </section>
    </div>
    <footer class="cd-foot"><span role="status" data-message></span><div>${btn("poster","投放海报")}${btn("delivery",icon("download","size-4")+" 导出试改稿")}${btn("save","写入翻拍稿","cd-primary")}</div></footer>`
  document.body.append(dlg)
  const status=get("[data-message]")
  const player=cutPlayer(dlg,d,p,cues,i=>{selected=i;paintFrame()})
  let comparing=false
  function paintFrame(){
    const b=comparing?d.beats[selected]:edits.find(x=>x.i===selected)!.after
    for(const a of all("[data-select]"))a.setAttribute("aria-pressed",String(Number(a.dataset.select)===selected))
    if(!d.demo)get(".cd-script p").textContent=b.source
    get("figcaption strong").textContent=b.target||b.literal||"待补英文"
    get("figcaption span").textContent=comparing?b.target?"对照中 · 当前稿":"当前稿未填写 · 参考译文":b.gloss||(!b.target&&b.literal?"参考译文":b.source)
    button("original").setAttribute("aria-pressed",String(comparing))
    button("original").textContent=comparing?"返回试改":"对照当前稿"
  }
  function render(){
    const next=view(),count=changed().length
    const {issues,warnings,result}=reviewCut(next,p,seq,brief.visible,brief.locked,brief.max)
    const photographic=seq===sequences[0]&&photoRewrite(next)
    const tabs=get(".cd-variants")
    if(tabs.children.length!==labels.length)tabs.innerHTML=labels.map((t,n)=>btn("take-"+n,e(t))).join("")
    labels.forEach((t,n)=>{
      const a=button("take-"+n)
      a.setAttribute("aria-pressed",String(n===chosen))
      a.textContent=t+(edited.has(n)?" *":"")
    })
    if(seq!==sequences[2]){
      button("lock").setAttribute("aria-pressed",String(brief.locked))
      button("shoot").setAttribute("aria-pressed",String(!brief.locked))
    }
    for(const {i,after} of edits){
      const row=get('[data-beat="'+i+'"]')
      row.toggleAttribute("data-error",warnings.has(i))
      row.toggleAttribute("data-changed",after.target!==d.beats[i].target)
      const keyWords=seq===sequences[0]?/\b(back door|front door|service entrance|main entrance|go home|out of the shot|out of the picture|cropping that out|room for mom)\b/gi:
        seq===sequences[1]?/\b(choose us|be my daughter|the maid|choose me|the help|never let go)\b/gi:
        seq===sequences[2]?/\b(our family|everyone|two of us|mom's name)\b/gi:null
      const copy=after.target||"点右侧编辑英文"
      row.querySelector("strong")!.innerHTML=keyWords?e(copy).replace(keyWords,"<u>$1</u>"):e(copy)
      const t=timeRange(d,p,i)
      row.querySelector("em")!.textContent=t&&after.target?cps(after.target,t.endMs-t.startMs).toFixed(1)+" 字/秒":""
    }
    get(".cd-outcome").toggleAttribute("data-warn",!!issues.length)
    get(".cd-outcome b").textContent=issues.length?"待核对 "+issues.length:photographic?"需要补拍":"审片提示"
    get(".cd-outcome span").textContent=result
    button("shots").textContent=photographic?"查看补拍镜头":"镜头与代价"
    button("save").textContent=count?"存草稿 · "+count+" 句":"进入翻拍台"
    button("save").disabled=!save||busy
    button("poster").disabled=!edits.some(x=>!isPlaceholder(x.after.target))
    button("ai").disabled=busy
    button("ai").innerHTML=icon("sparkles","size-4")+(busy?"改写中…":"AI 联动改写")
    status.textContent=!save?"当前为独立试演，原稿已变更或另有项目。仅可导出。":busy?"等待模型返回，仍可试播。":count?d.demo?"试改未写入 · 原片和配音不变":"本机试读 · 未覆盖上传的原稿":"当前翻拍副本 · v"+d.revision
    paintFrame()
  }
  function choose(n:number){
    serial++
    player.pause()
    comparing=false
    chosen=n;edits=variants[n]
    player.select(demo?hero:focus)
    render()
  }
  function edit(i:number){
    const b=edits.find(x=>x.i===i)!.after
    const field=(k:string,label:string,v:string,required=false)=>`<label>${label}<textarea rows="2" name="${k}" maxlength="800" ${required?"required":""}>${e(v)}</textarea></label>`
    const form=openForm(dlg,"编辑第 "+(i+1)+" 句",`<p>${e(b.source)}</p>`+
      field("target","英文台词",b.target||b.literal,true)+field("gloss","中文回译",b.gloss)+field("shot","镜头要求",b.shot)+
      field("reason","改编理由",b.function),"放入试映",data=>{
        const val=(k:string)=>String(data.get(k)||"").trim()
        const target=val("target").replace(/\s+/g," ")
        if(isPlaceholder(target)||!/[a-z]/i.test(target)||/[\u3400-\u9fff]/.test(target))throw Error("请填写英文台词。")
        const gloss=val("gloss")===b.gloss&&target!==b.target?"":val("gloss")
        edits=edits.map(x=>x.i!==i?x:{i,after:{...b,target,gloss,shot:val("shot"),function:val("reason")}})
        variants[chosen]=edits
        edited.add(chosen)
        serial++
        comparing=false;render()
      })
    form.querySelector("textarea")?.select()
  }
  function sources(){
    const records=notesFor(d,seq)
    const activeBeat=d.beats[selected]??d.beats[hero]
    const dramaLeads=demo?leadsAt(hero):[]
    const leadHtml=dramaLeads.length?`<div class="cd-leads"><p><b>短剧出海知乎实操讨论</b></p>${dramaLeads.map(l=>`<p><a href="${l.url}" target="_blank" rel="noopener noreferrer">${e(l.title)} ↗</a><br><small>${e(l.ask)}</small></p>`).join("")}</div>`:""
    const liveQuery=activeBeat?.query || ("短剧出海 本地化 " + (activeBeat?.source||"").replace(/^[\u4e00-\u9fff]{1,4}[\u3000\s:：]/,"").slice(0,16))
    const liveBox=`<div class="cd-live-zhihu" style="margin-top:8px;padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--muted)">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <b>知乎开放平台 · 实时检索与知乎直答</b>
        <button class="ad-btn" type="button" data-live-zhihu>实时查知乎 + 知乎直答诊断</button>
      </div>
      <div data-live-zhihu-out style="margin-top:8px;font-size:13px;line-height:1.55">点击上方按钮，按本场台词实时调用 <code>zhihu_search</code> 与 <code>zhida-fast-1p5</code> 获取跨文化风险与改编建议。</div>
    </div>`
    const text=demo?`<p><a href="${src.url}" target="_blank" rel="noopener noreferrer">${e(src.title)} ↗</a></p>
      <blockquote>“${e(src.quote)}”</blockquote>
      <p><b>编剧怎么用</b>　${e(src.reason)}</p>
      <p><b>换一个条件</b>　${seq===sequences[0]?"试删 back door，再看第 37 句。若允许补拍，也可以用合影的取景代替两道门。":seq===sequences[2]?"假设剪去递手机的动作，再看 our family 是否说清了哪两个人。":"如果前一场已经交代了断亲条件，这句还可以更短。先核对前文。"}</p>${leadHtml}`:""
    const experiment=seq===sequences[0]?"把两句里的离场方式对上":seq===sequences[2]?"假设剪掉递手机，再看这句":"把父亲的条件说清楚"
    const form=openForm(dlg,"从知乎实战经验到这一场戏",
      (demo?clipMarkup(seq,text+`<button class="ad-btn main" type="button" data-apply-reference>${experiment} →</button>`):
        `<p>针对当前上传剧本第 #${selected+1} 句，可直接调用知乎开放平台实时检索与知乎直答获取跨文化改编参考，并在工作台沉淀本版核对判断。</p>`)+
      liveBox+
      records.map(n=>`<p>#${n.beat+1} · ${e(n.stance)}　${e(n.reason)}</p>`).join("")+
      `<p>当前稿有 ${records.length} 条已核对判断。${changed().length?"进入工作台会离开本次试改，请先写入需要保留的内容。":""}</p>`,
      save?"进入原稿核对依据":"知道了",()=>{if(save){save(null,hero,true);dlg.close()}})
    const liveBtn=form.querySelector<HTMLButtonElement>("[data-live-zhihu]")
    const liveOut=form.querySelector<HTMLElement>("[data-live-zhihu-out]")
    if(liveBtn && liveOut){
      liveBtn.onclick=async()=>{
        liveBtn.disabled=true
        liveBtn.textContent="正在检索知乎与直答…"
        liveOut.innerHTML="<p>正在并发请求知乎搜索（zhihu_search）与知乎直答（zhida-fast-1p5）…</p>"
        const [hits,zhida]=await Promise.all([
          searchZhihuInternal(liveQuery),
          fetch("/api/drama/zhida",{
            method:"POST",headers:{"Content-Type":"application/json"},
            body:JSON.stringify({
              market:d.market||"US",
              source:activeBeat?.source||"",
              target:activeBeat?.target||activeBeat?.literal||"",
              function:activeBeat?.function||seq.question||"跨文化情绪与伏笔核对",
            })
          }).then(r=>r.ok?r.json():null).catch(()=>null)
        ])
        const parts:string[]=[]
        if(zhida?.ok && zhida.advice){
          parts.push(`<p><b>知乎直答（${e(zhida.model||"zhida-fast-1p5")}）</b><br>海外理解：${e(zhida.advice.reading)}<br>误读风险：${e(zhida.advice.risk)}<br>改编建议：${e(zhida.advice.suggestion)}</p>`)
        }
        if(hits.length){
          parts.push(`<p><b>知乎相关讨论（${hits[0].source==="zhihu_open_api"?"实时检索":"检索入口"}）</b><br>`+
            hits.slice(0,3).map(h=>`· <a href="${e(h.url)}" target="_blank" rel="noopener noreferrer">${e(h.title)} ↗</a>${h.excerpt?"<br><small>"+e(h.excerpt.slice(0,90))+"</small>":""}`).join("<br>")+`</p>`)
        }
        if(!parts.length){
          const qUrl="https://www.zhihu.com/search?type=content&q="+encodeURIComponent(liveQuery)
          parts.push(`<p>当前为离线或未配置知乎密钥环境，已生成站内直达检索：<a href="${qUrl}" target="_blank" rel="noopener noreferrer">在知乎搜索「${e(liveQuery)}」 ↗</a></p>`)
        }
        liveOut.innerHTML=parts.join("")
        liveBtn.disabled=false
        liveBtn.textContent="重新检索知乎 + 直答"
      }
    }
    if(!demo)return
    attachClip(form,seq)
    form.querySelector<HTMLButtonElement>("[data-apply-reference]")!.onclick=()=>{
      form.close()
      if(seq===sequences[2]){
        brief.visible=false
        get<HTMLInputElement>("[data-camera]").checked=false
      }
      choose(seq===sequences[1]?3:2)
      status.textContent="按知乎创作经验试改 · 未写入，需编剧复核"
    }
  }
  function handoff(){
    const next=view(),check=reviewCut(next,p,seq,brief.visible,brief.locked,brief.max)
    let srt=""
    try{srt=subtitle(next,p)}catch{/* A partial draft can still be reviewed on paper. */}
    openForm(dlg,"导出内部试改稿",`<p>${e(title())} · ${constraints(brief)} · 不覆盖翻拍副本</p>
    <p>${e(check.result)}</p>
    <label>交给谁<select name="format"><option value="sheet">编剧 / 摄影 · ${cues.length} 场改编单 HTML</option>
    ${srt?`<option value="srt">剪辑 · 全集 ${d.demo?"46":next.beats.length} 句英文审片字幕 SRT</option>`:""}</select></label>
    <p>${srt?"字幕使用"+(d.demo?"美版":"项目")+"时码。选段外沿用翻拍副本。"+(!d.demo?"尚未改写的句子沿用上传的英文参考译文。":""):"完整时码或英文稿不足，暂不提供 SRT。"} 改编单包含场次、前后台词、镜头与编辑判断，不含原帖短摘、读者回答或视频。</p>`,
    "下载",f=>{
      if(f.get("format")==="srt"&&srt)downloadBlob("ZhihuBridge-试改审片稿.srt",new Blob([srt],{type:"application/x-subrip;charset=utf-8"}))
      else cutSheet(d,next,p,brief,title())
    })
  }
  function confirmSave(){
    if(!save)return
    const plan=changed()
    if(!plan.length){save(null,focus,false);dlg.close();return}
    const check=reviewCut(view(),p,seq,brief.visible,brief.locked,brief.max)
    openForm(dlg,"写入翻拍副本",`<p>${e(title())} · ${constraints(brief)}</p>
      ${plan.map(({i,after})=>`<p><b>#${i+1}</b>　<del>${e(d.beats[i].target||"未编写")}</del><br>→ ${e(after.target)}</p>`).join("")}
      <p>${e(check.result)}</p>
      <p>覆盖上述场次的翻拍台词和镜头说明，相关场次和判断需重新复核。替代上次撤销记录，下次改稿前可整组撤销。</p>`,"确认写入草稿",()=>{
        const next=structuredClone(d)
        if(!applyGroup(next,plan))throw Error("请先补齐改动场次的英文。")
        next.focus=hero
        save(next,hero,false)
        dlg.close()
      })
  }
  function shots(){
    const check=reviewCut(view(),p,seq,brief.visible,brief.locked,brief.max)
    openForm(dlg,"镜头与代价",`<p>${constraints(brief)} · 工作台预算 ${brief.max} 字符/秒</p>
      ${check.issues.map(t=>"<p>"+e(t)+"</p>").join("")}
      ${edits.map(({i,after:b})=>`<p><b>#${i+1}</b>　${b.target!==d.beats[i].target?`<del>${e(d.beats[i].target)}</del><br>`:""}${e(b.target)}<br>${e(b.shot||"待补镜头")}</p>`).join("")}
      <p>${e(takes[chosen-1]?.reason||edits.find(x=>x.i===selected)?.after.function||"待核")}</p>`,"回试映室",()=>{})
  }
  function ai(){
    const live=hasLiveLlm()
    const n=notesFor(d,seq).length
    openForm(dlg,"AI 联动改写",live?
      `<label>导演要求<textarea name="goal" maxlength="400" required>${e(seq.question)}</textarea></label>
       <p>${constraints(brief)}。发送这 ${cues.length} 场原文、参考译文、当前试改、保留条件、动作、市场、关联场号、时长、用词提示、编辑检查问题与 ${n} 条原稿有效判断及短摘给当前模型。请确认有权使用。不会发送视频或自动写入。</p>`:
      "<p>当前未连接模型，未发送剧本。可逐句手改，或在工作台配置模型。预置改法和原帖均可离线查看。</p>",
      live?"发送并生成候选":"了解",f=>{
        if(!live)return
        const request=String(f.get("goal")||"").trim()
        if(!request)throw Error("请填写导演要求。")
        const payload=JSON.stringify(pitch(d,p,edits,brief,request))
        if(payload.length>24000)throw Error("选段过长，请缩短当前内容。")
        const id=++serial
        busy=true;render()
        void callLlmChat(writerPrompt,payload,2600,{jsonMode:true,temperature:.4}).then(raw=>{
          if(!dlg.open)return
          busy=false
          if(id!==serial||dlg.querySelector("dialog[open]")){render();status.textContent="选段或条件已改变，旧建议未采用。";return}
          const result=parseTake(raw||"",edits)
          if(edited.has(aiIndex)){
            labels[aiIndex]="手改 "+edited.size
            aiIndex=labels.length
          }
          variants[aiIndex]=result;labels[aiIndex]="AI 候选"
          choose(aiIndex)
        }).catch(()=>{
          if(!dlg.open)return
          busy=false;render();status.textContent="模型未返回完整选段，试改保留。可重试或手改。"
        })
      })
  }
  function close(){
    if(!edited.size&&!busy&&!labels.includes("AI 候选")){dlg.close();return}
    openForm(dlg,"离开试映室？","<p>手动修改和 AI 候选只保存在本次试映中。离开后未写入的内容将丢失。</p>","放弃并离开",()=>dlg.close())
  }
  dlg.oncancel=evt=>{evt.preventDefault();close()}
  if(seq.echoes?.length)get<HTMLSelectElement>("[data-echo]").onchange=evt=>{
    seq.echo=seq.echoes?.[Number((evt.target as HTMLSelectElement).value)]
    serial++;render()
  }
  dlg.onclick=evt=>{
    const target=(evt.target as Element).closest<HTMLButtonElement>("button")
    if(!target||target.closest("dialog")!==dlg||target.hasAttribute("data-roll"))return
    const {desk,select,rewrite}=target.dataset
    if(desk==="original"){comparing=!comparing;paintFrame();return}
    player.pause()
    if(select||rewrite){player.select(Number(select||rewrite));if(rewrite)edit(Number(rewrite));return}
    if(!desk)return
    if(desk.startsWith("take-"))choose(Number(desk.slice(5)))
    else if(desk==="close")close()
    else if(desk==="shoot"||desk==="lock"){serial++;brief.locked=desk==="lock";render()}
    else if(desk==="source")sources()
    else if(desk==="poster")void import("../../views/release").then(({openRelease})=>openRelease("drama",view(),selected,false,p))
    else if(desk==="delivery")handoff()
    else if(desk==="save")confirmSave()
    else if(desk==="shots")shots()
    else if(desk==="ai")ai()
  }
  if(seq===sequences[2])get<HTMLInputElement>("[data-camera]").onchange=evt=>{
    brief.visible=(evt.target as HTMLInputElement).checked;serial++;render()
  }
  dlg.onkeydown=evt=>{
    if((evt.target as HTMLElement).closest("dialog")!==dlg||evt.altKey||evt.metaKey||evt.ctrlKey)return
    if(evt.key==="ArrowLeft"||evt.key==="ArrowRight"){
      evt.preventDefault();player.pause()
      const n=(cues.indexOf(selected)+(evt.key==="ArrowRight"?1:-1)+cues.length)%cues.length
      player.select(cues[n]);get('[data-select="'+cues[n]+'"]').focus()
    }
  }
  const leave=()=>dlg.close()
  window.addEventListener("hashchange",leave)
  dlg.onclose=()=>{
    window.removeEventListener("hashchange",leave)
    player.dispose()
    dlg.remove()
  }
  dlg.showModal()
  player.select(selected);render()
  if(reference)sources()
}
