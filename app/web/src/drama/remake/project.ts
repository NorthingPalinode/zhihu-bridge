import { gateProfile } from "../conflict"
import type { ProjectData, StepKey } from "../../mock/store"
import { demo, gateLeads, filmPath, framePath, hasPersonToken, lineCount, shots } from "./story"
import film from "./films.json"
import { key } from "./storage"

export const GATE = "heir-gate"
export const GATE_NAME = "《豪门认亲：别动我保洁养母》"
const oldId = "heir-ep01"
export const archiveKey="zb-gate-six-scene-backup"
export function position(id:string,update?:number) {
  const name="zb-drama-position:"+id
  try {
    if(update!=null)sessionStorage.setItem(name,String(update))
    return Number(sessionStorage.getItem(name))||0
  } catch { return 0 }
}

// EP08 has a timed original and a separately editable remake. The four other
// episodes are story references, never extra subtitles in the EP08 export.
export function gateProject():ProjectData {
  const stamp=(ms:number)=>new Date(ms).toISOString().slice(11,23).replace(".",",")
  const dramaCues=film.lines.map(({cn},i)=>{
    const en=demo[i].literal
    return {id:"gate-film-"+cn.index,index:cn.index,speaker:cn.speaker,zh:cn.zh,en,literal:en,translations:{en},
      durationSec:(cn.endMs-cn.startMs)/1000,timecode:stamp(cn.startMs)+" --> "+stamp(cn.endMs),note:demo[i].role}
  })
  const srt=dramaCues.map(c=>[c.index,c.timecode,c.speaker+"："+c.zh].join("\n")).join("\n\n")
  const outline=demo.slice(lineCount).map(b=>b.location+"　"+b.source).join("\n")
  const source=(id:string,name:string,content:string)=>({id,name,content,type:name.split(".").pop()!,size:new Blob([content]).size+" B",status:"parsed" as const})
  return {
    productionStage:"overseas_remake",conflictProfile:{...gateProfile},
    id:GATE,name:GATE_NAME,scenario:"drama",market:"US",targetLang:"en",platform:"tiktok",
    channel:"TikTok / ReelShort",tone:"强冲突快节奏",isDemo:true,browserOnly:true,updatedAt:"内置示例",
    sources:[source("gate-ep8","正门 · 第8集.srt",srt),source("gate-outline","正门 · 跨集大纲.txt",outline)],
    facts:[
      ["身份冲突","父亲逼林晚在亲生家庭和养育她二十年的母亲之间做选择。"],
      ["冠名揭晓","林晚卖掉公司后向医院捐了五千万。新楼以养母命名，揭牌前要对母亲保密。"],
      ["必须保留","继母让养母拍完全家福就走后门。结尾母女在正门合影，母亲的名字也要入镜。"]
    ].map(([label,value],i)=>({id:"gate-f"+i,label,value,status:"confirmed",source:"原创剧本 · 编剧设定"})),
    insights:[
      ["全家福","photo of the whole family","family photo","谁能站进照片，谁就被当作家人。",21],
      ["后门","rear entrance","back door","逐客令里的后门与揭牌时的正门呼应。",22],
      ["林家","the Lin family","be a Lin","父亲把姓氏和归属当作逼女儿表态的筹码。",25]
    ].map(([term,literal,localized,reason,n],i)=>({id:"gate-i"+i,term:String(term),literal:String(literal),localized:String(localized),reason:String(reason),enabled:true,
      sourceQuote:dramaCues[Number(n)].zh,sourceFile:"正门 · 第8集.srt",origin:"manual",sourceMode:"custom",lang:"en",zhihuCite:"知乎线索 · 待人工核对",zhihuTitle:gateLeads[i].title,zhihuUrl:gateLeads[i].url})),
    dramaCues,dramaScenes:shots.map(([j,label],i)=>({id:"gate-film-sc"+i,src:framePath(i,false),
      startSec:film.scenes[j].startMs/1000,endSec:(film.scenes[shots[i+1]?.[0]]?.startMs??film.durationMs)/1000,label})),
    dramaCover:filmPath+"cn.webp",adLawFindings:[],
    culturalFindings:[{
      id:"h-cul-gate-recognition",market:"US",severity:"high",dimension:"价值观与 DEI",
      title:"父亲在逼女儿做什么选择？",location:"EP08 · 字幕 #26",excerpt:dramaCues[25].zh,
      reason:"父亲把姓氏当作接纳女儿的条件。译制时需点明断绝关系的对象，保留他对养母的排斥。",
      zhihuCite:"知乎线索 · 待人工核对",zhihuUrl:gateLeads[2].url,
      options:[{id:"keep",label:"保留现有译文",preview:dramaCues[25].en},
        {id:"clarify",label:"突出接纳条件",preview:"Choose us or your mother. You can't have both."}],selectedOption:null
    }]
  }
}

// The old script is a different story. Keep its project and private draft
// together instead of attaching decisions to unrelated lines in the film.
export function upgradeGate(p:ProjectData) {
  if(p.id===GATE && p.isDemo){
    p.productionStage??="overseas_remake"
    p.conflictProfile={...gateProfile,...p.conflictProfile}
    // Legacy translations can contain unresolved names. Only recover an
    // English line when the original cue ID and Chinese dialogue still match.
    for(const cue of p.dramaCues??[]){
      const i=cue.index-1
      if(cue.id!=="gate-film-"+cue.index || !film.lines[i] || film.lines[i].cn.zh!==cue.zh)continue
      if(cue.approvedText && hasPersonToken(cue.approvedText.en))delete cue.approvedText.en
      const saved=cue.translations?.en
      const english=(p.targetLang??"en")==="en"
      const clean=cue.approvedText?.en || (english&&!hasPersonToken(cue.en)&&cue.en) ||
        (!hasPersonToken(saved)&&saved) || demo[i].literal
      if(english&&hasPersonToken(cue.en))cue.en=clean
      if(cue.translations && hasPersonToken(saved))cue.translations.en=clean
      if(hasPersonToken(cue.literal))cue.literal=demo[i].literal
    }
  }
  if(p.id===GATE && p.isDemo && (p.name==="《真千金归来·正门》" || p.name==="《赶我妈走后门？正门刻她名》")) p = {...p, name: GATE_NAME}
  if(p.id!==GATE || !p.isDemo || p.dramaCues?.length!==6 ||
    !p.dramaCues.every((c,i)=>c.id==="gate-"+(i+1)))return p
  try {
    const archive=JSON.parse(localStorage.getItem(archiveKey)||"{}")
    if(!archive.project)localStorage.setItem(archiveKey,JSON.stringify({...archive,project:p}))
    return {...gateProject(),productionStage:p.productionStage,conflictProfile:p.conflictProfile}
  } catch { return p }
}

// Earlier versions kept this sample under the old translation demo. Move only
// the built-in draft, never an imported screenplay or a newer saved version.
export function migrateGate() {
  try {
    const raw=localStorage.getItem(key(oldId))
    if(raw && !localStorage.getItem(key(GATE)) && JSON.parse(raw)?.demo===true) {
      localStorage.setItem(key(GATE),raw)
      localStorage.removeItem(key(oldId))
    }
    const draft=JSON.parse(localStorage.getItem(key(GATE))||"null")
    if(draft?.demo && draft.beats?.length===10){
      const archive=JSON.parse(localStorage.getItem(archiveKey)||"{}")
      localStorage.setItem(archiveKey,JSON.stringify({...archive,draft}))
      localStorage.removeItem(key(GATE))
      position(GATE,0)
    }
  } catch { /* Keep the original when storage is restricted. */ }
}
type Studio = "remake"|"content"|"films"
export function lastStudio(p:ProjectData):Studio {
  if(p.scenario!=="drama")return "content"
  try {
    const saved=localStorage.getItem("zb-drama-mode:"+p.id)
    if(saved==="remake"||saved==="content"||(saved==="films"&&p.id===GATE))return saved
  } catch { /* Session-only browsing. */ }
  return p.id===GATE?"films":"content"
}
export function rememberStudio(id:string,mode:Studio){
  try {localStorage.setItem("zb-drama-mode:"+id,mode)}catch { /* Optional preference. */ }
}
export function remakeRoute(id:string) {
  return id===oldId?"retell":"remake"
}
export function stepRoute(p:ProjectData,step:StepKey) {
  if(step!=="content")return step
  const mode=lastStudio(p)
  return mode==="remake"?remakeRoute(p.id):mode
}
