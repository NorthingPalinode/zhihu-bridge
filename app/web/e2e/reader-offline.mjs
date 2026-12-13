import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const file = new URL("../../../sample_inputs/review-trials/read.html", import.meta.url);
const executablePath = [
  process.env.ZB_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find(p => p && existsSync(p));
const reference = await readFile(new URL("../src/drama/adaptation/analysis.ts", import.meta.url),"utf8");
const browser = await chromium.launch({executablePath,headless:true});
try {
  for (const [code, sequence, width] of [["J47",[1,2,3],320],["M26",[2,1,3],1280]]) {
    const page = await browser.newPage({viewport:{width,height:800},offline:true,acceptDownloads:true});
    page.setDefaultTimeout(11000);
    const issues = [];
    page.on("request",r=>{if(/https?:/.test(r.url())) issues.push(r.url())});
    page.on("pageerror",e=>issues.push(e.message));
    await page.goto(file.href+"#"+code);
    const fit = async () => assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await fit();
    assert.equal(await page.evaluate(()=>navigator.onLine),false);
    await page.click("#begin");
    for(const item of sequence){
      await page.click("#show");
      const lines=[];
      const elapsed=Date.now();
      const sample=await page.locator("#line").innerText();
      lines.push(sample);
      if(item===1){
        assert.match(sample,code==="J47"?/^Kneel and/:/^Apologize now/);
        await page.waitForFunction(text=>document.querySelector("#line")?.textContent && document.querySelector("#line").textContent!==text,sample);
        lines.push(await page.locator("#line").innerText());
      }
      if(item===2)assert.match(sample,code==="J47"?/betrothal gifts/:/wedding gifts/);
      if(item===3)assert.match(sample,/1–2 free/);
      for(const line of lines)assert.ok(reference.replace("1–\${n}","1–2").includes(line));
      await fit();
      await page.locator("#response").waitFor();
      const ms=Date.now()-elapsed;
      assert.ok(ms>=[0,7400,3700,4700][item]-700 && ms<[0,7400,3700,4700][item]+1600,ms);
      assert.equal(await page.locator("h1").innerText(),"What happened?");
      await page.fill("#response","<em>synthetic "+item+"</em>");
      await page.click("#next");
      assert.notEqual(await page.locator("h1").innerText(),"What happened?");
      await page.click("#unsure");
    }
    await fit();
    await page.click("summary");assert.equal(await page.locator("em").count(),0);
    const [download] = await Promise.all([page.waitForEvent("download"),page.click("#save")]);
    const result=JSON.parse(await readFile(await download.path(),"utf8"));
    assert.equal(result.set,code);
    assert.deepEqual(result.responses.map(r=>r.item),sequence);
    for(const row of result.responses){
      assert.equal(row.recall,"<em>synthetic "+row.item+"</em>");
      assert.equal(row.interruptions,0);
      assert.equal(row.followUp,"I’m not sure");
    }
    assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
    page.once("dialog",d=>d.accept());await page.click("#reset");
    await page.locator("#begin").waitFor();
    assert.doesNotMatch(await page.locator("body").innerText(),/synthetic|知乎|ZhihuBridge/);
    await page.click("#begin");
    for (let i=0;i<3;i++)await page.click("#skip");
    const [skipped]=await Promise.all([page.waitForEvent("download"),page.click("#save")]);
    const second=JSON.parse(await readFile(await skipped.path(),"utf8"));
    assert.notEqual(second.session,result.session);
    assert.ok(second.responses.every(r=>r.skipped && !r.recall));
    assert.deepEqual(issues,[]);
    console.log("PASS",code,width,"offline, timed cues, free recall, follow-up, download, reset, skip");
    await page.close();
  }
} finally {
  await browser.close();
}
