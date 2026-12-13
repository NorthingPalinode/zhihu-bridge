/**
 * Production build, real loopback FastAPI and SQLite, disposable browser profile.
 * Use a test DB. This creates a visitor and projects via the ordinary UI.
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const origin = process.env.ZB_ORIGIN || "http://127.0.0.1:8790";
assert.ok(/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin),"Only run this test against an isolated local app");
const info = await (await fetch(origin+"/api/health")).json();
assert.ok(info.ok && !info.publicMode && !info.siliconflowConfigured && !info.llmKeyConfigured && !info.arkPosterConfigured && !info.zhihuLive,
  "Disable all external providers in the test instance");
const executablePath = [process.env.ZB_BROWSER,"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe","/usr/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(x => x && existsSync(x));
const browser = await chromium.launch({executablePath,headless:true});
const fixture = fileURLToPath(new URL("../../../sample_inputs/boardroom-review.srt",import.meta.url));
const sample = (await readFile(fixture,"utf8")).replaceAll("\r","").trim().split("\n\n").map(s => s.split("\n"));
const page = await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce",acceptDownloads:true});
page.setDefaultTimeout(12000);
const errors = [];
page.on("pageerror",e => errors.push(e.message));
page.on("response",res=>{ if(res.status()>=400 && new URL(res.url()).pathname.startsWith("/api/")) errors.push(res.status()+" "+new URL(res.url()).pathname); });
await page.route("**/*",route=>new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
const click = sel=>page.locator(sel).first().click();
const act = name=>click('[data-act="'+name+'"]');
const finish = ()=>click('dialog[open] button[type=submit]');
const values = name=>page.locator('form[data-cue-index] [name="'+name+'"]').evaluateAll(list=>list.map(el=>el.value));
const getFile = async name=>{
  const [asset] = await Promise.all([page.waitForEvent("download"),act(name)]);
  return readFile(await asset.path(),"utf8");
};

try {
  await page.goto(origin+"/#/landing");
  await click(".zb-secondary-open");
  await page.fill("#proj-name","审片练习 · 董事会");
  assert.equal(await page.locator("[name=dramaSync]").isChecked(),false);
  await page.check("[name=dramaSync]");
  await page.setInputFiles("#proj-file-input",fixture);
  await page.waitForFunction(()=>document.querySelector("#proj-files-json")?.value.includes("boardroom-review.srt"));
  await click("#modal-root [type=submit]");
  await page.waitForURL(/\/materials$/);
  const id = page.url().split("/").at(-2);
  const saveMatch = r => r.url() === origin+"/api/projects/"+id && r.request().method()==="PUT";
  for (const step of ["insights","review","content"]) {
    await page.getByRole("button",{name:/下一步/}).last().click();
    await page.waitForURL(new RegExp("/"+step+"$"),{timeout:24000});
  }
  const workbench = page.url();
  await page.locator(".ad-line").first().waitFor();
  assert.deepEqual(await values("en"),sample.map(row=>row[3]));
  assert.deepEqual(await values("timecode"),sample.map(row=>row[1]));
  assert.deepEqual(await values("zh"),sample.map(row=>row[2].split("：")[1]));
  assert.match(await page.locator("#zb-th-clock").innerText(),/00:17/);
  assert.match(await page.locator("#zb-frame-source").innerText(),/示意/);
  assert.match(await page.locator("#zb-studio").innerText(),/不用来？/);
  await click('.ad-pick[data-jump="4"]');
  await page.waitForFunction(()=>parseFloat(document.querySelector("#zb-th-playhead").style.left)>75);
  await click(".ad-nav [data-tab=delivery]");
  assert.equal(await page.locator("[data-act=final]").isDisabled(),true);
  assert.match(await getFile("proof"),/entire series for free/);
  console.log("PASS · 双语 SRT 文件上传、四步工作台、5 句逐字逐时码保留、素材标识、片尾承诺拦截");
  await click(".ad-nav [data-tab=edit]");
  await act("offer");
  await page.locator("dialog [name=kind]").selectOption("first");
  await page.fill("dialog [name=episodes]","2");
  await page.fill("dialog [name=owner]","测试运营");
  await page.fill("dialog [name=source]","测试简报");
  await finish();
  await act("apply");
  await finish();
  await page.waitForFunction(()=>document.querySelector('[data-cue-index="4"] [name=en]').value.includes("1–2"));
  await act("select");
  await page.locator("dialog [name=index]").selectOption("0");
  await page.locator("dialog [name=count]").selectOption("2");
  await finish();
  assert.doesNotMatch(await page.locator("#zb-studio").innerText(),/林晚|继母|庄园|信托/);
  await click('[data-mode="local"]');
  await act("picture");
  await page.locator("[name=picture][value=fixed]").check();
  await page.fill("[name=shotNote]","保留会议室，反打门禁卡。");
  await finish();
  await act("edit");
  const replacement = ["Leave your pass. Stay home tomorrow.","Stay home? Tomorrow I'll be in your chair."];
  for(let i=0;i<2;i++) await page.fill('dialog [data-line="'+i+'"]',replacement[i]);
  await finish();
  await act("apply");
  const dbSave = page.waitForResponse(async r=>{
    if(!saveMatch(r) || !r.ok()) return false;
    const project = r.request().postDataJSON().project;
    return project.dramaCues[1].en === replacement[1] && project.adaptation.history.length === 2;
  });
  await finish();
  await dbSave;
  // Drop only this ephemeral test profile's frontend project list. The reload must get the project back from SQLite.
  await page.goto(origin+"/#/landing");
  await page.locator(".zb-demo-open").waitFor();
  assert.equal(await page.evaluate(pid=>{
    for (const key of Object.keys(localStorage)) {
      let list;
      try { list=JSON.parse(localStorage.getItem(key)); } catch { continue; }
      if (Array.isArray(list) && list.some(p=>p?.id===pid)) { localStorage.removeItem(key); return true; }
    }
    return false;
  },id),true);
  const reload = page.waitForResponse(r=>r.url() === origin+"/api/projects" && r.request().method()==="GET" && r.ok());
  await page.reload();
  const result = await (await reload).json();
  assert.ok(result.projects.some(p=>p.id===id && p.dramaCues[1].en===replacement[1]));
  await page.goto(workbench);
  await page.locator(".ad-line").first().waitFor();
  assert.deepEqual(await values("en"),[...replacement,sample[2][3],sample[3][3],"Watch episodes 1–2 free. Pay to unlock the rest."]);
  await click(".ad-nav [data-tab=delivery]");
  const srt = (await getFile("final")).trim().replaceAll("\r","").split("\n\n");
  const shots = JSON.parse(await getFile("json"));
  assert.equal(srt.length,5);
  assert.equal(shots.shots.length,5);
  for (let i=0;i<5;i++) {
    const [n,time,target,source]=srt[i].split("\n");
    const shot = shots.shots[i];
    assert.equal(shot.index,+n);
    assert.equal(shot.timecode,time);
    assert.equal(shot.subtitle,target);
    assert.equal(shot.source,source);
    assert.equal(shot.timecode,sample[i][1]);
    assert.ok(shot.durationSec>0 && shot.endSec>shot.startSec);
  }
  assert.equal(shots.shots[1].shotNote,"保留会议室，反打门禁卡。");
  assert.doesNotMatch(JSON.stringify(shots),/林晚|继母|家族信托/);
  // Reload even before the debounced PUT can start. A slower GET must not replace this version.
  const fresh = "I'll chair tomorrow's meeting.";
  await page.locator('form[data-cue-index="2"] [name=en]').fill(fresh);
  const savedAgain = page.waitForResponse(r=>saveMatch(r) && r.ok() && r.request().postDataJSON().project.dramaCues[2].en === fresh);
  await page.evaluate(()=>document.querySelector("[data-save-changes]").click());
  await page.reload();
  await page.locator(".ad-line").first().waitFor();
  await page.waitForTimeout(620);
  assert.equal((await values("en"))[2],fresh);
  await savedAgain;
  const recover = await (await page.request.get(origin+"/api/projects")).json();
  assert.equal(recover.projects.find(p=>p.id===id).dramaCues[2].en,fresh);
  console.log("PASS · 后端已有旧稿时，手改保存后立即刷新仍可恢复");
  assert.deepEqual(errors,[]);
  console.log("PASS · 真实 FastAPI 写入、移除本地项目缓存后从 SQLite 恢复、5 句 SRT 与分镜 JSON 逐行一致");
} finally {
  await browser.close();
}
