// Run against a local production build. All API responses are synthetic and no remote data is touched.
import { existsSync } from "node:fs";
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
const origin = process.env.ZB_ORIGIN || "http://127.0.0.1:8790";
assert.match(origin,/^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
const executablePath = [process.env.ZB_BROWSER,"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe","/usr/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(x=>x && existsSync(x));
const br=await chromium.launch({executablePath,headless:true});
const errors=[];
async function setup(online=false) {
  const page=await br.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce",acceptDownloads:true});
  page.setDefaultTimeout(7500);
  const requests=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>{
    const req=route.request(), url=new URL(req.url());
    if (url.origin!==origin) {errors.push("external: "+url.hostname);return route.abort();}
    if (!url.pathname.startsWith("/api/")) return route.continue();
    requests.push({method:req.method(),path:url.pathname,body:req.postData()||""});
    if(url.pathname==="/api/ai/chat")return route.fulfill({json:{ok:true,content:"[]"}});
    return route.fulfill({json:{ok:true,projects:[],items:[],siliconflowConfigured:online,zhihuLive:online}});
  });
  const click=sel=>page.locator(sel).first().click();
  const go=async route=>{await page.goto(origin+"/#/"+route);await page.locator("#main-view").waitFor();};
  return {page,requests,click,go};
}
async function checkUpload(automatic) {
  const {page,go,click,requests}=await setup(true);
  await go("landing");
  await click('[hx-get="/hx/modal/new-project?scenario=drama"]');
  await page.fill("#proj-name","浏览器私稿验收");
  assert.ok(!(await page.locator('[name="automaticDrama"]').isChecked()));
  assert.ok(!(await page.locator('[name="dramaSync"]').isChecked()));
  await page.locator("#proj-text").fill("管家：私稿测试口令，今晚她必须回家。\n姐姐：你们谁能阻止我？");
  if(automatic) await page.check("[name=automaticDrama]");
  await click("#modal-root [type=submit]");
  await page.waitForURL(/\/materials$/);
  assert.match(await page.locator("[data-drama-privacy]").innerText(),/仅保存在此浏览器/);
  if(automatic) {
    await page.waitForTimeout(900);
    assert.ok(requests.some(r=>r.path==="/api/ai/chat" && r.body.includes("私稿测试口令")));
    await page.reload();
    await page.getByText(/自动分析已关闭/).waitFor();
    requests.length=0;
  }
  for(const step of ["insights","review","content"]){
    await page.locator("[data-step-footer] button").last().click();
    await page.waitForURL(new RegExp("/"+step+"$"));
  }
  await page.locator("#zb-studio .ad-line").first().waitFor();
  await page.locator("select[name=targetLang]").first().selectOption("ja");
  await page.waitForTimeout(450);
  await page.reload();
  await page.locator("#zb-studio").waitFor();
  assert.match(await page.locator("#zb-studio").innerText(),/私稿测试口令/);
  await page.waitForTimeout(350);
  assert.deepEqual(requests.filter(r=>r.body.includes("私稿测试口令")||r.body.includes("浏览器私稿验收")||r.path.startsWith("/api/ai/")||r.path.includes("zhihu-search")).map(r=>r.path),[]);
  await page.close();
}


async function checkRecording(){
  const {page,click,go}=await setup();
  await go("landing");await click('.cut-start[hx-get="/hx/workbench/dingtalk-a1/materials"]');await page.waitForURL(/\/materials$/);
  const focus=page.locator("[data-runtime-focus]");
  await focus.waitFor();
  const comparison=focus.locator("[data-runtime-check]");
  assert.match(await comparison.innerText(),/模拟推广初稿[\s\S]*100[\s\S]*硬件参数表[\s\S]*45/);
  const choices=focus.locator("form:has(input[name=optionId])");
  const choice=id=>choices.filter({has:page.locator('input[value="'+id+'"]')}).locator("button").first();
  const exact=choice("a1-rt-exact");
  const select=async id=>{
    await choice(id).click();
    await page.locator('[data-runtime-focus] form:has(input[value="'+id+'"]) button[aria-pressed=true]').waitFor();
  };
  const vector=async()=>page.locator("#workspace-right-panel svg").evaluateAll(svg=>svg.map(s=>s.textContent).join(" ").replace(/\s+/g," "));
  assert.ok((await exact.boundingBox()).y < 790);
  assert.doesNotMatch(await vector(),/45 (?:h|hours)|100 hours/);
  await select("a1-rt-exact");
  const copy=await vector();
  assert.match(copy,/45 hours of continuous recording/i);
  assert.doesNotMatch(copy,/100 hours|45 hours of battery life/i);
  await select("a1-rt-soft");
  assert.match(await vector(),/60 days of standby/i);
  assert.doesNotMatch(await vector(),/45 hours|100 hours/i);
  await choice("restore-original").click();
  await focus.getByText("待拍板",{exact:true}).waitFor();
  assert.doesNotMatch(await vector(),/45 hours|60 days of standby|100 hours/i);
  await page.setViewportSize({width:375,height:812});
  assert.ok(await focus.evaluate(f=>f.scrollWidth<=f.clientWidth+1));
  await page.close();
  console.log("PASS · 模拟推广初稿与规格双栏，45 小时连续录音、仅写待机、恢复待定及矢量海报一致");
}

async function rehearse(n) {
  const {page,go,click,requests}=await setup();
  const start=performance.now();
  const act=name=>click('[data-act="'+name+'"]');
  const tab=name=>click('.ad-nav [data-tab="'+name+'"]');
  const goCue=i=>click('.ad-picks [data-jump="'+(i-1)+'"]');
  const submit=()=>click('dialog[open] button[type=submit]');
  const expectText=async text=>page.waitForFunction(str=>document.querySelector("#zb-th-sub-main")?.textContent.includes(str),text);
  const file=async action=>{
    const [out]=await Promise.all([page.waitForEvent("download"),act(action)]);
    return readFile(await out.path(),"utf8");
  };
  const offer=async count=>{
    await act("offer");
    await page.locator("dialog [name=kind]").selectOption("first");
    await page.fill("dialog [name=episodes]",String(count));
    await page.fill("dialog [name=source]","排练用模拟简报 "+count);
    await page.fill("dialog [name=owner]","模拟发行");
    await submit();
  };
  const apply=async()=>{await act("apply");await submit();await page.locator('[data-act="undo"]').first().waitFor();};
  await go("workbench/heir-ep01/content");
  await page.waitForSelector(".ad-modes");
  await click("#zb-project-toggle");
  await act("rehearse");await expectText("Kneel?");
  await act("repair");await expectText("Apologize?");
  await click("#zb-ad-stop");
  await click('[data-mode="faithful"]');
  await tab("evidence");
  assert.match(await page.locator("#zb-studio").innerText(),/预置标题/);
  await tab("edit");
  await click('[data-mode="faithful"]');
  await apply();await expectText("Kneel and apologize");
  await goCue(13);
  await act("rehearse");await act("repair");await expectText("betrothal gifts");
  await click("#zb-ad-stop");
  await goCue(34);
  await click('[data-mode="faithful"]');
  assert.ok(await page.locator('[data-act="apply"]').isDisabled());
  await offer(3);await apply();
  await offer(2);await tab("delivery");
  assert.ok(await page.locator('[data-act="publish"]').isDisabled());
  await tab("edit");await apply();await expectText("1–2");
  await tab("delivery");
  const current=JSON.parse(await file("json"));
  const srt=(await file("publish")).replaceAll("\r","").trim().split("\n\n");
  assert.equal(srt.length,34);
  assert.equal(current.shots.length,34);
  for (const [i,record] of srt.entries()) {
    const [id,tc,...lines]=record.split("\n");
    assert.equal(Number(id),i+1);
    assert.equal(tc,current.shots[i].timecode);
    assert.equal(lines.join("\n"),current.shots[i].subtitle);
  }
  assert.match(srt[2],/Kneel and apologize/);
  assert.match(srt[3],/Kneel\?/);
  assert.match(srt[12],/betrothal gifts/);
  assert.match(srt[33],/1–2/);
  assert.doesNotMatch(srt.join(" "),/1–3|prenup|TODO|\p{Script=Han}/u);
  if (await page.locator("#zb-project-toggle").getAttribute("aria-pressed")==="true") await page.keyboard.press("Escape");
  await click(".zb-zloop-btn");
  const draft=page.locator("#zb-gb-draft");
  assert.doesNotMatch(await draft.inputValue(),/Kneel|1–3|1–2/);
  await click("[data-gb-toggle]");
  assert.match(await draft.inputValue(),/1–2/);
  assert.doesNotMatch(await draft.inputValue(),/1–3/);
  await page.keyboard.press("Escape");
  assert.equal(requests.filter(r=>r.path.includes("/ai/")).length,0);
  console.log("PASS · 自动化第"+n+"轮，反例到交付及复盘，用时 "+((performance.now()-start)/1000).toFixed(1)+" 秒，未计讲解或人工决策");
  await page.close();
}


async function outage(){
  const {page,go,click}=await setup(true);
  await go("workbench/heir-ep01/content");
  await page.locator(".ad-modes").waitFor();
  await page.route("**/api/ai/chat",r=>r.fulfill({status:429,json:{ok:false,detail:"限流模拟"}}));
  await click('[data-act="generate"]');await click("dialog button[type=submit]");
  await page.getByText(/生成失败，原稿未改动/).waitFor();
  await page.context().setOffline(true);
  await page.route("**/*",r=>r.abort("internetdisconnected"));
  await click('.ad-nav [data-tab="evidence"]');
  await click("[data-search] button");
  await page.getByText(/没有返回可核对的原帖/).waitFor();
  await click('.ad-nav [data-tab="edit"]');
  await click('[data-act="rehearse"]');
  assert.match(await page.locator("#zb-studio").innerText(),/上下句脱节/);
  await click('[data-act="repair"]');
  assert.match(await page.locator("#zb-th-sub-main").innerText(),/Apologize/);
  await click('.ad-nav [data-tab="delivery"]');
  const [out]=await Promise.all([page.waitForEvent("download"),click('[data-act="publish"]')]);
  const srt=await readFile(await out.path(),"utf8");
  assert.match(srt,/Apologize now/);
  assert.equal(srt.match(/-->/g).length,34);
  await page.close();
  console.log("PASS · 模拟 429，当前浏览器断网，检索失败，切回原稿试播并导出 34 句 SRT");
}

async function checkEntryPoints(){
  const {page,go,click}=await setup();
  await go("landing");
  await page.locator(".zb-duo-phone img").first().waitFor();
  const logo = "/assets/zhihu-bridge-mark.png";
  assert.equal(await page.locator('link[rel="icon"]').first().getAttribute("href"),logo);
  for (const area of ["header", "footer"]) {
    const mark = page.locator(area+" img.zb-brand-mark");
    assert.equal(await mark.getAttribute("src"),logo);
    await mark.evaluate(img => img.decode());
  }
  assert.equal(await page.locator(".zb-duo-phone img").count(),1);
  assert.equal(await page.locator(".cut-product img").count(),1);
  assert.equal((await page.locator(".cut-hero h1").textContent()).trim(),"让故事动人，让卖点可信。");
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.equal(await page.locator(".cut-business:visible").count(),2);
    assert.equal(await page.locator(".cut-actions button:visible").count(),4);
    assert.equal(await page.locator(".cut-choices:visible button").count(),6);
    assert.ok(await page.locator(".zb-duo-phone img").isVisible());
    assert.ok(await page.locator(".cut-product img").isVisible());
    // Let the phone container units settle after changing viewport size.
    await page.waitForFunction(() => [...document.querySelectorAll(".cut-business,.cut-actions,.cut-previews")]
      .every(el=>el.scrollWidth<=el.clientWidth+1));
  }
  await click('.cut-actions [hx-get*="scenario=product"]');
  assert.equal(await page.locator("#proj-scenario").inputValue(),"product");
  await page.keyboard.press("Escape");
  await click('nav [data-landing-section="landing-scenarios"]');
  await click('#landing-scenarios ~ section [hx-get*="scenario=product"]');
  assert.equal(await page.locator("#proj-scenario").inputValue(),"product");
  await page.keyboard.press("Escape");
  await go("projects");
  await page.locator(".zb-featured-drama").waitFor();
  assert.ok((await page.locator(".zb-featured-drama").boundingBox()).height<380);
  assert.equal(await page.locator('[aria-label="快速启动"] button').first().getAttribute("aria-labelledby"),"quick-start-drama");
  await click('button[hx-get="/hx/modal/new-project"]');
  assert.equal(await page.locator("#proj-scenario").inputValue(),"drama");
  await page.selectOption("#proj-scenario","product");
  assert.match(await page.locator("#proj-source-heading").innerText(),/产品/);
  await page.selectOption("#proj-scenario","drama");
  assert.match(await page.locator("#proj-source-heading").innerText(),/剧本/);
  await page.keyboard.press("Escape");
  await click('.zb-featured-drama button[hx-get$="/films"]');
  await page.locator("#gate-films video").first().waitFor();
  await click('.zb-drama-modes [aria-label="原片译制"]');
  await page.locator('#zb-studio .ad-line').first().waitFor();
  const flow = page.locator('.zb-studio-flow');
  const reference = await flow.boundingBox();
  for (const [index, step] of ['materials','insights','review','content'].entries()) {
    await flow.getByRole('tab').nth(index).click();
    await page.waitForURL("**/"+step);
    const box = await flow.boundingBox();
    for (const key of ['x','y','width','height']) {
      assert.ok(Math.abs(box[key]-reference[key])<1, step+' 导航位置或尺寸变化 '+key);
    }
    assert.ok(await flow.getByRole('tablist').evaluate(list=>{
      const tab = list.querySelectorAll('[role=tab]')[3];
      const r = tab.getBoundingClientRect();
      return list.scrollWidth<=list.clientWidth+1 &&
        tab.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }), step+' 遮挡了第 04 步');
    if (step!=='content') {
      const preview = await page.locator('#workspace-right-panel').boundingBox();
      assert.ok(preview && preview.y>=box.y+box.height-1, step+' 预览应位于导航下方');
    }
  }
  console.log("PASS · 四步导航齐平，预览不遮挡场景改编");
  await page.close();
  console.log("PASS · 首页手机和广告海报同屏、看板短剧优先、广告入口及双向切换");
}

try {
  await checkEntryPoints();
  await checkUpload(false);
  await checkUpload(true);
  console.log("PASS · 新建默认无同步和自动外发，单独授权后刷新失效（模拟 AI 服务）");
  await checkRecording();
  await outage();
  for(let n=1;n<=3;n++) await rehearse(n);
  assert.deepEqual(errors,[]);
} finally { await br.close(); }
