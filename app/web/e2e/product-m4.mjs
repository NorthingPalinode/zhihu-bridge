import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const app = fileURLToPath(new URL("../../", import.meta.url));
const server = join(app, "server");
const dist = join(app, "web", "dist");
const defaultVenvRel = process.platform === "win32" ? "../../.venv-win/Scripts/python.exe" : "../../.venv/bin/python";
const python = process.env.ZB_PYTHON || fileURLToPath(new URL(defaultVenvRel, import.meta.url));
const executablePath = [
  process.env.ZB_BROWSER,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
const creator = "https://zhuanlan.zhihu.com/write";
const ratios = [
  ["portrait", 1440, 1800, 576, 720, "4:5 竖版"],
  ["square", 1600, 1600, 600, 600, "1:1 方图"],
  ["landscape", 1920, 1080, 720, 405, "16:9 横版"],
];
const tabs = ["英文广告与落地页文案", "多尺寸高清海报", "合规与礼节体检报告", "中英口径与知乎草稿"];
const button = (page, name, options = {}) => page.getByRole("button", { name, exact: typeof name === "string", ...options });
const preview = (page) => page.locator("#export-preview");

assert.ok(existsSync(join(dist, "index.html")), "先运行 npm run build");
const scratch = mkdtempSync(join(tmpdir(), "zb-product-m4-"));
const backend = spawn(python, ["-X", "utf8", "-c", [
  "import sys, threading, uvicorn",
  "server = uvicorn.Server(uvicorn.Config('bridge.api.app:get_app', factory=True, host='127.0.0.1', port=0, access_log=False, use_colors=False))",
  "def on_parent_exit():",
  "    sys.stdin.buffer.read()",
  "    server.should_exit = True",
  "threading.Thread(target=on_parent_exit, daemon=True).start()",
  "server.run()",
].join("\n")], {
  cwd: app, windowsHide: true,
  env: { ...process.env, PYTHONPATH: server, WEB_DIST: dist, DB_PATH: join(scratch, "m4.sqlite3"),
    LLM_PROVIDER: "disabled", ZHIHU_LIVE_ENABLED: "false", ZHIHU_ACCESS_SECRET: "" },
  stdio: ["pipe", "ignore", "pipe"],
});
const backendClosed = new Promise((resolve) => backend.once("close", resolve));

async function backendOrigin() {
  let logs = "";
  let timer;
  try {
    return await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("FastAPI 启动超时\n" + logs)), 20000);
      backend.once("error", reject);
      backend.once("exit", (code) => reject(new Error("FastAPI 提前退出 " + code + "\n" + logs)));
      backend.stderr.on("data", (chunk) => {
        logs += chunk;
        const match = logs.match(/Uvicorn running on (http:\/\/127\.0\.0\.1:\d+)/);
        if (match) resolve(match[1]);
      });
    });
  } finally {
    clearTimeout(timer);
  }
}

async function postJson(origin, path, payload) {
  const response = await fetch(origin + path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get("content-type"), /application\/json/, path);
  return response.json();
}

async function openExport(page) {
  await button(page, "导出交付包").click();
  await button(page, tabs[0], { pressed: true }).waitFor();
  const nav = page.getByRole("navigation", { name: "交付内容" });
  assert.deepEqual(await nav.getByRole("button").allTextContents(), tabs);
}

async function selectTab(page, i) {
  await button(page, tabs[i]).click();
  await button(page, tabs[i], { pressed: true }).waitFor();
}

async function downloads(page, label, count = 1) {
  const results = [];
  let timer;
  let onDownload;
  const completed = new Promise((resolve) => {
    onDownload = (download) => {
      results.push(download);
      if (results.length === count) resolve();
    };
  });
  page.on("download", onDownload);
  try {
    await button(page, label).click();
    await Promise.race([completed, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(label + " 仅收到 " + results.length + "/" + count + " 个下载")), 14000);
    })]);
    return Promise.all(results.map(async (download) => ({
      name: download.suggestedFilename(), bytes: readFileSync(await download.path()),
    })));
  } finally {
    page.off("download", onDownload);
    clearTimeout(timer);
  }
}

function verifyPdf(file, [ratio, pixelWidth, pixelHeight, pageWidth, pageHeight]) {
  assert.equal(file.bytes.subarray(0, 8).toString(), "%PDF-1.4");
  assert.ok(file.bytes.length > 1000);
  const result = spawnSync(python, ["-X", "utf8", "-c", [
    "import sys",
    "from contextlib import closing",
    "from io import BytesIO",
    "from pypdf import PdfReader",
    "import pypdfium2",
    "raw = sys.stdin.buffer.read()",
    "pdf = PdfReader(BytesIO(raw), strict=True)",
    "assert len(pdf.pages) == 1",
    "page = pdf.pages[0]",
    "print(*map(int, page.mediabox))",
    "image = page.images[0].image",
    "print(*image.size)",
    "assert b'/Poster Do' in page.get_contents().get_data()",
    "with pypdfium2.PdfDocument(raw) as doc:",
    "    with closing(doc[0]) as page:",
    "        with closing(page.render(scale=0.5)) as bitmap:",
    "            assert len(bitmap.to_pil().getcolors(1000000)) > 16",
  ].join("\n")], { input: file.bytes, encoding: "utf8" });
  assert.equal(result.status, 0, result.error?.message || result.stderr);
  assert.deepEqual(result.stdout.trim().split(/\s+/).map(Number), [0, 0, pageWidth, pageHeight, pixelWidth, pixelHeight], ratio);
}

async function verifyScanUpload(page) {
  const scan = spawnSync(python, ["-c", [
    "import io, sys",
    "from PIL import Image",
    "buf = io.BytesIO()",
    "Image.new('RGB', (120, 120), (245, 245, 245)).save(buf, format='PDF')",
    "sys.stdout.buffer.write(buf.getvalue())",
  ].join("\n")]);
  assert.equal(scan.status, 0, scan.error?.message || scan.stderr.toString());
  const file = "扫描件.pdf";
  const upload = page.locator('#workspace-scroll input[type="file"]');
  assert.match(await upload.getAttribute("accept"), /\.pdf/);
  await upload.setInputFiles({ name: file, mimeType: "application/pdf", buffer: scan.stdout });
  const source = page.getByText(file, { exact: true }).locator("xpath=../../..");
  await source.getByText("无法读出文字").waitFor();
  await source.getByText("粘贴补录").click();
  await source.getByRole("textbox", { name: /补录/ }).fill("包装形式：纸盒");
  await button(page, "保存补录").click();
  await source.getByText("已解析").waitFor();
}

async function downloadMarkdown(page, label = "下载 .md") {
  const [file] = await downloads(page, label);
  assert.match(file.name, /^[a-z\d_-]+\.md$/i);
  return file.bytes.toString("utf8");
}

async function resolveBlockers(page) {
  const unresolved = page.locator("article").filter({ hasText: "阻断发布" });
  const count = await unresolved.count();
  assert.ok(count > 0, "样例须实际命中阻断项");
  for (let remaining = count; remaining > 0; remaining--) {
    await unresolved.first().getByRole("button").first().click();
    await page.waitForFunction((previous) => [...document.querySelectorAll("article")]
      .filter((article) => article.textContent.includes("阻断发布")).length < previous, remaining);
  }
}

async function enterStudio(page) {
  await button(page, /下一步.*法规与礼节排查/).click();
  await page.getByText("广告法与数值待处理", { exact: true }).waitFor();
  await resolveBlockers(page);
  await button(page, /下一步.*文案与海报/).click();
  await page.getByRole("heading", { name: "英文广告与海报文案" }).waitFor();
  await page.getByText(/实时风控守门：0 违禁词/).waitFor();
}

async function addRule(page) {
  await page.locator('input[name="term"]').fill("配方透明");
  await page.locator('input[name="literal"]').fill("Formula | transparent");
  await page.locator('input[name="localized"]').fill("See the full ingredient list");
  await button(page, "添加规则").click();
  await page.getByRole("heading", { name: "配方透明" }).waitFor();
}

async function uploadProductImage(page) {
  const image = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 80;
    canvas.height = 80;
    const draw = canvas.getContext("2d");
    draw.fillStyle = "#f02ca8";
    draw.fillRect(0, 0, 80, 80);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.locator("#product-image-file").setInputFiles({
    name: "product.png", mimeType: "image/png", buffer: Buffer.from(image, "base64"),
  });
  await button(page, "移除产品图").waitFor();
}

async function verifyPosters(page, expectsImage) {
  await selectTab(page, 1);
  await page.locator("#export-poster-svg svg").waitFor();
  const files = await downloads(page, "一键下载全部 3 种画幅 PNG", ratios.length);
  for (const [i, [ratio, width, height]] of ratios.entries()) {
    const { name, bytes } = files[i];
    assert.match(name, new RegExp("-poster-" + ratio + "\\.png$"));
    const decoded = await page.evaluate(async (base64) => {
      const response = await fetch("data:image/png;base64," + base64);
      const image = await createImageBitmap(await response.blob());
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 80;
      const draw = canvas.getContext("2d");
      draw.drawImage(image, 0, 0, 80, 80);
      const rgba = draw.getImageData(0, 0, 80, 80).data;
      const uploadedColor = rgba.some((r, index) => index % 4 === 0 && r > 220 && rgba[index + 1] < 75 && rgba[index + 2] > 140);
      const result = { dimensions: [image.width, image.height], uploadedColor };
      image.close();
      return result;
    }, bytes.toString("base64"));
    assert.deepEqual(decoded, { dimensions: [width, height], uploadedColor: expectsImage });
  }
  const [png] = await downloads(page, "1:1 方图 2× 高清 PNG");
  assert.deepEqual([png.bytes.readUInt32BE(16), png.bytes.readUInt32BE(20)], [1600, 1600]);
  const [vector] = await downloads(page, "16:9 横版 矢量 SVG");
  const svg = vector.bytes.toString("utf8");
  assert.match(vector.name, /-poster-landscape\.svg$/);
  assert.match(svg, /width="960" height="540" viewBox="0 0 960 540"/);
  for (const ratio of ratios) {
    const [pdf] = await downloads(page, ratio[5] + " 高清 PDF");
    assert.ok(pdf.name.endsWith("-poster-" + ratio[0] + ".pdf"));
    verifyPdf(pdf, ratio);
  }
  if (expectsImage) {
    assert.match(svg, /href="data:image\/webp;base64,/);
    assert.match(svg, /<rect width="960" height="540" fill="#07090D"\/>/);
    assert.match(svg, /<circle\b[^>]*\bstroke="#7FD1FF"/);
    assert.match(svg, /For general wellness use only\. Not a medical device\./);
    assert.match(await page.locator("#export-poster-svg + figcaption").innerText(), /曜石黑 · Lab 标注/);
  } else {
    assert.doesNotMatch(svg, /<image\b/);
  }
}

async function verifyKnowledge(page, term, outcome, requests) {
  const before = requests.length;
  await selectTab(page, 3);
  const text = await downloadMarkdown(page);
  assert.match(text, /中文原词 \| 常见踩坑直译 \| 推荐英文表达 \| 来源标注 \| 知乎链接/);
  assert.match(text, term);
  assert.match(text, outcome);
  assert.match(text, /发帖前请自行确认企业敏感信息脱敏与授权/);
  assert.doesNotMatch(text, /\d[\d.]*\s*(?:[kK万千]\s*)?(?:赞同|点赞)/);
  const link = page.getByRole("link", { name: "打开知乎创作页 ↗" });
  assert.equal(await link.getAttribute("href"), creator);
  assert.equal(await link.getAttribute("target"), "_blank");
  assert.equal(await link.getAttribute("rel"), "noopener noreferrer");

  await button(page, "复制全部").click();
  await page.waitForFunction(async (expected) => navigator.clipboard.readText().then((text) => text === expected), text);
  await button(page, "复制知乎草稿").click();
  await page.waitForFunction(async () => navigator.clipboard.readText().then((text) => text.startsWith("# 从中文初稿到海外广告")));
  const draft = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(draft, outcome);
  assert.doesNotMatch(draft, /\| 中文原词 \|/);
  assert.equal(requests.length, before, "查看、下载和复制草稿均不应联网");
}

let browser;
try {
  const origin = await backendOrigin();
  const home = await fetch(origin + "/");
  assert.equal(home.status, 200);
  assert.match(await home.text(), /\/assets\/index-[\w-]+\.js/);
  const docxPath = fileURLToPath(new URL("../../../product_materials/PulseRing_X1/中文预热营销初稿.docx", import.meta.url));
  const parsed = await postJson(origin, "/api/product/parse-files", {
    files: [{ name: "中文预热营销初稿.docx", content_b64: readFileSync(docxPath).toString("base64") }],
  });
  assert.equal(parsed.ok, true);
  assert.equal(parsed.files[0].status, "parsed");
  assert.match(parsed.files[0].content, /医疗级睡眠监测/);

  const search = await postJson(origin, "/api/zhihu-search", { query: "智能戒指出海" });
  assert.equal(search.ok, true);
  assert.equal(search.mode, "seed");
  assert.ok(search.items.length && search.items.every((item) => new URL(item.url).hostname === "www.zhihu.com"));
  console.log("M4 FastAPI: built homepage 200, real DOCX body parsed, Zhihu search JSON (seed) passed");

  browser = await chromium.launch({ executablePath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  context.on("request", (request) => {
    if (/^https?:/.test(request.url())) requests.push([request.method(), request.url()]);
  });
  // Intercept the explicit creator navigation so the suite never opens a real account or publishes.
  await context.route("https://zhuanlan.zhihu.com/**", (route) => route.request().url() === creator && route.request().method() === "GET"
    ? route.fulfill({ contentType: "text/html", body: "<title>Explicit creator navigation</title>" }) : route.abort());

  await page.goto(origin + "/#/workbench/pulsering-x1/materials");
  await page.locator("#workspace-right-panel").getByText("草稿预览 · 随步骤实时更新").waitFor();
  await page.getByText("PulseRing_X1_认证清单.pdf", { exact: true }).locator("xpath=../..").getByText("已解析").waitFor();
  await openExport(page);
  await page.getByText(/2 项待确认/).waitFor();
  const pendingCopy = await downloadMarkdown(page);
  assert.match(pendingCopy, /\[待确认\].*3\.6 g.*3\.2 g/);
  assert.match(pendingCopy, /\[待确认\].*Apple Health/);
  await selectTab(page, 2);
  await preview(page).locator(".text-destructive").first().waitFor();
  const pendingReport = await downloadMarkdown(page);
  assert.match(pendingReport, /阻断发布 · 未解除/);
  assert.match(pendingReport, /隔离的无依据营销宣称/);
  assert.match(pendingReport, /Step 4 · 实时风控守门终检/);
  await selectTab(page, 0);
  await page.getByRole("link", { name: "去处理待确认" }).click();
  await page.locator("[data-product-export]").waitFor({ state: "detached" });

  await button(page, /3\.6 g（9 号指围）/).click();
  await button(page, /3\.6 g（9 号指围）/, { pressed: true }).waitFor();
  await button(page, /照实写：上市支持导出/).click();
  await button(page, /照实写：上市支持导出/, { pressed: true }).waitFor();
  await button(page, /下一步.*知乎转译/).click();
  await page.getByRole("heading", { name: "高密度堆料主板" }).waitFor();
  await enterStudio(page);
  await page.locator("#workspace-right-panel").getByText("成稿模式").waitFor();
  await uploadProductImage(page);
  await button(page, "曜石黑").click();
  await button(page, "曜石黑", { pressed: true }).waitFor();
  await button(page, "Lab 标注").click();
  await button(page, "Lab 标注", { pressed: true }).waitFor();
  const [livePdf] = await downloads(page, "下载 PDF");
  assert.equal(livePdf.name, "pulsering-x1-poster.pdf");
  verifyPdf(livePdf, ratios[0]);

  await page.locator('input[name="bullet0"]').fill("medical-grade performance");
  await page.locator("[data-product-guard-alert]").waitFor();
  await openExport(page);
  await page.getByText(/项终检告警/).waitFor();
  assert.match(await downloadMarkdown(page), /medical-grade performance/);
  await selectTab(page, 2);
  assert.match(await downloadMarkdown(page), /残留告警[\s\S]*medical-grade/);
  await selectTab(page, 0);
  await page.getByRole("link", { name: "去处理终检告警" }).click();
  await button(page, "一键换回安全表达").first().click();
  await page.getByText(/实时风控守门：0 违禁词/).waitFor();

  await openExport(page);
  await page.getByText(/可安全交付/).waitFor();
  const primary = await downloadMarkdown(page);
  assert.match(primary, /技术|Technical specifications/);
  assert.match(primary, /硬件规格表_EVT3\.csv/);
  assert.match(primary, /## Disclaimer\nFor general wellness use only/);
  assert.doesNotMatch(primary, /\[待确认\]/);
  await verifyPosters(page, true);
  await selectTab(page, 2);
  const report = await downloadMarkdown(page);
  assert.match(report, /当地广告法与数值守门[\s\S]*五维礼节与度量衡适配[\s\S]*当前文案 0 告警/);
  await verifyKnowledge(page, /高密度堆料主板/, /成稿守门记录[\s\S]*medical-grade/, requests);
  const full = await downloadMarkdown(page, /下载完整交付文档/);
  for (const section of [primary, report, "## 知乎出海避坑草稿"]) assert.ok(full.includes(section));
  const popupPromise = once(context, "page");
  await page.getByRole("link", { name: "打开知乎创作页 ↗" }).click();
  const [popup] = await popupPromise;
  await popup.waitForURL(creator);
  await popup.close();
  assert.deepEqual(requests.filter(([, url]) => url.startsWith("https://zhuanlan.zhihu.com/")), [["GET", creator]]);
  await page.keyboard.press("Escape");
  console.log("M4 PulseRing: pending/risky downloads, all decisions, guard fix, real image, three decoded PNGs, SVG, live and multiformat PDF downloads, reports and creator navigation passed");

  await page.goto(origin + "/#/projects");
  await button(page, "新建产品广告海报").click();
  assert.match(await page.locator("#proj-file-input").getAttribute("accept"), /\.pdf/);
  await page.locator("#proj-name").fill("GlowDrop 胜肽精华 / M4");
  await page.locator("#proj-file-input").setInputFiles(fileURLToPath(new URL("../../../sample_inputs/product_us_glowdrop_serum.md", import.meta.url)));
  await page.locator("#proj-file-label").getByText(/已选择 1 份文件/).waitFor();
  await button(page, "创建并进入工作台").click();
  await page.getByRole("heading", { name: "核心事实与设定核验" }).waitFor();
  await verifyScanUpload(page);
  const approveAll = button(page, "一键全部确认");
  if (await approveAll.isEnabled()) {
    await approveAll.click();
    await page.waitForFunction(() => [...document.querySelectorAll("button")].find((item) => item.textContent === "一键全部确认")?.disabled);
  }
  await button(page, /下一步.*知乎转译/).click();
  await page.getByRole("heading", { name: "植物胜肽" }).waitFor();
  await addRule(page);
  await enterStudio(page);
  await page.locator("[data-theme-toggle]").click();
  assert.equal(await page.locator("html.dark").count(), 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await openExport(page);
  assert.match(await downloadMarkdown(page), /GlowDrop[\s\S]*Technical specifications/);
  await verifyPosters(page, false);
  await selectTab(page, 2);
  assert.match(await downloadMarkdown(page), /美国 FTC[\s\S]*当前文案 0 告警/);
  await verifyKnowledge(page, /自定义规则[\s\S]*植物胜肽/, /法令纹|保证见效/, requests);
  const knowledge = await preview(page).textContent();
  assert.match(knowledge, /配方透明 \| Formula \\\| transparent \| See the full ingredient list/);
  const fits = await page.locator("[data-product-export]").evaluate((el) => el.scrollWidth === el.clientWidth &&
    document.documentElement.scrollWidth === innerWidth);
  assert.equal(fits, true, "390px 深色弹窗应无横向溢出");
  await page.keyboard.press("Escape");
  console.log("M4 GlowDrop: real project upload, scanned PDF recovery, custom terminology, three decoded PNGs, three rendered PDFs and 390px dark dialog passed");

  await page.goto(origin + "/#/workbench/heir-ep01/content");
  await page.locator('[data-view-route="workbench/heir-ep01/content"]').waitFor();
  const headerHeight = () => page.locator("[data-workspace-header]").evaluate((el) => el.getBoundingClientRect().height);
  const dramaHeight = await headerHeight();
  for (const step of ["资料与设定", "知乎转译", "法规与礼节排查", "双语字幕"]) {
    const tab = page.getByRole("tab", { name: new RegExp(step) });
    await tab.click();
    await page.getByRole("tab", { name: new RegExp(step), selected: true }).waitFor();
    if (step === "双语字幕") {
      assert.equal(await page.locator("#workspace-right-panel").count(), 0);
      assert.equal(await page.locator('#zb-drama-theater:not([data-compact="1"])').count(), 1);
    } else {
      assert.equal(await page.locator("#workspace-right-panel").count(), 1);
      assert.equal(await page.locator('#workspace-right-panel #zb-drama-theater[data-compact="1"]').count(), 1);
    }
    assert.ok(Math.abs(await headerHeight() - dramaHeight) <= 2);
  }
  await button(page, "导出交付包").click();
  await button(page, "双语 SRT 字幕").waitFor();
  const drama = page.getByRole("dialog");
  assert.deepEqual(await drama.locator("button[hx-get*='tab=']").allTextContents().then((items) => items.map((item) => item.trim())),
    ["双语 SRT 字幕", "合规与礼节排查单", "知乎语境术语表"]);
  const srt = await preview(page).textContent();
  assert.match(srt, /00:00:01,000 --> 00:00:03,800\nThree years are up\. Welcome home, Miss Evelyn\.\n三年之期已到，恭迎大小姐回府！/);
  const [srtFile] = await downloads(page, "下载 .srt");
  assert.equal(srtFile.name, "heir-ep01-primary.srt");
  assert.equal(srtFile.bytes.toString("utf8"), srt);
  await button(page, "合规与礼节排查单").click();
  await preview(page).getByText(/合规与礼节习俗排查报告/).waitFor();
  await button(page, "知乎语境术语表").click();
  await page.waitForFunction(() => document.querySelector("#export-preview")?.textContent.includes("依据："));
  assert.deepEqual(errors, []);
  console.log("M4 drama: three original tabs and byte-for-byte SRT download passed");
} finally {
  await browser?.close();
  backend.stdin.end();
  await backendClosed;
  for (const filename of readdirSync(scratch)) unlinkSync(join(scratch, filename));
  rmdirSync(scratch);
}
