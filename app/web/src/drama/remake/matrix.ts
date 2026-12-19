import { escapeHtml as e } from "../../ui/html"
import { stages } from "../conflict"
import { adjacent, brokenChains, doorIndices, impact, proposals, type Draft } from "./model"
import { cueSeconds, loopStats, referenceFor } from "./review"
import { gateEditorial, leadsAt, lineCount } from "./story"
import type { Ui } from "./view"

// These cues have a narrower function than the surrounding shot.
const cueRoles:Partial<Record<number,string>>={13:"冠名猜测",39:"养母惊讶",46:"合影留念"}

export function matrix(d:Draft,u:Ui){
  const i=u.trial?22:d.focus,b=d.beats[i]
  if(d.demo&&i>=lineCount)return ""
  const mode=u.tier,selected=stages.find(s=>s.mode===mode)!
  const plan=proposals(d,mode,i),editing=plan.map(x=>x.i)
  const door=d.demo&&doorIndices.includes(i)
  const edit=d.demo?gateEditorial[i+1]:undefined
  const before=(j:number)=>j===22&&u.trial?u.trial:d.beats[j].target
  const preview={...d,beats:[...d.beats]}
  for(const change of plan)preview.beats[change.i]=change.after
  const broken=(draft:Draft,trial?:string)=>brokenChains(draft,trial).filter(x=>editing.includes(x.at)||x.affected.some(k=>editing.includes(k)))
  const issues=broken(d,u.trial),remaining=broken(preview)
  const cross=(n:number)=>d.demo&&n>=lineCount
  const direct=new Set(editing.flatMap(k=>adjacent(d,k)))
  direct.delete(i)
  const indirect=new Set(editing.flatMap(k=>[...impact(d,k).keys()]).filter(n=>n!==i&&!direct.has(n)))
  const sameEpisode=[...direct].filter(n=>!cross(n))
  const indirectCount=[...indirect].filter(n=>!cross(n)).length
  const references=[...direct].filter(cross)
  const links=(others:number[])=>others.sort((a,b)=>a-b).map(n=>{
    const beat=d.beats[n]
    const role=d.demo?cueRoles[n+1]??beat.role:beat.role
    const label=cross(n)?beat.location:role.length>12?role.slice(0,12)+"…":role
    return `<button type="button" data-rm="go-${n}" title="${e(beat.location+" · "+beat.source)}">#${n+1} ${e(label)}</button>`
  }).join("")
  const notes=loopStats(d,u.stale).current.filter(n=>n.beat===i)
  const leads=(d.demo?[...leadsAt(i),referenceFor(i)]:u.hits).filter(l=>!notes.some(n=>n.url===l.url))
  const reason=door&&mode==="adapt"?"用 Then 接住拍照指令，省去逐客句里的主语和动词。第 37 句复述 back door，第 38 句再用 front door 翻转身份。":
    mode==="remake"&&edit&&!door?(i===25?"父亲直接用 maid 贬低养母，把家族接纳条件改成当场逼女儿选边。":"把递手机改为交接相机，用摄影位的交换说明母女如何夺回合影决定权。"):
    mode==="original"?(edit?.keep||b.keep):mode==="adapt"?(edit?.localReason||"优先用口语缩写压缩参考译文，保留人物关系，核对语气。"):
    door?"用员工通道突出职业歧视，主入口冠名回应排斥。两处入口须同时改名。":edit?.remakeReason||b.function
  const shot=mode==="original"?"无需补拍或重绘。按现有画面核对字幕时长。":door?mode==="adapt"?"核对第 23 句手势指向与第 38 句门楣可读时长，复查第 37 句口型。":"需重拍/重绘第 23 句指向员工通道镜头与第 38 句主入口铭牌，片尾合影同步换牌。":
    (mode==="adapt"?"核对口型与字幕 · ":"重拍或重绘前核对 · ")+plan.map(({i,after})=>"#"+(i+1)+" "+(after.shot||"待补镜头说明")).join(" ")
  const cps=(s:string)=>{
    const rate=Array.from(s.trim()).length/cueSeconds
    return rate.toFixed(1)+" CPS "+(rate<=u.maxCps?"≤ "+u.maxCps+" 合格":"> "+u.maxCps+" 超速")
  }
  const warning=(list:typeof issues)=>list.map(x=>`<div class="rm-loss">${[x.at,...x.affected].map(k=>"#"+(k+1)).join(" ──✕──> ")}　${e(x.message)}</div>`).join("")
  const missing=plan.some(x=>!x.after.target.trim())
  const risk=door&&mode==="remake"?"具体的后门与正门被替换，须确认是否允许改动这一红线。":edit&&mode==="adapt"?edit.localTradeoff:edit&&mode==="remake"?(i===25?edit.remakeTradeoff:"若取景框被裁掉，观众可能看不清母女才是合影主角。"):""
  return `<details class="rm-matrix-drawer" ${u.matrixOpen?"open":""}>
    <summary class="rm-matrix-summary">
      <span><strong>多方案改编与剧情联动</strong><em>A 保真译制 · B 文化适配 · C 深度本土化</em></span>
      <span class="rm-matrix-meta">#${i+1} · ${e(b.role)} · ${u.stage.name}<b class="rm-matrix-chevron">${u.matrixOpen?"收起 ▴":"展开对比 ▾"}</b></span>
    </summary>
    <section class="rm-matrix" aria-label="多方案改编与剧情联动">
    <header><h2>多方案改编与剧情联动</h2><span>#${i+1} · ${e(b.role)}　/　${u.stage.name}</span></header>
    <div class="rm-fixes">${stages.map(s=>`<section class="${s.mode===mode?"picked":""}">
      <button class="rm-tier" data-rm="tier-${s.mode}" type="button" aria-pressed="${s.mode===mode}">
        <strong>${s.letter} · ${s.plan}</strong>${s.id===u.stage.id?"<em>当前阶段推荐</em>":""}
        <span>适用　${s.name}</span>
        <span>台词　${s.dialogue}　 ·　剧情　${s.plot}</span>
        <span>道具与场景　${s.props}</span><span>画面成本　${s.cost}</span>
      </button>
      <button type="button" class="rm-btn ${mode===s.mode?"blue":""}" data-rm="fix-${s.mode}" ${u.stale||proposals(d,s.mode,i).some(x=>!x.after.target.trim())?"disabled":""}>写入方案 ${s.letter} · ${s.plan}</button>
    </section>`).join("")}</div>
    <header><b>方案 ${selected.letter} · ${selected.plan}　联动预览</b>
      <span>${edit?"":"沿用现有稿件，缺少英文请先补写。"}仅写入翻拍副本 · 原声不变 · 下次改稿前可整组撤销</span>
      ${d.repair?`<button type="button" class="rm-btn" data-rm="undo-fix" ${u.stale?"disabled":""}>整组撤销</button>`:""}</header>
    <div class="rm-effects" aria-live="polite">
      <section><h3>01　修改了哪些内容</h3>
        ${plan.map(({i:j,after})=>`<div>#${j+1} ${before(j)===after.target&&after.target?"保留 "+e(after.target):`<del>${e(before(j)||"待编写")}</del> → <ins>${e(after.target||"缺少英文稿")}</ins>`}</div>`).join("")}
        ${door?`<b>原时码 ${cueSeconds.toFixed(2)}s · ${cps(before(22))} → ${cps(preview.beats[22].target)}</b>`:""}</section>
      <section><h3>02　为什么修改</h3>${e(reason)}</section>
      <section><h3>03　哪些知乎经验支持或限定</h3>
        <div>${["支持","反对","限定条件"].map(s=>s.slice(0,2)+" "+notes.filter(n=>n.stance===s).length).join(" · ")}　知乎直答 · ${u.advice?"已获取建议":"未提问"}</div>
        ${notes.map(n=>`<div>${e(n.stance)} · ${e(n.reason)}</div>`).join("")}
        ${leads.length||!notes.length?"待人工核对线索　":""}${leads.map((l,n)=>`<a href="${e(l.url)}" title="${e(l.title)}" target="_blank" rel="noopener noreferrer">[${n+1}] ${e(l.title.slice(0,14))}… ↗</a> `).join("")}
        <button type="button" data-rm="tab-2">知乎依据 →</button></section>
      <section><h3>04　哪些剧情会受到影响</h3>
        <div class="rm-impact"><b>直接联动（必核）</b><div>${links(sameEpisode)||"尚无关联"}</div></div>
        <div class="rm-impact"><b>间接波及</b><div>${indirectCount?`另波及 ${indirectCount} 场间接关联 <button type="button" data-rm="tab-1">查看完整路径 →</button>`:"无"}</div></div>
        ${d.demo?`<div class="rm-impact"><b>跨集参考</b><div>${links(references.length?references:[...indirect].filter(cross))||"无"}</div></div>`:""}</section>
      <section><h3>05　哪些原始信息可能因此丢失</h3>
        ${issues.length?"当前稿 / 试播"+warning(issues):""}
        ${remaining.length?"方案预览"+warning(remaining):missing?"英文稿待补齐":edit||b.anchors?.length?'<b class="rm-pass">✓ 方案锚点检查通过</b>':"尚无可校验锚点"}
        ${risk?e(" · "+risk):""}<div>人工核对红线　${e(d.snapshot&&u.immutable||b.keep)}</div></section>
      <section><h3>06　哪些画面需要重新生成或拍摄</h3>${e(shot)}</section>
    </div>
  </section>
  </details>`
}
