import type { ProjectData } from "../mock/store";
import { confirmedProductFacts, isDraftEvidence } from "./evidence";

type Metric = "runtime" | "weight" | "pressure" | "ingress" | "depth" | "pcb" | "effect" | "discount";
interface Quantity {
  metric: Metric;
  raw: string;
  index: number;
  value: string;
  display: string;
}

const hourFactor: Record<string, number> = { 天: 24, 日: 24, day: 24, days: 24, 分钟: 1 / 60, min: 1 / 60, minutes: 1 / 60, minute: 1 / 60 };
const gramFactor: Record<string, number> = { kg: 1000, 千克: 1000, lb: 453.59237, lbs: 453.59237, oz: 28.349523125, 盎司: 28.349523125 };
const number = String.raw`(\d+(?:\.\d+)?)`;
const durations = new RegExp(number + String.raw`(?:\s*[-–—~至]\s*` + number + String.raw`)?\s*[- ]?\s*(天|日|小时|分钟|days?\b|hours?\b|hrs?\b|h\b|minutes?\b|min\b)`, "gi");

function compact(value: number): string {
  return String(Number(value.toPrecision(6)));
}

export function findQuantities(text: string, label = ""): Quantity[] {
  const results: Quantity[] = [];
  const add = (metric: Metric, m: RegExpMatchArray, value: string, display: string) => {
    results.push({ metric, raw: m[0], index: m.index!, value, display });
  };
  for (const m of text.matchAll(durations)) {
    const prefix = text.slice(Math.max(0, m.index! - 20), m.index!);
    const around = text.slice(Math.max(0, m.index! - 30), m.index! + m[0].length + 27);
    const context = label + " " + around;
    if (/退换|退货|质保|warranty|trial|returns?/i.test(around) && !/续航|battery|见效|淡纹/i.test(around)) continue;
    const unit = m[3].toLowerCase();
    const values = [m[1], m[2]].filter(Boolean).map((n) => compact(Number(n) * (hourFactor[unit] ?? 1)));
    if (/续航|播放|待机|听歌|battery|runtime|playback/i.test(context)) {
      if (/(?:充电|快充|charg(?:e|ing)(?:\s+for)?)\s*$/i.test(prefix)) continue;
      add("runtime", m, values.join("–"), values.join("–") + " hours");
    } else if (/见效|淡纹|抚平|起效|保湿|提亮|志愿者|肌龄|wrinkles?|results?|hydrat|radiance/i.test(context)) {
      const display = values.map((n) => compact(Number(n) / 24)).join("–") + " days";
      const endpoint = /淡纹|法令纹|抚平|wrinkles?|肌龄/i.test(context) ? "wrinkles"
        : /保湿|提亮|hydrat|radiance/i.test(context) ? "hydration" : "effect";
      add("effect", m, endpoint + ":" + values.join("–"), display);
    }
  }
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*[- ]?\s*(kg\b|g\b|克|千克|lbs?\b|oz\b|盎司)/gi)) {
    if (/\d\s*(?:fl\.?|fluid)\s*oz/i.test(m[0])) continue;
    const grams = compact(Number(m[1]) * (gramFactor[m[2].toLowerCase()] ?? 1));
    add("weight", m, grams, grams + " g");
  }
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*ATM\b/gi)) add("pressure", m, compact(Number(m[1])), m[1] + " ATM");
  for (const m of text.matchAll(/\bIP\s*(X?\d{1,2})\b/gi)) add("ingress", m, m[1].toUpperCase(), "IP" + m[1].toUpperCase());
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*[- ]?\s*(m\b|米|ft\b|feet\b)/gi)) {
    const adjacent = text.slice(Math.max(0, m.index! - 35), m.index! + m[0].length + 24);
    if (!/防水|潜水|深|ATM|resistan|depth|submer|underwater|diving/i.test(label + adjacent)) continue;
    const metres = compact(Number(m[1]) * (/ft|feet/i.test(m[2]) ? 0.3048 : 1));
    add("depth", m, metres, metres + " m");
  }
  for (const m of text.matchAll(/(\d+)\s*[- ]?\s*(?:层|layers?\b)(?:\s*(?:高密度|定制|custom))?\s*(?:PCB\b|circuit board\b|主板|板)?/gi)) {
    if (!/PCB|circuit board|主板|电路板/i.test(label + " " + text)) continue;
    add("pcb", m, m[1], m[1] + "-layer PCB");
  }
  for (const m of text.matchAll(/(?:save\s+|折扣\s*)?(\d+(?:\.\d+)?)\s*[%％](?:\s*off\b)?/gi)) {
    const around = text.slice(Math.max(0, m.index! - 14), m.index! + m[0].length + 18);
    if (!/折扣|立减|优惠|% off|%off|discount|save\s/i.test(label + " " + around)) continue;
    add("discount", m, m[1], m[1] + "% off");
  }
  return results.sort((a, b) => a.index - b.index);
}

const names: Record<Metric, string> = {
  runtime: "续航", weight: "重量", pressure: "防水等级", ingress: "IP 防护等级",
  depth: "水深", pcb: "PCB 层数", effect: "起效时间", discount: "折扣",
};

const qualifiers = /(?:无|尚未|未获|不含|未确认|未验证|暂无|不支持|未经|无证据表明|does not|not|no)\s*$/i;
export function numericEvidence(p: ProjectData) {
  const facts = confirmedProductFacts(p).filter((fact) => !isDraftEvidence(p, fact));
  const verified = facts.flatMap((fact) => {
    const value = fact.value.normalize("NFKC")
      .replace(/[（(]\s*(?:注[：:]|无\s*\d|未验证|待验证)[^）)]*[）)]/gi, "");
    if (/实测中|待.{0,15}(?:实测|验证|测试)|尚无|预估|计划中|预计/.test(value)) return [];
    return findQuantities(value, fact.label).filter((q) => !qualifiers.test(value.slice(0, q.index)))
      .map((quantity) => ({ ...quantity, fact }));
  });

  return (q: Quantity, context: string) => {
    if (qualifiers.test(context.slice(0, q.index))) return;
    const sameMetric = verified.filter((entry) => entry.metric === q.metric);
    const conflict = sameMetric.filter((entry) => entry.fact.kind === "conflict");
    const possible = conflict.length ? conflict : sameMetric;
    if (possible.some((entry) => entry.value === q.value)) return;
    // ATM is a pressure rating. A converted reference depth cannot substantiate an operating-depth claim.
    if (q.metric === "depth" && /pressure equivalent|压力等效/i.test(context) &&
        verified.some((entry) => entry.metric === "pressure" && Math.abs(Number(entry.value) * 10 - Number(q.value)) < 0.2)) return;
    if (q.metric === "weight" || q.metric === "depth") {
      const unit = q.raw.match(/[a-z]+$|[米克]$/i)?.[0].toLowerCase();
      const precision = q.raw.match(/\.(\d+)/)?.[1].length ?? 0;
      const factor = unit === "ft" || unit === "feet" ? 0.3048 : gramFactor[unit ?? ""] ?? 1;
      const rounded = possible.some((entry) => {
        const evidenceUnit = entry.raw.match(/[a-z]+$|[米克]$/i)?.[0].toLowerCase();
        return evidenceUnit !== unit && Math.abs(Number(entry.value) - Number(q.value)) <= factor * 0.5 * 10 ** -precision;
      });
      if (rounded) return;
    }
    const durations = facts.filter((fact) => /续航|battery|runtime/i.test(fact.label + fact.value));
    const testing = q.metric === "runtime" && (durations.some((fact) => /实测中|待.{0,15}测试/.test(fact.value)) ||
      p.sources.some((source) => /续航[^\n，。]{0,22}(?:实测中|待.{0,15}测试)/.test(source.content ?? "")));
    const items = [...new Set(possible.map((item) => item.fact.label + " · " + item.fact.value))];
    const factHint = items.join("；") || (testing ? "续航实测中，尚无已确认的标准工况续航数据" : "暂无已确认的" + names[q.metric] + "数据");
    const safe = possible.length === 1 && !["effect", "discount"].includes(q.metric)
      ? possible[0].display : testing ? "Runtime testing in progress — power-optimized design" : "";
    return { factHint, safe, title: "“" + q.raw + "”与 Step 1 " + names[q.metric] + "事实不一致" };
  };
}

