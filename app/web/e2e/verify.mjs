import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";

const OUT_DIR = process.env.SCREENSHOT_DIR || "";
const BASE_URL = "http://127.0.0.1:4173/";
const SAMPLES = "/Users/viola/zhihu-bridge/sample_inputs";

const server = spawn("npm", ["run", "preview"], {
  cwd: new URL("..", import.meta.url).pathname,
  stdio: "pipe",
});

await new Promise((resolve) => {
  server.stdout.on("data", (d) => {
    if (d.toString().includes("4173")) resolve();
  });
  setTimeout(resolve, 2500);
});

const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});

const errors = [];

try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    localStorage.setItem("zb-theme", "light");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("#project-board");

  // 1. Create new product project with 2 files -> lands on Step 1 with Step 2/3/4 LOCKED
  await page.click('header button:has-text("新建项目")');
  await page.waitForSelector("#proj-file-input[multiple]");
  await page.fill("#proj-name", "GlowDrop 胜肽精华");
  await page.selectOption("#proj-scenario", "product");
  await page.selectOption("#proj-market", "US");
  await page.setInputFiles("#proj-file-input", [
    `${SAMPLES}/product_us_glowdrop_serum.md`,
    `${SAMPLES}/product_jp_aerobuds_pro.md`,
  ]);
  await page.waitForSelector('#proj-file-list:has-text("product_us_glowdrop_serum.md")');
  await page.click('[role="dialog"] button:has-text("创建并进入工作台")');
  await page.waitForSelector('h2:has-text("核心事实与设定核验")');

  // Verify Step 2, 3, 4 are strictly locked (disabled) before AI runs!
  assert.equal(await page.locator('button[role="tab"]:has-text("知乎转译")').isDisabled(), true);
  assert.equal(await page.locator('button[role="tab"]:has-text("法规与礼节排查")').isDisabled(), true);
  assert.equal(await page.locator('button[role="tab"]:has-text("文案与海报")').isDisabled(), true);

  // 2. Test 1-click "一键全部确认"
  await page.click('button:has-text("一键全部确认")');
  await page.waitForSelector('text=已全部确认');
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v7-01-step1-locked-confirmall.png`, fullPage: true });

  // 3. Advance to Step 2 via top-right "下一步：知乎转译" -> unlocks Step 2 + clickable Zhihu links
  await page.click('button:has-text("下一步：知乎转译")');
  await page.waitForSelector('h2:has-text("知乎语境转译规则")', { timeout: 45000 });
  const zhihuHref = await page.locator('a[href*="zhihu.com"]').first().getAttribute("href");
  assert.ok(zhihuHref && zhihuHref.startsWith("https://www.zhihu.com/"), `Missing clickable Zhihu link: ${zhihuHref}`);
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v7-02-step2-zhihu-links.png`, fullPage: true });

  // 4. Advance to Step 3 (法规与礼节排查 — RIGHT AFTER 知乎转译!) -> calls /api/zhihu-search
  await page.click('button:has-text("下一步：法规与礼节排查")');
  await page.waitForSelector('button:has-text("当地广告法排查")', { timeout: 45000 });
  await page.waitForSelector('a[href*="zhihu.com"]');
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v7-03-step3-risk-zhihu.png`, fullPage: true });

  // 5. Advance to Step 4 (文案与海报 — final deliverable!)
  await page.click('button:has-text("下一步：文案与海报")');
  await page.waitForSelector("#live-poster-canvas svg", { timeout: 45000 });
  const ov = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  assert.equal(ov, false, "Horizontal overflow detected");

  assert.equal(errors.length, 0, `Unexpected browser errors:\n${errors.join("\n")}`);
  console.log("ALL V7 LOCKING + CONFIRM-ALL + ZHIHU LINKS + STEP-ORDER E2E CHECKS PASSED (0 errors)");
} finally {
  await browser.close();
  server.kill();
}
