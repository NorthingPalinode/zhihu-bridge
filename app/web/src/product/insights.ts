import { callLlmChat, hasLiveLlm, isOfflineMode, loadLlmConfig, parseLlmJson } from "../engine/llm";
import type { InsightItem, ProjectData } from "../mock/store";
import { confirmedProductFacts, isDraftSource, zhihuSearchUrl } from "./evidence";

type Candidate = Pick<InsightItem, "term" | "literal" | "localized" | "reason" | "factRef" | "kind" | "misread" | "sourceQuote" | "sourceFile">;

/**
 * A Chinese selling term that goes wrong when translated word for word.
 * - misread: how an overseas reader actually reads the literal translation (shown on the rule card).
 * - kind "jargon": marketing slang; guides AI wording but never becomes a standalone poster bullet.
 * - generic: matches almost any product in the category, so it ranks below product-specific terms.
 */
interface TermDef {
  pattern: RegExp;
  term: string;
  literal: string;
  localized: string | ((match: RegExpMatchArray, line: string) => string);
  reason: string;
  misread: string;
  kind?: "jargon";
  generic?: boolean;
}

const TERMS: TermDef[] = [
  // ---- Hardware / wearables ----
  { pattern: /堆料|(?:6\s*层|6[- ]layer).{0,12}(?:PCB|主板)/i, term: "高密度堆料主板", literal: "High-density stacking motherboard",
    localized: "Custom 6-layer PCB with curated components", reason: "用层数与元件选型说明具体设计",
    misread: "“stacking”在英文里没有“用料扎实”的意思，海外读者只会看到一句含义不明的工程词" },
  { pattern: /压榨功耗|低功耗(?!模式)|power.optimi[sz]ed/i, term: "极限压榨功耗", literal: "Extreme battery squeezing",
    localized: "Power-optimized architecture", reason: "将工程黑话具体化，续航仍以实测为准",
    misread: "“squeezing the battery”读起来像在榨干、损耗电池，和想表达的“省电”正好相反" },
  { pattern: /底层.{0,8}(?:协议|调试)|UART\s*[/／]\s*BLE/i, term: "底层协议调试", literal: "Open underlying protocol",
    localized: "Internal protocol diagnostics", reason: "明确为内部诊断能力",
    misread: "“open protocol”会被开发者理解为开放源码或开放接口，形成无法兑现的承诺" },
  { pattern: /5\s*ATM/i, term: "5 ATM 防水", literal: "5 ATM waterproof", localized: "5 ATM water resistance",
    reason: "使用耐水等级，避免绝对防水承诺",
    misread: "“waterproof”在北美被视为“完全不进水”的承诺，ATM 等级本身只代表耐水压" },
  { pattern: /钛合金|titanium alloy/i, term: "钛合金", literal: "Aerospace-grade metal", localized: "Titanium alloy construction",
    reason: "直述材质，保留可核验规格",
    misread: "“航天级”在英文里是需要认证背书的说法，没有证明时会被当成夸大宣传" },
  { pattern: /无感佩戴|无感(?:贴合|体验)/, term: "无感佩戴", literal: "Senseless wearing",
    localized: "So light you barely notice it", reason: "用佩戴感受替代字面直译",
    misread: "“senseless”在英文里是“毫无意义 / 失去知觉”，会把卖点读成贬义" },
  { pattern: /睡眠监测|sleep monitoring/i, term: "睡眠监测", literal: "Sleep monitoring", localized: "Sleep tracking",
    reason: "消费级产品使用 tracking，避免医疗监护联想",
    misread: "“monitoring”带有医疗监护意味，容易被当作医疗功能宣称" },
  // ---- Cameras ----
  { pattern: /裸机防水(?:深度)?(?:最大为|可达)?\s*(\d+)\s*米/, term: "裸机防水", literal: "Naked machine waterproof",
    localized: (m) => `Water-resistant to ${m[1]} m without a housing`, reason: "说明无需防水壳与额定深度",
    misread: "“naked machine”在英文里有不雅联想，海外评测用 “without a housing” 表达裸机" },
  { pattern: /超级慢动作/, term: "超级慢动作", literal: "Super slow motion",
    localized: (_, line) => {
      const times = line.match(/(\d+)\s*倍/)?.[1];
      const fps = line.match(/(\d{3,4})\s*fps/i)?.[1];
      return [times ? `${times}× interpolated slow motion` : "Interpolated slow motion", fps ? `up to ${fps}fps` : ""].filter(Boolean).join(", ");
    },
    reason: "写清插帧倍数与帧率，突出差异点",
    misread: "海外评测把常规高帧率也叫 slow motion，直译看不出“插帧生成”这个差异点" },
  { pattern: /预录制|pre-?record/i, term: "预录制", literal: "Pre-recording",
    localized: "Pre-record keeps the moments before you hit record", reason: "用拍摄场景解释功能",
    misread: "“pre-recording”常指“提前录好的节目”，读者想不到是按下快门前的缓存" },
  { pattern: /超级夜景/, term: "超级夜景", literal: "Super night scene", localized: "Low-light SuperNight mode",
    reason: "点明低光场景",
    misread: "“night scene”听起来像风景照片模式，看不出是低光视频能力" },
  { pattern: /防抖|增稳/, term: "防抖", literal: "Anti-shake", localized: "Image stabilization",
    reason: "使用海外评测通用术语", generic: true,
    misread: "“anti-shake”是中式英语，海外参数表统一写 stabilization" },
  // ---- Audio ----
  // 只指耳机；「1 颗骨传导」麦克风（如 AI 录音卡）不是耳机
  { pattern: /^(?!.*(?:麦|拾音|mic)).*(?:骨传导|bone conduction)/i, term: "骨传导", literal: "Bone vibration earphone", localized: "Bone-conduction headphones",
    reason: "使用受众熟悉的品类词",
    misread: "“bone vibration”听起来像医疗器械或按摩设备" },
  { pattern: /开放式(?:耳机|聆听|佩戴)?/, term: "开放式耳机", literal: "Open type earphones", localized: "Open-ear headphones",
    reason: "使用通用品类词",
    misread: "“open type”像在说型号或尺寸，品类通用词是 open-ear" },
  { pattern: /双设备连接|多点连接/, term: "双设备连接", literal: "Double device connection", localized: "Multipoint connection",
    reason: "使用参数表通用写法",
    misread: "“double device”读起来像“两台设备”，海外参数表统一叫 multipoint" },
  { pattern: /离线存储|offline storage/i, term: "离线存储", literal: "Offline saving", localized: "On-device storage for offline listening",
    reason: "解释用户可感知的用途", misread: "“offline saving”像是“离线省钱”，看不出是本地存歌" },
  // ---- Skincare / appliances ----
  { pattern: /植物胜肽|胶原胜肽|plant.peptide/i, term: "植物胜肽", literal: "Plant collagen peptide", localized: "Plant-derived peptides",
    reason: "用成分名说明来源，避免暗示医疗功效",
    misread: "“collagen peptide”在海外常与补充剂关联，容易被理解为功效宣称" },
  { pattern: /去黄|白到发光|黄气|保湿提亮|radiance/i, term: "去黄提亮", literal: "Remove yellowness and whiten the skin",
    localized: "Helps skin look more radiant", reason: "聚焦肤色观感与光泽",
    misread: "“whiten the skin”在欧美涉及肤色歧视，会引发强烈负面反应" },
  { pattern: /零刺激|zero irritation|敏感肌|温和度/i, term: "零刺激", literal: "Zero irritation",
    localized: "Check the ingredient list before use", reason: "以成分信息替代对所有肤质的保证",
    misread: "“zero irritation”是对所有肤质的绝对保证，海外监管要求举证" },
  { pattern: /玻尿酸|hyaluronic acid/i, term: "玻尿酸", literal: "Glass acid", localized: "Hyaluronic acid",
    reason: "使用国际通用成分名", misread: "“glass acid”是逐字直译，海外读者完全不知道是什么成分" },
  { pattern: /20\s*Bar/i, term: "20 Bar 萃取", literal: "20 Bar extraction pressure", localized: "Rated pump pressure: 20 bar",
    reason: "区分泵压与粉饼处的萃取压力",
    misread: "咖啡爱好者知道萃取压力约 9 bar，把泵压写成萃取压力会被当成外行或虚标" },
  { pattern: /便携机身|便携.{0,6}(?:意式|咖啡)|portable (?:espresso|coffee|design)/i, term: "便携机身", literal: "Portable machine body", localized: "Portable design",
    reason: "说明便携用途", generic: true, misread: "“machine body”是生硬的逐字直译，读起来像工业设备" },
  { pattern: /油脂\s*[（(]crema|\bcrema\b/i, term: "咖啡油脂", literal: "Coffee oil", localized: "Espresso crema",
    reason: "使用咖啡语境常用词", misread: "“coffee oil”像是食用油，咖啡语境的标准词是 crema" },
  // ---- Generic specs ----
  { pattern: /USB-C/i, term: "USB-C 充电", literal: "USB-C fast charging", localized: "USB-C charging",
    reason: "速度承诺保留给已确认规格", generic: true,
    misread: "加上 “fast” 就成了充电速度承诺，资料里没有对应功率时会被质疑" },
  { pattern: /IP\s*\d\d/i, term: "IP 防护等级", literal: "Fully waterproof and dustproof",
    localized: "Ingress protection rated to the stated IP code", reason: "保留等级及适用条件", generic: true,
    misread: "“fully waterproof”抹掉了 IP 等级的适用条件，属于绝对化承诺" },
  // ---- Chinese marketing jargon (wording guidance only) ----
  { pattern: /黑科技/, term: "黑科技", literal: "Black technology", localized: "Advanced engineering", kind: "jargon",
    reason: "用具体技术名称替代", misread: "“black technology”在英文里没有“酷炫新技术”的意思，反而像黑市或见不得光的技术" },
  { pattern: /颜值/, term: "颜值", literal: "Face value", localized: "Sleek design", kind: "jargon",
    reason: "描述外观设计本身", misread: "“face value”的意思是“面值 / 表面意义”，和好看毫无关系" },
  { pattern: /性价比/, term: "性价比", literal: "Cost performance", localized: "Great value for the price", kind: "jargon",
    reason: "使用海外消费者熟悉的说法", misread: "“cost performance”是中式 / 日式英语，海外读者需要停下来猜" },
  { pattern: /硬核/, term: "硬核", literal: "Hardcore", localized: "Built for serious use", kind: "jargon",
    reason: "描述使用强度而非态度", misread: "“hardcore”在英文里常与极端或成人内容相关" },
  { pattern: /神器/, term: "神器", literal: "Artifact", localized: "Go-to tool", kind: "jargon",
    reason: "用用途替代夸张称谓", misread: "“artifact”是“文物 / 伪影”，“god device”则显得浮夸可疑" },
  { pattern: /天花板/, term: "天花板", literal: "Ceiling", localized: "Sets a high bar", kind: "jargon",
    reason: "避免无法举证的“最强”表述", misread: "“ceiling”只是字面上的天花板；“最强”类表达还会在 03 按绝对化用语排查" },
  { pattern: /遥遥领先|行业领先/, term: "遥遥领先", literal: "Far ahead of the industry", localized: "Built to stand out", kind: "jargon",
    reason: "领先宣称需要可比数据", misread: "海外读者会追问“领先谁、领先多少”，没有对比数据就是夸大宣传" },
  { pattern: /满血/, term: "满血", literal: "Full blood", localized: "Full performance", kind: "jargon",
    reason: "直接说明性能状态", misread: "“full blood”在英文里是“纯血统”，和性能无关" },
  { pattern: /种草|闭眼入/, term: "种草", literal: "Plant grass", localized: "Worth a try", kind: "jargon",
    reason: "使用自然的推荐语", misread: "“plant grass”在英文里只有字面意思，完全无法理解" },
];

export function termDefinition(term: string): TermDef | undefined {
  return TERMS.find((def) => def.term === term);
}

export function isJargonRule(item: Pick<InsightItem, "kind" | "term">): boolean {
  return (item.kind ?? termDefinition(item.term)?.kind) === "jargon";
}

export const demoProductInsights: InsightItem[] = [
  {
    id: "product-insight-高密度堆料主板", term: "高密度堆料主板",
    literal: "High-density stacking motherboard", localized: "Custom 6-layer PCB with curated components",
    reason: "用规格说明具体设计", factRef: "PCB 结构", sourceMode: "seed", enabled: true, zhihuCite: "知乎硬件出海检索",
  },
  {
    id: "product-insight-极限压榨功耗", term: "极限压榨功耗",
    literal: "Extreme battery squeezing", localized: "Power-optimized architecture (runtime testing in progress).",
    reason: "保留实测状态", factRef: "续航待实验室测试", sourceMode: "seed", enabled: true, zhihuCite: "知乎硬件出海检索",
  },
  {
    id: "product-insight-底层协议调试", term: "底层协议调试",
    literal: "Open underlying protocol", localized: "Internal UART/BLE diagnostics (firmware not open-source).",
    reason: "明确为内部诊断能力", factRef: "固件说明", sourceMode: "ai_inferred", enabled: true, zhihuCite: "知乎硬件出海检索",
  },
];

type CorpusLine = { text: string; file: string; origin: "draft" | "fact" | "source" | "name" };

/** Every line the system reads: the product name, all extracted facts, promo drafts and raw materials. */
function productCorpus(p: ProjectData): CorpusLine[] {
  const facts = confirmedProductFacts(p);
  return [
    { text: p.name, file: "", origin: "name" as const },
    ...p.sources.filter(isDraftSource).flatMap((s) => (s.content ?? "").split(/\r?\n/).map((text) => ({ text, file: s.name, origin: "draft" as const }))),
    ...facts.map((f) => ({ text: f.label + "：" + f.value, file: f.source, origin: "fact" as const })),
    ...p.sources.filter((s) => !isDraftSource(s)).flatMap((s) => (s.content ?? "").split(/\r?\n/).map((text) => ({ text, file: s.name, origin: "source" as const }))),
  ].map((line) => ({ ...line, text: line.text.trim() })).filter((line) => line.text);
}

const clip = (text: string, max = 140) => {
  const clean = text.replace(/^[#>*+\-•·\s\d.、)]+/, "").trim();
  return clean.length > max ? clean.slice(0, max - 1) + "…" : clean;
};

export interface InsightScan {
  /** Top five risky terms (or material-derived fallbacks when fewer than three are found). */
  candidates: Candidate[];
  /** Every risky term found, best first. */
  ranked: Candidate[];
  /** Distinct Chinese sentences read across the product name, facts, drafts and materials. */
  sentences: number;
  /** Terms whose literal translation would mislead, before keeping the top five. */
  riskTerms: number;
  /** Short spec values (model, voltage, temperature…) that translate directly. */
  directSpecs: number;
}

export function scanProductInsights(p: ProjectData): InsightScan {
  const facts = confirmedProductFacts(p);
  const corpus = productCorpus(p);
  const sentences = new Set(corpus.flatMap((line) => line.text.split(/[。！？!?；;]/))
    .map((s) => s.trim()).filter((s) => s.length >= 4 && /\p{Script=Han}/u.test(s))).size;
  const directSpecs = p.facts.filter((f) => (!f.kind || f.kind === "fact") && f.value.length <= 32 && !/[。！？；]/.test(f.value)).length;
  const allText = corpus.map((line) => line.text).join("\n");
  const originRank = { draft: 0, fact: 1, source: 2, name: 3 };
  // Within one origin, prefer a complete sentence from a manual/spec over a fragment or a changelog line.
  const lineQuality = (line: CorpusLine) => (/发布记录|release.?notes?/i.test(line.file) ? 2 : 0)
    + (/点击|轻触|进入.{0,8}设置|设置项下|长按|短按/.test(line.text) ? 2 : 0)
    + (line.text.length < 12 || /^[/／,，、。)）]/.test(line.text) ? 3 : 0) + (line.text.length > 160 ? 1 : 0);

  const found = TERMS.flatMap((def, order) => {
    const hits = corpus.filter((line) => def.pattern.test(line.text))
      .sort((a, b) => originRank[a.origin] - originRank[b.origin] || lineQuality(a) - lineQuality(b));
    if (!hits.length) return [];
    // The quote shows where the wording problem appears (the draft first); numbers in the
    // recommended English must come from official material, never from the unverified draft.
    const best = hits[0];
    const official = hits.filter((line) => line.origin !== "draft");
    const render = (line: CorpusLine) => typeof def.localized === "function"
      ? def.localized(line.text.match(def.pattern)!, line.text) : def.localized;
    // Several official lines may mention the term; use the one that yields the most specific English.
    const evidence = official.length
      ? official.reduce((most, line) => render(line).length > render(most).length ? line : most, official[0]) : best;
    const match = evidence.text.match(def.pattern)!;
    const fact = facts.find((f) => def.pattern.test(f.label + f.value));
    let localized = render(evidence);
    if (def.term === "高密度堆料主板" && !fact?.value.match(/6\s*层|6[- ]layer/i)) localized = "Custom PCB with curated components";
    if (def.term === "极限压榨功耗" && corpus.some((line) => /续航.{0,25}(?:待.{0,12}测试|实测中)/.test(line.text))) {
      localized += " (runtime testing in progress).";
    }
    if (def.term === "底层协议调试" && /UART/i.test(allText) && /BLE/i.test(allText)) {
      localized = "Internal UART/BLE diagnostics";
      if (corpus.some((line) => /不(?:含|承诺)?开源|暂不开源/.test(line.text))) localized += " (firmware not open-source).";
    }
    // Product-specific terms first; terms found in the promo draft matter most in audit mode.
    const score = (def.generic ? 0 : 2) + (best.origin === "draft" ? 2 : best.origin === "fact" ? 1 : 0);
    const candidate: Candidate = {
      term: def.term, literal: def.literal, localized, reason: def.reason, misread: def.misread,
      factRef: fact?.label ?? match[0], sourceQuote: clip(best.text), sourceFile: best.file || undefined,
      ...(def.kind ? { kind: def.kind } : {}),
    };
    return [{ candidate, score, order }];
  }).sort((a, b) => b.score - a.score || a.order - b.order).map((item) => item.candidate);

  const result = found.slice(0, 5);
  if (result.length < 3) {
    const fallback = [
      ...facts.map((f) => ({ phrase: f.label, value: f.value, file: f.source })),
      ...corpus.flatMap((line) => line.text.split(/[，、。；;|]|,(?=\s)|(?<!\d)\.(?=\s)|\s+[–—]\s+/).map((segment) => {
        const clean = segment.replace(/^[#*+\s\d.·-]+/, "").trim();
        const [, label, value] = clean.match(/^([^：:]{2,22})[：:]\s*(.+)$/) ?? [];
        return { phrase: label || clean.slice(0, 26), value: value ?? clean, file: line.file };
      })),
    ];
    for (const { phrase, value, file } of fallback) {
      if (result.length >= 3) break;
      if (phrase.length < 2 || /^(?:目标市场|素材要点|产品介绍|[^a-z一-龥]+)$/i.test(phrase) ||
          result.some((item) => phrase.includes(item.term) || item.term.includes(phrase))) continue;
      // Capture metadata (links, capture dates, copyright lines) is not product wording.
      if (/^(?:https?|www|url)$|日期|时间|来源|链接|网址|出处|版权|抓取|采集/i.test(phrase) ||
          /^(?:\/\/|https?:|www\.)|^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/i.test(value.trim())) continue;
      // Specs already in English keep their wording; Chinese ones are translated by the system when the
      // rules refresh (empty until then), never left as a request for the user to write English.
      const english = /^[\x20-\x7e]+$/.test(value) ? value : "";
      result.push({
        term: phrase, literal: value.slice(0, 110),
        localized: english,
        reason: "规格参数 · 系统直译，发布前核对单位与测试条件",
        factRef: value.slice(0, 100), sourceQuote: clip(phrase + "：" + value), sourceFile: file || undefined,
      });
    }
  }
  return { candidates: result, ranked: found, sentences, riskTerms: found.length, directSpecs };
}

export function extractProductInsightCandidates(p: ProjectData): Candidate[] {
  return scanProductInsights(p).candidates;
}

export function normalizeProductInsights(items: InsightItem[]): InsightItem[] {
  return items
    .filter((i) => i.sourceMode || (!/^(?:i[12]|i-.+-1)$/.test(i.id) && i.reason !== "实时 AI 语境洞察"))
    // Older saves padded the list with Chinese specs that asked the user to write English; drop those.
    .filter((i) => !(i.id.startsWith("product-insight-") && i.localized.startsWith("待转译")))
    .map((i) => i.sourceMode ? i : {
      ...i, sourceMode: "custom", zhihuCite: "知乎检索", zhihuUrl: undefined,
    });
}

/** Vote counts drift and are not evidence; keep only the discussion text. */
export function stripVotes(text?: string): string {
  return (text ?? "").replace(/\s*[·•|]?\s*\d+(?:\.\d+)?\s*[kKwW万千]?\s*(?:个)?赞同/g, "").trim();
}

/**
 * Chinese spec values have no English yet; the model translates them in one call. Values it cannot
 * translate (no model configured, call failed) are dropped rather than shown as a rule without English.
 */
async function translateSpecCandidates(candidates: Candidate[]): Promise<Candidate[]> {
  const missing = candidates.filter((c) => !c.localized.trim());
  if (!missing.length) return candidates;
  const english = new Map<string, string>();
  if (!isOfflineMode() && hasLiveLlm()) {
    try {
      const reply = await callLlmChat(
        "You translate Chinese product specifications into concise US-English ad copy. Keep every number and unit exactly; convert nothing; add no claims. "
          + 'Reply with JSON only: {"items":[{"i":0,"en":"..."}]}. Each "en" is at most 90 characters.',
        missing.map((c, i) => `${i}. ${c.term}：${c.literal}`).join("\n"), 400, { jsonMode: true, temperature: 0.1 });
      const parsed = parseLlmJson<{ items?: { i?: number; en?: string }[] }>(reply ?? "") ?? {};
      for (const item of parsed.items ?? []) {
        const c = typeof item.i === "number" ? missing[item.i] : undefined;
        const en = (item.en ?? "").trim();
        if (c && en && !/\p{Script=Han}/u.test(en) && en.length <= 120) english.set(c.term, en);
      }
    } catch {
      // Fall through: untranslated specs are dropped below.
    }
  }
  return candidates.flatMap((c) => c.localized.trim() ? [c] : english.has(c.term) ? [{ ...c, localized: english.get(c.term)! }] : []);
}

const activeRefreshes = new WeakMap<ProjectData, Promise<void>>();

export function refreshProductInsights(p: ProjectData): Promise<void> {
  const active = activeRefreshes.get(p);
  if (active) return active;
  const refresh = generateProductInsights(p).finally(() => activeRefreshes.delete(p));
  activeRefreshes.set(p, refresh);
  return refresh;
}

async function generateProductInsights(p: ProjectData): Promise<void> {
  const existing = normalizeProductInsights(p.insights);
  const scan = scanProductInsights(p);
  // Re-running keeps the rules the user already has (while the materials still mention them) ahead of new finds.
  const kept = new Set(existing.filter((item) => item.sourceMode !== "custom").map((item) => item.term));
  const custom = existing.filter((item) => item.sourceMode === "custom" || !item.id.startsWith("product-insight-"));
  // Spec padding only fills an otherwise thin list; hand-reviewed rules already cover the product.
  const reviewed = custom.filter((item) => item.sourceMode !== "custom").length;
  const ranked = scan.ranked.length >= 3 || reviewed >= 3
    ? [...scan.ranked.filter((c) => kept.has(c.term)), ...scan.ranked.filter((c) => !kept.has(c.term))]
    : scan.candidates;
  const candidates = await translateSpecCandidates(ranked.slice(0, p.id === "pulsering-x1" && p.isDemo ? 3 : 5));
  const pending = candidates.filter((candidate) => !custom.some((item) => item.term === candidate.term));
  const offline = isOfflineMode();
  const accessSecret = loadLlmConfig().zhihuSecret || "";
  const generated: InsightItem[] = [];
  for (let i = 0; i < pending.length; i += 3) {
    generated.push(...await Promise.all(pending.slice(i, i + 3).map(async (candidate): Promise<InsightItem> => {
      const id = "product-insight-" + candidate.term;
      const query = candidate.kind === "jargon" ? candidate.term + " 英文 怎么翻译" : candidate.term + " 出海 英文 产品 文案";
      const old = existing.find((item) => item.id === id);
      const base: InsightItem = {
        ...candidate, id, sourceMode: old?.sourceMode === "ai_inferred" ? "ai_inferred" : "seed", zhihuCite: "知乎站内检索",
        zhihuUrl: zhihuSearchUrl(query), enabled: old?.enabled ?? true,
      };
      if (offline) return base;
      try {
        const response = await fetch("/api/zhihu-search", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, accessSecret }), signal: AbortSignal.timeout(6500),
        });
        if (!response.ok) return base;
        const data = await response.json() as {
          ok?: boolean; mode?: "live" | "cache" | "seed"; items?: { source?: string; url?: string; title?: string; excerpt?: string }[];
        };
        if (!data?.ok || !Array.isArray(data.items)) return base;
        const source = data.mode === "live" ? "zhihu_open_api" : data.mode === "cache" ? "zhihu_cache" : "";
        const hit = source && data.items.find((item) => item?.source === source && typeof item.url === "string" &&
          /^https:\/\/(?:[\w-]+\.)*zhihu\.com\/(?!search(?:[/?#]|$))[^?#/]/i.test(item.url));
        if (hit) {
          return { ...base, sourceMode: data.mode, zhihuUrl: hit.url, zhihuCite: "查看知乎词条",
            zhihuTitle: stripVotes(hit.title) || undefined, zhihuExcerpt: stripVotes(hit.excerpt) || undefined };
        }
        const seed = data.items.find((item) => item?.source === "zhihu_search_link" && typeof item.url === "string" &&
          /^https:\/\/www\.zhihu\.com\/search\?/i.test(item.url));
        return seed ? { ...base, zhihuUrl: seed.url } : base;
      } catch {
        return base;
      }
    })));
  }
  // Read custom rules again so an in-flight lookup cannot revert a concurrent edit.
  const latest = normalizeProductInsights(p.insights);
  // 用户自定义规则和人工审定的示例规则（id 不是自动生成的）都保留，不被重新扫描覆盖
  const userRules = latest.filter((item) => item.sourceMode === "custom" || !item.id.startsWith("product-insight-"));
  p.insights = [
    ...userRules,
    ...generated.filter((item) => !userRules.some((rule) => rule.term === item.term))
      .filter((item) => !existing.some((previous) => previous.id === item.id) || latest.some((current) => current.id === item.id))
      .map((item) => ({ ...item, enabled: latest.find((current) => current.id === item.id)?.enabled ?? item.enabled })),
  ];
}

