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

  // 1. Landing Page (Light & Dark)
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    localStorage.setItem("zb-theme", "light");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector('h1:has-text("中文内容出海的")');
  await page.waitForTimeout(200);
  await checkOverflow("landing-light");
  if (OUT_DIR) {
    await page.screenshot({ path: `${OUT_DIR}/v8-01-landing-hero-light.png` });
    await page.screenshot({ path: `${OUT_DIR}/v8-02-landing-full-light.png`, fullPage: true });
  }

  await page.click("[data-theme-toggle]");
  await page.waitForTimeout(150);
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v8-03-landing-hero-dark.png` });
  await page.click("[data-theme-toggle]");
  await page.waitForTimeout(120);

  // 2. Enter Projects Dashboard via Landing CTA
  await page.click('button:has-text("开始使用")');
  await page.waitForSelector('h1:has-text("工作台 · 项目总览")');
  await page.waitForTimeout(150);
  await checkOverflow("projects-light");
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v8-04-projects-dashboard.png`, fullPage: true });

  // 3. Create new project from Projects Dashboard -> Step 1 locked + Confirm All + AI Step 2
  await page.click('button:has-text("新建产品广告海报")');
  await page.waitForSelector("#proj-file-input[multiple]");
  await page.fill("#proj-name", "GlowDrop 胜肽精华");
  await page.setInputFiles("#proj-file-input", `${SAMPLES}/product_us_glowdrop_serum.md`);
  await page.waitForSelector('#proj-file-list:has-text("product_us_glowdrop_serum.md")');
  await page.click('[role="dialog"] button:has-text("创建并进入工作台")');
  await page.waitForSelector('h2:has-text("核心事实与设定核验")');
  assert.equal(await page.locator('button[role="tab"]:has-text("知乎转译")').isDisabled(), true);
  await page.click('button:has-text("一键全部确认")');
  await page.waitForSelector("text=已全部确认");
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v8-05-workbench-tars-style.png`, fullPage: true });

  // 4. Mobile 390px Landing Check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}#/landing`, { waitUntil: "networkidle" });
  await page.waitForSelector('h1:has-text("中文内容出海的")');
  await page.waitForTimeout(150);
  await checkOverflow("mobile-390-landing");
  if (OUT_DIR) await page.screenshot({ path: `${OUT_DIR}/v8-06-mobile-landing.png` });

  assert.equal(errors.length, 0, `Unexpected browser errors:\n${errors.join("\n")}`);
  console.log("ALL V8 TARS-INSPIRED LANDING + PROJECTS + WORKBENCH E2E CHECKS PASSED (0 errors)");
} finally {
  await browser.close();
  server.kill();
}
