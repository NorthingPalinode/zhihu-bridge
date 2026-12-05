import { CULTURAL_DIMS, type AdLawFinding, type CulturalFinding, type FactItem, type ProjectData } from "../mock/store";
import { PRODUCT_MARKET_FRAMEWORK, scanProductCompliance } from "./compliance";
import { confirmedProductFacts } from "./evidence";
import { isFactPending } from "./facts";
import { scanProductCopyGuard } from "./relapseGuard";
import { KIND_LABEL } from "./reconcile";
import { reconcileProject } from "./reconcileView";

export const unresolvedProductRisk = "阻断发布 · 未解除";

export function readProductExportReview(p: ProjectData) {
  const { adLaw, cultural } = scanProductCompliance(p);
  return {
    adLaw,
    cultural,
    blockers: [...adLaw, ...cultural].filter((finding) => finding.severity === "blocker" && !finding.selectedOption),
    pendingFacts: p.facts.filter(isFactPending),
    warnings: scanProductCopyGuard(p),
  };
}

export function productRiskLines(p: ProjectData, blockers = readProductExportReview(p).blockers): string[] {
  if (!blockers.length) return [];
  return ["", "> 🔴 **阻断发布 · " + blockers.length + " 项未解除**",
    ...blockers.map((finding) => "> - " + markdownLine(finding.title))];
}

export function markdownLine(value: string) {
  return value.replace(/\s+/g, " ").trim().replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function markdownRow(...cells: string[]) {
  return "| " + cells.map((cell) => markdownLine(cell).replaceAll("\\", "\\\\").replaceAll("|", "\\|")).join(" | ") + " |";
}

export function factDecision(fact: FactItem) {
  if (isFactPending(fact)) {
    const options = fact.options?.map((item) => (item.value || item.label) + "（" + item.source + "）");
    return "[待确认] " + (options?.length ? options.join(" / ") : fact.value);
  }
  return fact.value || fact.options?.find((item) => item.id === fact.selectedOption)?.label || "已选择省略";
}

export function chosenTreatment(finding: AdLawFinding | CulturalFinding) {
  return finding.options.find((option) => option.id === finding.selectedOption);
}

/** AI key visuals: disclose them and list the text the model drew, which a person still has to check. */
function aiPosterLines(p: ProjectData): string[] {
  const posters = Object.entries(p.productCopy?.aiPosters ?? {});
  if (!posters.length) return [];
  return [
    "",
    "## AI 生成主视觉",
    "海报主视觉由火山引擎 Seedream 生成（已关闭可见水印），图中文字由模型绘制。发布前请逐字核对，并按投放平台规则标注 AI 生成内容。",
    "| 画幅 | 模板 | 模型 | 生成时间 | 要求绘制的文字 |",
    "| --- | --- | --- | --- | --- |",
    ...posters.map(([ratio, record]) => markdownRow(ratio, record?.template ?? "", record?.model ?? "",
      record?.createdAt?.slice(0, 16).replace("T", " ") ?? "", (record?.texts ?? []).join(" / "))),
  ];
}

/** 推广初稿 × 官方原件逐句对账结果（只在有待审初稿时出现） */
function reconcileSection(p: ProjectData): string[] {
  const result = reconcileProject(p)?.base;
  if (!result) return [];
  const lines = [
    "### 推广初稿 × 官方原件 · 逐句对账",
    `上线前风险 ${result.score} / 100 → 全部按官方改后 ${result.scoreAfter} / 100（规则判定，未调用模型）`,
    "",
  ];
  if (!result.findings.length) return [...lines, "初稿每一句都有官方依据，未发现问题。", ""];
  const severity = ["market", "numeric", "prohibition", "comparative", "absolute"];
  const ordered = [...result.findings].sort((a, b) => severity.indexOf(a.kind) - severity.indexOf(b.kind));
  for (const f of ordered) {
    lines.push(`- [${KIND_LABEL[f.kind]}] “${markdownLine(f.hit)}”`);
    if (f.officialQuote) lines.push(`  - ${f.officialEcho ? "官方中文原文同样这样写（国内可用，海外照搬违法）" : "官方原文"} · ${markdownLine(f.officialQuote.replace(/^[•·#\s-]+/, ""))}（${markdownLine(f.officialSource ?? "")}）`);
    lines.push(`  - 原因 · ${markdownLine(f.why)}`);
    lines.push(`  - 合规改法 · ${markdownLine(f.fix)}`);
  }
  return [...lines, ""];
}

export function productComplianceReport(p: ProjectData, review = readProductExportReview(p)): string {
  const { adLaw, cultural, blockers, pendingFacts, warnings } = review;
  const describe = (finding: AdLawFinding | CulturalFinding) => {
    const choice = chosenTreatment(finding);
    const context = "clause" in finding ? finding.clause : finding.dimension;
    const status = choice ? "已选 · " + markdownLine(choice.preview || choice.label)
      : finding.severity === "blocker" ? "🔴 **" + unresolvedProductRisk + "**" : "待处理";
    return "- [" + markdownLine(context) + "] " + markdownLine(finding.title) + " · " + status +
      "\n  - 来源与命中原文 · " + markdownLine(finding.location) + " · “" + markdownLine(finding.excerpt) + "”" +
      "\n  - 排查依据 · " + markdownLine(finding.reason);
  };
  const checkedFacts = confirmedProductFacts(p).filter((fact) => fact.kind !== "conflict");
  const facts = [...checkedFacts, ...p.facts.filter((fact) => fact.kind === "conflict"),
    ...pendingFacts.filter((fact) => fact.kind !== "conflict")];
  const claims = p.facts.filter((fact) => fact.kind === "unverified_claim");

  return [
    "# 合规与礼节体检报告 · " + markdownLine(p.name),
    "",
    "## 项目与法规框架",
    "适用市场 · " + p.market + " · " + PRODUCT_MARKET_FRAMEWORK[p.market],
    "渠道 · " + markdownLine(p.channel) + "　语气 · " + markdownLine(p.tone),
    ...productRiskLines(p, blockers),
    "",
    "## Step 1 · 事实核验与冲突拍板",
    "| 事实或冲突 | 当前记录 | 来源 |",
    "| --- | --- | --- |",
    ...facts.map((fact) => markdownRow(fact.label, factDecision(fact), fact.source)),
    ...(!facts.length ? [markdownRow("暂无事实记录", "—", "—")] : []),
    "",
    "### 隔离的无依据营销宣称",
    ...claims.map((fact) => "- “" + markdownLine(fact.value) + "” · " + markdownLine([fact.source, fact.why].filter(Boolean).join(" · "))),
    ...(!claims.length ? ["暂无隔离记录。"] : []),
    "",
    ...reconcileSection(p),
    "## Step 3 · 当地广告法与数值守门 (" + adLaw.length + ")",
    ...(adLaw.length ? adLaw.map(describe) : ["当前规则未命中。"]),
    "",
    "## Step 3 · 五维礼节与度量衡适配",
    ...CULTURAL_DIMS.flatMap((dimension) => {
      const findings = cultural.filter((finding) => finding.dimension === dimension);
      return ["", "### " + dimension, ...(findings.length ? findings.map(describe) : ["当前规则未命中。"])];
    }),
    "",
    "## Step 4 · 实时风控守门终检",
    ...(!p.productCopy ? ["暂无文案可检查。"] : warnings.length ? [
      "🔴 **" + warnings.length + " 条残留告警**",
      ...warnings.map((warning) => "- " + warning.fieldKey + " · “" + markdownLine(warning.excerpt) +
        "” · " + markdownLine(warning.reason) + " · 建议改写为 " + markdownLine(warning.safeReplacement)),
    ] : ["当前文案 0 告警。"]),
    ...(p.productCopy?.disclaimer ? ["", "## 免责脚注", markdownLine(p.productCopy.disclaimer)] : []),
    ...aiPosterLines(p),
  ].join("\n");
}
