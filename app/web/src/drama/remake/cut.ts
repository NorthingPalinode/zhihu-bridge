import { adjacent, brokenChains, contains, isCurrent, photoRewrite, type Draft } from "./model"
import { demo, lineCount, type Beat } from "./story"
import { framing, referenceFor } from "./review"
import film from "./films.json"
import type { ProjectData } from "../../mock/store"
import { cnEchoes, echoCheck, echoes, numericEchoes, type Echo } from "./echo"
import { isPlaceholder } from "../adaptation/model"
import { parseTimecodeRange } from "../../engine/parser"

// Indices are zero based throughout, including hand-off to the existing editor.
export type Edit={i:number;after:Beat}
type Rewrite=[number,string,string,string]
export type Take={name:string; reason:string; lines:Rewrite[]}
export type Sequence={title:string; cues:number[]; roles:string[]; takes:Take[]; question:string; echoes?:Echo[]; echo?:Echo}
export const sequences:Sequence[]=[
  {title:"逐客令",cues:[22,35,36,37],roles:["羞辱","反问","复述","反击"],
    question:"继母赶养母走后门。女儿在正门揭牌，怎么替妈妈出这口气？",
    takes:[
      {name:"只求简短",reason:"赶人的语气还在。可女儿随后说“你让我妈走后门”，观众从哪里知道这件事？",
       lines:[[22,"Then go home.","然后回家吧。","回看手势能否独立交代后门。"]]},
      {name:"保留后门",reason:"用 back door 接住逐客令，结尾再用 front door 反击。少掉的 Then 靠上一镜递手机补足。",
       lines:[[22,"Use the back door.","走后门。","保留递手机和继母的近景，让对白交代离场方向。"]]},
      {name:"改成合影",reason:"英语里 out of the picture 也有被排除的意思。让继母把人赶出画框，再让她面对一整栋楼都裁不掉的名字。",
       lines:[[22,"Stay out of the shot.","别入镜。","保留手机交接，补拍继母示意养母退出取景框。"],
        [35,"Room for Mom now?","现在有我妈的位置了？","女儿看向合影空位，停一拍。"],
        [36,"You wanted Mom out of the picture.","刚才你不想让我妈入镜。","对着继母复述，视线从手机移向楼顶。"],
        [37,"Her name's on the building. Try cropping that out.","她的名字就在楼上。你倒是裁掉试试。","补拍手机取景向上拉开，带出完整楼名。片尾第 46 句也要看得清。"]]}
    ]},
  {title:"父女逼选",cues:[25,26,27],roles:["逼选","追责","选择"],
    question:"想进林家，就得和养母断亲。换到美国，父亲拿什么逼女儿选？",
    takes:[
      {name:"直译林家",reason:"姓氏传递了家族身份。要让这句威胁成立，观众得先知道这个姓氏对女儿意味着什么。",lines:[[25,"Cut her off if you want to be a Lin!","想进林家，就跟她断了！","家族姓氏随海外角色变化，请先对照角色表和晚宴上的名牌。"]]},
      {name:"只留认亲",reason:"删掉父亲开出的条件，下一句指责就显得突然。",lines:[[25,"You're my daughter.","你是我的女儿。","看父亲是否还有逼迫女儿的动作。"]]},
      {name:"保留逼选",reason:"用二选一取代姓氏压力。避免额外贬低养母，也损失了家族名号的分量。",lines:[[25,"Choose us or your mom.","选我们，还是你妈。","保留父亲的近景，切回母女同框。第 29 句再看母女牵手离场。"]]},
      {name:"公开否认",reason:"把家族资格换成在媒体面前否认母亲。接住第 19 句的保姆说辞，女儿再用养育的事实回答。",
       lines:[[25,"Choose me. Tell them she's the help.","选我。告诉他们，她是佣人。","补拍记者举起话筒，父亲示意女儿当众回答。"],
         [26,"Dad, you let go.","爸，当年是你放开了手。","“放手”可能暗示父亲有意遗弃。核实走失的原因，再转向记者。"],
         [27,"She never let go.","她却从没放开我。","补拍母女牵手的特写，别提前泄露捐赠。"]]}
    ]},
  {title:"谁入镜",cues:[21,43,45],roles:["掌镜","换位","定格"],
    question:"“我们一家”到底指谁？剪掉递手机的镜头，再读一次。",
    takes:[
      {name:"只说合影",reason:"一起笑，容易让人误以为所有人都在合影。先确认谁接过手机。",lines:[[43,"Everyone, smile!","大家笑一个！","检查继母究竟在镜头哪边。"]]},
      {name:"交给镜头",reason:"our family 的讽刺要靠继母接手机、母女并肩来成立。看不见交接时，改用更明确的台词。",
       lines:[[43,"Take one of our family.","给我们家拍一张。","保留养母把手机递给继母的动作。"]]},
      {name:"点明母女",reason:"把摄影者和入镜人数说出来。字幕更长，讽刺少了一层，但不用全靠交接特写。",
       lines:[[43,"Your turn. Just the two of us.","换你拍。就我们娘俩。","保留母女并肩和继母掌镜的方向。"],
       [45,"Get Mom's name in the frame.","把我妈的名字也拍进来。","保留摄影者后退，看清母女上方的名字。"]]}
    ]}
]
export function sequenceFor(d:Draft,i:number):Sequence {
  const seq=d.demo?sequences.find(s=>s.cues.includes(i)):undefined
  if(seq)return seq
  const limit=d.demo?lineCount:d.beats.length
  const linked=adjacent(d,i).filter(n=>n<limit).sort((a,b)=>Math.abs(i-a)-Math.abs(i-b))
  const enPairs=echoes(d,i)
  const cnPairs=cnEchoes(d,i)
  const numPairs=numericEchoes(d,i)
  const pairs=[...enPairs,...numPairs,...cnPairs].filter((p,k,all)=>k===all.findIndex(x=>x.from===p.from&&x.to===p.to&&x.kind===p.kind))
  const near=[i-1,i+1,i+2,i-2,i+3,i-3].filter(n=>n>=0&&n<limit)
  const cues=[...new Set([i,...pairs.map(x=>x.from===i?x.to:x.from),...linked,...near])].slice(0,4).sort((a,b)=>a-b)
  const hints=pairs.filter(x=>cues.includes(x.from)&&cues.includes(x.to))
  return {title:"我的选段",cues,roles:cues.map(n=>n===i?"本场":hints.some(x=>x.from===n||x.to===n)?"回调":linked.includes(n)?"关联":"相邻"),
    takes:[],question:d.beats[i].keep || "检查跨句伏笔、读速（CPS）与人物动机是否一致",echoes:hints,echo:hints[0]}
}
export function takeEdits(d:Draft,seq:Sequence,take:Take):Edit[]{
  return seq.cues.map(i=>{
    const b=d.beats[i],line=take.lines.find(l=>l[0]===i)
    // Restore only untouched lines from our own multi-line preset. Preserve
    // manual edits, metadata and dependency links in the rest of the scene.
    const prior=seq.takes.find(t=>t.lines.some(([k,en,gloss,shot])=>
      k===i&&b.target===en&&b.gloss===gloss&&b.shot===shot&&b.function===t.reason))
    const keep=prior===sequences[0].takes[2]?demo[i].keep:b.keep
    if(!line){
      if(!prior||prior.lines.length===1)return {i,after:b}
      const {target,gloss,shot,function:reason}=demo[i]
      return {i,after:{...b,target,gloss,shot,function:reason,keep}}
    }
    const [,target,gloss,shot]=line
    const changed=take===sequences[0].takes[2]
    return {i,after:{...b,target,gloss,shot,function:take.reason,
      keep:changed?"先被排除在合影外，再以楼名回应。改动原来的两道门，需编剧确认。":keep}}
  })
}
export const preview=(d:Draft,edits:Edit[])=>{
  const next={...d,beats:[...d.beats]}
  for(const {i,after} of edits)next.beats[i]=after
  return next
}
export const changedEdits=(d:Draft,edits:Edit[])=>edits.filter(({i,after})=>JSON.stringify(d.beats[i])!==JSON.stringify(after))
export const sourceFor=(seq:Sequence)=>seq===sequences[0]?referenceFor(22):seq===sequences[1]?referenceFor(25):framing
export function timeRange(d:Draft,p:ProjectData,i:number){
  if(d.demo)return film.lines[i]?.us
  const cue=d.snapshot?p.dramaCues?.[i]:undefined
  const t=cue&&parseTimecodeRange(cue.timecode)
  if(t&&t.endSec>t.startSec)return {startMs:Math.round(t.startSec*1000),endMs:Math.round(t.endSec*1000)}
}
export const cps=(text:string,duration:number)=>Array.from(text.trim()).length*1000/duration
export const needsCamera=(d:Draft,seq:Sequence,visible:boolean)=>seq===sequences[2]&&!visible&&contains(d.beats[43].target,"our family")
export function notesFor(d:Draft,seq:Sequence){
  return d.notes.filter(n=>seq.cues.includes(n.beat)&&isCurrent(n,d))
}
export function reviewCut(d:Draft,p:ProjectData,seq:Sequence,visible:boolean,locked:boolean,max:number){
  const issues:string[]=[]
  const warnings=new Set<number>()
  const add=(i:number,t:string)=>{warnings.add(i);issues.push(t)}
  const lines=seq.cues
  if(seq.echo){
    const message=echoCheck(d,seq.echo)
    if(message){add(seq.echo.from,message);warnings.add(seq.echo.to)}
  }
  // Also check secondary numeric consistency hints for custom uploaded SRTs
  if(!d.demo && seq.echoes?.length){
    for(const item of seq.echoes){
      if(item===seq.echo || item.kind!=="num")continue
      const msg=echoCheck(d,item)
      if(msg){add(item.from,msg);warnings.add(item.to)}
    }
  }
  for(const w of brokenChains(d))if(lines.includes(w.at)||w.affected.some(k=>lines.includes(k))){
    add(w.at,!d.demo?w.message:w.at===22&&w.affected.length===2?"第 23 句没说走后门，第 37 句却在追问。正门揭牌的反击少了铺垫。":
      w.at===25?"父亲还在逼女儿二选一吗？第 27 句突然翻旧账，可能让人看不懂。":
      w.at===43?"第 44 句没说谁来拍照。请回看第 22 句和结尾，确认谁被留在镜头外。":w.message)
    for(const i of w.affected)warnings.add(i)
  }
  if(seq===sequences[0]&&photoRewrite(d)){
    if(locked)add(22,"现有手势没有拍出养母退出画框。改成合影要补拍退框和取景拉远，或改回原来的逐客令。")
    if(contains(d.beats[35].target,"stay"))add(35,"第 36 句还在问能否留下。请核对新版本是否仍有逐客令。")
  }
  if(seq===sequences[1]&&locked&&contains(d.beats[25].target,"the help"))add(25,"需要记者话筒和转身回应的反打。现有画面不能保证，先选保留逼选。")
  if(needsCamera(d,seq,visible))add(43,"看不到手机交给谁，our family 可能把继母也算进去。试试“点明母女”。")
  for(const i of lines){
    const text=d.beats[i].target
    const t=timeRange(d,p,i)
    if(isPlaceholder(text))add(i,"第 "+(i+1)+" 场还没有可用的英文台词。")
    else if(t&&cps(text,t.endMs-t.startMs)>max)add(i,"第 "+(i+1)+" 句超过 "+max+" 字符/秒，请缩短或调整时码。")
  }
  const result=issues[0]||(seq===sequences[0]&&photoRewrite(d)?"第 23 句把人赶出画框，第 38 句用“裁不掉的名字”反击。补拍退框和拉远两镜。":
    seq===sequences[0]?"逐客、复述和入口的用词能对上。还要看手势是否指对。":
    seq===sequences[2]?"谁在镜头外？回看母女并肩和最后的楼名。":
    seq===sequences[1]?contains(d.beats[25].target,"be a Lin")?"林家换成了 Lin。美国晚宴上，观众知道这个姓氏值什么吗？试试把代价说出来。":contains(d.beats[25].target,"the maid")?"成片用 maid 贬低养母。增强了羞辱，也改变了父亲的形象。":contains(d.beats[25].target,"the help")?"把断亲改成当众否认。补拍记者特写，核实“放手”会不会被听成故意遗弃。":"女儿必须在两个家之间选择。她接下来用「谁养大了我」回答，代价和选择对上了。":seq.echo?"前后都保留了 “"+seq.echo.phrase+"”。这里仅对照英文用词，人物和镜头仍需复核。":"请逐场核对人物动机、镜头与后文。未标记的伏笔需人工检查。")
  return {issues,warnings,result}
}
