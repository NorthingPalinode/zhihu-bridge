import { dimensions, keys, localProfile, profileSource, scriptLines, stageFor, stages } from "../conflict"
import type { ProjectData } from "../../mock/store"
import { escapeHtml as e } from "../../ui/html"
import { downloadBlob } from "../../product/export"
import { adjacent, complete, isCurrent, type Draft } from "./model"

import type {gateCard} from "../adaptation/delivery"
import { checkDoors, doorChain, loopStats } from "./review"
import { framePath, lineCount } from "./story"
export function report(d:Draft, stale:boolean) {
  const status = !stale && d.beats.length && d.beats.every((b,i)=>complete(b)&&d.approved.includes(i)) ? "编剧复核稿" : "待复核草稿"
  const {posts,reviewed,expired}=loopStats(d,stale)
  return {title:d.title,market:d.market,revision:d.revision,origin:d.origin,status,sourceChanged:stale,
    evidence:{posts,reviewed:reviewed.length,expired},
    continuity:d.demo?{lines:doorChain.map(i=>i+1),check:checkDoors(d)||"后门与正门用词齐全，仍需审片"}:undefined,
    scope:"翻拍讨论用。原稿未改写，未核验授权、场地与市场接受度。图像为示意，台词调整后需重新核对。",
    scenes:d.beats.map(({links,art,...b},i)=>({
      no:i+1,...b,review:d.approved.includes(i)&&!stale?"已复核":"待复核",
      related:adjacent(d,i).map(n=>n+1),directLinks:links.map(n=>n+1),
      artwork:art==null||d.beats[i-1]?.art===art?undefined:[framePath(art,false),framePath(art,true)],
      notes:d.notes.filter(n=>n.beat===i).map(n=>({url:n.url,stance:n.stance,reason:n.reason,needsReview:stale||!isCurrent(n,d),reviewed:!stale&&isCurrent(n,d)&&d.approved.includes(i)}))
    })),readCount:stale?0:d.reads.filter(r=>r.revision===d.revision).length}
}
export async function exportDraft(d:Draft,stale:boolean,format:string,p:ProjectData,card?:ReturnType<typeof gateCard>) {
  const stage=stageFor(p)
  const conflictProfile=d.snapshot?p.conflictProfile??localProfile(scriptLines(p)):localProfile(d.beats.map(b=>b.source))
  const r={productionStage:stage.id,recommendedPlan:stage.plan,productionConstraints:stages,conflictProfile,...report(d,stale),endCard:card}
  if(card?.conflict)r.status="审阅稿 · 存在交付冲突"
  const filename="ZhihuBridge-"+r.status+"-v"+d.revision
  if(format==="json"){
    downloadBlob(filename+".json",new Blob([JSON.stringify(r,null,2)],{type:"application/json"}))
    return
  }
  const img=async(path:string)=>{
    const file=await fetch(path)
    if(!file.ok)throw Error("剧照载入失败，请重试或导出 JSON。")
    const blob=await file.blob()
    // Some Windows static servers deliver WebP as application/octet-stream.
    const header=await blob.slice(0,12).text()
    if(!header.startsWith("RIFF")||!header.endsWith("WEBP"))throw Error("剧照格式无效。")
    return new Promise<string>((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve('<img alt="剧照示意" src="'+reader.result+'">')
      reader.onerror=reject
      reader.readAsDataURL(blob.slice(0,blob.size,"image/webp"))
    })
  }
  const ordered=d.demo?[...r.scenes.slice(lineCount,-1),...r.scenes.slice(0,lineCount),r.scenes.at(-1)!]:r.scenes
  const pages=await Promise.all(ordered.map(async s=>`
    <article id="s${s.no}">
      <h2>${s.no}　${e(s.location)} · ${e(s.role)}　<small>${s.review}</small></h2>
      <div>${s.artwork?'<aside>'+(await Promise.all(s.artwork.map(img))).join("")+'</aside>':""}
        <section><p>原作　${e(s.source)}</p>
        <strong>${e(s.target||"待编写")}</strong><p>${e(s.gloss)}</p>
        <p>镜头　${e(s.shot||"待定")}</p><p>作用　${e(s.function)}</p><p>须保留　${e(s.keep)}</p>
        ${s.notes.map(n=>`<p>编辑记录 · ${n.needsReview?"需复查":n.reviewed?"已复核":"待复核"} · ${e(n.stance)}　${e(n.reason)}　${e(n.url)}</p>`).join("")}
        关联场号　${s.related.map(n=>`<a href="#s${n}">#${n}</a>`).join("　")||"无"}</section>
      </div>
    </article>`))
  const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>${e(r.title)}</title>
    <style>body{max-width:1060px;margin:3vw auto;padding:0 3%;font:16px/1.6 system-ui;color:#102540;overflow-wrap:anywhere}article{border-top:1px solid #c7d2e3;margin-top:2em;break-inside:avoid}small,a{color:#0657ba}strong{font-size:1.25em}article div{display:flex;gap:2em}aside{width:40%;flex-shrink:0}img{width:49%;margin-right:1%;border-radius:10px}p{white-space:pre-line;margin:.5em 0}@media screen and (max-width:650px){article div{display:block}aside{width:100%}}</style>
    <h1>${e(r.title)} · ${r.status}</h1>${e(r.market)} · v${r.revision} · ${r.scenes.length} 场 · 本版试读记录 ${r.readCount} 份
    <h2>7 维剧情与文化冲突分析 · ${e(profileSource(conflictProfile))}</h2>
    ${keys.map(k=>`<p><b>${dimensions[k]}</b>　${e(conflictProfile[k])}</p>`).join("")}
    <h2>当前制作阶段 · ${stage.name}　推荐${stage.plan}</h2>
    ${stages.map(s=>`<p><b>${s.letter} · ${s.plan}</b>（${s.name}）　台词${s.dialogue}，剧情${s.plot}，道具与场景${s.props}，画面成本${s.cost}。</p>`).join("")}
    <p>本版复核引用 ${r.evidence.posts} 篇知乎内容，${r.evidence.reviewed} 条判断已复核，${r.evidence.expired} 条因版本变化待核。</p>
    ${card?`<p>片尾投流卡 · ${e(card.text)} · ${e(card.offer)} · ${e(card.conflict||"承诺与收费范围未发现冲突")}</p>`:""}
    ${r.continuity?`<p>第 23 → 37 → 38 句 · ${e(r.continuity.check)}</p>`:""}
    <p>${r.scope}${stale?" 原项目已变更，当前为旧快照。":""}</p>${pages.join("")}</html>`
  downloadBlob(filename+".html",new Blob([html],{type:"text/html;charset=utf-8"}))
}
