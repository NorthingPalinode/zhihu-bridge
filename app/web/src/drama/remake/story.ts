import film from "./films.json"

export type Beat = {
  location:string; role:string; source:string; literal:string
  function:string; keep:string; target:string; gloss:string; shot:string
  links:number[]; anchors?:string[]; art?:number; query?:string
}
// Titles and links from sample_inputs/review-trials/sources.csv. No implied quotes or votes.
export const gateLeads=[
  {lines:[22,23,42,44,46],title:"国产微短剧出海的“本土化”策略研究：以 ReelShort 等平台为例",url:"https://zhuanlan.zhihu.com/p/2023767625772139723",ask:"谁能入镜、谁被指向出口？核对原文是否讨论动作的本土化。"},
  {lines:[23,37,38],title:"听花岛海外拍短剧困难重重，因无法把短剧的「爽感」翻译成英文，导致沟通成本极高，你觉得应该怎么翻译？",url:"https://www.zhihu.com/question/2052898451034043848/answer/2053014346004019068",ask:"原文是否涉及伏笔复述与反击节奏？"},
  {lines:[26],title:"出海短剧不同国家，台词翻译需要区别对待吗？",url:"https://zhuanlan.zhihu.com/p/2052506021680116694",ask:"原文适用哪个市场？姓氏压力能否换成阶层羞辱？"}
]
export const leadsAt=(i:number)=>gateLeads.filter(l=>l.lines.includes(i+1))
export const gateAnchors=[
  [{i:22,words:["back door"]},{i:36,words:["back door"]},{i:37,words:["front door"]}],
  [{i:21,words:["family picture","family photo"]},{i:41,words:["family photo","family picture"]},
   {i:43,words:["our family","two of us"]},{i:45,words:["name"]}],
  [{i:25,words:["be a Lin","choose us","be my daughter"]}]
]
export type MarkKind = "danger" | "warn" | "info"
export type TimelineMark = { index: number; kind: MarkKind; tag: string; short: string; detail: string }
export const gateTimelineMarks: TimelineMark[] = [
  { index: 2,  kind: "info",   tag: "跨集线索", short: "买电脑",   detail: "#03 · 买电脑创业（跨第1集前史，与 #34 写代码呼应）" },
  { index: 12, kind: "info",   tag: "跨集线索", short: "楼该姓林", detail: "#13 · 这楼总该姓林了吧（跨第5集林家冠名误判）" },
  { index: 21, kind: "warn",   tag: "动作呼应", short: "拍全家福", detail: "#22 · 拍全家福（递黑手机把养母留在画外，与 #44 呼应）" },
  { index: 22, kind: "danger", tag: "关键伏笔", short: "走后门",   detail: "#23 · 拍完走后门（关键修改点：删掉 back door 会导致 #37/#38 断链）" },
  { index: 25, kind: "danger", tag: "冲突差异", short: "父亲逼选", detail: "#26 · 想进林家就跟她断了（中式姓氏门槛 vs 美式 maid 阶层羞辱）" },
  { index: 36, kind: "warn",   tag: "伏笔回收", short: "复述后门", detail: "#37 · 刚才您让我妈走后门（原词复述 #23 逐客令）" },
  { index: 37, kind: "warn",   tag: "伏笔回收", short: "正门揭牌", detail: "#38 · 正门从我妈名字底下过（正门揭牌回扣 #23/#37 后门）" },
  { index: 41, kind: "info",   tag: "知乎线索", short: "二提合影", detail: "#42 · 咱拍张全家福吧（二次合影试探，衔接 #22 与 #44）" },
  { index: 43, kind: "warn",   tag: "动作呼应", short: "递手机换位", detail: "#44 · 给我们娘俩拍一张（递银手机换位，美版 our family 依赖画面消歧）" },
  { index: 45, kind: "warn",   tag: "镜头收束", short: "门楣入镜", detail: "#46 · 把我妈的名字也拍上（退后两步让门楣铭牌同框）" },
]
export const gateMarkByLine = new Map(gateTimelineMarks.map(m => [m.index, m]))
export const lineCount=film.lines.length
export const hasPersonToken=(text?:string)=>!!text && /\{\{\s*PERSON_[\w-]+\s*\}\}/i.test(text)
export const filmPath="/assets/drama/remake/films/"
export const cleanFilm=(edition:"cn"|"us")=>filmPath+edition+"-clean.mp4"
export const framePath=(art:number,foreign:boolean)=>filmPath+(foreign?"us":"cn")+"-"+art+".webp"

// Translation follows the Chinese cut. The American dialogue has its own
// speakers, currency, wording and cue boundaries.
const translations=[
  "Twenty years ago, I got separated from my dad.",
  "A hospital cleaner named Chen Xiulan took me in.",
  "I started a company on the computer she bought me.",
  "Last month, I sold it for 300 million yuan.",
  "Ms. Lin, we got your 50 million yuan donation.",
  "The new building will bear your mother's name.",
  "Don't tell Mom yet.",
  "I want to surprise her.",
  "Your birth father finally has you back.",
  "I'll sit it out.",
  "Mom, we're going together.",
  "Our family's been donating for thirty years.",
  "Surely that building will bear the Lin name?",
  "I've got my daughter back, too.",
  "We'll make the headlines.",
  "Wan!",
  "Come on, family photo!",
  "You clean the toilets here, right?",
  "If the press asks, say you're her nanny.",
  "But I'm her mother.",
  "If you love her, don't embarrass her.",
  "Take a family photo for us.",
  "Use the back door on your way out.",
  "She raised me for twenty years!",
  "Dad, you're letting them treat her like this?",
  "Cut her off if you want to be a Lin!",
  "Dad, you're the one who lost me.",
  "She gave me a home.",
  "Let's go, Mom.",
  "Ms. Lin, wait!",
  "You donated 50 million yuan!",
  "Who'll unveil the plaque if you leave?",
  "My daughter?",
  "Isn't she just a programmer?",
  "Her firm sold for 300 million yuan.",
  "So Mom can stay now?",
  "You told my mother to use the back door.",
  "From now on, you'll walk under her name every time you use the front door.",
  "My name?",
  "You deserve it, Mom.",
  "Xiulan, that was just a misunderstanding.",
  "How about a family photo?",
  "Of course.",
  "Please take one of the two of us.",
  "Back two steps.",
  "Get Mom's name in the picture, too."
]

// Group related cuts for the printable shot list, including the final silent hold.
export const shots=[
  [0,"母女身世","用电脑串起养育与创业，交代捐款的来源。","养母在医院工作，女儿靠创业获得资金。","从童年回忆切到电脑与公司出售。"],
  [1,"冠名惊喜","观众先知道惊喜，家人还蒙在鼓里。","新楼以养母命名，揭牌前不让她知道。","接到院方消息后，女儿邀请母亲同行。"],
  [3,"全家福","父亲期待登上头条，家人期待新楼冠上自己的姓。","家人的猜测不能写成院方的承诺。","从请柬切到晚宴，父亲招呼女儿合影。"],
  [4,"后门逐客","让母亲替人拍全家福，再让她从后门走。观众从两个动作看出谁被排除。","养母在镜头外掌镜，后门的说法要接得上揭牌时的反击。","先看手机交接，再核对台词有没有说清离场方式。"],
  [5,"父女决裂","父亲逼女儿在血缘与养育之间选择。","女儿先选择母亲，随后才被叫住。","女儿牵着母亲转身离开。"],
  [6,"捐赠揭晓","院方叫住女儿，家人才知道谁是捐赠人。","捐款金额和公司售价须与开头一致。","院方挽留母女，切到家人的反应。"],
  [7,"反问","院长叫住母女后，女儿让家人当众面对刚才的逐客令。","养母能不能留下与她的尊严是两件事。女儿要说出先前的「后门」。","反问后给继母一个反应镜头，再转向正门。"],
  [10,"正门揭牌","母亲曾被赶去走后门，如今正门写着她的名字。","让母亲亲眼看到自己的名字。","揭开铭牌，留出读名字和母女对视的时间。"],
  [11,"母女合影","继母再次提起全家福。养母递出手机，由她决定谁站进照片。","方琴接过手机，入镜的是母女俩和门上的名字。","跟拍递手机的手，再让镜头退后带出门楣。"],
  [12,"合影留念","用合影收束前面的排斥。","给观众留出看清名字的时间。","母女合影定格。"]
] as const
export const shotIndex=(ms:number)=>shots.reduce((at,[j],i)=>film.scenes[j].startMs<=ms?i:at,0)

// One-based cue links, in setup → payoff order. Keep the two reversals
// connected where the final photograph brings the family and the plaque together.
const echoes=[
  [1,27,28],[2,18,20,24],[3,34],[4,35],[5,31],[6,13,38,46],[7,8,39],[9,10,11,29],
  [12,13],[14,15,17],[17,22,42,44,46],[19,20,21,25,26,28],[22,23,37,38],[22,44],[11,26,44],
  [30,31,32,33],[31,36],[34,35],[38,39,40],[38,46],[41,42,43,44,45,46],
]
const cueEdges=echoes.flatMap(group=>group.slice(1).map((to,i)=>[group[i],to] as const))
export const gateRelated=(indices:number[])=>{
  const picked=new Set(indices)
  return [...new Set(cueEdges.flatMap(([from,to])=>
    picked.has(from)&&!picked.has(to)?[to]:picked.has(to)&&!picked.has(from)?[from]:[]
  ))].sort((a,b)=>a-b)
}

type Editorial = {
  title:string; conflict:string; keep:string; question:string; local:string
  localReason:string; localTradeoff:string; shot:string; remakeReason:string; remakeTradeoff:string; remakeShot:string
  gloss?:string
}
export const gateEditorial:Partial<Record<number,Editorial>>={
  22:{
    title:"谁拿手机，谁能入镜？",conflict:"继母把手机塞给养母，要她给林家人拍全家福。家人和掌镜者的位置在这里分开。",
    keep:"养母被要求替林家人拍照。第 44 句由养母递手机给继母，交换了两人的位置。",
    question:"谁拿了手机？谁能站进合影？你是从台词还是动作看出来的？",
    local:"Take our family photo.",localReason:"用 our 说清照片是「我们家」的，用 take 表明对方负责拍。",
    localTradeoff:"若写成 Join us for a family photo，养母会变成被邀请入镜，和递手机的画面冲突。",
    shot:"继母把黑手机递给养母。片尾换养母递自己的手机给继母，两次用相反的动作。",
    remakeReason:"美式版用 our family picture，在晚宴镜头里同样把养母留在摄影位。",
    remakeTradeoff:"服装、演员和道具随美式版单独对镜。不能因为词义相同就把台词套入中式版音轨。",
    remakeShot:"核对继母让 Rosa 掌镜，Rosa 留在全家福之外。",
    gloss:"给我们拍张全家福。"
  },
  23:{
    title:"一句「后门」，片尾怎么还回来？",conflict:"继母命令养母拍完走后门。若只留下「回家吧」，第 37 句就无从复述这项羞辱。",
    keep:"继母指明后门。第 37 句原词复述，第 38 句换到挂着养母名字的正门。",
    question:"继母要她拍完后怎么离开？这件事后来是怎么被提起的？",
    local:"Then use the back door.",localReason:"Then 承接刚才的拍照指令。把拍完压进衔接词，给 back door 留出阅读时间。",
    localTradeoff:"离开方式决定第 37 句能否接上。泛化为 go home 会删掉这个信息。",
    shot:"继母交出手机。检查字幕里的 back door 是否对上稍后的复述。",
    remakeReason:"美式版同样保留 back door，英语对白更短，动作承担了逐客的语气。",
    remakeTradeoff:"两版有各自的指向镜头和时码。连看第 37、38 句后再决定要不要换掉这个词。",
    remakeShot:"核对美版近景能否单独交代离场方向，再回看揭牌前的复述。",
    gloss:"然后走后门。"
  },
  26:{
    title:"父亲拿什么逼女儿选？",conflict:"父亲用进入林家的资格要求女儿与养母断绝关系。女儿随即用养育之情回应。",
    keep:"要先听清父亲提出的代价，才能看懂女儿为什么牵起养母离开。",
    question:"父亲要女儿做什么才接纳她？她怎么选，为什么？",
    local:"Choose us or your mom. You can't have both.",localReason:"把进入家族的条件说成当场二选一，让观众直接听清代价。",
    localTradeoff:"省略林家姓氏会减弱家族名号的压力，依赖第 13 句与揭牌镜头补足。",
    shot:"先看父亲逼选，再看女儿握住养母的手。保留院长后来才揭晓捐赠身份的顺序。",
    remakeReason:"美版父亲用 my daughter 对比 the maid，逼女儿在血缘和养育之间做选择。",
    remakeTradeoff:"maid 是贬低养母的临场标签。若套进中式版，会增加原对白没有的直接侮辱。",
    remakeShot:"先让父亲逼选，再让女儿回应、牵起养母离开。",
    gloss:"要么做我女儿，要么和这个佣人一起走。"
  },
  37:{
    title:"反击在回谁的话？",conflict:"女儿复述继母的逐客原话，让在场的人把现在的恭敬和刚才的排斥连在一起。",
    keep:"保留 back door，与第 23 句使用同一个词。女儿在质问继母。",
    question:"女儿现在在问谁？她想让对方记起什么？",
    local:"You told Mom to use the back door.",localReason:"删掉「刚才」的直译，保留说话对象、养母和后门。",
    localTradeoff:"避免写成养母已经从后门离场。画面里的母女还在正门附近。",
    shot:"先对住继母反应，再切母女看向正门。与第 23 句的指向一起复核。",
    remakeReason:"美式版用 You told my mom 把刚才的命令归回继母，保留责问。",
    remakeTradeoff:"这句要回到本版前面的 back door。若另换道具或入口，须连同第 23、38 句重写和补拍。",
    remakeShot:"对照继母的反应和两人身后的入口，确认责问对象。",
    gloss:"你刚才让我妈走后门。"
  },
  38:{
    title:"正门的名字为什么能反击？",conflict:"林家期待楼上写自己的姓，继母还让养母走后门。揭牌时正门上出现的却是养母名字。",
    keep:"第 23、37 句的后门要与正门成对。门楣上的名字是新楼冠名，不是临时贴上的标志。",
    question:"谁的名字出现在什么位置？它回应了谁的哪句话？",
    local:"Every time you use the front door, you'll pass under Mom's name.",
    localReason:"保留 front door 和从名字下经过的动作，把「往后您再」压成 Every time。",
    localTradeoff:"若字幕只说 ‘This place is hers’，既会暗示产权，也会丢掉经过正门的具体动作。",
    shot:"揭开红绸时给观众时间读完整门楣。第 46 句重新让同一个名字进入合影。",
    remakeReason:"美式版把英文名放在门楣上，保留 front door 和 walk under 的位置关系。",
    remakeTradeoff:"两版的铭牌文字各自对应角色。新市场如要改名字或冠名物料，需要核对画面及授权。",
    remakeShot:"按美式版镜头阅读正门门楣，核对第 46 句入镜的是同一个英文名字。",
    gloss:"从今以后，你每次走正门，都得从她的名字下面经过。"
  },
  42:{
    title:"第二次全家福，谁有资格入镜？",conflict:"继母看到正门的名字后想加入合影。第 44 句由养母决定谁站在镜头里。",
    keep:"继母提议一起拍全家福，第 43 句留下短暂的应允，直到第 44 句才揭晓合影成员。",
    question:"这次是谁发出合影邀请？你原本以为谁会在照片里？",
    local:"Family photo?",localReason:"缩短提议，靠继母靠近母女的动作表达「咱们一起」。",
    localTradeoff:"如果镜头裁掉继母凑近或语气不够清楚，保留 How about a family photo?。",
    shot:"先让继母走近提出合影，再切养母笑着递手机，保留第 43 句的停顿。",
    remakeReason:"美式版用 Let's get a family photo，继母重新试图借合影把自己放回家庭。",
    remakeTradeoff:"此处保留 family photo 与第 22 句的呼应。不要在这一句先说出最终合影成员。",
    remakeShot:"先看继母提出拍照，再看 Rosa 的笑容和递手机动作。",
    gloss:"咱们拍张全家福吧。"
  },
  44:{
    title:"养母把手机递给谁？",conflict:"养母看似接受全家福邀请，随后请继母拍照，只让女儿和自己入镜。",
    keep:"这一句必须让摄影位与入镜者对调，第 46 句才有同一张照片作为落点。",
    question:"最后谁负责拍照，谁入镜？养母怎么让你明白她的选择？",
    local:"Could you get just the two of us?",localReason:"在镜头跟拍两人挽手时，用 just the two of us 明确排除第三人。",
    localTradeoff:"近景如果看不到母女两人，保留 my daughter and me，避免指代不明。",
    shot:"养母递出自己的银色手机，在继母取景时转身挽住女儿。",
    remakeReason:"美式版用 our family 回扣继母先前的 our family picture，把谁是一家人交给动作来回答。",
    remakeTradeoff:"our family 单看字幕容易被读成所有人都入镜。必须保留递手机与母女并肩的镜头。",
    remakeShot:"确认递手机后继母接手拍照，Rosa 和 Evelyn 一起入镜。",
    gloss:"麻烦你替我们一家拍张照好吗？"
  },
  46:{
    title:"为什么要让门楣也入镜？",conflict:"第 22 句的拍照命令把养母留在画外。现在相机往后退，养母和她的名字都要在画面里。",
    keep:"第 45 句退后，第 46 句把同一个门楣名字纳入母女合影。",
    question:"拍照的人为什么要后退？照片最后多了什么？",
    local:"Get Mom's name in the frame.",localReason:"用 in the frame 指向取景动作，也保留「名字」作为画面信息。",
    localTradeoff:"若试播时正好剪到脸部特写，给门楣留足可见时间再确认译文。",
    shot:"沿用摄影者后退的镜头，定格前确认母女与完整铭牌同时可见。",
    remakeReason:"美式版直接提醒别漏掉 Mom's name，用取景把冠名与全家福连在一起。",
    remakeTradeoff:"即便新市场缩短字幕，也要保留取景变化和可读的养母姓名。",
    remakeShot:"让摄影者后退，核对美式版片尾定格中的母女和英文门楣。",
    gloss:"别把我妈的名字拍漏了。"
  },
}
const references=[
  [1,"创业起点","养母","电脑买回来了，去做你想做的事。","Here's your computer. Go build something.",3],
  [3,"重逢邀请","父亲","晚宴上，咱们拍张全家福。","We'll take a family photo at the gala.",17],
  [5,"冠名猜测","继母","新楼的名字，怎么也该轮到咱们了。","It's our turn to name that building.",13],
  [12,"合影回响","父亲","照片上，怎么没有我？","Why am I not in the picture?",44]
] as const
export const demo:Beat[]=film.lines.map(({cn,us},i)=>{
  const art=shotIndex(cn.startMs)
  const ep=art<=1?1:art<=3?2:art<=5?3:4
  const [,role,reason,keep,shot]=shots[art]
  const focus=gateEditorial[cn.index]
  return {location:`第 ${ep} 集 · `+role,role,art,source:cn.speaker+"　"+cn.zh,literal:translations[i],
    function:focus?.conflict??reason,keep:focus?.keep??keep,shot:focus?.remakeShot??shot,target:us.en,gloss:focus?.gloss??"",
    links:[...new Set(cueEdges.filter(([from])=>from===cn.index).map(([,to])=>to-1))],
    query:([22,42,44,46].includes(cn.index)?"全家福 合照 排除 养母": [23,37,38].includes(cn.index)?"小说 反转 伏笔 铺垫":cn.index===26?"亲情 血缘 养育 家人":"美国 医院 慈善晚宴 "+role)}
})
for(const [episode,role,speaker,zh,en,link] of references){
  const beat=demo[link-1]
  demo.push({location:"拓展参考 · 第 "+episode+" 集 · "+role,role,source:speaker+"　"+zh,literal:en,target:en,
    function:beat.function,keep:beat.keep,shot:"跨集大纲参考，核对与主片「"+beat.role+"」的衔接。",gloss:"",links:[link-1]})
}
