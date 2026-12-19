import { gateProfile } from "../conflict"
import type { ProjectData, StepKey } from "../../mock/store"
import { demo, gateEditorial, gateLeads, filmPath, framePath, hasPersonToken, shots } from "./story"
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
    const literal=demo[i].literal
    const en=gateEditorial[cn.index]?.local ?? literal
    return {id:"gate-film-"+cn.index,index:cn.index,speaker:cn.speaker,zh:cn.zh,en,literal,translations:{en},
      durationSec:(cn.endMs-cn.startMs)/1000,timecode:stamp(cn.startMs)+" --> "+stamp(cn.endMs),note:demo[i].role}
  })
  const srt=dramaCues.map(c=>[c.index,c.timecode,c.speaker+"："+c.zh].join("\n")).join("\n\n")
  const outline=[
    "【前情起点｜走散收养与电脑创业】二十年前林晚与亲父林建成走散，医院保洁员陈秀兰收养了她，靠微薄薪水抚养长大，并省钱在她生日时买下第一台银色笔记本电脑支持她学编程创业；外人与继母方琴只以为她是普通程序员。",
    "【惊喜埋线｜三亿套现与匿名捐楼】上个月林晚以三亿元出售科技公司，匿名向养母工作了二十年的医院捐款五千万元兴建综合大楼，由周院长安排定名为「陈秀兰综合楼」，揭牌前严格对母亲保密以作惊喜。",
    "【冲突升级｜林家误判与高调认亲】林家连续三十年向医院捐款，方琴与林建成认定新楼必将姓林，高调认回林晚并邀其赴宴拍全家福、盘算明天上头条；陈秀兰怕给女儿丢人提出不去，林晚坚持牵起养母同行。",
    "【本片高潮｜正门揭牌与全家福对峙（00:00–01:59）】方琴嫌陈秀兰刷马桶丢人，强塞黑手机让其替林家拍照并赶她走后门，林父拿姓氏逼切割；林晚毅然牵母离席，周院长当众叫住林总揭晓五千万捐款与正门冠名，红绸落下显露「陈秀兰综合楼」；方琴秒换笑脸求合影，陈秀兰递银色手机请其给母女俩拍合影并把门楣名字收入画框。",
    "【后续回响】次日新闻头条定格母女正门合影，林建成盯着照片追问「照片上怎么没有我？」，林家体面尽失。"
  ].join("\n")
  const timedBeats=[
    "00:00–00:14.8｜谁把我养大（第1–4句）：黄昏窗边林晚端详旧合影→切童年陈秀兰陪庆生送银色电脑回忆→交代公司卖了三个亿。",
    "00:14.8–00:28.7｜给妈妈的惊喜（第5–11句）：办公室周院长穿白大褂来电确认五千万到账与冠名→林晚叮嘱保密→门廊陈秀兰婉拒，林晚握双手坚持同行。",
    "00:28.7–00:30.5｜外景转场：夜色医院玻璃幕墙新楼外景，正门门楣被大红绸缎严密遮盖。",
    "00:30.5–00:44.5｜这楼总该姓林了吧（第12–17句）：晚宴大厅方琴与林建成得意谈三十年捐款与明天上头条，林建成招手喊林晚拍全家福。",
    "00:44.5–00:57.6｜拍完走后门（第18–23句）：方琴讽刺陈秀兰刷马桶、命其自称保姆，强塞黑色手机让其替林家拍全家福并勒令「拍完走后门」。",
    "00:57.6–01:12.1｜想进林家就跟她断了（第24–29句）：林晚护母质问，林建成翻脸逼切割，林晚回应「您把我弄丢了，她给了我一个家」，牵母离场。",
    "01:12.1–01:23.7｜林总留步（第30–35句）：周院长换深藏蓝晚宴西装快步叫住林总，揭晓五千万捐款与三亿售公司，林父与方琴当场呆滞。",
    "01:23.7–01:28.7｜女儿反问与复述后门（第36–37句）：林晚冷问「我妈能留了？」，方琴哑口失态，林晚原话复述「刚才，您让我妈走后门」。",
    "01:28.7–01:40.9｜正门揭牌（第38–40句）：林晚宣告往后走正门须从母亲名字底下过，大红绸落下显露金色大字「陈秀兰综合楼」，陈秀兰热泪盈眶。",
    "01:40.9–01:58.9｜母女合影定格（第41–46句）：方琴赔笑喊兰姐求拍全家福，陈秀兰笑着递银色手机请其给母女拍照，林晚嘱退两步拍上母亲名字，母女相拥定格。"
  ].join("\n")
  const castBible=[
    "林晚（28–32岁，17句）：程序员出身的科技公司创始人，三亿售出公司、匿名捐五千万。宝蓝一字肩缎面礼服、黑大波浪长发、细巧珍珠耳坠；外柔内刚、护母果断、反击克制精准。",
    "陈秀兰（55–60岁，6句）：医院保洁员，二十年前收养林晚并攒钱买电脑。花白微卷短发、豆沙粉粗针织毛衣开衫配米白内搭；质朴体面，片尾递银色手机优雅回敬。",
    "林建成（52–56岁，6句）：亲生父亲、林家家主。两鬓霜白、炭灰西装配暗酒红领带；功利体面至上，拿姓氏施压。",
    "方琴（46–50岁，11句）：继母。黑发低盘发、红唇、香槟金蕾丝立领旗袍配多层珍珠项链；捧高踩低、变脸极快。",
    "周院长（50–55岁，6句）：受捐医院院长。圆框眼镜；办公室穿白大褂，晚宴换藏蓝西装白胸花；儒雅稳重，以数字和事实一锤定音。"
  ].join("\n")
  const source=(id:string,name:string,content:string)=>({id,name,content,type:name.split(".").pop()!,size:new Blob([content]).size+" B",status:"parsed" as const})
  return {
    productionStage:"overseas_remake",conflictProfile:{...gateProfile},
    id:GATE,name:GATE_NAME,scenario:"drama",market:"US",targetLang:"en",platform:"tiktok",
    channel:"TikTok / ReelShort",tone:"强冲突快节奏",isDemo:true,browserOnly:true,updatedAt:"内置示例",
    sources:[
      source("gate-ep8","豪门认亲_别动我保洁养母_完整字幕.srt",srt),
      source("gate-outline","剧情大纲与前情脉络.md",outline),
      source("gate-shots","分时段剧情与人物调度.md",timedBeats),
      source("gate-cast","原片人物设定.md",castBible),
    ],
    facts:[
      ["身份与资金来源","林晚二十年前与亲生父亲林建成走散，由医院保洁员陈秀兰收养。她用养母买的电脑创业，上月以三亿元售出公司，并非继母口中「只会写代码的普通程序员」。"],
      ["冠名惊喜伏笔","林晚匿名向医院捐赠五千万元，周院长确认新楼定名「陈秀兰综合楼」。揭牌前须瞒着养母，而林家误以为捐款三十年新楼必姓林。"],
      ["核心冲突动作","晚宴现场方琴嫌陈秀兰丢人，塞黑手机让她替林家拍全家福并勒令「拍完走后门」；林建成更拿「想进林家就跟她断了」逼林晚二选一，林晚当场牵养母离席。"],
      ["反转收束镜头","周院长当众叫住「林总」揭晓捐款，正门红绸揭开显露养母名字；方琴秒改口讨好合影，陈秀兰笑着递出银色手机请方琴掌镜，片尾定格母女二人与门楣名字同框。"]
    ].map(([label,value],i)=>({id:"gate-f"+i,label,value,status:"confirmed",source:"原片剧本与大纲核验"})),
    insights:[
      ["全家福","Take a family photo for us.","Take our family photo.","直译 for us 容易弱化排外感；改用 our family photo 明确「我们林家」，配合递手机动作把养母留在镜头外，与第44句换位呼应。","直译会被当成普通客气请求拍照，看不出继母把养母排除在「林家人」之外的羞辱。",21],
      ["后门","Use the back door on your way out.","Then use the back door.","直译在1.09秒内高达31.2 CPS严重超速；压缩为 Then use the back door（21.1 CPS），既保住 back door 伏笔又不拖慢节奏。","原直译字幕一闪而过观众读不完，若直接删掉 back door 又会导致第37句反击断链。",22],
      ["林家","Cut her off if you want to be a Lin!","Choose us or your mom. You can't have both.","直译 be a Lin 对海外观众不够直观；改写为当场二选一，直接点透亲父把血缘归属当筹码的冷酷条件。","海外观众对「姓林」的家族资格感较弱，直译难以立刻感受到父亲逼女儿切割养母的压迫感。",25]
    ].map(([term,literal,localized,reason,misread,n],i)=>({id:"gate-i"+i,term:String(term),literal:String(literal),localized:String(localized),reason:String(reason),misread:String(misread),enabled:true,
      sourceQuote:dramaCues[Number(n)].zh,sourceFile:"正门 · 第8集源字幕.srt",origin:"manual",sourceMode:"custom",lang:"en",zhihuCite:"知乎线索 · 待人工核对",zhihuTitle:gateLeads[i].title,zhihuUrl:gateLeads[i].url})),
    dramaCues,dramaScenes:shots.map(([j,label],i)=>({id:"gate-film-sc"+i,src:framePath(i,false),
      startSec:film.scenes[j].startMs/1000,endSec:(film.scenes[shots[i+1]?.[0]]?.startMs??film.durationMs)/1000,label})),
    dramaCover:filmPath+"cn.webp",adLawFindings:[],
    culturalFindings:[{
      id:"h-cul-gate-recognition",market:"US",severity:"high",dimension:"价值观与 DEI",
      title:"父亲在逼女儿做什么选择？",location:"字幕 #26",excerpt:dramaCues[25].zh,
      reason:"原句用「想进林家」作为接纳门槛，海外观众对姓氏归属压迫感较弱；可在保留姓氏直译与改写为明确二选一之间切换。",
      zhihuCite:"知乎线索 · 待人工核对",zhihuUrl:gateLeads[2].url,
      options:[
        {id:"keep",label:"保留林家姓氏直译",preview:demo[25].literal},
        {id:"clarify",label:"突出二选一接纳条件（推荐）",preview:dramaCues[25].en}
      ],selectedOption:"clarify"
    }]
  }
}

// The old script is a different story. Keep its project and private draft
// together instead of attaching decisions to unrelated lines in the film.
export function upgradeGate(p:ProjectData) {
  if(p.id===GATE && p.isDemo){
    p.productionStage??="overseas_remake"
    p.conflictProfile={...gateProfile,...p.conflictProfile}
    if(p.facts?.some(f=>/^gate-f\d+$/.test(f.id) && (f.source==="原创剧本 · 编剧设定" || f.source.includes("反推") || f.source.includes("EP08")))) {
      p.facts=gateProject().facts
    }
    if(p.sources?.some(s=>s.id==="gate-ep8") && (p.sources.length===2 || p.sources.some(s=>s.name.includes("反推") || s.name.includes("EP08")))) {
      p.sources=gateProject().sources
    }
    // Legacy translations can contain unresolved names. Only recover an
    // English line when the original cue ID and Chinese dialogue still match.
    for(const cue of p.dramaCues??[]){
      const i=cue.index-1
      if(cue.id!=="gate-film-"+cue.index || !film.lines[i] || film.lines[i].cn.zh!==cue.zh)continue
      if(cue.approvedText && hasPersonToken(cue.approvedText.en))delete cue.approvedText.en
      const saved=cue.translations?.en
      const english=(p.targetLang??"en")==="en"
      const clean=cue.approvedText?.en || (english&&!hasPersonToken(cue.en)&&cue.en) ||
        (!hasPersonToken(saved)&&saved) || gateEditorial[cue.index]?.local || demo[i].literal
      if(english&&hasPersonToken(cue.en))cue.en=clean
      if(cue.translations && hasPersonToken(saved))cue.translations.en=clean
      if(hasPersonToken(cue.literal))cue.literal=demo[i].literal
      const editorialLocal=gateEditorial[cue.index]?.local
      if(english && editorialLocal && !cue.approvedText?.en && cue.en===demo[i].literal && (cue.literal===demo[i].literal || !cue.literal)){
        cue.literal=demo[i].literal
        cue.en=editorialLocal
        if(cue.translations)cue.translations.en=editorialLocal
      }
    }
    if(p.culturalFindings?.some(f=>f.id==="h-cul-gate-recognition" && (f.location.includes("EP08") || f.options.some(o=>o.preview.includes("your mother")) || f.options.filter(o=>/choose us or your/i.test(o.preview)).length>=2))){
      const freshFinding=gateProject().culturalFindings[0]
      p.culturalFindings=p.culturalFindings.map(f=>f.id==="h-cul-gate-recognition" ? {...freshFinding,selectedOption:f.selectedOption||freshFinding.selectedOption} : f)
    }
    if(p.insights?.length && p.insights.some(ins=>/^gate-i[012]$/.test(ins.id) && !ins.misread)){
      const freshInsights=new Map(gateProject().insights.map(ins=>[ins.id,ins]))
      p.insights=p.insights.map(ins=>{
        const fresh=freshInsights.get(ins.id)
        return fresh && !ins.misread ? {...ins,literal:fresh.literal,localized:fresh.localized,reason:fresh.reason,misread:fresh.misread} : ins
      })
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
  return p.id===GATE?"remake":"content"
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
