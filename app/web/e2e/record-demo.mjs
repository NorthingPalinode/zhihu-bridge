// 录制评委演示视频（约 2 分 30 秒，1440×900 webm），带画面字幕说明。对正在运行的后端执行。
// 用法：ZB_ORIGIN=http://127.0.0.1:8790 node e2e/record-demo.mjs   输出：app/var/demo-video/
import { existsSync, mkdirSync, readdirSync, renameSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const origin = process.env.ZB_ORIGIN || "http://127.0.0.1:8790";
const out = fileURLToPath(new URL("../../var/demo-video/", import.meta.url));
mkdirSync(out, { recursive: true });
const executablePath = [
  process.env.ZB_BROWSER,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));

const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } });
const page = await context.newPage();
const wait = (ms) => page.waitForTimeout(ms);

/** Bottom caption bar drawn into the page so the video explains itself without narration. */
async function caption(title, sub = "") {
  await page.evaluate(([t, s]) => {
    let el = document.getElementById("zb-demo-caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "zb-demo-caption";
      el.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;max-width:880px;padding:14px 24px;border-radius:16px;background:rgba(3,11,29,.88);color:#fff;font:600 20px/1.45 system-ui,'PingFang SC','Microsoft YaHei',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.45),inset 0 0 0 1px rgba(108,198,255,.35);text-align:center;transition:opacity .3s";
      document.body.appendChild(el);
    }
    el.innerHTML = `${t}${s ? `<div style="margin-top:4px;font-weight:500;font-size:15px;color:#b8cbec">${s}</div>` : ""}`;
  }, [title, sub]);
}
async function smoothScrollTo(selector, offset = 0) {
  await page.evaluate(([sel, off]) => {
    const el = document.querySelector(sel);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: "smooth" });
  }, [selector, offset]);
  await wait(1200);
}

try {
  await page.goto(`${origin}/#/landing`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${origin}/#/landing`);
  await wait(1500);
  await caption("Zhihu Bridge · 知乎跨文化转译工作台", "中国短剧与科技产品出海：把「直译翻车」拦在发布之前");
  await wait(4500);

  await smoothScrollTo("#drama-showcase", -20);
  await caption("同一句台词，直译与本地化是两种命运", "「阴魂不散」直译成 Your ghost is still lingering，海外观众会以为是灵异片");
  await wait(6500);
  await page.locator('[data-sc-pick="3"]').click();
  await caption("每一处改写都附知乎原帖依据", "「白莲花」→ white lotus 在英语里是纯洁意象；改为 Drop the innocent act");
  await wait(6000);

  await page.locator("#drama-showcase .zb-banner-btn").click();
  await page.waitForSelector("#zb-th-play-btn");
  await page.evaluate(() => window.scrollTo(0, 0));
  await caption("竖屏放映厅：按真实时间轴播放 34 句双语字幕", "《豪门真千金归来》第 1 集 · 出海北美 TikTok");
  await page.locator("#zb-th-play-btn").click();
  await wait(9000);

  await page.locator("[data-th-marker]").nth(2).click();
  await caption("点时间轴上的红点：证据卡说清楚为什么要改", "原台词 → 直译会被读成 → 海外观众的理解 → 本地化 → 原因 → 知乎原帖");
  await wait(7500);

  await page.locator("#zb-th-mode-literal").click();
  await caption("切到「直译对照」：看看不改会怎样", "有风险的句子字幕闪红，画面上方直接告诉你海外观众会怎么理解");
  await wait(6500);
  await page.locator("[data-th-marker]").nth(4).click();
  await wait(5500);
  await page.locator("#zb-th-mode-localized").click();

  await page.locator("#zb-th-btn-four-market").click();
  await caption("一剧四市场：美国、中东、日本、欧盟同步对照", "英语 · 阿拉伯语（从右到左）· 日语 · 西班牙语");
  await page.locator("#zb-th-play-btn").click();
  await wait(9000);
  await page.locator("#zb-th-play-btn").click();

  await page.goto(`${origin}/#/workbench/heir-ep01/insights`);
  await wait(1500);
  await caption("上传任意 SRT：AI 后台通读全剧，标出直译会翻车的台词", "实测 9 份字幕 266 句，发现 111 处，平均每句 0.68 秒；AI 只给建议，由人拍板");
  await smoothScrollTo("article", -120);
  await wait(7000);

  await page.goto(`${origin}/#/workbench/heir-ep01/review`);
  await wait(1500);
  await caption("法规与礼节排查：文化红线与投放合规", "例如片尾「免费看全集」与按集付费不符，投流素材易被拒审");
  await wait(7000);

  await page.goto(`${origin}/#/workbench/dingtalk-a1/materials`);
  await wait(2000);
  await caption("同一套方法也用于科技产品出海", "钉钉 AI 录音卡：推广初稿与官方原件逐句对账，拦下「无感记录」等违法宣称");
  await wait(8000);

  await page.goto(`${origin}/#/landing`);
  await wait(1200);
  await caption("Zhihu Bridge：从知乎来，回知乎去", "每一句改写都有出处 · 免登录在线体验");
  await wait(5000);
} finally {
  await context.close();
  await browser.close();
}
const video = readdirSync(out).filter((f) => f.endsWith(".webm")).map((f) => `${out}${f}`).sort().pop();
if (video) renameSync(video, `${out}zhihu-bridge-demo.webm`);
console.log("video:", `${out}zhihu-bridge-demo.webm`);
