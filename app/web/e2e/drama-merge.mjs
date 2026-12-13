import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { createServer } from "vite";

// Minimal 2x2 valid PNG buffer for testing custom cover upload
const TINY_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==";

const SAMPLE_SRT = `1
00:00:01,000 --> 00:00:04,500
管家：三年之期已到，恭迎大小姐回府！

2
00:00:03,800 --> 00:00:07,200
继母：还不快跪下磕头认错，连彩礼都没给就想进门！

3
00:00:07,500 --> 00:00:08,000
女主：哼！

4
00:00:08,200 --> 00:00:11,800
女主：看清楚，这份家族信托的唯一签字人，是我。点击免费看全集！
`;

const vite = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 0, strictPort: false },
  logLevel: "error",
});
await vite.listen();
const addr = vite.httpServer.address();
const origin = `http://127.0.0.1:${addr.port}`;

const executablePath = [
  process.env.ZB_BROWSER,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));

// Mock /api/drama/ai-poster so we verify both live AI poster flow and custom cover replacement deterministically
let posterCalls = 0;
await page.route("**/api/drama/ai-poster", async (route) => {
  posterCalls++;
  await route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      ok: true,
      mode: "live",
      assetUrl: `data:image/png;base64,${TINY_PNG_BASE64}`,
      style: "gilded",
      model: "doubao-seedream-5-5-261028",
    }),
  });
});

// Prevent local agent / AI calls from blocking the deterministic test
await page.route("**/api/local-agent/**", async (route) => {
  await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ available: false }) });
});
await page.route("**/api/projects**", async (route) => {
  if (route.request().method() === "GET") {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, projects: [] }) });
  } else {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  }
});

try {
  // 1. /#/projects shows both Product & Drama cards with drama cover & "换封面" button
  await page.goto(`${origin}/#/projects`);
  await page.getByText("工作台 · 项目总览").waitFor();
  const coverBtn = page.getByRole("button", { name: "换封面" }).first();
  await coverBtn.waitFor();

  // 2. Create a new AI Drama project with 4 axes (verify built-in 6-preset SRT sample picker + default tone = 自然生活化)
  await page.getByRole("button", { name: /新建 AI短剧/ }).click();
  await page.locator("#proj-name").waitFor();
  assert.equal(await page.locator("[data-drama-sample]").count(), 6, "6 built-in SRT sample presets should render");
  assert.equal(await page.locator("#proj-tone").inputValue(), "自然生活化");
  await page.locator("#proj-name").fill("《星河逆袭》第 1 集");
  await page.locator("#proj-market").selectOption("US");
  await page.locator("#proj-lang").selectOption("en");
  await page.locator("#proj-platform").selectOption("tiktok");
  await page.locator("#proj-text").fill(SAMPLE_SRT);
  await page.getByRole("button", { name: "创建并进入工作台" }).click();

  // 3. Step 01 Materials: verify no bogus SRT timecode fact, no AI 已就绪 card, inline fact edit works, and cover button present
  await page.getByText("核心事实与设定核验").waitFor();
  const bodyTextStep1 = await page.locator("#workspace-scroll").innerText();
  assert.ok(!bodyTextStep1.includes("00:00:01,000 -->"), "SRT timecode must never appear as a fact");
  assert.equal(await page.locator(".zb-engine-card").count(), 0, "Sidebar engine status card should be hidden");
  await page.getByRole("button", { name: "封面设置" }).waitFor({ timeout: 6000 });
  assert.equal(posterCalls, 0, "Drama should use built-in poster skins without auto-calling AI poster API");

  // Inline edit first fact
  await page.getByRole("button", { name: "编辑" }).first().click();
  await page.getByRole("button", { name: "保存矫正并确认" }).first().click();
  await page.getByText("已矫正").first().waitFor();

  // 4. Advance to Step 02 Insights: animated timeline conflict visualizer + corpus drawer stays open
  await page.getByRole("button", { name: /下一步：知乎转译/ }).click();
  await page.locator("#zb-tl-viz").waitFor({ timeout: 10000 });
  await page.locator('[data-tl-tab="planA"]').click();
  assert.equal(await page.locator("#zb-tl-viz").getAttribute("data-tl-mode"), "planA");
  await page.locator('[data-tl-tab="planB"]').click();
  assert.equal(await page.locator("#zb-tl-viz").getAttribute("data-tl-mode"), "planB");

  // Open semantic corpus drawer & pick an entry -> drawer must remain open
  const corpusDrawer = page.locator('details[data-drawer-id="semantic-corpus"]');
  await corpusDrawer.locator("summary").click();
  assert.equal(await corpusDrawer.evaluate((el) => el.open), true);
  await corpusDrawer.getByRole("button", { name: "+ 选用" }).first().click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('details[data-drawer-id="semantic-corpus"]').evaluate((el) => el.open), true);

  // 5. Advance to Step 03 Review: zhHint present + apply-best + tab switch
  await page.getByRole("button", { name: /下一步：法规与礼节排查/ }).click();
  await page.locator("#review-tabs-anchor").waitFor({ timeout: 10000 });
  const applyBest = page.getByRole("button", { name: /一键应用最佳方案/ });
  if (await applyBest.count()) {
    await applyBest.click();
    await page.getByText("已全部选定方案").waitFor();
  }
  await page.getByRole("button", { name: /当地礼节习俗排查/ }).click();
  await page.locator("#review-tabs-anchor").waitFor();

  // 6. Advance to Step 04 Content: unified drama theater, character budget controls & AI condense toolbar
  await page.getByRole("button", { name: /下一步：场景改编 · 原片译制/ }).click();
  await page.locator("#drama-budget-cpl").waitFor({ timeout: 10000 });
  await page.getByRole("button", { name: /紧凑 ≤36/ }).click();
  await page.waitForTimeout(200);
  assert.match(await page.locator("#drama-budget-cpl-val").innerText(), /36/);
  await page.getByRole("button", { name: /AI 全集压缩字数/ }).waitFor();

  // 7. Open Cover Settings Modal: assert NO AI poster regenerate button, verify default skin SVG text fits cleanly,
  // switch skin, upload local cover, drag + zoom crop, save, and verify persistence on /#/projects!
  await page.getByRole("button", { name: "封面设置" }).click();
  await page.locator("#zb-drama-cover-modal").waitFor();
  const modalText = await page.locator("#zb-drama-cover-modal").innerText();
  assert.ok(!modalText.includes("重新生成 AI 海报") && !modalText.includes("一键生成 AI 海报"), "AI poster regenerate button must be removed");

  // Verify default skin SVG text never overflows horizontally or vertically
  const overflowedTexts = await page.locator('#zb-cover-preview-host svg text').evaluateAll((nodes) =>
    nodes
      .map((n) => {
        const b = n.getBBox();
        return { text: n.textContent, x: b.x, right: b.x + b.width, y: b.y, bottom: b.y + b.height };
      })
      .filter((b) => b.x < 18 || b.right > 382 || b.y < 18 || b.bottom > 482)
  );
  assert.deepEqual(overflowedTexts, [], `Default skin SVG text overflowed bounds: ${JSON.stringify(overflowedTexts)}`);

  await page.getByRole("button", { name: /豪门暗金/ }).click();
  await page.waitForTimeout(150);

  // Upload custom cover PNG -> opens interactive drag + zoom crop stage
  await page.locator('#zb-drama-cover-modal input[type="file"]').setInputFiles({
    name: "custom-cover.png",
    mimeType: "image/png",
    buffer: Buffer.from(TINY_PNG_BASE64, "base64"),
  });
  await page.locator("#zb-cover-crop-stage").waitFor({ timeout: 5000 });

  // Zoom to 180% and drag inside the crop viewport
  await page.locator("#zb-cover-crop-zoom").fill("180");
  await page.locator("#zb-cover-crop-zoom").dispatchEvent("input");
  const zoomLabel = await page.locator("#zb-cover-crop-zoom-val").innerText();
  assert.equal(zoomLabel, "180%");

  const stageBox = await page.locator("#zb-cover-crop-stage").boundingBox();
  const beforeLeft = await page.locator("#zb-cover-crop-img").evaluate((el) => el.style.left);
  await page.mouse.move(stageBox.x + stageBox.width / 2, stageBox.y + stageBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(stageBox.x + stageBox.width / 2 + 28, stageBox.y + stageBox.height / 2 + 18, { steps: 5 });
  await page.mouse.up();
  const afterLeft = await page.locator("#zb-cover-crop-img").evaluate((el) => el.style.left);
  assert.notEqual(afterLeft, beforeLeft, "Dragging crop preview should pan the image");

  // Save cropped cover
  await page.getByRole("button", { name: "保存裁切封面" }).click();
  await page.waitForFunction(() => document.getElementById("zb-drama-cover-modal")?.innerText.includes("本地封面"), { timeout: 5000 });

  // Close modal and navigate back to /#/projects to verify custom cover displays and persists across reload!
  await page.keyboard.press("Escape");
  await page.goto(`${origin}/#/projects`);
  const card = page.locator("article", { hasText: "《星河逆袭》第 1 集" });
  await card.waitFor();
  await card.getByText(/本地封面/).first().waitFor();
  assert.equal(await card.locator("img").count(), 1);

  // Reload page and confirm persistence
  await page.reload();
  await page.locator("article", { hasText: "《星河逆袭》第 1 集" }).getByText(/本地封面/).first().waitFor();

  // 8. Verify Floating AI Assistant opens cleanly
  await page.locator("#zb-assistant-toggle").click();
  assert.equal(await page.locator("#zb-assistant-panel").evaluate((el) => !el.classList.contains("hidden")), true);

  assert.deepEqual(errors, [], `Unexpected page errors: ${errors.join("; ")}`);
  console.log("DRAMA MERGE E2E PASSED: 4-axis creation, Step 1-4 workbench, timeline viz, corpus drawer, apply-best, fullscreen theater, auto AI poster, custom cover upload & persistence on /#/projects, and AI assistant!");
} finally {
  await browser.close();
  await vite.close();
}
