// Record the actual offline kit in a fresh browser. The only overlay marks
// the cursor. No external requests, API mocks, seeded storage or logins.
import { chromium } from "playwright-core"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { tmpdir } from "node:os"
import assert from "node:assert/strict"

const origin=process.env.ZB_ORIGIN
assert.match(origin??"",/^http:\/\/127\.0\.0\.1:\d+$/)
const health=await (await fetch(origin+"/api/health")).json()
assert.equal(health.offline,true,"Start the extracted rehearsal kit first")
const executablePath=[process.env.ZB_BROWSER,"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe","/usr/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(s=>s&&existsSync(s))
const dir=resolve(process.env.ZB_DIRECTOR_OUT||"../var/finals/rehearsal")
mkdirSync(dir,{recursive:true})
const size={width:1440,height:810}
const browser=await chromium.launch({executablePath})
const ctx=await browser.newContext({viewport:size,recordVideo:{size,dir:tmpdir()},acceptDownloads:true,locale:"zh-CN",colorScheme:"light"})
const p=await ctx.newPage()
const video=p.video()
const started=Date.now(),events=[],errors=[],downloads=[]
const now=()=>Date.now()-started
const mark=label=>{events.push([now(),label]);console.log(now(),label)}
p.setDefaultTimeout(15000)
p.on("pageerror",err=>errors.push(err.message))
p.on("download",dl=>downloads.push(dl))
await p.route("**/*",route=>{
  const url=new URL(route.request().url())
  if(url.origin!==origin){errors.push("Unexpected request to "+url.hostname);return route.abort()}
  return route.continue()
})
const wait=ms=>p.waitForTimeout(ms)
const at=s=>p.locator(s).first()
const go=async sel=>{
  const target=at(sel)
  await target.scrollIntoViewIfNeeded()
  const box=await target.boundingBox()
  assert.ok(box,sel)
  await p.mouse.move(box.x+box.width*.56,box.y+box.height*.55,{steps:12})
  await wait(350)
  await target.click()
  await wait(380)
}
const desk=x=>go('[data-desk="'+x+'"]'),rx=x=>go('[data-rx="'+x+'"]')
const check=(s,word)=>p.locator(s).filter({hasText:word}).first().waitFor()
const download=async(fn,name)=>{
  const event=p.waitForEvent("download")
  await fn()
  const dl=await event
  await dl.saveAs(join(dir,name))
  assert.equal(await dl.failure(),null)
  return readFileSync(await dl.path())
}
const form=".ad-dialog[open]"
const srtTime=ms=>new Date(ms).toISOString().slice(11,23).replace(".",",")
try{
  await p.goto(origin+"/#/landing")
  await at(".cut-start").waitFor()
  await p.evaluate(async()=>{
    await document.fonts.ready
    const pointer=document.createElement("div")
    pointer.style.cssText="position:fixed;pointer-events:none;z-index:2147483600;width:16px;height:16px;background:#ffcb45;border:2px solid #122748;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 3px #fff8;top:-30px;left:-30px"
    pointer.setAttribute("aria-hidden","true")
    document.addEventListener("mousemove",event=>{
      const el=event.target.closest("dialog[open]")||document.body
      if(pointer.parentElement!==el)el.appendChild(pointer)
      pointer.style.left=event.clientX+"px";pointer.style.top=event.clientY+"px"
    },true)
    document.addEventListener("mousedown",()=>pointer.animate([{boxShadow:"0 0 0 3px #ffca50bb"},{boxShadow:"0 0 0 19px #ffca5000"}],460),true)
  })
  mark("借助知乎创作经验，把一场短剧改到能拍，再把台词交给品牌和发行。")
  await wait(3500)
  await go(".cut-start")
  await p.waitForFunction(()=>{const v=document.querySelector(".cd-screen video");return v?.readyState>=2&&!v.seeking})
  mark("想进林家，就得跟养母断亲。到了英语里，姓氏还有多大分量？")
  await wait(3600)
  await desk("take-2")
  mark("只留一句「你是我女儿」，父亲的条件消失了。女儿为什么要翻旧账？")
  await wait(3450)
  await desk("source")
  mark("知乎创作者谈到镜头和台词怎么配合。先遮掉字幕，看看画面交代了什么。")
  await go("[data-clip]")
  await wait(4900)
  mark("父亲步步紧逼，母女牵手离开。看得出女儿的选择，但父亲究竟要求了什么？")
  await check("[data-clip]","重新看一遍")
  await wait(650)
  await go("[data-apply-reference]")
  mark("把必须做的选择说出来。用同一段画面，连看父亲和女儿的三句对白。")
  await wait(1450)
  await go("[data-roll]")
  await check("[data-roll]","再看一次")
  await wait(1200)
  await desk("take-4")
  mark("如果把逼选改成当着记者否认养母，就要换动作、补镜头。")
  await wait(2250)
  await desk("shoot");await wait(1900)
  await desk("shots")
  mark("摄影需要知道拍什么，编剧还要核实新台词有没有改变当年的走失原因。")
  await wait(3600)
  await p.keyboard.press("Escape")
  await desk("lock");await desk("take-3");await go('[data-select="27"]')
  mark("今天没有补拍预算。保留二选一，交付改编单和原时码英文审片稿。")
  await desk("delivery");await wait(1900)
  const html=await download(()=>go(form+" [type=submit]"),"family.html")
  assert.match(html.toString(),/Choose us or your mom\./)
  await desk("delivery")
  await at(form+" [name=format]").selectOption("srt")
  await wait(1250)
  const srt=(await download(()=>go(form+" [type=submit]"),"family.srt")).toString().trim().split(/\r?\n\r?\n/)
  const src=JSON.parse(readFileSync("src/drama/remake/films.json","utf8")).lines
  assert.equal(srt.length,46)
  for(const [i,cue] of srt.entries()){
    const [num,time,copy]=cue.split(/\r?\n/)
    assert.equal(+num,i+1)
    assert.equal(time,srtTime(src[i].us.startMs)+" --> "+srtTime(src[i].us.endMs))
    assert.equal(copy,i===25?"Choose us or your mom.":src[i].us.en)
  }
  await desk("poster")
  mark("选中「她给了我一个家」，进入纯短剧投放海报核对。发行简报只允许前两集免费，草稿多写了三集。")
  assert.equal(await at("[data-quote]").inputValue(),"27")
  await wait(3000)
  await rx("fix");await wait(1600)
  await check("[data-rx-status]","核对通过")
  const image=await download(()=>rx("download"),"family.png")
  assert.equal(image.readUInt32BE(16),1080);assert.equal(image.readUInt32BE(20),1350)
  await wait(2000)
  await rx("product")
  mark("独立切换到科技产品出海核对：初稿写连续录音一百小时，官方参数表仅支持四十五小时。")
  await go("[data-rx-product] summary");await wait(3600)
  await rx("fix");await wait(1600)
  await check("[data-rx-status]","三处一致")
  await download(()=>rx("download"),"product-a1.png")
  await wait(2000)
  await rx("close");await desk("close")
  await go('[data-direct="22"]')
  mark("再看一个改法。把养母赶走的方式改了，结尾的反击还接得上吗？")
  await wait(2600);await desk("take-3");await wait(2100)
  await desk("shoot")
  mark("让她退出画框，再用整栋楼都裁不掉的名字回击。四句联动，需要补拍。")
  await wait(2400);await go("[data-roll]")
  await check("[data-roll]","再看一次")
  await wait(2200)
  await desk("close")
  await p.evaluate(()=>window.scrollTo(0,0))
  mark("让故事动人，让卖点可信。")
  await wait(3200)
  assert.deepEqual(errors,[])
  assert.equal(downloads.length,4)
  const stop=now()
  const srtNotes=events.map(([ms,text],i)=>[i+1,srtTime(ms)+" --> "+srtTime(Math.min(ms+7700,(events[i+1]?.[0]??stop)-80)),text].join("\r\n")).join("\r\n\r\n")
  writeFileSync(join(dir,"演示讲解.srt"),srtNotes+"\r\n")
  await ctx.close()
  await video.saveAs(join(dir,"离线操作录屏.webm"))
  await video.delete()
  console.log("PASS · Original footage, all 46 cue timings, only #26 changed, four files, no network.",stop)
}finally{await browser.close()}
