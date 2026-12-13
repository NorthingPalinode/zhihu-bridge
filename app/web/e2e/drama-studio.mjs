/** Production build + a local app server. No accounts, external AI or remote app data. */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
const origin = process.env.ZB_ORIGIN || "http://127.0.0.1:8790";
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) throw Error("Use a local app server.");
const executablePath = [
  process.env.ZB_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/chromium",
].find(path => path && existsSync(path));
const br = await chromium.launch({executablePath, headless:true});
const errors = [];
const configure = async (options={}) => {
  const page = await br.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce",acceptDownloads:true,...options});
  page.setDefaultTimeout(9000);
  page.on("pageerror",e => errors.push(e.message));
  await page.route("**/*",route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.startsWith("/api/")) return route.fulfill({json:{ok:true,projects:[],siliconflowConfigured:false}});
    return route.continue();
  });
  return page;
};
const visit = async page => {
  await page.goto(origin+"/#/workbench/heir-ep01/content");
  await page.locator("#zb-studio .ad-line").first().waitFor();
};
const action = name => '[data-act="'+name+'"]';
const tab = name => '.ad-nav [data-tab="'+name+'"]';
const mode = name => '[data-mode="'+name+'"]';
const submit = '.ad-dialog button[type="submit"]';
const fetchFile = async (page,sel) => {
  const [item] = await Promise.all([page.waitForEvent("download"), page.locator(sel).first().click()]);
  return {name:item.suggestedFilename(),content:await readFile(await item.path(),"utf8")};
};
const lines = srt => srt.replaceAll("\r","").trim().split("\n\n").map(block => {
  const [n,time,...text] = block.split("\n");
  return {n:Number(n),time,zh:text.at(-1),target:text.slice(0,-1).join("\n")};
});

try {
  const page = await configure();
  const hit = sel => page.locator(sel).first().click();
  const inner = sel => page.locator(sel).first().innerText();
  const panel = () => inner("#zb-studio");
  const onScreen = () => inner("#zb-th-sub-main");
  const input = (i,field="en") => page.locator("#drama-cue-card-c"+i+" [name="+field+"]");
  const gotoScene = i => hit(".ad-picks [data-jump='"+(i-1)+"']");
  await page.goto(origin+"/#/landing");
  await page.locator(".zb-demo-open").waitFor();
  assert.ok(await page.locator("#zb-assistant-toggle").isVisible());
  assert.ok(await page.locator("[data-assistant-trigger]").isHidden());
  await hit(".zb-demo-open");
  await page.waitForSelector(".ad-modes");
  const initial = await input(3).inputValue();
  const response = await input(4).inputValue();
  assert.match(initial,/^Apologize/);
  assert.match(await panel(),/谁有权让她进门/);
  await hit(action("rehearse"));
  assert.match(await panel(),/上下句脱节/);
  assert.equal(await page.locator("#zb-th-mode-localized").getAttribute("aria-pressed"),"false");
  assert.match(await inner("#zb-trial-label"),/反例/);
  assert.match(await inner("#zb-th-mode-localized"),/返回当前稿/);
  assert.equal(await page.locator(action("apply")).count(),0);
  await hit("#zb-th-speed-2");
  await page.waitForFunction(()=>document.querySelector("#zb-th-sub-main").textContent.includes("Kneel?"));
  await hit(action("repair"));
  await page.waitForFunction(()=>document.querySelector("#zb-th-sub-main").textContent.includes("Apologize?"));
  await page.waitForFunction(()=>document.querySelector("#zb-drama-theater").dataset.playing === "0");
  assert.match(await onScreen(),/^Apologize\?/);
  assert.equal(await input(4).inputValue(),response);
  await hit("#zb-ad-stop");
  assert.equal(await page.locator("#zb-th-mode-localized").getAttribute("aria-pressed"),"true");
  await hit(mode("faithful"));
  await hit(action("preview"));
  assert.match(await onScreen(),/^Kneel/);
  assert.equal(await input(3).inputValue(),initial);
  await hit(action("apply"));
  assert.equal(await page.locator("#zb-drama-theater").getAttribute("data-playing"),"0");
  await hit(submit);
  await page.locator(action("undo")).waitFor();
  assert.match(await input(3).inputValue(),/^Kneel/);
  assert.match(await input(4).inputValue(),/^Kneel\?/);
  assert.equal(await onScreen(),await input(3).inputValue());
  const result = await fetchFile(page,"button[onclick*=\"'srt-bi'\"]");
  const readBack = lines(result.content);
  assert.equal(readBack.length,34);
  for (const i of [3,4,13,34]) {
    assert.equal(readBack[i-1].target,await input(i).inputValue());
    assert.equal(readBack[i-1].zh,await input(i,"zh").inputValue());
    assert.equal(readBack[i-1].time,await input(i,"timecode").inputValue());
    assert.equal(readBack[i-1].n,i);
  }
  assert.doesNotMatch(result.content,/prenup|1–N|Pending AI/i);
  await hit(tab("delivery"));
  const shots = JSON.parse((await fetchFile(page,action("json"))).content);
  assert.equal(shots.shots[2].subtitle,readBack[2].target);
  assert.equal(shots.shots[2].before,initial);
  assert.ok(shots.shots[2].shot.includes("台阶"));
  assert.match((await fetchFile(page,action("shots"))).content,/保真译制/);
  const plain = await fetchFile(page,action("publish"));
  assert.equal(lines(plain.content).length,34);
  assert.doesNotMatch(plain.content,/\p{Script=Han}/u);
  assert.match(plain.content,/Kneel and apologize/);
  const [zip] = await Promise.all([page.waitForEvent("download"),hit(action("package"))]);
  const binary = await readFile(await zip.path());
  assert.match(zip.suggestedFilename(),/\.zip$/);
  assert.equal(binary.readUInt32LE(0),0x04034b50);
  assert.equal(binary.readUInt16LE(binary.length-12),15);
  for (const part of ["storyboard.html","shot-list.json","stills/scene-01.webp","captions-en.srt","Kneel and apologize"]) {
    assert.ok(binary.includes(part),part);
  }
  await hit(action("undo"));
  await page.waitForFunction(()=>document.querySelector('#drama-cue-card-c3 [name=en]').value.startsWith("Apologize"));
  assert.equal(await input(4).inputValue(),response);
  await hit(tab("edit"));
  await hit(mode("remake"));
  await hit(action("apply"));
  await hit(submit);
  assert.ok(await page.locator("dialog[open]").count(),"remake needs explicit permission");
  await page.locator(".ad-dialog [type=checkbox]").check();
  await hit(submit);
  await page.locator(action("undo")).waitFor();
  assert.match(await input(3).inputValue(),/guest list/);
  await page.locator('select[name="targetLang"]').first().selectOption("ja");
  await page.waitForFunction(()=>document.querySelector("#drama-cue-card-c3 [name=en]").value.includes("謝"));
  await page.locator('select[name="targetLang"]').first().selectOption("en");
  await page.waitForFunction(()=>document.querySelector("#drama-cue-card-c3 [name=en]").value.includes("guest list"));
  await hit(action("undo"));
  await page.waitForFunction(()=>document.querySelector('#drama-cue-card-c3 [name=en]').value.startsWith("Apologize"));
  await gotoScene(13);
  await hit(action("rehearse"));
  assert.match(await panel(),/prenup/);
  await hit(action("repair"));
  assert.match(await panel(),/betrothal gifts/);
  console.log("PASS · 反例试播、片段自动停、成对写入、撤销、翻拍确认、语种切换、真实字幕及分镜下载");

  const setOffer = async(kind,count) => {
    await hit(action("offer"));
    await page.locator(".ad-dialog [name=kind]").selectOption(kind);
    if (kind !== "unknown") {
      if (kind === "first") await page.locator(".ad-dialog [name=episodes]").fill(String(count));
      await page.locator(".ad-dialog [name=source]").fill("模拟输入");
      await page.locator(".ad-dialog [name=owner]").fill("发行岗位");
    }
    await hit(submit);
    await page.locator(".ad-dialog").waitFor({state:"detached"});
  };
  await gotoScene(34);
  await hit(mode("faithful"));
  assert.equal(await page.locator(action("apply")).isDisabled(),true);
  await setOffer("all");
  await hit(mode("faithful"));
  assert.equal(await page.locator(action("apply")).isEnabled(),true);
  await setOffer("first",3);
  assert.match(await panel(),/1–3/);
  await hit(action("apply")); await hit(submit);
  await page.waitForFunction(()=>document.querySelector('#drama-cue-card-c34 [name=en]').value.includes("1–3"));
  await setOffer("first",2);
  assert.match(await panel(),/1–2/);
  await hit(tab("delivery"));
  assert.match(await panel(),/目前仅前 2 集免费/);
  assert.equal(await page.locator(action("final")).isDisabled(),true);
  assert.equal(await page.locator(action("package")).isDisabled(),true);
  assert.equal(await page.locator(action("publish")).isDisabled(),true);
  assert.match((await fetchFile(page,action("proof"))).name,/审阅稿/);
  await page.getByRole("button",{name:"导出交付包"}).first().click();
  await page.getByText(/暂停正式交付/).waitFor();
  assert.equal(await page.getByRole("button",{name:/请先修正冲突/}).isDisabled(),true);
  await page.keyboard.press("Escape");
  await hit(tab("edit"));
  await hit(action("apply")); await hit(submit);
  await page.waitForFunction(()=>document.querySelector('#drama-cue-card-c34 [name=en]').value.includes("1–2"));
  await hit(tab("delivery"));
  const final = await fetchFile(page,action("final"));
  assert.match(final.content,/1–2/); assert.doesNotMatch(final.content,/1–3/);
  assert.doesNotMatch((await fetchFile(page,action("shots"))).content,/1–3|undefined/);
  // Exercise the real modal without touching the operating system clipboard.
  await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{
    writeText:async text=>{window.__copyProbe=text;}
  }}));
  const copyPreview=async () => {
    await page.getByRole("button",{name:"导出交付包"}).first().click();
    await page.getByRole("button",{name:"复制内容"}).first().click();
    await page.locator("[data-copy-status]").filter({hasText:"已复制导出内容"}).waitFor();
    return page.evaluate(()=>window.__copyProbe);
  };
  const copied=await copyPreview();
  assert.equal(copied.trim().replaceAll("\r",""),final.content.trim().replaceAll("\r",""));
  assert.match(copied,/1–2/); assert.doesNotMatch(copied,/1–3/);
  await page.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error("Denied in test");});
  await page.getByRole("button",{name:"复制内容"}).click();
  await page.getByText(/浏览器未能写入剪贴板/).waitFor();
  assert.match(await page.evaluate(()=>window.getSelection().toString()),/1–2/);
  await page.keyboard.press("Escape");
  await setOffer("unknown");
  assert.equal(await page.locator(action("final")).isDisabled(),true);
  await hit(tab("edit"));await hit(mode("local"));await hit(action("apply"));await hit(submit);
  await page.waitForFunction(()=>document.querySelector('#drama-cue-card-c34 [name=en]').value.includes("Keep watching"));
  await page.evaluate(()=>navigator.clipboard.writeText=async text=>{window.__copyProbe=text;});
  const reverted=await copyPreview();
  assert.doesNotMatch(reverted,/1–3|1–2/); assert.match(reverted,/Keep watching/);
  await page.keyboard.press("Escape");
  console.log("PASS · 复制稿与 SRT 逐字一致，写入被拒后选中文本，撤回简报无残留数字（模拟剪贴板）");
  console.log("PASS · 收费未知、全集免费、3 改 2、撤回、双入口拦截、正式稿与审阅稿区分");

  await gotoScene(3);
  await hit(tab("read"));
  await hit(action("read"));
  assert.doesNotMatch(await inner(".ad-reader"),/保真|本土翻拍|文化适配|继母|林晚/);
  for (const text of ["synthetic response 1","synthetic response 2"]) {
    await page.locator(".ad-reader [name=answer]").fill(text);
    await hit(".ad-reader button.main");
  }
  await page.locator('.ad-reader [name=choice][value="2"]').check();
  await page.locator('.ad-reader [name=background]').selectOption("1");
  await hit(".ad-reader button.main");
  await page.getByText(/当前版本 · 1 份反馈/).waitFor();
  assert.match(await panel(),/无差异 1/);
  const feedback = JSON.parse((await fetchFile(page,action("responses"))).content);
  assert.equal(feedback.length,1);
  assert.equal(feedback[0].answers[0],"synthetic response 1");
  await hit(tab("edit"));
  await hit(action("edit"));
  await page.locator("[data-line='0']").fill("Kneel now, or stay outside.");
  await hit(submit);
  await hit(tab("read"));
  assert.match(await panel(),/当前版本 · 0 份反馈/);
  await hit(action("clear-responses"));await hit(submit);
  assert.doesNotMatch(await panel(),/其他版本的记录/);

  await hit(tab("evidence"));
  await hit("[data-search] button");
  await page.getByText(/没有返回可核对的原帖/).waitFor();
  await hit(action("manual-source"));
  await page.locator('.ad-dialog [name=url]').fill("https://www.zhihu.com/search?q=bad");
  await page.locator('.ad-dialog [name=title]').fill("测试标题");
  await page.locator('.ad-dialog [name=excerpt]').fill("测试用的原始摘录");
  await page.locator('.ad-dialog [name=note]').fill("测试反对意见");
  await page.locator('.ad-dialog [name=verdict]').selectOption("against");
  await hit(submit);
  assert.match(await inner(".ad-dialog [role=alert]"),/搜索页/);
  await page.locator('.ad-dialog [name=url]').fill("https://www.zhihu.com/question/123");
  await hit(submit);
  assert.match(await inner(".zb-drama-loop"),/已核对 1 条/);
  await hit(tab("edit"));
  assert.match(await panel(),/测试反对意见/);
  await hit(action("apply"));
  assert.match(await inner(".ad-dialog"),/测试反对意见/);
  await page.keyboard.press("Escape");
  await hit(tab("evidence"));
  await hit(action("revise-review"));
  assert.equal(await page.locator("dialog [name=note]").inputValue(),"测试反对意见");
  await page.locator("dialog [name=mode]").selectOption("remake");
  await hit(submit);
  assert.equal(await page.locator(action("remove-review")).count(),1);
  assert.match(await panel(),/反对 · 本土翻拍/);
  assert.match(await inner(".zb-drama-loop"),/已核对 1 条/);
  await hit(action("remove-review"));
  assert.match(await inner(".zb-drama-loop"),/已核对 0 条/);
  await hit(tab("edit"));
  await hit(action("select"));
  await page.locator('dialog [name=index]').selectOption("6");
  await page.locator('dialog [name=count]').selectOption("4");
  await hit(submit);
  assert.equal(await page.locator(".ad-line").count(),4);
  await hit(mode("local"));
  assert.ok(await page.locator(action("apply")).isDisabled());
  await hit(action("edit"));
  for (let i=0;i<4;i++) await page.locator('[data-line="'+i+'"]').fill("Editable line number "+(i+1)+".");
  await hit(submit);
  await hit(action("apply"));await hit(submit);
  await page.waitForFunction(()=>document.querySelector('#drama-cue-card-c7 [name=en]').value.includes("Editable"));
  await hit(".zb-zloop-btn");
  const draft = page.locator("#zb-gb-draft");
  assert.doesNotMatch(await draft.inputValue(),/Editable line|synthetic response|豪门/);
  await hit("[data-gb-toggle]");
  assert.match(await draft.inputValue(),/Editable line/);
  await page.keyboard.press("Escape");
  await input(7).fill("The new sentence.");
  await input(8).fill("And the next one.");
  await page.locator("#drama-cue-card-c11 [name=speaker]").fill("表妹 · 修改");
  assert.equal(await page.locator("[data-unsaved]").count(),3);
  assert.match(await inner(".ad-changes"),/3 句未保存/);
  assert.match(await inner("#zb-ad-stage-mode"),/未保存/);
  await hit('[hx-get*="/modal/export/"]');
  assert.equal(await page.locator("#modal-root dialog").count(),0);
  await page.locator('#zb-current-strategy [name=targetLang]').selectOption("ja");
  await page.waitForTimeout(300);
  assert.equal(await page.locator('#zb-current-strategy [name=targetLang]').inputValue(),"en");
  await hit('[role=tab][hx-get$="/materials"]');
  assert.match(page.url(),/\/content$/);
  assert.equal(await input(8).inputValue(),"And the next one.");
  await hit(action("preview"));
  assert.match(await panel(),/未保存/);
  await hit("#drama-cue-card-c7 [type=submit]");
  await page.waitForFunction(()=>document.querySelector('#drama-cue-card-c7 [name=en]').defaultValue === "The new sentence.");
  assert.equal(await page.locator("[data-unsaved]").count(),0);
  await input(8).fill("Discard this.");
  await hit("[data-reset-changes]");
  await hit(submit);
  await page.waitForFunction(()=>document.querySelector('#drama-cue-card-c8 [name=en]').value === "And the next one.");
  await hit(action("undo"));
  assert.match(await panel(),/保护后续编辑/);
  assert.equal(await input(7).inputValue(),"The new sentence.");
  await page.reload();
  await page.locator(".ad-line").first().waitFor();
  assert.equal(await input(7).inputValue(),"The new sentence.");
  assert.equal(await input(8).inputValue(),"And the next one.");
  assert.equal(await page.locator("#drama-cue-card-c11 [name=speaker]").inputValue(),"表妹 · 修改");
  console.log("PASS · 多行手改、语种和导航拦截、批量保存、还原、刷新保留");
  console.log("PASS · 匿名盲读与版本隔离（合成输入）、来源校验、反对意见、撤回判断、自选 4 句、分享脱敏与手改保护");
  await page.close();

  const ai = await configure();
  const click = sel => ai.locator(sel).first().click();
  const prompts = [];
  await ai.route("**/api/health",r => r.fulfill({json:{ok:true,siliconflowConfigured:true,zhihuLive:true}}));
  await ai.route("**/api/zhihu-search",r => r.fulfill({json:{ok:true,items:[
    {source:"zhihu_cache",title:"合成摘要",url:"https://www.zhihu.com/question/123",excerpt:"这段文字是合成的测试摘要。"},
    {source:"zhihu_open_api",title:"bad",url:"https://fakezhihu.com/p/123",excerpt:"invalid"},
  ]}}));
  let responseMode = "invalid";
  await ai.route("**/api/ai/chat",async r => {
    prompts.push(JSON.parse(r.request().postDataJSON().userPrompt));
    const option = suffix => ({lines:["Hold on "+suffix,"Stay here "+suffix],reason:"测试改写",shot:"观察手势",tradeoff:"需要编审确认"});
    const result = {title:"谁先开口？",arc:"压迫与反击",conflict:"争取进门",invariant:"角色关系",question:"哪句改变局势？",variants:{
      faithful:{...option("A"),citation:{source:1,quote:responseMode === "invalid" ? "错误引用" : "合成的测试摘要"}},
      local:option("B"),remake:option("C"),
    }};
    if (responseMode === "down") return r.abort();
    if (!prompts.at(-1).reviewed.length) {
      result.variants.faithful = {...option("A"),lines:["A different opening.","Stay here A"]};
    }
    await r.fulfill({json:{ok:true,model:"local-fixture",content:JSON.stringify(result)}});
  });
  await visit(ai);
  await click(tab("evidence"));
  await click("[data-search] button");
  await ai.getByText("合成摘要",{exact:false}).first().waitFor();
  assert.equal(await ai.locator(".ad-source a[href*='fakezhihu']").count(),0);
  await ai.locator(".ad-source").filter({hasText:"合成摘要"}).getByRole("button",{name:"核对"}).click();
  await ai.locator("dialog [name=excerpt]").fill("一段不在摘要里的话");
  await ai.locator("dialog [name=note]").fill("测试范围");
  await click(submit);
  await ai.getByText(/找不到这段连续原文/).waitFor();
  await ai.locator("dialog [name=excerpt]").fill("合成的测试摘要");
  await click(submit);
  await click(tab("edit"));
  const generate = async scenario => {
    responseMode = scenario;
    await click(action("generate"));
    await ai.locator('dialog [name=instruction]').fill("测试编审条件");
    await click(submit);
  };
  await generate("invalid");
  await ai.getByText(/台词或依据不完整/).waitFor();
  await generate("down");
  await ai.getByText(/生成失败，原稿未改动/).waitFor();
  await generate("ok");
  await ai.getByText("谁先开口？").waitFor();
  assert.equal(prompts[0].reviewed[0].excerpt,"合成的测试摘要");
  assert.equal(prompts[2].editor,"测试编审条件");
  assert.equal(prompts[2].selected.length,2);
  assert.match(prompts[2].selected[0].timecode,/-->/);
  assert.equal(prompts[2].maxCps,22);
  assert.ok(prompts[2].context.length > 2);
  assert.match(await ai.locator("#zb-studio").innerText(),/引用 1/);
  const singleRecord=async () => {
    const more=ai.locator(".ad-more").filter({has:ai.locator(action("experiment"))});
    await more.locator("summary").click();
    await click(action("experiment"));
    const result=JSON.parse((await fetchFile(ai,submit)).content);
    assert.equal(result.comparable,false);
    assert.equal(result.paired,false);
    assert.doesNotMatch(JSON.stringify(result),/apiKey|accessSecret|Authorization/);
    return result;
  };
  const reviewedOnly=await singleRecord();
  assert.deepEqual(reviewedOnly.order,["C"]);
  assert.equal(reviewedOnly.B,undefined);
  assert.equal(reviewedOnly.sources.length,1);
  assert.match(reviewedOnly.C.raw,/合成的测试摘要/);
  // A failed request with a different instruction must keep the last usable proposal.
  responseMode = "down";
  await click(action("generate"));
  await ai.fill('dialog [name=instruction]',"不能用失败输入覆盖上次的改编");
  await click(submit);
  await ai.getByText(/生成失败，原稿未改动/).waitFor();
  assert.match(await ai.locator("#zb-studio").innerText(),/谁先开口/);
  responseMode = "ok";
  await click(action("generate"));
  assert.equal(await ai.locator("dialog [name=instruction]").inputValue(),"测试编审条件");
  assert.equal(await ai.locator("dialog [name=baseline]").isChecked(),false);
  await ai.locator("dialog [name=baseline]").check();
  await click(submit);
  await ai.getByText(/1 句有变化/).waitFor();
  assert.equal(prompts.at(-1).reviewed.length,0);
  assert.deepEqual({...prompts.at(-2),reviewed:[]},prompts.at(-1));
  await click(".ad-ablation summary");
  await click(action("experiment"));
  const report=JSON.parse((await fetchFile(ai,submit)).content);
  assert.equal(report.comparable,true);
  assert.equal(report.B.reportedModel,"local-fixture");
  assert.deepEqual({...JSON.parse(report.C.prompt.user),reviewed:[]},JSON.parse(report.B.prompt.user));
  assert.match(report.B.raw,/A different opening/);
  assert.ok(report.C.wallMs>=0);
  assert.doesNotMatch(JSON.stringify(report),/apiKey|accessSecret|Authorization/);
  assert.ok(await ai.evaluate(()=>!Object.values(localStorage).some(s=>s.includes('"requestedTokens"'))));
  await click(action("baseline"));
  assert.match(await ai.locator("#zb-th-sub-main").textContent(),/different opening/);
  assert.match(await ai.locator("#drama-cue-card-c3 [name=en]").inputValue(),/Apologize/);
  await click(tab("evidence"));await click(action("remove-review"));await click(tab("edit"));
  assert.equal(await ai.locator(action("experiment")).count(),0);
  assert.equal(await ai.locator(".ad-ablation").count(),0);
  assert.doesNotMatch(await ai.locator("#zb-studio").innerText(),/引用 1|谁先开口/);
  await generate("ok");
  await ai.getByText("谁先开口？").waitFor();
  const plainOnly=await singleRecord();
  assert.deepEqual(plainOnly.order,["B"]);
  assert.equal(plainOnly.C,undefined);
  assert.deepEqual(plainOnly.sources,[]);
  assert.deepEqual(JSON.parse(plainOnly.B.prompt.user).reviewed,[]);
  assert.match(plainOnly.B.raw,/A different opening/);
  assert.doesNotMatch(JSON.stringify(plainOnly),/合成的测试摘要/);
  await ai.reload();
  await ai.locator("#zb-studio .ad-line").first().waitFor();
  assert.equal(await ai.locator(action("experiment")).count(),0);
  console.log("PASS · 单次有摘录与无摘录分别导出，未配对不标可比，刷新后清除原始请求");
  console.log("PASS · 模拟模型和检索契约，摘要锚定、失败恢复、重试、上下文、同条件对照、撤回后建议失效");
  await ai.close();

  const projection = await configure({viewport:{width:1280,height:720}});
  await visit(projection);
  const tap = sel=>projection.locator(sel).first().click();
  await tap("#zb-project-toggle");
  assert.equal(await projection.locator("#workspace-sidebar").isVisible(),false);
  for (const [width,height] of [[1440,900],[1280,720],[1024,720],[960,600]]) {
    await projection.setViewportSize({width,height});
    const region = await projection.locator(".ad-actions").boundingBox();
    assert.ok(region && region.y + region.height < height,width+" actions below fold");
    const font = await projection.locator(".ad-translated").first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert.ok(font>=21);
  }
  await projection.setViewportSize({width:1280,height:720});
  await tap(mode("local"));
  await tap(action("picture"));
  await projection.locator('dialog [name=picture][value=kneel]').check();
  await projection.locator('dialog [name=shotNote]').fill("保留特写");
  await tap(submit);
  assert.match(await projection.locator(".ad-note").innerText(),/要求保留下跪/);
  await tap(action("apply"));
  assert.equal(await projection.locator("dialog del").count(),0);
  await tap(submit);
  assert.ok(await projection.locator(".ad-dialog[open]").count());
  await projection.keyboard.press("Escape");
  assert.equal(await projection.locator("#zb-project-toggle").getAttribute("aria-pressed"),"true");
  assert.ok(await projection.locator(action("apply")).evaluate(el=>el===document.activeElement));
  await tap(mode("faithful"));
  await tap(action("apply"));
  await tap(submit);
  await projection.locator(action("undo")).waitFor();
  assert.equal(await projection.locator("#zb-project-toggle").getAttribute("aria-pressed"),"true");
  const prev = projection.locator("#drama-cue-card-c3 [name=en]");
  assert.match(await prev.inputValue(),/Kneel/);
  await tap(action("undo"));
  await projection.waitForFunction(()=>document.querySelector('#drama-cue-card-c3 [name=en]').value.startsWith("Apologize"));
  await projection.keyboard.press("Escape");
  assert.ok(await projection.locator("#workspace-sidebar").isVisible());
  await projection.setViewportSize({width:390,height:844});
  await tap('.ad-dock [data-view="script"]');
  await projection.locator('.ad-dock [data-view="phone"]').waitFor();
  assert.ok((await projection.locator('.ad-modes').boundingBox()).y < 450);
  await projection.close();
  console.log("PASS · 大字审片、4 档投影尺寸、画面条件、误触保护、键盘返回与同页切换手机宽度");

  for (const width of [1440,1280,1024,768,390,375,320]) {
    const mobile = width<500;
    const fit = await configure({viewport:{width,height:mobile?844:900},hasTouch:mobile,isMobile:mobile});
    await fit.addInitScript(()=>localStorage.setItem("zb-theme","dark"));
    if (mobile) {
      await fit.goto(origin+"/#/landing");
      await fit.locator(".zb-demo-open").waitFor();
      const header = fit.locator("[data-landing-header]");
      assert.ok(await header.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      assert.ok(await header.locator("button").evaluateAll(buttons=>buttons.every(b=>b.getBoundingClientRect().right<=innerWidth+1)));
      for (const mode of ["product","drama"]) {
        await fit.locator('[data-branch="'+mode+'"]').tap();
        assert.equal(await fit.locator('[data-branch="'+mode+'"]').getAttribute("aria-pressed"),"true");
        assert.ok(await fit.locator(".zb-hero dd:visible").evaluateAll(labels=>labels.length===3 && labels.every(l=>l.clientHeight<22 && l.scrollWidth<=l.clientWidth+1)));
      }
      const trigger = fit.locator("[data-assistant-trigger]");
      assert.ok(await fit.locator("#zb-assistant-toggle").isHidden());
      await trigger.tap();
      await fit.locator("#zb-assistant-input:focus").waitFor();
      assert.equal(await trigger.getAttribute("aria-expanded"),"true");
      await fit.keyboard.press("Escape");
      assert.equal(await trigger.getAttribute("aria-expanded"),"false");
      assert.ok(await trigger.evaluate(b=>b===document.activeElement));
      await fit.locator(".zb-demo-open").tap();
      await fit.locator("#zb-studio .ad-line").first().waitFor();
      await trigger.tap();
      await fit.locator("#zb-assistant-close").tap();
      assert.ok(await fit.locator("#zb-assistant-panel").isHidden());
      assert.ok(await trigger.evaluate(b=>b===document.activeElement));
    } else await visit(fit);
    if (mobile) {
      const dock = fit.locator(".ad-dock");
      const actionBox = await dock.boundingBox();
      assert.ok(actionBox && actionBox.y+actionBox.height<=845 && actionBox.y>700);
      await dock.locator("[data-shortcut=rehearse]").tap();
      await dock.locator("[data-shortcut=repair]").tap();
      assert.match(await fit.locator("#zb-trial-label").textContent(),/文化适配/);
      await dock.locator('[data-view=script]').tap();
      await dock.locator('[data-view=phone]').waitFor();
      await dock.locator('[data-view=phone]').tap();
      await fit.locator("#zb-tools-toggle").tap();
      await fit.locator("#zb-th-btn-style").tap();
      assert.ok(await fit.locator("#zb-th-style-drawer").isVisible());
      await fit.locator("#zb-th-btn-style").tap();
      await fit.locator("#zb-tools-toggle").tap();
      await dock.locator('[data-view=script]').tap();
    }
    const pick = fit.locator(mode("remake")).first();
    if (mobile) await pick.tap();
    else { await pick.focus(); await fit.keyboard.press("Space"); }
    assert.equal(await pick.getAttribute("aria-pressed"),"true");
    assert.match(await fit.locator("#zb-studio").innerText(),/guest list/);
    await fit.locator(action("edit")).click();
    await fit.locator(".ad-dialog [data-line='0']").fill("x".repeat(440));
    await fit.locator(submit).click();
    const overflow = await fit.evaluate(()=>["html","#workspace-scroll","#zb-drama-theater","#zb-studio"].map(id=>{
      const el = document.querySelector(id); return el.scrollWidth-el.clientWidth;
    }));
    assert.ok(overflow.every(i => i <= 1), width+" unexpected overflow: "+overflow);
    await fit.close();
  }
  assert.deepEqual(errors,[]);
  console.log("PASS · 7 个宽度的暗色、长文、键盘及触控模拟");
} finally { await br.close(); }
