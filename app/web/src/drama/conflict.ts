import { parseLlmJson } from "../engine/llm"
import type { ProjectData } from "../mock/store"
import { escapeHtml as e } from "../ui/html"

export const stages = [
  {id:"dub",mode:"original",letter:"A",name:"已拍摄成片",plan:"保真译制",dialogue:"调整语言",plot:"保持",props:"保持",cost:"0 补拍"},
  {id:"ai_remake",mode:"adapt",letter:"B",name:"AI 短剧再制作",plan:"文化适配",dialogue:"调整表达",plot:"局部调整",props:"尽量保持",cost:"局部核对口型/字幕"},
  {id:"overseas_remake",mode:"remake",letter:"C",name:"海外翻拍",plan:"深度本土化",dialogue:"重新创作",plot:"可调整",props:"可以重新设计",cost:"重设道具/场景需重拍"}
] as const
export type ProductionStage = typeof stages[number]["id"]
export type Tier = typeof stages[number]["mode"]
export const stageFor = (p:ProjectData)=>stages.find(s=>s.id===p.productionStage)??stages[0]
export const stageOptions = (id:ProductionStage="dub")=>stages.map(s=>`<option value="${s.id}" ${s.id===id?"selected":""}>${s.name} · ${s.plan}</option>`).join("")
export const dimensions = {
  scene:"剧情场景", conflict:"核心冲突", emotionArc:"情绪目标", culturalDeps:"文化依赖",
  immutable:"不可改变", mutable:"可以改变", verifyQuestions:"待验证问题"
}
export const keys = Object.keys(dimensions) as (keyof typeof dimensions)[]
export type ConflictProfile = Record<keyof typeof dimensions,string> & {origin?:"demo"|"ai"|"manual"}
export const profileSource = (profile:ConflictProfile)=>profile.origin?{demo:"编剧预置",ai:"AI 拆解 · 待核对",manual:"人工编辑"}[profile.origin]:"本地规则初稿 · 待核对"

export const gateProfile:ConflictProfile = {
  scene:"医院新楼揭牌晚宴。林晚带做保洁的养母认亲，林家正等着拍全家福、看自家姓氏上墙。",
  conflict:"继母让养母替全家拍照，再从后门离开。父亲要林晚断绝母女关系，才肯认她。",
  emotionArc:"期待团聚 → 当众受辱 → 女儿先护母 → 捐赠揭晓 → 正门刻名，母女夺回合影的决定权。",
  culturalDeps:"姓氏代表家族接纳，全家福划分内外。后门暗示身份高低，医院冠名给予公开认可。",
  immutable:"女儿先选养母，再揭晓捐赠。逐客的后门要与刻名的正门呼应，最后掌镜者与入镜者对调。",
  mutable:"称谓、金额单位、入口标识和晚宴布景可随制作阶段调整，前后镜头与用词须成对更新。",
  verifyQuestions:"谁有权决定冠名？继母为何让养母拍照后离开？观众能否把正门刻名和后门逐客连起来？",
  origin:"demo"
}
export const heirProfile:ConflictProfile = {
  scene:"三年后林晚重返庄园。继母在门口逼她跪下认错，顾沉制止保安，管家送来公证函。",
  conflict:"继母自认仍能管庄园。家族信托已经接管，林晚是唯一签字人，她要追查三年前的驱逐和资产转移。",
  emotionArc:"归来受辱 → 身份遭疑 → 交割凭证反转 → 下令审计、逐客 → 表妹交证求饶，留下追查悬念。",
  culturalDeps:"磕头和大小姐称谓体现长幼尊卑，彩礼与股份牵涉婚姻利益。须区分信托管理权与个人所有权。",
  immutable:"保留三年期限、唯一签字权、公证函与并购资金来源。林晚接收证据，裁定留给法院。",
  mutable:"调整称谓、成语和道歉措辞。沿用庄园、文件与保安镜头，按现有时码压缩台词。",
  verifyQuestions:"谁能下令逐客？股权交割如何改变权力关系？观众是否理解表妹交出证据的动机？",
  origin:"demo"
}
export function scriptLines(p:ProjectData) {
  const lines=p.dramaCues?.map(c=>[c.speaker,c.zh].filter(Boolean).join(" · "))??[]
  return lines.length?lines:p.sources.flatMap(s=>s.content?.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)??[])
}
export function localProfile(lines:string[]):ConflictProfile {
  const first=lines[0]?.slice(0,86) || "请先导入剧本或 SRT"
  const last=lines.at(-1)?.slice(0,64)
  const clash=lines.find(s=>/不能|不准|凭什么|滚|跪|离开|赶|拒绝|必须|否则|别|！|!/.test(s))
  const cues=[...new Set(lines.join("\n").match(/家族|认亲|磕头|跪下|彩礼|股份|信托|董事会|保安|冠名|全家福|正门|后门|养母|继母|遗产|婚约/g))].slice(0,6)
  const focus=cues.join("、")
  return {
    scene:`共 ${lines.length} 句 · 开场「${first}」`,
    conflict:clash?`优先核对「${clash.slice(0,80)}」中谁在施压、谁承担代价。`:"未识别明确对抗句，请补充角色目标与阻力。",
    emotionArc:last?`从开场到「${last}」，核对情绪转折和结尾落点。`:"待确认起因与结尾情绪。",
    culturalDeps:focus?`核对目标语观众如何理解${focus}。`:"待核对称谓、身份与习俗的语境。",
    immutable:`保留${focus||"原稿人物关系"}涉及的事实、决定权与事件顺序，需编剧确认。`,
    mutable:"可先调整称谓、语序与停顿，再对照制作阶段核对画面。",
    verifyQuestions:`谁掌握决定权？观众能否复述${cues[0]||"冲突"}与结尾的关系？`
  }
}
export function parseProfile(raw:string):ConflictProfile {
  const data=parseLlmJson<Record<string, unknown>>(raw)
  if(!data||typeof data!=="object"||Array.isArray(data)||keys.some(k=>typeof data[k]!=="string"||!(data[k] as string).trim()||(data[k] as string).length>600))throw Error("分析格式无效")
  const clean=Object.fromEntries(keys.map(k=>[k,(data[k] as string).trim()])) as Record<keyof typeof dimensions,string>
  return {...clean,origin:"ai"}
}
export function conflictCard(p:ProjectData){
  const profile=p.conflictProfile??localProfile(scriptLines(p))
  return `<section class="surface-card zb-conflict rounded-2xl" data-conflict="${e(p.id)}">
    <header><div><h2>① 剧情与文化冲突分析</h2><span class="zb-chip zb-tone-info">${profileSource(profile)}</span></div>
      <label>制作阶段 <select class="select" name="productionStage">${stageOptions(stageFor(p).id)}</select></label></header>
    <table><thead><tr><th>分析维度</th><th>结构化结论</th></tr></thead><tbody>
    ${keys.map(k=>`<tr data-dimension="${k}"><th scope="row">${dimensions[k]}</th><td><div><span>${e(profile[k])}</span>
      <button type="button" data-edit aria-label="编辑${dimensions[k]}">编辑</button></div></td></tr>`).join("")}</tbody></table>
    <footer><span>阶段决定第 04 步推荐方案，切换不会改写台词。</span>
      <button class="btn" data-size="sm" data-analyze type="button">AI 结构化拆解</button></footer>
  </section>`
}
