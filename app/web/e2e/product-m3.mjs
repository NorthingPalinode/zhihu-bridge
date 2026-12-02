import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const web = fileURLToPath(new URL("../", import.meta.url));
const vite = await createServer({ root: web, server: { host: "127.0.0.1", port: 0, watch: null } });
const executablePath = [
  process.env.ZB_BROWSER,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
const disclaimer = "For general wellness use only. Not a medical device.";
let browser;

try {
  await vite.listen();
  const origin = "http://127.0.0.1:" + vite.httpServer.address().port;
  browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/zhihu-search", async (route) => {
    const query = route.request().postDataJSON().query;
    await route.fulfill({ json: { ok: true, mode: "seed", items: [{ source: "zhihu_search_link",
      url: "https://www.zhihu.com/search?q=" + encodeURIComponent(query) }] } });
  });
  await page.route("**/api/local-agent/chat", (route) => route.fulfill({ json: {
    ok: true, content: JSON.stringify({ headline: "FDA approved — #1 smart ring", cta: "Discover PulseRing", disclaimer: "ignored" }),
  } }));
  const currentCopy = () => page.evaluate(async () => (await import("/src/mock/store.ts")).store.get("pulsering-x1").productCopy);
  const button = (name) => page.getByRole("button", { name });
  const tab = (name) => page.getByRole("tab", { name });
  const input = (name) => page.locator(`input[name="${name}"]`);
  const studio = () => page.getByRole("heading", { name: "英文广告与海报文案" }).waitFor();
  const confirm = (name) => page.getByRole("button", { name, pressed: true }).waitFor();
  const okGuard = () => page.getByText(/实时风控守门：0 违禁词/).waitFor();
  const clean = (copy) => [copy.headline, copy.subheadline, ...copy.bullets, copy.cta].join(" ");

  await page.goto(origin + "/#/workbench/pulsering-x1/materials");
  await button(/3\.6 g（9 号指围）/).click();
  await confirm(/3\.6 g（9 号指围）/);
  await button(/照实写：上市支持导出/).click();
  await confirm(/照实写：上市支持导出/);
  await button(/下一步.*知乎转译/).click();
  const pcb = page.locator("article").filter({ hasText: "高密度堆料主板" });
  await pcb.getByRole("button", { name: "停用", exact: true }).waitFor();
  await button(/下一步.*法规与礼节排查/).click();

  const blockers = page.locator("article").filter({ hasText: "阻断发布" });
  await blockers.first().waitFor();
  for (let n = await blockers.count(); n > 0; n--) {
    await blockers.first().getByRole("button").first().click();
    await page.waitForFunction((n) => [...document.querySelectorAll("article")].filter((el) => el.textContent.includes("阻断发布")).length < n, n);
  }
  await button(/当地礼节习俗排查/).click();
  await confirm(/当地礼节习俗排查/);
  for (const spec of ["5 ATM", "3.6 g"]) {
    const card = page.locator("article").filter({ has: page.getByRole("heading", { name: new RegExp("美区双单位.*" + spec) }) }).first();
    const choice = card.getByRole("button", { name: /补充美英双单位/ });
    await choice.click();
    await card.getByRole("button", { name: /补充美英双单位/, pressed: true }).waitFor();
  }
  await button(/下一步.*文案与海报/).click();
  await studio();
  await okGuard();
  const assembled = await currentCopy();
  assert.match(clean(assembled), /3\.6 g \(0\.13 oz\)/);
  assert.match(clean(assembled), /164 ft pressure equivalent/);
  assert.match(clean(assembled), /exports data to Apple Health at launch; two-way sync is planned/i);
  assert.match(assembled.bullets[0], /Custom 6-layer PCB/);
  assert.equal(assembled.disclaimer, disclaimer);
  assert.equal(assembled.bulletTraces.length, 3);
  assert.ok(assembled.bulletTraces.every((trace) => trace.factLabel && trace.factQuote && trace.factSource));
  assert.equal(assembled.bulletTraces[0].insightTerm, "高密度堆料主板");
  assert.match(assembled.bulletTraces[0].zhihuUrl, /^https:\/\/www\.zhihu\.com\//);
  await page.locator("summary").filter({ hasText: "高密度堆料主板" }).click();
  await page.getByText(/直译「High-density stacking motherboard」/).waitFor();
  await page.getByRole("link", { name: "查看知乎来源" }).waitFor();
  await page.locator("summary").filter({ hasText: "高密度堆料主板" }).click();
  if (process.env.ZB_STEP4_SCREENSHOT) await page.screenshot({ path: process.env.ZB_STEP4_SCREENSHOT, fullPage: true });

  await input("eyebrow").fill("Hand-edited launch");
  await tab(/知乎转译/).click();
  await pcb.getByRole("button", { name: "停用", exact: true }).click();
  await pcb.getByRole("button", { name: "启用", exact: true }).waitFor();
  await tab(/文案与海报/).click();
  await page.getByText("上游事实/转译/排查已更新").waitFor();
  await button("同步最新规则").click();
  await page.waitForFunction(() => document.querySelector('input[name="bullet0"]').value.includes("circuit board"));
  const synced = await currentCopy();
  assert.equal(synced.eyebrow, "Hand-edited launch");
  assert.ok(synced.userEditedFields.includes("eyebrow"));
  assert.notEqual(synced.syncedFingerprint, assembled.syncedFingerprint);
  assert.notEqual(synced.bullets[0], assembled.bullets[0]);
  assert.equal(synced.bulletTraces[0].insightTerm, undefined);
  assert.equal(synced.disclaimer, disclaimer);
  page.once("dialog", (dialog) => dialog.accept());
  await button("同步上游并重生成").click();
  await page.waitForFunction(() => document.querySelector('input[name="eyebrow"]').value.includes("Smart Ring"));

  for (const claim of ["medical-grade performance", "medical‑grade performance", "72-hour battery life", "8-layer PCB", "3.2 g titanium body", "#1 ring"]) {
    await input("bullet0").fill(claim);
    await page.locator("[data-product-guard-alert]").waitFor();
    assert.ok(await input("bullet0").evaluate((el) => el === document.activeElement));
    await button("一键换回安全表达").click();
    await okGuard();
    assert.notEqual(await input("bullet0").inputValue(), claim);
  }
  await input("headline").fill("My manual headline");
  await input("cta").fill("See the design");
  await button("保存并重绘海报").click();
  await page.getByText("已保存文案并重绘海报").waitFor();
  await button("AI 一键润色").click();
  await page.getByText(/已检查文案/).waitFor({ timeout: 12000 });
  assert.equal((await currentCopy()).headline, "My manual headline");
  assert.equal((await currentCopy()).disclaimer, disclaimer);
  await okGuard();

  const unsafe = await page.evaluate(async () => {
    const { assembleProductCopy } = await import("/src/product/generator.ts");
    const { scanProductCopyGuard } = await import("/src/product/relapseGuard.ts");
    const { store } = await import("/src/mock/store.ts");
    const p = store.get("pulsering-x1");
    store.updateProductCopy(p.id, assembleProductCopy(p));
    return { expectedHeadline: p.productCopy.headline, warnings: scanProductCopyGuard(p) };
  });
  assert.deepEqual(unsafe.warnings, []);
  await page.reload();
  await studio();
  await button("AI 一键润色").click();
  await page.getByText(/守门器拦截了/).waitFor({ timeout: 12000 });
  assert.equal((await currentCopy()).headline, unsafe.expectedHeadline);
  assert.equal((await currentCopy()).cta, "Discover PulseRing");
  assert.equal((await currentCopy()).disclaimer, disclaimer);

  const imageBytes = Buffer.from(await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 600;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ed32aa";
    context.fillRect(100, 50, 1000, 500);
    return canvas.toDataURL("image/png").split(",")[1];
  }), "base64");
  await page.locator("#product-image-file").setInputFiles({ name: "product.png", mimeType: "image/png", buffer: imageBytes });
  await button("移除产品图").waitFor();
  const uploaded = await currentCopy();
  assert.match(uploaded.productImageDataUrl, /^data:image\/(?:webp|png);base64,/);
  const variants = await page.evaluate(async ({ copy, disclaimer }) => {
    const { buildProductPosterSvg, productPosterLayouts, productPosterRatios, productPosterThemes } = await import("/src/product/posterPro.ts");
    const image = new Image();
    image.src = copy.productImageDataUrl;
    await image.decode();
    if (image.naturalWidth !== 900 || image.naturalHeight !== 450) throw new Error("Incorrect upload resize");
    const dims = { portrait: [720, 900], square: [800, 800], landscape: [960, 540] };
    const issues = [];
    let count = 0;
    const fixtures = [
      { ...copy, headline: "Precision Wellness, Engineered on a 6-Layer PCB.", disclaimer },
      { ...copy, headline: ("Mixed 中英文 & WIDE." + "A".repeat(55) + " ").repeat(9), bullets: copy.bullets.map((bullet) => (bullet + " 测试 ").repeat(18)),
        disclaimer: (disclaimer + " 適用条件を確認してください。 ").repeat(21).trim() },
    ];
    for (const [posterRatio] of productPosterRatios) for (const [posterTheme] of productPosterThemes) for (const [posterLayout] of productPosterLayouts) {
      count++;
      for (const fixture of fixtures) {
        const svgMarkup = buildProductPosterSvg({ ...fixture, posterRatio, posterTheme, posterLayout }, "validation");
        const parsed = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
        const [w, h] = dims[posterRatio];
        const issue = (detail) => issues.push([posterRatio, posterTheme, posterLayout, detail]);
        if (parsed.querySelector("parsererror") || parsed.documentElement.getAttribute("width") !== String(w) ||
          parsed.documentElement.getAttribute("height") !== String(h)) issue("invalid SVG or dimensions");
        if (parsed.querySelector("image")?.getAttribute("href") !== copy.productImageDataUrl) issue("missing uploaded image");
        const svg = document.body.appendChild(document.importNode(parsed.documentElement, true));
        const texts = [...svg.querySelectorAll("text")];
        const compact = (text) => text.replace(/\s/g, "");
        if (!compact(texts.map((el) => el.textContent).join("")).endsWith(compact(fixture.disclaimer))) issue("disclaimer truncated");
        const boxes = texts.map((text) => text.getBBox());
        boxes.forEach((a, index) => {
          if (a.x < 0 || a.y < 0 || a.x + a.width > w || a.y + a.height > h) issue("text outside canvas");
          if (boxes.slice(0, index).some((b) => Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1 &&
              Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1)) issue("overlapping text");
        });
        svg.remove();
      }
    }
    return { count, issues };
  }, { copy: uploaded, disclaimer });
  assert.equal(variants.count, 27);
  assert.deepEqual(variants.issues, []);

  for (const [label, w, h] of [["4:5 竖版", 1440, 1800], ["1:1 方图", 1600, 1600], ["16:9 横版", 1920, 1080]]) {
    await button(label).click();
    await confirm(label);
    const pending = page.waitForEvent("download");
    await button("下载 PNG").click();
    const download = await pending;
    const png = readFileSync(await download.path());
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [w, h]);
    const imagePainted = await page.evaluate(async (data) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 80;
      canvas.height = 80;
      const context = canvas.getContext("2d");
      context.drawImage(img, 0, 0, 80, 80);
      const rgba = context.getImageData(0, 0, 80, 80).data;
      return rgba.some((value, i) => i % 4 === 0 && value > 222 && rgba[i+1] < 75 && rgba[i+2] > 140);
    }, png.toString("base64"));
    assert.equal(imagePainted, true, "embedded product image rasterized");
  }
  await button("深空灰").click();
  await confirm("深空灰");
  await button("参数卡片").click();
  await confirm("参数卡片");
  const pendingSvg = page.waitForEvent("download");
  await button("下载 SVG").click();
  const svgDownload = await pendingSvg;
  assert.match(readFileSync(await svgDownload.path(), "utf8"), /preserveAspectRatio="xMidYMid meet"/);
  await button("导出交付包").click();
  await button("多尺寸高清海报").click();
  await page.locator("#export-poster-svg image").waitFor();
  assert.equal(await page.locator("#export-poster-svg svg").getAttribute("width"), "960");
  await page.keyboard.press("Escape");
  await button("移除产品图").click();
  await page.getByRole("button", { name: "上传产品图", exact: true }).waitFor();
  assert.equal(await page.locator("#live-poster-canvas image").count(), 0);

  await page.locator("[data-theme-toggle]").click();
  assert.equal(await page.locator("html.dark").count(), 1);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.goto(origin + "/#/workbench/heir-ep01/content");
  await page.getByRole("button", { name: "导出交付包" }).waitFor();
  assert.equal(await page.locator("[data-product-studio]").count(), 0);
  const firstCue = page.locator('form[hx-post*="/drama/"]:has(input[name="timecode"])').first();
  const english = firstCue.locator('input[name="en"]');
  await english.fill("This deliberately long subtitle exceeds the reading speed limit for this cue.");
  await firstCue.getByRole("button", { name: "保存" }).click();
  await firstCue.getByText(/字\/秒 · 偏长/).waitFor();
  await button("导出交付包").click();
  assert.match(await page.locator("#export-preview").innerText(), /-->.*\n/);
  assert.deepEqual(errors, []);

  const { store } = await vite.ssrLoadModule("/src/mock/store.ts");
  const { assembleProductCopy } = await vite.ssrLoadModule("/src/product/generator.ts");
  const { scanProductCopyGuard } = await vite.ssrLoadModule("/src/product/relapseGuard.ts");
  const { scanProductCompliance } = await vite.ssrLoadModule("/src/product/compliance.ts");
  const { extractProductInsightCandidates } = await vite.ssrLoadModule("/src/product/insights.ts");
  const p = store.get("pulsering-x1");
  const weight = p.facts.find((fact) => fact.label === "机身重量冲突");
  const apple = p.facts.find((fact) => fact.label.includes("Apple Health"));
  store.decideProductFact(p.id, weight.id, "custom", "3.5 g");
  store.decideProductFact(p.id, apple.id, "omit", "");
  const custom = assembleProductCopy(p);
  assert.match(clean(custom), /3\.5 g/);
  assert.doesNotMatch(clean(custom), /Apple Health|3\.6 g/);
  p.insights[0].localized = "Industry-leading 8-layer PCB";
  const guarded = assembleProductCopy(p);
  assert.doesNotMatch(clean(guarded), /industry-leading|8-layer/i);
  assert.match(clean(guarded), /6-layer circuit board/i);
  assert.equal(scanProductCopyGuard({ ...p, productCopy: guarded }).length, 0);

  for (const [name, market, fixture] of [
    ["GlowDrop 胜肽精华", "US", "product_us_glowdrop_serum.md"],
    ["BrewCore S2 咖啡机", "EU", "product_eu_brewcore_s2.txt"],
    ["AeroBuds Pro 运动耳机", "JP", "product_jp_aerobuds_pro.md"],
    ["LoopDesk 桌面支架", "US", ""],
  ]) {
    const source = fixture ? readFileSync(new URL("../../../sample_inputs/" + fixture, import.meta.url), "utf8")
      : "## Specifications\n- Material: Recycled aluminum\n- Mount: Adjustable desk clamp\n- Finish: Matte black";
    const project = store.createProject(name, "product", market, source);
    store.confirmAllFacts(project.id);
    project.insights = extractProductInsightCandidates(project).map((item, i) => ({ ...item, id: String(i), enabled: true }));
    const findings = scanProductCompliance(project);
    for (const finding of findings.adLaw) store.resolveAdLaw(project.id, finding.id, finding.options[0].id);
    for (const finding of findings.cultural) store.resolveCultural(project.id, finding.id, finding.options[0].id);
    const copy = assembleProductCopy(project);
    assert.doesNotMatch(clean(copy), /\p{Script=Han}|ready for fine-tuning/u, name);
    assert.equal(copy.bulletTraces.length, 3);
    assert.equal(scanProductCopyGuard({ ...project, productCopy: copy }).length, 0, name);
    if (market === "JP") {
      assert.equal(copy.headline, "Three product highlights");
      assert.match(copy.cta, /Please explore.*convenience/);
    }
    if (market === "EU") assert.match(clean(copy), /363 g/);
  }

  console.log("M3: real editor flow, provenance, sync, manual and AI guard, 27 SVG variants, upload, 2x PNG, export modal, mobile/dark, samples, and drama regression passed");
} finally {
  await browser?.close();
  await vite.close();
}
