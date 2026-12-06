// 短剧放映厅端到端检查：对正在运行的后端（默认 http://127.0.0.1:8790）执行。
// 1) 内置示例：34 句、风险标记、证据卡、直译对照、四市场；2) 上传真实 SRT → AI 后台风险扫描 → 时间轴出现标记。
// 用法：ZB_ORIGIN=http://127.0.0.1:8790 node e2e/drama-theater.mjs [--skip-ai]
import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const origin = process.env.ZB_ORIGIN || "http://127.0.0.1:8790";
const shots = process.env.ZB_SHOTS || fileURLToPath(new URL("../../var/e2e-shots/", import.meta.url));
mkdirSync(shots, { recursive: true });
const srt = fileURLToPath(new URL("../../../sample_inputs/real_dramas/yt_ai_drama_laid_off_girl_ep01.srt", import.meta.url));
const executablePath = [
  process.env.ZB_BROWSER,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));

const browser = await chromium.launch({ executablePath, headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${origin}/#/landing`);
  await page.evaluate(() => localStorage.clear());

  // —— 首页展示区
  await page.goto(`${origin}/#/landing`);
  await page.locator("#drama-showcase").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  assert.equal(await page.locator("[data-sc-pick]").count(), 6, "首页展示区应有 6 条对照");
  await page.locator("#drama-showcase").screenshot({ path: `${shots}landing-showcase.png` });

  // —— 内置示例放映厅
  await page.goto(`${origin}/#/workbench/heir-ep01/content`);
  await page.waitForSelector("#zb-th-sub-main", { timeout: 10000 });
  const stats = await page.locator("body").innerText();
  assert.match(stats, /本集 34 句/, "统计条应显示 34 句");
  assert.doesNotMatch(stats, /条偏长或过短/, "示例字幕应全部达标");
  await page.screenshot({ path: `${shots}theater-demo.png` });

  // —— 上传真实 SRT，等待 AI 风险扫描
  if (!process.argv.includes("--skip-ai")) {
    await page.goto(`${origin}/#/landing`);
    await page.evaluate(() => (window).htmx.ajax("get", "/hx/modal/new-project?scenario=drama", { target: "#modal-root", swap: "innerHTML" }));
    await page.waitForSelector("#proj-file-input", { state: "attached" });
    await page.setInputFiles("#proj-file-input", srt);
    await page.waitForFunction(() => document.querySelector("#proj-files-json")?.value?.length > 10);
    await page.click("button[type=submit]");
    const id = await (await page.waitForFunction(() => {
      const all = JSON.parse(localStorage.getItem("zb-projects-v5") || "[]");
      return all.find((p) => p.scenario === "drama" && !p.isDemo)?.id;
    }, null, { timeout: 15000, polling: 300 })).jsonValue();
    const started = Date.now();
    await page.waitForFunction((pid) => {
      const all = JSON.parse(localStorage.getItem("zb-projects-v5") || "[]");
      return all.find((p) => p.id === pid)?.riskScanKey;
    }, id, { timeout: 150000, polling: 1000 });
    const scanSec = ((Date.now() - started) / 1000).toFixed(1);
    const found = await page.evaluate((pid) => {
      const p = JSON.parse(localStorage.getItem("zb-projects-v5")).find((x) => x.id === pid);
      return { insights: p.insights.filter((i) => i.id.startsWith("rs-")).length,
        findings: [...p.culturalFindings, ...p.adLawFindings].filter((f) => f.id.startsWith("rs-")).length,
        literal: p.dramaCues.filter((c) => c.literal).length };
    }, id);
    console.log(`AI 扫描 ${scanSec}s`, found);
    assert.ok(found.insights + found.findings > 0, "AI 扫描应至少发现 1 处");
    // 新项目按步骤解锁：依次点「下一步」走到第 04 步
    for (let i = 0; i < 3; i += 1) {
      await page.locator("button", { hasText: "下一步" }).last().click();
      await page.waitForTimeout(1200);
    }
    await page.waitForSelector("#zb-th-sub-main", { timeout: 15000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${shots}theater-upload.png` });
  }

  // —— 390px
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  phone.on("pageerror", (error) => errors.push(error.message));
  await phone.goto(`${origin}/#/workbench/heir-ep01/content`);
  await phone.waitForSelector("#zb-th-sub-main");
  const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, `390px 不应横向溢出（${overflow}px）`);
  await phone.goto(`${origin}/#/landing`);
  await phone.locator("#drama-showcase").scrollIntoViewIfNeeded();
  const overflow2 = await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow2 <= 1, `首页 390px 不应横向溢出（${overflow2}px）`);
  await phone.locator("#drama-showcase").screenshot({ path: `${shots}landing-showcase-390.png` });

  assert.deepEqual(errors, [], "页面不应抛出脚本错误");
  console.log("drama-theater: OK ·", shots);
} finally {
  await browser.close();
}
