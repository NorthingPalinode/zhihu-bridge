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

  const checkOverflow = async (label) => {
    const ov = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(ov, false, `Horizontal overflow on ${label}`);
  };

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    localStorage.setItem("zb-theme", "light");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("#project-board");

  // 1. Multi-file upload for Product Ad & Poster -> MUST land on Step 1 (materials)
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
  await page.waitForSelector('#proj-file-list:has-text("product_jp_aerobuds_pro.md")');
  await page.click('[role="dialog"] button:has-text("创建并进入工作台")');

  // Verify landed on Step 1 (materials), NOT Step 3!
  await page.waitForSelector('h2:has-text("核心事实与设定核验")');
  const hashAfterCreate = await page.evaluate(() => location.hash);
  assert.ok(hashAfterCreate.endsWith("/materials"), `Expected /materials, got ${hashAfterCreate}`);
  await page.waitForSelector('text=2 份');
  await page.waitForSelector('text=核心成分');
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v5-01-multifile-step1.png`, fullPage: true });

  // Append a 3rd file directly in Step 1!
  await page.setInputFiles('aside input[type="file"]', `${SAMPLES}/product_eu_brewcore_s2.txt`);
  await page.waitForSelector('text=3 份');

  // Test AI Processing Overlay when advancing Step 1 -> Step 2!
  await page.click('button:has-text("下一步：知乎转译")');
  await page.waitForSelector("#ai-loader-overlay");
  await page.waitForTimeout(380);
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v6-01-ai-loader-overlay.png` });
  await page.waitForSelector('h2:has-text("知乎语境转译规则")');

  // Check Step 3: Clean English poster copy (ZERO raw "#" Markdown headers!)
  await page.click('button[role="tab"]:has-text("文案与海报")');
  await page.waitForSelector("#live-poster-canvas svg");
  const headline = await page.inputValue('input[name="headline"]');
  const bullet0 = await page.inputValue('input[name="bullet0"]');
  assert.ok(!headline.includes("#") && !bullet0.includes("#"), `Raw markdown leaked into poster: ${headline} | ${bullet0}`);
  assert.ok(!bullet0.includes("[Localized Draft]"), `Ugly draft prefix leaked: ${bullet0}`);
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v5-02-clean-poster.png`, fullPage: true });

  // Check Step 4: Accurate Ad Law match (must match "3天抚平法令纹", NOT "注：无 3 天淡纹临床数据")
  await page.click('button[role="tab"]:has-text("法规与礼节排查")');
  await page.waitForSelector('text=3天抚平法令纹');

  // 2. Upload GCC Drama SRT -> lands on Step 1, then check Step 3 clean English subtitles
  await page.click('header button:has-text("新建项目")');
  await page.waitForSelector("#proj-file-input[multiple]");
  await page.fill("#proj-name", "中东晚宴 EP01");
  await page.selectOption("#proj-scenario", "drama");
  await page.selectOption("#proj-market", "GCC");
  await page.setInputFiles("#proj-file-input", `${SAMPLES}/drama_gcc_banquet_ep01.srt`);
  await page.waitForSelector('#proj-file-list:has-text("drama_gcc_banquet_ep01.srt")');
  await page.click('[role="dialog"] button:has-text("创建并进入工作台")');
  await page.waitForSelector('h2:has-text("核心事实与设定核验")');

  await page.click('button[role="tab"]:has-text("双语字幕")');
  await page.waitForSelector('span.badge:has-text("5 条字幕")');
  const enInputs = await page.locator('input[name="en"]').evaluateAll((els) => els.map((e) => e.value));
  assert.ok(enInputs.every((v) => !v.includes("[Localized Draft]")), `Found draft prefix in drama cues: ${enInputs.join(" | ")}`);
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v5-03-drama-clean-en.png`, fullPage: true });

  await checkOverflow("desktop-v5");
  assert.equal(errors.length, 0, `Unexpected browser errors:\n${errors.join("\n")}`);
  console.log("ALL V5 REAL-SAMPLE AUDIT & FIX CHECKS PASSED (0 errors, 0 overflows)");
} finally {
  await browser.close();
  server.kill();
}
