import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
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
  "print(json.dumps([dict(id=str(i), name=p.name, type=s.kind.upper(), size=str(p.stat().st_size), status=s.status, content=s.text) for i, (p,s) in enumerate(sources)]))",
].join("\n")], { cwd: root, encoding: "utf-8", env: { ...process.env, PYTHONPATH: serverDir } });
assert.equal(parsed.status, 0, parsed.error?.message || parsed.stderr);
const sources = JSON.parse(parsed.stdout);
assert.equal(sources.length, 5);
assert.equal(sources.find((file) => file.type === "PDF").status, "parsed");
assert.equal(sources.find((file) => file.type === "DOCX").status, "parsed");

const vite = await createServer({ root: web, configFile: false, server: { middlewareMode: true, watch: null } });
try {
  const { extractProductFacts, isFactPending } = await vite.ssrLoadModule("/src/product/facts.ts");
  const facts = extractProductFacts(sources);
  const conflicts = facts.filter((fact) => fact.kind === "conflict");
  assert.equal(conflicts.length, 2, JSON.stringify(conflicts));
  const weight = conflicts.find((fact) => fact.label === "机身重量冲突");
  assert.equal(weight.selectedOption, null);
  assert.match(weight.options.find((option) => option.recommended).value, /3\.6 g/);
  assert.match(weight.options.find((option) => option.recommended).source, /\.csv$/);
  assert.ok(weight.options.some((option) => /3\.2 g/.test(option.value) && /\.md$/.test(option.source)));
  const plan = conflicts.find((fact) => fact.label.includes("Apple Health 双向同步"));
  assert.equal(plan.selectedOption, null);
  assert.match(plan.options[0].value, /仅支持单向数据导出/);
  assert.equal(plan.options[1].value, "");

  const isolated = facts.filter((fact) => fact.kind === "unverified_claim");
  for (const text of ["全天续航", "行业领先能效", "医疗级睡眠监测", "已获 FDA 认证", "开箱即用"]) {
    assert.ok(isolated.some((fact) => fact.value === text && fact.source.endsWith(".docx") && fact.why && !isFactPending(fact)), text);
  }
  assert.ok(!facts.some((fact) => fact.kind === "fact" && /行业领先能效|医疗级睡眠监测/.test(fact.value)));
  assert.ok(!facts.some((fact) => /电池续航/.test(fact.label) && /5–7 天/.test(fact.value)));
  assert.deepEqual(extractProductFacts(sources).map((fact) => fact.id), facts.map((fact) => fact.id));

  const newSource = (id, name, type, content) => ({ id, name, size: "1 KB", type, content, status: "parsed" });
  const equivalent = extractProductFacts([
    newSource("a", "技术说明.md", "MD", "## 参数\n- 续航：1 天\n- 重量：0.0036 kg\n- 宽度：0.68 cm"),
    newSource("b", "规格表.csv", "CSV", '项目,参数,备注\n续航,24 小时,"同工况, 实测"\n重量,3.6 g,已实测\n外形尺寸,宽 6.8 mm × 厚 2.0 mm,'),
  ]);
  assert.equal(equivalent.filter((fact) => fact.kind === "conflict").length, 0);
  assert.ok(equivalent.some((fact) => fact.label === "宽度"));
  assert.ok(equivalent.some((fact) => fact.label === "厚度"));

  const { store } = await vite.ssrLoadModule("/src/mock/store.ts");
  const { dispatchHx } = await vite.ssrLoadModule("/src/mock/router.ts");
  const demo = store.get("pulsering-x1");
  assert.equal(demo.sources.length, 5);
  const certification = demo.sources.find((source) => source.id === "s5");
  assert.equal(certification.status, "parsed");
  assert.match(certification.content, /FCC.*预扫已通过[\s\S]*未获得 FDA 认证/);
  assert.equal(demo.facts.filter(isFactPending).length, 2);
  assert.equal(demo.facts.filter((fact) => fact.status === "confirmed").length, 5);
  assert.equal(demo.facts.filter((fact) => fact.kind === "unverified_claim").length, 2);
  assert.equal(store.isStepUnlocked(demo, "insights"), false);

  const withScan = sources.map((source) => source.type === "PDF"
    ? { ...source, status: "unsupported", content: "", note: "扫描件" } : source);
  const p = store.createProject("PulseRing M1", "product", "US", "", withScan);
  const base = "/hx/workbench/" + p.id;
  const post = (path, params = {}) => dispatchHx("POST", base + path, new URLSearchParams(params));
  const initial = p.facts.find((fact) => fact.kind === "conflict" && fact.label === "机身重量冲突");
  const openBefore = store.openCount(p);
  assert.match(post("/facts/" + initial.id + "/decide", { optionId: "invalid" }).toast, /未保存/);
  assert.equal(initial.selectedOption, null);
  assert.match(post("/facts/" + initial.id + "/decide", { optionId: initial.options[0].id }).toast, /已保存/);
  assert.equal(store.openCount(p), openBefore - 1);
  post("/facts/" + initial.id + "/decide", { optionId: "custom", customValue: "3.5 g" });
  post("/facts/confirm-all");
  assert.equal(initial.value, "3.5 g");
  assert.equal(p.facts.filter(isFactPending).length, 1);
  const unreadable = p.sources.find((source) => source.type === "PDF");
  post("/sources/" + unreadable.id + "/paste", { text: "预扫状态：测试进行中" });
  assert.equal(unreadable.status, "parsed");
  assert.equal(p.facts.find((fact) => fact.id === initial.id).customValue, "3.5 g");
  assert.ok(p.facts.some((fact) => fact.label === "预扫状态" && fact.source === unreadable.name));
  assert.ok(store.getAdLawFindings(p).some((finding) => finding.excerpt === "开箱即用" && finding.severity === "blocker"));

  store.appendSources(p.id, [{ name: "新增工程笔记.md", size: "1 KB", type: "MD", content: "颜色：磨砂钛灰", status: "parsed" }]);
  assert.equal(p.facts.find((fact) => fact.id === initial.id).customValue, "3.5 g");
  assert.ok(p.facts.some((fact) => fact.label === "颜色" && fact.source === "新增工程笔记.md"));

  const drama = store.get("heir-ep01");
  assert.equal(store.isStepUnlocked(drama, "content"), true);
  assert.ok(drama.dramaCues.length > 0);
  assert.match(dispatchHx("GET", "/hx/workbench/" + drama.id + "/materials", new URLSearchParams()).html, /原始素材/);
  const newDrama = store.createProject("短剧回归", "drama", "US", "管家：三年之期已到，恭迎大小姐回府！");
  assert.equal(newDrama.dramaCues[0].speaker, "管家");
  assert.ok(newDrama.facts.every((fact) => fact.kind === undefined));
  const legacyProduct = {
    ...demo,
    sources: demo.sources.slice(0, 1).map(({ id, name, size, type }) => ({ id, name, size, type })),
    facts: [{ id: "f1", label: "旧事实", value: "旧值", source: "示例", status: "confirmed" }],
  };
  const legacyPdf = { ...demo, sources: demo.sources.map((source) => source.id === "s5"
    ? { ...source, status: "unsupported", note: "此示例模拟扫描件，请粘贴文字补录", content: "" } : source) };
  globalThis.localStorage = { getItem: () => JSON.stringify([legacyProduct, drama, newDrama]) };
  try {
    const migrated = new store.constructor();
    assert.equal(migrated.get(demo.id).sources.length, 5);
    assert.equal(migrated.get(demo.id).facts.filter(isFactPending).length, 2);
    globalThis.localStorage.getItem = () => JSON.stringify([legacyPdf]);
    const migratedPdf = new store.constructor().get(demo.id).sources.find((source) => source.id === "s5");
    assert.deepEqual(migratedPdf, { ...certification, note: undefined });
    assert.deepEqual(migrated.get(drama.id), drama);
    assert.deepEqual(migrated.get(newDrama.id), JSON.parse(JSON.stringify(newDrama)));
  } finally {
    delete globalThis.localStorage;
  }
  console.log("M1: five real files, conflicts, claim isolation, decisions, recovery, legacy storage and drama regression passed");
} finally {
  await vite.close();
}
