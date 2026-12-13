import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const web = fileURLToPath(new URL("../", import.meta.url));
const root = fileURLToPath(new URL("../../../", import.meta.url));
const serverDir = fileURLToPath(new URL("../../server/", import.meta.url));
const defaultVenvRel = process.platform === "win32" ? "../../.venv-win/Scripts/python.exe" : "../../.venv/bin/python";
const python = process.env.ZB_PYTHON || fileURLToPath(new URL(defaultVenvRel, import.meta.url));

const parsed = spawnSync(python, ["-X", "utf8", "-c", [
  "import json",
  "from pathlib import Path",
  "from bridge.workbench.sources import parse_source",
  "root = Path('product_materials/PulseRing_X1')",
  "files = sorted(p for p in root.iterdir() if p.name != 'README.md' and p.is_file())",
  "sources = [(p, parse_source(p.name, p.read_bytes())) for p in files]",
  "print(json.dumps([dict(name=p.name, type=s.kind.upper(), size=str(p.stat().st_size), status=s.status, content=s.text) for p,s in sources]))",
].join("\n")], { cwd: root, encoding: "utf8", env: { ...process.env, PYTHONPATH: serverDir } });
assert.equal(parsed.status, 0, parsed.error?.message || parsed.stderr);
const pulseFiles = JSON.parse(parsed.stdout);
assert.equal(pulseFiles.length, 5);
assert.ok(pulseFiles.every((source) => source.status === "parsed"));

const isolateBackend = (route) => route.fulfill({ status: 503, json: { ok: false, detail: "e2e 不连接本机后端" } });

const cases = [
  ["PulseRing X1 智能戒指", "US", "hardware", pulseFiles, /堆料|协议|功耗/],
  ["GlowDrop 胜肽精华", "US", "skincare", "product_us_glowdrop_serum.md", /胜肽|玻尿酸|提亮/],
  ["BrewCore S2 咖啡机", "EU", "appliance", "product_eu_brewcore_s2.txt", /20 Bar|油脂|便携/],
  ["AeroBuds Pro 运动耳机", "JP", "hardware", "product_jp_aerobuds_pro.md", /骨传导|防护|离线存储/],
];

const vite = await createServer({ root: web, server: { host: "127.0.0.1", port: 0, watch: null } });
let browser;
try {
  await vite.listen();
  const port = vite.httpServer.address().port;
  const url = "http://127.0.0.1:" + port;
  const { store } = await vite.ssrLoadModule("/src/mock/store.ts");
  const { dispatchHx } = await vite.ssrLoadModule("/src/mock/router.ts");
  const { detectProductCategory, scanProductCompliance } = await vite.ssrLoadModule("/src/product/compliance.ts");
  const { extractProductInsightCandidates, refreshProductInsights } = await vite.ssrLoadModule("/src/product/insights.ts");

  const demo = store.get("pulsering-x1");
  assert.deepEqual(demo.insights.map((i) => i.term), ["高密度堆料主板", "极限压榨功耗", "底层协议调试"]);
  assert.deepEqual(demo.insights.map((i) => i.sourceMode), ["seed", "seed", "ai_inferred"]);

  const projects = cases.map(([name, market, category, fixture, term]) => {
    const sources = typeof fixture === "string" ? [{
      name: fixture, size: "1 KB", type: fixture.split(".").at(-1).toUpperCase(), status: "parsed",
      content: readFileSync(new URL("../../../sample_inputs/" + fixture, import.meta.url), "utf8"),
    }] : fixture;
    const p = store.createProject(name, "product", market, "", sources);
    store.confirmAllFacts(p.id);
    for (const fact of p.facts.filter((fact) => fact.kind === "conflict")) {
      store.decideProductFact(p.id, fact.id, fact.options.find((option) => option.recommended).id, "");
    }
    assert.equal(detectProductCategory(p), category, name);
    const candidates = extractProductInsightCandidates(p);
    assert.ok(candidates.length >= 3 && candidates.length <= 5, name);
    assert.match(candidates.map((i) => i.term).join("|"), term);
    return p;
  });
  const [pulse, glow, brew, aero] = projects;
  const categoryCheck = (p) => scanProductCompliance(p);

  const pulseFindings = categoryCheck(pulse);
  const medical = pulseFindings.adLaw.find((f) => f.clause.includes("FDA General Wellness"));
  assert.match(medical.options[0].preview, /wellness insights for sleep & HRV/);
  assert.match(medical.injectDisclaimer, /Not a medical device/);
  assert.doesNotMatch(JSON.stringify(pulseFindings), /skin texture|skincare routine/i);

  const glowFindings = categoryCheck(glow);
  assert.ok(glowFindings.adLaw.some((f) => f.options.some((o) => /skin|serum/.test(o.preview))));
  assert.ok(glowFindings.cultural.some((f) => f.dimension === "价值观与 DEI" && /radiant/.test(f.options[0].preview)));
  assert.ok(!glowFindings.adLaw.some((f) => f.injectDisclaimer || /HRV/.test(JSON.stringify(f.options))));
  assert.ok(glowFindings.adLaw.some((f) => f.category === "numeric_guard" && /3\s*天/.test(f.title)));

  const brewFindings = categoryCheck(brew);
  assert.ok(brewFindings.adLaw.some((f) => /100% Eco-friendly/i.test(f.excerpt) && /2024\/825/.test(f.clause)));
  assert.ok(brewFindings.adLaw.some((f) => /30 天/.test(f.reason) && /6a/.test(f.clause)));
  assert.ok(brewFindings.cultural.some((f) => /0\.8 lbs/.test(f.excerpt) && /363 g/.test(f.options[0].preview)));
  assert.ok(!brewFindings.adLaw.some((f) => /skincare|HRV/i.test(JSON.stringify(f.options))));

  const aeroFindings = categoryCheck(aero);
  assert.ok(aeroFindings.adLaw.some((f) => /景品表示法.*第 5 条/.test(f.clause)));
  assert.ok(aeroFindings.adLaw.some((f) => /薬機法|药机法/.test(f.clause)));
  assert.ok(aeroFindings.cultural.some((f) => f.dimension === "符号数字色彩" && /Three/.test(f.options[0].preview)));
  assert.ok(aeroFindings.cultural.some((f) => f.dimension === "幽默与语境"));
  const gcc = store.createProject("GCC Launch", "product", "GCC", "广告初稿：香槟配猪肉，模特穿比基尼。");
  assert.ok(categoryCheck(gcc).cultural.some((f) => f.dimension === "宗教与节庆" && f.severity === "blocker"));

  const englishFlags = [
    "all-day battery", "industry-leading", "medical-grade", "FDA-approved", "best-in-class",
    "stacking premium materials", "waterproof", "guaranteed", "out of the box",
  ];
  const fixtureCheck = store.createProject("Fixture audit", "product", "US", "");
  store.updateProductCopy(fixtureCheck.id, { bullets: englishFlags });
  for (const word of englishFlags) {
    assert.ok(categoryCheck(fixtureCheck).adLaw.some((finding) => finding.excerpt === word), word);
  }

  const marketingDraft = store.createProject("Tracker", "product", "US", "", [{
    name: "营销初稿.md", type: "MD", size: "1 KB", status: "parsed", content: "## 营销初稿\n- 续航：72 小时",
  }]);
  store.confirmAllFacts(marketingDraft.id);
  assert.ok(categoryCheck(marketingDraft).adLaw.some((finding) => finding.category === "numeric_guard" && /72\s*小时/.test(finding.title)));

  store.appendSources(pulse.id, [{
    name: "投放初稿.txt", type: "TXT", size: "1 KB", status: "parsed",
    content: "72 小时全天续航，8 层主板，防水深度 50 m。\n非医疗级；未获 FDA 认证；not an FDA-approved device.",
  }]);
  store.updateProductCopy(pulse.id, { headline: "72-hour battery life", bullets: ["8-layer PCB", "3.6 g titanium body", "Water resistance rated at 5 ATM"] });
  const check = categoryCheck(pulse);
  const numbers = check.adLaw.filter((f) => f.category === "numeric_guard");
  for (const [original, evidence] of [
    [/72-hour/, /实测中/], [/72\s*小时/, /实测中/], [/8 层/, /6 层/], [/8-layer/, /6 层/],
  ]) {
    assert.ok(numbers.some((f) => original.test(f.title) && evidence.test(f.factHint)), JSON.stringify(numbers));
  }
  assert.ok(!check.adLaw.some((f) => /^(?:非医疗级|未获|not an FDA)/.test(f.excerpt)));
  assert.ok(check.cultural.some((f) => /3\.6 g.*0\.13 oz/.test(f.options[0].preview)));
  assert.ok(check.cultural.some((f) => /5 ATM.*164 ft pressure equivalent/.test(f.options[0].preview)));
  assert.ok(check.cultural.some((f) => /50 m.*164 ft/.test(f.options[0].preview)));

  store.resolveAdLaw(pulse.id, medical.id, medical.options[0].id);
  assert.match(pulse.productCopy.disclaimer, /Not a medical device/);
  assert.match(store.buildPrimaryExport(pulse).content, /Disclaimer[\s\S]*Not a medical device/);
  const badHeadline = numbers.find((f) => f.targetField === "headline" && /72-hour/.test(f.title));
  store.resolveAdLaw(pulse.id, badHeadline.id, badHeadline.options[0].id);
  assert.match(pulse.productCopy.headline, /Runtime testing in progress/);
  store.rescanProject(pulse.id);
  assert.equal(store.getAdLawFindings(pulse).find((f) => f.id === badHeadline.id)?.selectedOption, badHeadline.options[0].id);
  store.updateSettings(pulse.id, "JP");
  store.rescanProject(pulse.id);
  assert.ok(store.getAdLawFindings(pulse).every((f) => f.market === "JP"));
  store.updateSettings(pulse.id, "US");
  store.rescanProject(pulse.id);
  assert.equal(store.getAdLawFindings(pulse).find((f) => f.id === medical.id)?.selectedOption, medical.options[0].id);
  const weight = pulse.facts.find((fact) => fact.label === "机身重量冲突");
  store.decideProductFact(pulse.id, weight.id, "custom", "3.5 g");
  assert.ok(store.getAdLawFindings(pulse).some((f) => f.category === "numeric_guard" && /3\.6 g/.test(f.title) && /3\.5 g/.test(f.factHint)));

  const unknown = store.createProject("TrailFold 折叠推车", "product", "US",
    "## 规格\n- 承重：80 kg\n- 收纳方式：折叠后可站立\n- 轮组：可拆洗静音轮\n- 布料：防泼水帆布");
  store.confirmAllFacts(unknown.id);
  assert.ok(extractProductInsightCandidates(unknown).filter((item) => /承重|收纳|轮组|布料/.test(item.term)).length >= 3);

  const drama = store.get("heir-ep01");
  const oldDrama = structuredClone(drama);
  assert.match(dispatchHx("GET", "/hx/workbench/" + drama.id + "/content", new URLSearchParams()).html, /SRT|字幕/);
  assert.doesNotMatch(dispatchHx("GET", "/hx/workbench/" + drama.id + "/review", new URLSearchParams()).html, /广告法与数值待处理/);
  assert.deepEqual(drama.dramaCues, oldDrama.dramaCues);
  assert.deepEqual(drama.insights, oldDrama.insights);

  // Run the source attribution mapper against an HTTP fixture, exercising authentic/seed response shapes.
  const realFetch = globalThis.fetch;
  let inflight = 0;
  let peak = 0;
  let calls = 0;
  globalThis.fetch = async (path, init) => {
    assert.equal(path, "/api/zhihu-search");
    const query = JSON.parse(init.body).query;
    const i = calls++;
    peak = Math.max(peak, ++inflight);
    await new Promise((resolve) => setTimeout(resolve, 10));
    inflight--;
    const mode = ["live", "cache", "seed"][i % 3];
    const source = { live: "zhihu_open_api", cache: "zhihu_cache", seed: "zhihu_search_link" }[mode];
    const link = mode === "seed" ? "https://www.zhihu.com/search?q=" + encodeURIComponent(query)
      : "https://www.zhihu.com/question/" + (100 + i);
    return new Response(JSON.stringify({ ok: true, mode, items: [{ source, title: "Fixture · 1.2k 赞同", url: link }] }));
  };
  try {
    for (const p of projects) {
      calls = 0;
      store.addInsight(p.id, "测评术语", "review speech", "Product testing vocabulary", "人工校对");
      await refreshProductInsights(p);
      const automated = p.insights.filter((i) => i.sourceMode !== "custom");
      assert.ok(automated.length >= 3);
      assert.deepEqual(automated.slice(0, 3).map((i) => i.sourceMode), ["live", "cache", "seed"]);
      assert.ok(p.insights.some((i) => i.sourceMode === "custom" && i.term === "测评术语"));
      assert.doesNotMatch(JSON.stringify(p.insights), /\d(?:\.\d)?k?\s*赞同/i);
    }
    assert.equal(peak, 3);
  } finally {
    globalThis.fetch = realFetch;
  }

  const executablePath = [process.env.ZB_BROWSER,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/chromium",
  ].find((candidate) => candidate && existsSync(candidate));
  browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/zhihu-search", async (route) => {
    const query = route.request().postDataJSON().query;
    await route.fulfill({ json: { ok: true, mode: "seed", items: [{
      source: "zhihu_search_link", url: "https://www.zhihu.com/search?q=" + encodeURIComponent(query),
    }] } });
  });
  await page.route("**/api/local-agent/chat", (route) => route.fulfill({ json: { ok: false } }));
  // 隔离开发机上可能正在运行的 :8787 后端，避免读写真实 SQLite 项目。
  await page.route("**/api/projects**", isolateBackend);
  await page.goto(url + "/#/landing");
  const landingHeader = page.locator("[data-landing-header]");
  const sidebar = page.getByRole("complementary", { name: "工作台侧边栏" });
  const canvas = page.locator("#workspace-scroll");
  const project = (name) => sidebar.getByRole("link", { name });
  await landingHeader.waitFor();
  assert.equal(await sidebar.count(), 0);
  await page.getByRole("heading", { name: /一个工作台，两种出海任务/ }).waitFor();
  await page.getByRole("button", {name:"产品广告与海报",exact:true}).first().click();
  await page.getByRole("button", {name:"上传产品资料",exact:true}).first().waitFor();
  await page.locator("footer").getByText("产品模块", { exact: true }).waitFor();
  await landingHeader.getByRole("button", { name: "业务介绍" }).click();
  await page.waitForFunction(() => document.getElementById("landing-scenarios").getBoundingClientRect().top < 130);
  assert.equal(await landingHeader.evaluate((el) => el.getBoundingClientRect().top), 0);
  await landingHeader.locator("[data-theme-toggle]").click();
  assert.equal(await page.locator("html.dark").count(), 1);
  await landingHeader.getByRole("button", { name: "进入工作台" }).click();
  await page.getByRole("heading", { name: "工作台 · 项目总览" }).waitFor();
  assert.match(page.url(), /#\/projects$/);
  assert.equal(await page.locator("footer, [data-landing-header]").count(), 0);
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  assert.equal(await sidebar.evaluate((el) => el.getBoundingClientRect().width), 240);
  assert.equal(await canvas.evaluate((el) => el.closest("[data-workspace-shell]").clientHeight), 900);
  await sidebar.getByRole("button", { name: "折叠侧边栏" }).click();
  assert.equal(await sidebar.evaluate((el) => el.getBoundingClientRect().width), 64);
  // The PulseRing fixture is unlisted; the sidebar shows the shipped cases.
  assert.equal(await project(/PulseRing X1/).count(), 0);
  await project(/DJI Osmo Action 5 Pro/).click();
  await page.getByRole("heading", { name: /DJI Osmo Action 5 Pro/, level: 1 }).waitFor();
  assert.equal(await sidebar.evaluate((el) => el.getBoundingClientRect().width), 64);
  await sidebar.getByRole("button", { name: "展开侧边栏" }).click();
  await project(/豪门真千金归来/).click();
  await page.getByRole("heading", { name: /豪门真千金归来/, level: 1 }).waitFor();
  assert.equal(await project(/豪门真千金归来/).getAttribute("aria-current"), "page");
  await page.goBack();
  await page.getByRole("heading", { name: /DJI Osmo Action 5 Pro/, level: 1 }).waitFor();
  await page.goForward();
  await page.getByRole("heading", { name: /豪门真千金归来/, level: 1 }).waitFor();

  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.locator("[data-workspace-drawer-open]");
  await sidebar.waitFor({ state: "hidden" });
  await menu.click();
  await sidebar.waitFor();
  await page.waitForFunction(() => document.getElementById("workspace-sidebar").getBoundingClientRect().left === 0);
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  await page.waitForFunction(() => document.activeElement.getAttribute("aria-label") === "关闭项目菜单");
  await page.keyboard.press("Escape");
  await sidebar.waitFor({ state: "hidden" });
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  assert.equal(await menu.evaluate((el) => document.activeElement === el), true);
  await menu.click();
  await sidebar.locator("[data-theme-toggle]").click();
  assert.equal(await page.locator("html.dark").count(), 0);
  await project(/DJI Osmo Action 5 Pro/).click();
  await page.getByRole("heading", { name: /DJI Osmo Action 5 Pro/, level: 1 }).waitFor();
  await sidebar.waitFor({ state: "hidden" });
  await page.evaluate(() => { location.hash = "#/workbench/pulsering-x1/materials"; });
  await page.getByRole("heading", { name: /PulseRing X1/, level: 1 }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  assert.equal(await canvas.evaluate((el) => el.scrollWidth > el.clientWidth), false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("heading", { name: "核心事实与设定核验" }).waitFor();
  await page.getByRole("button", { name: /下一步.*知乎转译/ }).click();
  await page.getByRole("heading", { name: "知乎语境转译规则" }).waitFor();
  assert.equal(await page.locator("article[data-source-mode]").count(), 3);
  assert.equal(await page.locator("article[data-source-mode=seed]").count(), 2);
  const firstRule = page.locator("article[data-source-mode]").first();
  await firstRule.getByRole("button", { name: "停用", exact: true }).click();
  await firstRule.getByRole("button", { name: "启用", exact: true }).waitFor();
  await page.locator('input[name="term"]').fill("高刷屏");
  await page.locator('input[name="localized"]').fill("High-refresh display");
  await page.getByRole("button", { name: "添加规则" }).click();
  await page.locator("article[data-source-mode=custom]").waitFor();
  await page.getByRole("button", { name: "删除 高刷屏" }).click();
  await page.locator("article[data-source-mode=custom]").waitFor({ state: "detached" });
  if (process.env.ZB_STEP2_SCREENSHOT) await page.screenshot({ path: process.env.ZB_STEP2_SCREENSHOT, fullPage: true });

  await page.getByRole("button", { name: /下一步.*法规与礼节排查/ }).click();
  await page.getByText("广告法与数值待处理", { exact: true }).waitFor();
  // POST updates and a same-step GET keep a nonzero canvas position; step navigation resets it.
  const option = canvas.locator('article button[aria-pressed="false"]').last();
  const optionPath = await option.getAttribute("hx-post");
  await option.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const position = await canvas.evaluate((el) => el.scrollTop);
  assert.ok(position > 0);
  const header = page.locator("[data-workspace-header]");
  assert.equal(await header.evaluate((el) => el.getBoundingClientRect().top), 0);
  await option.click();
  await canvas.locator(`button[hx-post="${optionPath}"][aria-pressed="true"]`).waitFor();
  assert.equal(await canvas.evaluate((el) => el.scrollTop), position);
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await page.evaluate(() => window.htmx.ajax("get", "/hx/workbench/pulsering-x1/review", "#main-view"));
  assert.equal(await canvas.evaluate((el) => el.scrollTop), position);
  await page.getByRole("tab", { name: /知乎转译/ }).click();
  await page.getByRole("heading", { name: "知乎语境转译规则" }).waitFor();
  assert.equal(await canvas.evaluate((el) => el.scrollTop), 0);
  await page.getByRole("tab", { name: /法规与礼节排查/ }).click();
  await page.getByText("广告法与数值待处理", { exact: true }).waitFor();
  await canvas.evaluate((el) => { el.scrollTop = 240; });
  assert.ok(await canvas.evaluate((el) => el.scrollTop > 0));
  await project(/豪门真千金归来/).click();
  await page.getByRole("heading", { name: /豪门真千金归来/, level: 1 }).waitFor();
  assert.equal(await canvas.evaluate((el) => el.scrollTop), 0);
  await page.goBack();
  await page.getByText("广告法与数值待处理", { exact: true }).waitFor();
  assert.equal(await canvas.evaluate((el) => el.scrollTop), 0);
  await page.getByRole("button", { name: /当地礼节习俗排查/ }).click();
  await page.getByRole("button", { name: /当地礼节习俗排查/, pressed: true }).waitFor();
  await page.getByRole("button", { name: "重新扫描当前内容" }).click();
  await page.getByRole("button", { name: /当地广告法排查/ }).click();
  await page.getByRole("button", { name: /当地广告法排查/, pressed: true }).waitFor();
  const dimensions = page.getByRole("list", { name: "五维礼节状态" });
  assert.equal(await dimensions.getByRole("listitem").count(), 5);
  await canvas.evaluate((el) => { el.scrollTop = 0; });
  const strip = await dimensions.boundingBox();
  assert.ok(strip && strip.y + strip.height <= 900);
  if (process.env.ZB_STEP3_SCREENSHOT) await page.screenshot({ path: process.env.ZB_STEP3_SCREENSHOT, fullPage: true });
  await page.locator("[data-theme-toggle]").click();
  assert.equal(await page.locator("html.dark").count(), 1);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.setViewportSize({ width: 1440, height: 900 });

  const next = page.getByRole("button", { name: /下一步.*文案与海报/ });
  await next.click();
  await page.getByRole("dialog", { name: "确认带风险继续" }).getByRole("button", { name: "留在这里处理" }).click();
  await page.getByText("广告法与数值待处理", { exact: true }).waitFor();
  assert.equal(await page.getByRole("tab", { name: /文案与海报/ }).isDisabled(), true);
  await next.click();
  await page.getByRole("button", { name: "带风险继续" }).click();
  await page.getByRole("heading", { name: "英文广告与海报文案" }).waitFor();
  await page.getByRole("button", { name: "导出交付包" }).click();
  await page.getByRole("button", { name: "合规与礼节体检报告" }).click();
  await page.locator("#export-preview").getByText(/阻断发布.*未解除/).first().waitFor();

  // A fresh project completes the flow without overriding a blocker once all choices are applied.
  const clean = await browser.newPage();
  try {
    await clean.route("**/api/zhihu-search", (route) => route.fulfill({ json: { ok: true, mode: "seed", items: [] } }));
    await clean.route("**/api/local-agent/chat", (route) => route.fulfill({ json: { ok: false } }));
    await clean.route("**/api/projects**", isolateBackend);
    await clean.goto(url + "/#/workbench/pulsering-x1/materials");
    await clean.getByRole("button", { name: /下一步.*知乎转译/ }).click();
    await clean.getByRole("button", { name: /下一步.*法规与礼节排查/ }).click();
    await clean.getByText("广告法与数值待处理", { exact: true }).waitFor();
    const unresolved = clean.locator("article").filter({ hasText: "阻断发布" });
    const count = await unresolved.count();
    assert.ok(count > 0);
    for (let i = count; i > 0; i--) {
      await unresolved.first().getByRole("button").first().click();
      await clean.waitForFunction((count) => [...document.querySelectorAll("article")]
        .filter((element) => element.textContent.includes("阻断发布")).length < count, i);
    }
    await clean.getByRole("button", { name: /下一步.*文案与海报/ }).click();
    await clean.getByRole("heading", { name: "英文广告与海报文案" }).waitFor();
    assert.match(await clean.locator('input[name="disclaimer"]').inputValue(), /Not a medical device/);
  } finally {
    await clean.close();
  }

  assert.deepEqual(errors, []);
  console.log("M2: four real samples, numeric guard, market rules, truthful attribution, HTMX actions, risk override and drama regression passed");
} finally {
  await browser?.close();
  await vite.close();
}

