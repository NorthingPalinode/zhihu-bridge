import { doorIndices, brokenChains, drillLine, adjacent, isCurrent, photoRewrite, type Draft } from "./model"
import { demo, lineCount } from "./story"
import film from "./films.json"

// These links are editorial references, never personal confirmations or live hits.
const craft={
  title:"谷雨二春 · 写小说如何做到草蛇灰线，伏埋千里？",
  url:"https://www.zhihu.com/tardis/bd/ans/1749399443",
  quote:"让故事情节发展合乎情理，自然而然。",
  reason:"作者用《项链》说明结尾需要前文铺垫。这里要核对逐客令是否还说了后门，否则女儿后来追问的动作缺少出处。"
}
export const framing={
  title:"短视频脚本怎么写？ · 镜头和台词",
  url:"https://www.zhihu.com/tardis/bd/ans/2435884637",
  quote:"台词是为镜头表达准备的，起到的是画龙点睛的作用",
  reason:"对照两次合影。只有看清手机递给谁、谁站到一起，台词才可以省去具体的入镜者。裁掉递手机的动作就要重新审句。"
}
export const familyFraming={...framing,
  reason:"父亲的表情能传达压力，母女牵手离开说明了选择。父亲要求女儿放弃谁，还得靠台词说清。"}
export const referenceFor=(i:number)=>[25,26,27].includes(i)?familyFraming:[10,16,21,41,42,43,44,45].includes(i)?framing:craft
export const topic="https://www.zhihu.com/question/656012732"
export const omitted="Then go home."
export const compact="Use the back door."
export const doorLine=22
export const doorChain=doorIndices
// Keep the first subtitle through the reaction, then cut to the final exchange.
const firstStart=film.lines[doorLine].us.startMs
const firstEnd=film.lines[doorLine+1].us.startMs-10
const lastEnd=film.lines[38].us.startMs-40
export const drillCuts={firstStart,firstEnd,lastStart:lastEnd-(12000-(firstEnd-firstStart)),lastEnd}
export const drillSeconds=(firstEnd-firstStart)/1000
export const isDoorScene=(d:Draft)=>d.demo && doorChain.includes(d.focus)

// Only surface a lexical check. Alternative metaphors and staging need a human.
export function checkDoors(d:Draft,candidate=d.beats[doorLine]?.target){
  if(photoRewrite(d,candidate))return "已改用合影呼应，原稿的两道门被替换。须确认改编授权与补拍。"
  return brokenChains(d,candidate).find(w=>doorChain.includes(w.at))?.message??""
}

export const cueSeconds=(film.lines[doorLine].us.endMs-film.lines[doorLine].us.startMs)/1000
export function elapsedText(text:string){
  const rate=(s:string)=>(Array.from(s.trim()).length/cueSeconds).toFixed(1)
  const original=film.lines[doorLine].us.en
  return "美版 "+cueSeconds.toFixed(2)+" 秒 · "+(text===original?"":rate(original)+" → ")+rate(text)+" 字符/秒"
}

export function loopStats(d:Draft,stale:boolean){
  const current=d.notes.filter(n=>!stale&&isCurrent(n,d))
  const reviewed=current.filter(n=>d.approved.includes(n.beat))
  const posts=new Set(reviewed.map(n=>n.url)).size
  return {current,reviewed,posts,expired:d.notes.length-current.length}
}

export function publicRecap(d:Draft,stale:boolean){
  const {current,reviewed,posts}=loopStats(d,stale)
  const pending=current.filter(n=>!d.approved.includes(n.beat))
  const count=(stance:string)=>reviewed.filter(n=>n.stance===stance).length
  const usedCraft=reviewed.some(n=>n.url===craft.url)
  const usedFraming=reviewed.some(n=>n.url===framing.url)
  const approved=(i:number)=>d.demo&&!stale&&d.approved.includes(i)
  const hasDoor=approved(doorLine)
  const hasFamily=approved(25)||approved(43)
  const reads=stale?0:d.reads.filter(r=>r.revision===d.revision).length
  const changed=d.demo&&!stale?d.beats.flatMap((b,i)=>i<lineCount&&(["target","shot","function","keep","role","gloss","links"] as const).some(k=>String(b[k])!==String(demo[i][k]))?[i]:[]):[]
  const affected=[...new Set(changed.flatMap(i=>adjacent(d,i)))].filter(i=>i<lineCount&&!changed.includes(i))
  const list=(ids:number[])=>ids.map(i=>"#"+(i+1)).join("、")
  const failed=d.demo&&!stale&&brokenChains(d,drillLine).find(x=>x.at===doorLine&&x.affected.length===2)
  // Never interpolate dialogue, names, URLs from manual input, notes or reader responses.
  return [
    "短剧出海，怎样判断一句台词能不能再短一点？",
    "现有回答缺了什么？我会先查已有回答是否把单句读速与后文回收放在一起验证，避免重复已有结论。",
    stale?"原片已变更，旧版改动待重核。":d.demo?(changed.length?"相对内置稿，翻拍副本修改了 "+list(changed)+"。直接关联的其他场次为 "+(list(affected)||"无")+"。":"本版尚无相对内置稿的改动。"):"",
    failed?"实测反例（本地词面规则）　模拟省略第 23 句的离场方向，第 37 句仍在复述，第 38 句的空间反转少了铺垫。这个测试没有测量观众反应。":"实测反例待补充，需结合当前稿检查对应动作。",
    "适用边界　原片译制沿用镜头，翻拍变更入口或道具要同步核对指向和铭牌。词面检查无法判断画面是否补足信息。",
    "本版试读 "+reads+" 份，按记录计数，不能推断独立读者人数。",
    hasDoor?"我会把一句逐客令和后来的反击放在一起看。先删去命令里的具体动作，再把后面的复述连起来读。如果角色提到了前文没说过的事，就要回看镜头有没有交代。":"我会把候选台词放回前后两场。圈出观众必须记住的动作或事实，试删一次，再看后文有没有突然出现的指代。",
    hasDoor ? (photoRewrite(d)?"这次把空间上的排斥改为合影中的排斥。必须重新交代谁被排除，以及谁有权决定最后的取景。":checkDoors(d)?"这次复核后，仍有一处词面呼应需要结合画面判断。":"这次复核保留了两道门的对照，前面指定离场方式，结尾用同一处空间关系反击。") : "如果一句话同时交代关系和动作，可以先看镜头已经说清了哪一半，再决定删哪一半。",
    hasFamily?"还有一种难题是，家族资格改成亲情选择时，台词可能会多出阶层羞辱。我的检查办法是回看合影时谁掌镜、谁入镜，再判断人物的选择有没有变。":"",
    reviewed.length?`本版复核涉及 ${posts} 篇知乎内容。我的记录中，支持当前改法 ${count("支持")} 条，反对 ${count("反对")} 条，补充条件 ${count("限定条件")} 条。判断由编辑作出，不能当作观众投票。`:"还没有通过本版复核的知乎依据，以上是待验证的审片方法。",
    pending.length?`另有 ${pending.length} 条原帖判断待复核（支持 ${pending.filter(n=>n.stance==="支持").length}、反对 ${pending.filter(n=>n.stance==="反对").length}、限定 ${pending.filter(n=>n.stance==="限定条件").length}），不计入已采纳依据。`:"",
    usedCraft?"我把关于伏笔的讨论转成一个审片问题。仅靠成片里已经出现的信息，观众能指出反击的由来吗？参考阅读　"+craft.title+" "+craft.url:"",
    usedFraming?"检验镜头分工时，我会先遮住字幕，再遮住画面。两遍各自能看懂什么？参考阅读　"+framing.title+" "+framing.url:"",
    "还需要请没看过剧本的读者复述，看看反击是否讲清楚了。",
    "如果画面已经交代了这个动作，你会把哪些信息留给镜头？"
  ].filter(Boolean).join("\n\n")
}

export function remakeSrt(d:Draft){
  if(!d.demo)throw Error("当前稿没有成片时码。")
  const stamp=(ms:number)=>new Date(ms).toISOString().slice(11,23).replace(".",",")
  return film.lines.map(({us},i)=>{
    const text=d.beats[i].target.trim().replace(/\s*\n\s*/g," ")
    if(!text)throw Error("请先补齐第 "+(i+1)+" 句。")
    return [i+1,stamp(us.startMs)+" --> "+stamp(us.endMs),text].join("\r\n")
  }).join("\r\n\r\n")+"\r\n"
}
