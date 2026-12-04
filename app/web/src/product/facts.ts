import claimRules from "../../../fixtures/workbench/claim_rules.json";
import type { FactItem, SourceFile } from "../mock/store";

const claims = claimRules.zh_claims.map((rule) => ({ ...rule, pattern: new RegExp(rule.cue, "i") }));
const negatedClaim = /(?:尚未|未曾|未获|未申请|未通过|没有|无|不具备|不属于|非|禁止|严禁|不得|不能|勿|避免)\s*(?:["“「『]|宣称|承诺|使用|通过|获得|出现|提交|申请|\s){0,8}$/;
const planCue = /计划中|计划于|开发中|后续\s*(?:通过\s*)?OTA|暂未上线|预计支持|尚未上线|量产后.*?OTA/;
const planSubject = /^(?:软件路线图[：:]\s*)?(.{2,45}?)\s*(?:[（(]?\s*(?:计划中|计划于|开发中|后续\s*(?:通过\s*)?OTA|暂未上线|预计支持|尚未上线))/;

type FactOption = NonNullable<FactItem["options"]>[number];
type Candidate = { label: string; value: string; source: SourceFile; quote: string; metric?: Metric };
type Metric = { label: string; normalized: string };

function idFor(...parts: string[]): string {
  let hash = 2166136261;
  for (const ch of parts.join("\0")) hash = Math.imul(hash ^ ch.codePointAt(0)!, 16777619);
  return (hash >>> 0).toString(36);
}

function rank(source: SourceFile): number {
  const name = source.name;
  const version = Number(name.match(/(?:EVT|DVT|PVT|v)(\d+(?:\.\d+)?)/i)?.[1] ?? 0);
  if (source.role === "draft") return version;
  if (/规格表|spec|BOM/i.test(name)) return 300 + version;
  if (/工程|实测|EVT|DVT|PVT|官方|FDA|手册|指南/i.test(name)) return 200 + version;
  if (source.role !== "evidence" && /营销|初稿|推广|文案/.test(name)) return version;
  return 100 + version;
}

const quantities: { label: string; field: RegExp; units: RegExp }[] = [
  { label: "机身重量", field: /重量|净重|自重|\bweight\b/i, units: /(-?\d+(?:\.\d+)?)\s*(kg|克|g\b|oz\b|盎司)/gi },
  { label: "电池续航", field: /续航|battery\s*life/i, units: /(\d+(?:\.\d+)?)(?:\s*[-–—~～至]\s*(\d+(?:\.\d+)?))?\s*(天|日|小时|分钟|days?\b|hours?\b|hrs?\b|h\b|min\b)/gi },
  { label: "防水等级", field: /防水|防护等级|water.resistance/i, units: /(\d+(?:\.\d+)?)\s*(ATM\b)|IP\s*(X?\d{1,2})/gi },
  { label: "宽度", field: /宽度|(?:^|[×xX*])\s*宽|\bwidth\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
  { label: "厚度", field: /厚度|(?:^|[×xX*])\s*厚|\bthickness\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
  { label: "长度", field: /长度|(?:^|[×xX*])\s*长|\blength\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
  { label: "高度", field: /高度|(?:^|[×xX*])\s*高|\bheight\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
  { label: "外形尺寸", field: /尺寸|\bdimensions?\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
];

function canonicalNumber(value: string, unit: string): string {
  const factor = /^(?:oz|盎司)$/i.test(unit) ? 28.349523125
    : /^kg$/i.test(unit) ? 1000
    : /^(?:天|日|days?)$/i.test(unit) ? 24
    : /^(?:分钟|min)$/i.test(unit) ? 1 / 60
    : /^(?:cm|厘米)$/i.test(unit) ? 10
    : /^in$/i.test(unit) ? 25.4 : 1;
  return String(Number((Number(value) * factor).toPrecision(5)));
}

function pickMetrics(label: string, value: string, source: SourceFile, quote: string): Candidate[] {
  const out: Candidate[] = [];
  const text = value.normalize("NFKC");
  for (const rule of quantities) {
    if (!rule.field.test(label) && !rule.field.test(text)) continue;
    if (rule.label === "电池续航" && /离线|缓存|充电|实测中|待.{0,8}(?:实测|测试)|竞品|同级/.test(label + text)) continue;
    const extracts = rule.label === "外形尺寸" && /[宽厚长高](?:度)?\s*\d/.test(text)
      ? []
      : [...text.matchAll(rule.units)];
    if (!extracts.length) continue;
    // When a line names multiple dimensions, bind each number to its nearest axis.
    const matches = ["宽度", "厚度", "长度", "高度"].includes(rule.label)
      ? extracts.filter((match) => {
          const prefix = text.slice(0, match.index);
          const axis = prefix.match(/([宽厚长高])(?:度)?\s*$/)?.[1];
          return axis ? rule.label.startsWith(axis) : extracts.length === 1 && rule.field.test(label || text);
        })
      : extracts;
    if (!matches.length) continue;
    const normalized = matches.map((m) => {
      if (rule.label === "防水等级") return m[3] ? "IP" + m[3].toUpperCase() : Number(m[1]) + "ATM";
      if (rule.label === "电池续航") return [m[1], m[2]].filter(Boolean).map((n) => canonicalNumber(n, m[3])).join("–");
      return canonicalNumber(m[1], m[2]);
    }).sort().join(" × ");
    out.push({
      label: rule.label, value: label && matches.length === extracts.length ? value : matches.map((m) => m[0]).join(" × "),
      source, quote, metric: { label: rule.label, normalized },
    });
  }
  return out;
}

function structuredRows(source: SourceFile): { label: string; value: string; quote: string }[] {
  const text = (source.content ?? "").replace(/^\uFEFF/, "");
  if (source.type.toUpperCase() === "CSV") {
    return [...text.matchAll(/(?:^|\r?\n)((?:"(?:[^"]|"")*"|[^,"\r\n]*)(?:,(?:"(?:[^"]|"")*"|[^,"\r\n]*))+)(?=\r?\n|$)/g)]
      .flatMap(([, quote]) => {
        const cells = (quote.match(/(?:^|,)(?:"(?:[^"]|"")*"|[^,]*)/g) ?? [])
          .map((cell, i) => (i === 0 ? cell : cell.slice(1)).trim().replace(/^"|"$/g, "").replace(/""/g, '"'));
        const [label, value, remark] = cells;
        if (!label || !value || /^(项目|字段|指标|规格|名称|item|key|name|field)$/i.test(label) && /^(参数|数值|值|value|spec)$/i.test(value)) return [];
        return [{ label, value: remark && /实测|测试通过/.test(remark) && !/待|参考/.test(remark) ? value + "（" + remark + "）" : value, quote }];
      });
  }

  let heading = "";
  return text.split(/\r?\n/).flatMap((line) => {
    const quote = line.trim();
    if (!quote || quote.startsWith(">")) return [];
    const header = quote.match(/^#{1,6}\s+(.*)$/);
    const body = (header?.[1] ?? quote).replace(/^(?:[-*+•]|\d+[.)、])\s+/, "").replace(/\*\*/g, "");
    const kv = body.match(/^([^:：]{2,32})[:：]\s*(.+)$/);
    if (kv) return [{ label: kv[1].trim(), value: kv[2].trim(), quote }];
    if (header) {
      heading = body;
      return [];
    }
    const label = /^[-*+•]\s/.test(quote) ? heading || "素材要点" : "";
    return [{ label, value: body, quote }];
  });
}

function asFact(item: Candidate): FactItem {
  const { label, value, source, quote } = item;
  return { id: "auto-" + idFor(source.id, label, value), kind: "fact", label, value, source: source.name, quote, status: "pending" };
}

function conflict(label: string, options: FactOption[], quote: string): FactItem {
  return {
    id: "auto-" + idFor(label, ...options.map((option) => option.id)), kind: "conflict",
    label, value: "", status: "pending", selectedOption: null, source: options[0].source, quote, options,
  };
}

export function extractProductFacts(sources: SourceFile[]): FactItem[] {
  const items = new Map<string, FactItem>();
  const metrics = new Map<string, Candidate[]>();
  for (const source of sources) {
    if (source.status && source.status !== "parsed") continue;
    for (const { label, value, quote } of structuredRows(source)) {
      const clauses = value.split(/[，,。；;！？\n]/);
      let hasClaim = false;
      for (const clause of clauses) {
        if (/^\s*(?:如|如果|若).{0,30}(?:初稿|营销|市场|宣称|写入)/.test(clause)) continue;
        const hits = claims.filter(({ pattern }) => {
          const hit = pattern.exec(clause);
          if (!hit || negatedClaim.test(clause.slice(0, hit.index))) return false;
          return !/^(?:环氧树脂|材料|硅胶|不锈钢)/.test(clause.slice(hit.index + hit[0].length));
        });
        if (!hits.length) continue;
        hasClaim = true;
        const text = clause.trim();
        const id = "auto-" + idFor(source.id, "claim", text);
        items.set(id, {
          id, kind: "unverified_claim", label: text, value: text, source: source.name, quote,
          why: [...new Set(hits.map((hit) => hit.why))].join("；"), status: "pending",
        });
      }
      if (hasClaim) continue;
      if (planCue.test(value)) {
        const prefix = value.match(/^(?:预计支持|后续\s*(?:通过\s*)?OTA\s*支持)[：:\s]*(.{2,45})$/)?.[1];
        const subject = planSubject.exec(value)?.[1]?.trim() || label || prefix?.trim();
        if (subject) {
          const options = [
            { id: "plan-" + idFor(source.id, value), label: "照实写计划中", value: value.split("。")[0] + "。", source: source.name, recommended: true },
            { id: "omit", label: "暂不提及", value: "", source: source.name },
          ];
          const item = conflict(subject, options, quote);
          items.set(item.id, item);
          continue;
        }
      }
      const found = clauses.flatMap((clause) => pickMetrics(label, clause.trim(), source, quote));
      for (const item of found) {
        const key = item.metric!.label;
        const bucket = metrics.get(key) ?? [];
        bucket.push(item);
        metrics.set(key, bucket);
      }
      if (!found.length && label) {
        const item = asFact({ label, value, source, quote });
        items.set(item.id, item);
      }
    }
  }

  for (const [label, bucket] of metrics) {
    bucket.sort((a, b) => rank(b.source) - rank(a.source) || a.source.name.localeCompare(b.source.name));
    const values = new Set(bucket.map((item) => item.metric!.normalized));
    const files = new Set(bucket.map((item) => item.source.id));
    if (values.size > 1 && files.size > 1) {
      const seen = new Set<string>();
      const options: FactOption[] = [];
      for (const item of bucket) {
        const key = item.metric!.normalized + "|" + item.source.id;
        if (seen.has(key)) continue;
        seen.add(key);
        options.push({
          id: "option-" + idFor(key, item.value), label: item.value, value: item.value, source: item.source.name,
          recommended: item.metric!.normalized === bucket[0].metric!.normalized && options.length === 0,
        });
      }
      const item = conflict(label + "冲突", options, bucket[0].quote);
      items.set(item.id, item);
    } else {
      const seen = new Set<string>();
      for (const candidate of bucket) {
        const value = candidate.metric!.normalized;
        if (seen.has(value)) continue;
        seen.add(value);
        const item = asFact(candidate);
        items.set(item.id, item);
      }
    }
  }
  return [...items.values()];
}

export function isSpecification(fact: FactItem): boolean {
  return !fact.kind || fact.kind === "fact";
}

export function isFactPending(fact: FactItem): boolean {
  if (fact.kind === "conflict") return !fact.selectedOption;
  return isSpecification(fact) && fact.status === "pending";
}
