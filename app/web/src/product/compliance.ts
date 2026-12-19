import claims from "../../../fixtures/workbench/claim_rules.json";
import type { AdLawFinding, ComplianceOption, CulturalDim, CulturalFinding, MarketKey, ProductAdCopy, ProjectData } from "../mock/store";
import { confirmedProductFacts, isDraftEvidence, zhihuSearchUrl } from "./evidence";
import { findQuantities, numericEvidence } from "./numericGuard";

export type ProductCategory = "hardware" | "skincare" | "appliance" | "general";
export type ProductCopyKey = "headline" | "subheadline" | "eyebrow" | "cta" | "disclaimer" | "brand" | `bullet:${number}`;
type Finding = AdLawFinding | CulturalFinding;
type Rewrite = [label: string, preview: string];

export const PRODUCT_MARKET_FRAMEWORK: Record<MarketKey, string> = {
  US: "美国 FTC §255 + FDA + Meta 投流政策",
  GCC: "阿联酋媒体监管法第 19 条（GCC 市场参考）",
  JP: "日本《景品表示法》第 5 条 + 《药机法》第 66 条",
  EU: "欧盟 Omnibus Directive 2019/2161",
};

const misleadingClause: Record<MarketKey, string> = {
  US: "美国 FTC 广告证实要求 / §255（推荐与证言）",
  GCC: "UAE 媒体监管法第 19 条",
  JP: "日本《景品表示法》第 5 条",
  EU: "EU Omnibus Directive 2019/2161",
};
const wellnessDisclaimer = "For general wellness use only. Not a medical device.";
const recordingConsentDisclaimer = "Recording laws vary by state (including California Penal Code §632). Notify all participants and obtain prior consent before recording.";
const negated = /(?:尚未|未曾|未获|未申请|未通过|未|没有|无|不具备|不属于|非|禁止|严禁|不得|不能|勿|避免|\b(?:never|not|no|without|not yet|lack(?:s|ing)?))\s*(?:["“「『]|宣称|承诺|使用|通过|获得|出现|提交|申请|(?:claim|seek|receive|use|an|a)\s+|\s){0,8}$/i;

export function detectProductCategory(p: ProjectData): ProductCategory {
  const categories: [ProductCategory, RegExp][] = [
    ["skincare", /精华|护肤|美妆|胜肽|\b(?:serum|skincare|cosmetic|peptides?)\b/i],
    ["appliance", /咖啡机|家电|萃取|\b(?:espresso|coffee maker|appliance|pump pressure)\b/i],
    ["hardware", /戒指|耳机|硬件|主板|传感器|\b(?:PCB|wearable|headphones?|earbuds?|smart ring|sensors?)\b/i],
  ];
  const byName = categories.find(([, pattern]) => pattern.test(p.name));
  if (byName) return byName[0];
  const evidence = [...confirmedProductFacts(p).map((f) => f.label + f.value),
    ...p.sources.map((s) => s.content ?? "")].join("\n");
  return categories.find(([, pattern]) => pattern.test(evidence))?.[0] ?? "general";
}

interface ScanText {
  text: string;
  location: string;
  slot?: ProductCopyKey;
  marketing: boolean;
}

function draftSections(text: string, file: string): ScanText[] {
  let marketing = /广告|初稿|营销|文案/i.test(file) ||
    !/产品说明|规格表|工程笔记|认证清单|spec.sheet|technical.notes|[.]csv$/i.test(file);
  return text.split(/\r?\n/).flatMap((raw) => {
    const line = raw.trim();
    if (!line) return [];
    if (/^#{1,6}\s/.test(line) || /^(?:[^，。:：]{2,30})[：:]$/.test(line)) {
      if (/初稿|脚本|文案|营销|campaign|draft/i.test(line)) {
        marketing = true;
        return [];
      }
      if (/规格|基础信息|工程|认证|参数|测试数据|specifications?/i.test(line)) {
        marketing = false;
        return [];
      }
    }
    if (/^(?:注[：:]|警告[：:]|如|如果|若).{0,30}(?:初稿|营销|市场|宣称|写入)|不得承诺具体|竞品对比/i.test(line)) return [];
    return line.replace(/[（(]\s*(?:注[：:]|无\s*\d|未验证)[^）)]*[）)]/g, "")
      .split(/(?<!\d)[.](?=\s|$)|[，,。；;！？!?]/)
      .map((clause) => ({ text: clause.trim(), location: file, marketing }))
      .filter((part) => part.text);
  });
}

const copyLabels: Record<Exclude<ProductCopyKey, `bullet:${number}`>, string> = {
  headline: "主标题", subheadline: "副标题", cta: "行动按钮", disclaimer: "免责脚注", brand: "品牌", eyebrow: "顶部副标",
};

function copyTexts(copy?: ProductAdCopy): ScanText[] {
  if (!copy) return [];
  return [
    ...Object.entries(copyLabels).map(([slot, label]) => ({
      slot: slot as ProductCopyKey, text: copy[slot as keyof typeof copyLabels] ?? "", location: "当前文案 · " + label, marketing: true,
    })),
    ...copy.bullets.map((text, index): ScanText => ({
      slot: `bullet:${index}`, text, location: "当前文案 · 卖点 " + (index + 1), marketing: true,
    })),
  ].filter((part) => part.text);
}

function targetField(slot: ProductCopyKey | undefined) {
  if (slot?.startsWith("bullet:")) return "bullet" as const;
  if (slot === "headline" || slot === "subheadline" || slot === "cta" || slot === "disclaimer") return slot;
  return undefined;
}

function findingId(rule: string, part: ScanText, excerpt: string) {
  let hash = 2166136261;
  const key = (part.slot ?? "draft") + "\0" + excerpt.normalize("NFKC").trim().toLowerCase();
  for (const char of key) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
  return "product-" + rule + "-" + (hash >>> 0).toString(36);
}

function options(first: Rewrite, second: Rewrite = ["删去这条宣称", ""]): ComplianceOption[] {
  return [first, second].map(([label, preview], i) => ({ id: i === 0 ? "rewrite" : "alternative", label, preview }));
}

function englishAlternatives(p: ProjectData, category: ProductCategory): [Rewrite, Rewrite] {
  const facts = confirmedProductFacts(p).map((fact) => fact.value).join(" ");
  const context = [p.name, facts, ...p.sources.map((source) => source.content ?? "")].join(" ");
  if (category === "hardware") {
    if (/HRV/i.test(context) && /睡眠|sleep/i.test(context)) {
      return [
        ["改为日常健康追踪 + 免责脚注（推荐）", "Continuous wellness insights for sleep & HRV (not a medical device)."],
        ["仅陈述光学传感器用途", "Optical sensors for sleep and HRV tracking."],
      ];
    }
    if (/骨传导|bone conduction/i.test(context)) {
      return [["改为日常音频用途", "Open-ear audio for everyday listening."], ["仅陈述佩戴设计", "Bone-conduction design."]];
    }
    return [["改为日常使用定位", "Designed for everyday use."], ["只列出已确认参数", "See the product specifications for details."]];
  }
  if (category === "skincare") {
    const hydration = /28\s*(?:天|[- ]days?)/i.test(facts) && /保湿|hydrat/i.test(facts);
    return [
      ["改为日常保湿表述", hydration
        ? "Helps skin look more hydrated, based on a 28-day self-assessment."
        : "A serum for your daily skincare routine."],
      /胜肽|peptide/i.test(context)
        ? ["只说明配方成分", "Formulated with peptides for a daily skincare routine."]
        : ["只说明使用方式", "Apply as directed as part of your regular skincare routine."],
    ];
  }
  if (category === "appliance") {
    return [["聚焦日常使用场景", "Designed for everyday use at home."], ["指向已确认产品规格", "Explore the product specifications and operating instructions."]];
  }
  return [["聚焦使用说明", "See the product details for intended use."], ["只陈述已确认规格", "Explore the product specifications."]];
}

const englishKeys = ["runtime", "ranking", "medical", "fda", "ranking", "literal", "water", "absolute", "available"];
const chineseKeys = ["runtime", "ranking", "medical", "fda", "available", "absolute"];
const legalRules = [
  ...claims.rules.map((rule, index) => ({
    key: englishKeys[index] ?? "fixture-en-" + index, pattern: new RegExp("\\b(?:" + rule.pattern + ")\\b", "i"), reason: rule.why,
    level: rule.severity,
  })),
  ...claims.zh_claims.map((rule, index) => ({
    key: chineseKeys[index] ?? "fixture-zh-" + index, pattern: new RegExp(rule.cue, "i"), reason: rule.why, level: "high",
  })),
  { key: "medical", pattern: /(?:\d+\s*天)?(?:抚平法令纹|逆转肌龄)|clinically proven to (?:cure|treat)|(?:cures?|treats?) (?:eczema|acne)/i, reason: "需核对功效及资质依据", level: "high" },
  // 「### 1、」是 Markdown 标题加编号，不是排名宣称
  { key: "ranking", pattern: /(?:^|(?<=[^\w#]))#\s?1\b(?![、.．])|\bnumber[- ]one\b/i, reason: "排名宣称缺少可核验的比较依据", level: "high" },
  { key: "absolute", pattern: /零刺激|zero irritation|全天候无风险|永不泄露|绝对安全|绝对隐私|零误差|零故障|秒杀|永不损坏|永不进水|zero\s+errors?|never\s+leaks?|100\s*[%％]\s*secure/i, reason: "无法用有限测试支持绝对化保证或拉踩宣称", level: "high" },
  { key: "recording-consent", pattern: /无感记录|无感录音|无痕录音|偷偷录|偷录|暗中录音|免告知录音|不打扰偷偷录|imperceptible\s+record(?:ing|s)?|covert\s+record(?:ing|s)?|secretly\s+record(?:ing|s)?|hidden\s+record(?:ing|s)?|record(?:ing)?\s+without\s+consent|stealth\s+record(?:ing|s)?/i, reason: "触犯美国加州刑法典 §632（California Penal Code §632）及多州双方/全员同意录音法；须改为事先征得与会者同意后录音", level: "high" },
  { key: "ai-hiring", pattern: /性格洞察|MBTI|抗压能力.{0,6}(?:打分|评分|评估)|候选人.{0,12}(?:打分|评分|性格)|按分数筛人|personality\s+(?:insight|scoring|screening)|automated\s+(?:hiring|candidate)\s+screening|score\s+candidates/i, reason: "美国 EEOC 招聘反歧视指引及纽约市第 144 号地方法（NYC Local Law 144）要求自动化招聘工具接受年度偏见审计并告知候选人；欧盟 AI Act 将招聘筛选列为高风险系统", level: "high" },
  { key: "employee-monitoring", pattern: /检测团队成员|监控员工|监听员工|员工.{0,6}(?:监控|监听)|谁在抱怨|隐蔽监控|secretly\s+monitor\s+employees?|covert\s+employee\s+monitoring|track\s+employee\s+complaints/i, reason: "纽约、康涅狄格、特拉华等州要求雇主事先书面告知员工电子监控，欧盟 GDPR 亦要求职场监控具备合法性与透明度", level: "high" },
  { key: "meta-appearance", pattern: /你是不是也脸黄暗沉|do you (?:suffer from|have) (?:dark skin|wrinkles)/i, reason: "避免在投流广告中直接断言受众的个人健康或外貌属性", level: "high" },
  { key: "eu-green", pattern: /(?:100\s*[%％]\s*)?(?:eco[- ]friendly|environmentally friendly|环保无害|绿色无污染)/i, reason: "泛化环保词需要相关依据，请改为具体、可核验的材料或环境属性", level: "high" },
  { key: "eu-prior", pattern: /\d+\s*[%％]\s*(?:off|discount)\b|折扣|立减|划线价|~~[^~]+~~|was\s+[€£]?\s*\d/i, reason: "公告降价时核对并注明前期最低价，通常为降价前至少 30 天内实际最低价", level: "high" },
];

function* positiveMatches(pattern: RegExp, text: string) {
  for (const hit of text.matchAll(new RegExp(pattern.source, pattern.flags + "g"))) {
    if (negated.test(text.slice(0, hit.index))) continue;
    if (/^(?:环氧树脂|材料|硅胶|不锈钢)/.test(text.slice(hit.index! + hit[0].length))) continue;
    yield hit;
  }
}

export function normalizeGuardText(text: string): string {
  return text.normalize("NFKC").replace(/[\u2010-\u2013]/g, "-");
}

export function scanProductCompliance(p: ProjectData, { copyOnly = false } = {}) {
  const category = detectProductCategory(p);
  const rewrites = englishAlternatives(p, category);
  const adLaw = new Map<string, AdLawFinding>();
  const cultural = new Map<string, CulturalFinding>();
  const copy = copyTexts(p.productCopy).map((part) => copyOnly ? { ...part, text: normalizeGuardText(part.text) } : part);
  const draft = copyOnly ? [] : [
    ...p.facts.filter((fact) => fact.kind === "unverified_claim").map((fact): ScanText => ({
      text: fact.value, location: fact.source, marketing: true,
    })),
    ...p.sources.flatMap((source) => draftSections(source.content ?? "", source.name)),
  ];
  const guard = numericEvidence(p);
  const hasConfirmedDepth = confirmedProductFacts(p).some((fact) =>
    !isDraftEvidence(p, fact) && findQuantities(fact.value.normalize("NFKC"), fact.label).some((q) => q.metric === "depth")
  );

  for (const part of [...copy, ...draft]) {
    const text = part.text;
    const target = targetField(part.slot);
    for (const rule of legalRules) {
      if (rule.key.startsWith("eu-") && p.market !== "EU" || rule.key === "meta-appearance" && p.market !== "US") continue;
      if (!part.marketing && rule.key === "available" && /计划|预计|参考|待/.test(text)) continue;
      if (rule.key === "eu-prior" && /30\s*(?:天|days?)/i.test(text) &&
          /(?:最低|lowest).{0,45}(?:[€£]\s*\d|\d+(?:\.\d+)?\s*(?:EUR|欧元))/i.test(text)) continue;
      if (rule.key === "water" && !part.marketing) continue;
      for (const hit of positiveMatches(rule.pattern, text)) {
        if (rule.key === "water") {
          // Accessory names like "Waterproof Case" / "Waterproof Housing" are not a 5 ATM claim.
          if (/^\s+(?:case|housing|shell)\b/i.test(text.slice(hit.index! + hit[0].length))) continue;
          // Respect verified depth-rated waterproof specs (e.g., DJI 20 m / 60 m with Waterproof Case).
          if (hasConfirmedDepth && /\b\d+(?:\.\d+)?\s*(?:m|ft|feet)\b|\d+\s*米/i.test(text)) continue;
        }
        const medical = rule.key === "medical" || rule.key === "fda";
        const wellness = medical && p.market === "US" && category === "hardware" && rewrites[0][1].includes("wellness");
        const blocker = medical || rule.key === "available" || rule.key === "absolute" || rule.key === "recording-consent";
        const clause = wellness ? "FDA General Wellness Policy"
          : medical && p.market === "US" ? "FDA 产品宣称 + FTC 广告证实要求"
          : medical && p.market === "JP" && /医疗|medical|治[疗癒]|cure|treat/i.test(hit[0]) ? "日本《药机法》第 66 条"
          : rule.key === "recording-consent" ? (p.market === "EU" ? "欧盟 GDPR 录音知情同意 · 兼参加州刑法典 §632" : "加州刑法典 §632（California Penal Code §632）· 双方同意录音红线")
          : rule.key === "ai-hiring" ? (p.market === "EU" ? "欧盟 AI Act 高风险招聘规范 · 兼参 EEOC / NYC Local Law 144" : "美国 EEOC 招聘反歧视指引 + NYC Local Law 144")
          : rule.key === "employee-monitoring" ? (p.market === "EU" ? "欧盟 GDPR 职场透明告知义务" : "美国州级电子监控告知法（NY/CT/DE）")
          : rule.key === "meta-appearance" ? "Meta · Personal Health and Appearance"
          : rule.key === "eu-green" ? "EU Directive 2024/825 · 环保宣称"
          : rule.key === "eu-prior" ? "EU Omnibus 2019/2161 · 价格标示指令第 6a 条" : misleadingClause[p.market];
        const treatments = rule.key === "water"
          ? options(["改用耐水表述", "Water-resistant"], ["以已确认等级为准", "See the specified water-resistance rating and operating conditions."])
          : rule.key === "recording-consent"
            ? options(["改为事先征得与会者同意后录音（加州刑法典 §632）", "Record meetings with participants' prior consent"], ["删除隐蔽录音表述", ""])
          : rule.key === "ai-hiring"
            ? options(["改为经候选人同意的面试纪要（不用于自动筛选）", "Interview notes for the hiring team with candidate consent (not used for automated screening)."], ["删除招聘性格/打分表述", ""])
          : rule.key === "employee-monitoring"
            ? options(["改为经团队知情同意的会议汇总", "Shared meeting summaries and action items with team awareness and consent."], ["删除员工隐蔽监控表述", ""])
          : rule.key === "absolute" && /永不泄露|绝对安全|绝对隐私|never\s+leaks?|100\s*[%％]\s*secure/i.test(hit[0])
            ? options(["改为客观加密与安全说明", "Encrypted data transfer and storage; see security documentation for details."], ["删去绝对化安全承诺", ""])
          : rule.key === "absolute" && /零误差|零故障|zero\s+errors?/i.test(hit[0])
            ? options(["删去绝对零误差/零故障宣称", "AI-assisted transcription for review and editing."], ["删去这条宣称", ""])
          : rule.key === "absolute" && /秒杀/i.test(hit[0])
            ? options(["改为展示可核验规格", "Explore the verified product specifications."], ["删去贬低竞品表述", ""])
          : rule.key === "ranking" || rule.key === "literal"
            ? options(["改为展示可核验规格", "Explore the product specifications."], ["去掉比较或直译措辞", ""])
          : rule.key === "runtime" ? options(["去掉未证实的续航承诺", "See the verified battery specifications for details."])
          : rule.key === "available" ? options(["区分现有与计划功能", "See the current list of available features."])
          : rule.key === "eu-prior" ? options(["仅显示当前价格", "View the current price."], ["补齐活动参考价后再宣传", ""])
          : rule.key === "eu-green" ? options(["聚焦可核验的材料信息", "See the product specifications for materials."], ["去掉泛化环保描述", ""])
          : options(
            wellness ? rewrites[0] : [rewrites[0][0].replace(" + 免责脚注（推荐）", ""), rewrites[0][1]],
            rewrites[1],
          );
        const id = findingId("law-" + rule.key, part, hit[0]);
        if (!adLaw.has(id)) adLaw.set(id, {
          id, market: p.market, category: "adlaw", severity: blocker ? "blocker" : rule.level === "high" ? "high" : "medium",
          clause, title: "核对“" + hit[0] + "”宣称", location: part.location, excerpt: text, reason: rule.reason,
          targetField: target, copyKey: part.slot, copyMatch: part.slot ? hit[0] : undefined,
          injectDisclaimer: wellness ? wellnessDisclaimer : rule.key === "recording-consent" ? recordingConsentDisclaimer : undefined,
          options: treatments, selectedOption: null,
        });
        if (!copyOnly) break;
      }
    }

    const normalized = text.normalize("NFKC");
    for (const quantity of part.marketing ? findQuantities(normalized) : []) {
      const issue = guard(quantity, normalized);
      if (!issue) continue;
      const id = findingId("number-" + quantity.metric, part, quantity.raw);
      if (adLaw.has(id)) continue;
      adLaw.set(id, {
        id, market: p.market, category: "numeric_guard", severity: "high", clause: "Step 1 事实一致性校验",
        title: issue.title, location: part.location, excerpt: text, reason: "原文数值 " + quantity.raw + " · Step 1 " + issue.factHint,
        factHint: issue.factHint, targetField: target, copyKey: part.slot, copyMatch: part.slot ? quantity.raw : undefined,
        options: options(issue.safe ? ["对齐 Step 1 规格", issue.safe] : ["改为查看已确认规格", "See product specifications for confirmed details."]),
        selectedOption: null,
      });
    }
  }

  const addCultural = (key: string, dimension: CulturalDim, part: ScanText, excerpt: string,
      reason: string, treatments: ComplianceOption[], title: string, copyMatch?: string, blocker = false) => {
    const id = findingId("customs-" + key, part, excerpt);
    const target = targetField(part.slot);
    if (!cultural.has(id)) cultural.set(id, {
      id, market: p.market, dimension, severity: blocker ? "blocker" : "medium", title, reason, excerpt,
      location: part.location, options: treatments, selectedOption: null, targetField: target === "disclaimer" ? undefined : target,
      copyKey: part.slot, copyMatch, zhihuCite: "查看知乎礼节检索",
    });
  };

  const cultureRules = [
    { key: "dei", dim: "价值观与 DEI", pattern: /脸黄暗沉|白到发光|去黄|告别黄气|whiten (?:your|the) skin/i,
      reason: "将肤色评判改为对光泽与均匀观感的描述", first: ["聚焦光泽", "For a visibly more radiant look."], second: ["聚焦均匀观感", "For a more even-looking tone."] },
    { key: "jp-four", market: "JP", dim: "符号数字色彩", pattern: /(?:^|[^\d])(?:4|四)\s*(?:大|个|種|つ|reasons|must.buy)/i,
      reason: "本地化标题可避开有不吉利联想的数字 4，缩减清单时同步调整条目", first: ["改为 3 个亮点", "Three product highlights"], second: ["改为无数字标题", "Explore the product highlights"] },
    { key: "jp-cta", market: "JP", dim: "幽默与语境", pattern: /不买就亏|立即抢购|限时特惠|错过就没|buy now or|last chance/i,
      reason: "用礼貌邀请代替带压力的催单语气", first: ["礼貌邀请了解", "Please explore the product details at your convenience."], second: ["采用简洁行动引导", "Learn more"] },
    { key: "gcc", market: "GCC", dim: "宗教与节庆", pattern: /香槟|酒精|饮酒|红酒|猪肉|培根|比基尼|裸露|暴露着装|champagne|alcohol|pork|bacon|bikini|revealing outfit/i,
      reason: "按阿联酋媒体内容规范核对文化、价值观与画面语境，并复核具体投放地", first: ["改为日常使用场景", "Made for everyday moments."], second: ["用中性展示画面", "A product close-up in a neutral setting."], blocker: true },
  ] as const;

  const facts = (copyOnly ? [] : confirmedProductFacts(p)).map((fact): ScanText => ({
    text: fact.value, location: "Step 1 · " + fact.label, marketing: false,
  }));
  for (const part of [...copy, ...draft.filter((part) => part.marketing), ...facts]) {
    for (const rule of cultureRules) {
      if ("market" in rule && rule.market !== p.market) continue;
      const hit = positiveMatches(rule.pattern, part.text).next().value;
      if (!hit || /^(?:\s*free\b|\s*[- ]free\b)/i.test(part.text.slice(hit.index! + hit[0].length))) continue;
      addCultural(rule.key, rule.dim, part, hit[0].trim(), rule.reason, options([...rule.first], [...rule.second]),
        "调整“" + hit[0].trim() + "”的表达", undefined, "blocker" in rule && rule.blocker);
    }
    scanUnits(p.market, part, addCultural);
  }

  const rank = (finding: Finding) => finding.severity === "blocker" ? 0 : 1;
  if (copyOnly) return { adLaw: [...adLaw.values()], cultural: [...cultural.values()] };
  const existingLaw = p.adLawFindings;
  const existingCultural = p.culturalFindings;
  return {
    adLaw: retainDecisions([...adLaw.values()].sort((a, b) => rank(a) - rank(b)), existingLaw, p, copy),
    cultural: retainDecisions([...cultural.values()].sort((a, b) => rank(a) - rank(b)), existingCultural, p, copy),
  };
}

function scanUnits(market: MarketKey, part: ScanText, add: (key: string, dim: CulturalDim, part: ScanText,
    excerpt: string, reason: string, options: ComplianceOption[], title: string, match: string) => void) {
  const text = part.text;
  if (market !== "US" && market !== "EU") return;
  const isUs = market === "US";
  const re = isUs ? /(\d+(?:\.\d+)?)\s*(kg\b|g\b|克|ATM\b|米|m\b)/gi
    : /(-?\d+(?:\.\d+)?)\s*(lbs?\b|oz\b|°\s*F\b)/gi;
  for (const hit of text.matchAll(re)) {
    const n = Number(hit[1]);
    const unit = hit[2].toLowerCase();
    if (!isUs && unit === "oz" && /fl(?:uid)?\.?\s*$/i.test(text.slice(0, hit.index))) continue;
    const scope = text.slice(Math.max(0, hit.index! - 26), hit.index! + hit[0].length + 47);
    if (isUs && /^(?:m|米)$/.test(unit) && !/防水|深|ATM|resistan|depth|submer|underwater/i.test(scope)) continue;
    if (isUs ? /\d\s*(?:oz|lbs?|ft|feet)\b/i.test(scope) : /\d\s*(?:kg|g|°\s*C\b)/i.test(scope)) continue;
    const imperial = unit === "atm" ? Math.round(n * 10 / 0.3048) + " ft"
      : /^(?:m|米)$/.test(unit) ? Math.round(n / 0.3048) + " ft" : ((unit === "kg" ? n * 1000 : n) / 28.349523125).toFixed(2) + " oz";
    const metric = unit.startsWith("°") ? ((n - 32) * 5 / 9).toFixed(1) + " °C"
      : Math.round(n * (unit === "oz" ? 28.349523125 : 453.59237)) + " g";
    const primary = hit[1] + " " + (unit === "克" ? "g" : unit === "米" ? "m" : hit[2]);
    const converted = isUs ? imperial : metric;
    const dual = isUs ? primary + " (" + converted + (unit === "atm" ? " pressure equivalent" : "") + ")"
      : metric + " (" + primary + ")";
    add(isUs ? "us-units" : "eu-units", "度量衡习惯", part, hit[0],
      "换算为 " + converted + (unit === "atm" ? "；静水压力参考，按产品实测使用条件标示" : ""),
      options([isUs ? "补充美英双单位" : "改用公制", isUs ? dual : metric],
        ["双单位并列", isUs ? imperial + " · " + primary + (unit === "atm" ? " pressure equivalent" : "") : dual]),
      (isUs ? "美区双单位 · " : "欧盟公制 · ") + primary + " → " + converted, hit[0]);
  }
}

function retainDecisions<T extends Finding>(current: T[], previous: T[], p: ProjectData, copy: ScanText[]): T[] {
  const exact = new Map(previous.filter((f) => f.market === p.market).map((f) => [f.id, f]));
  const prior = new Map(previous.filter((f) => f.selectedOption).map((f) => [f.id, f]));
  for (const finding of current) {
    const sameMarket = exact.get(finding.id);
    const old = sameMarket?.selectedOption ? sameMarket : prior.get(finding.id);
    // Reintroduced claims in editable copy must be resolved again.
    if (!old?.selectedOption || finding.copyKey ||
        ("factHint" in finding && (!("factHint" in old) || finding.factHint !== old.factHint))) continue;
    const option = old.options.find((item) => item.id === old.selectedOption);
    if (finding.options.some((item) => item.id === option?.id && item.preview === option.preview)) finding.selectedOption = old.selectedOption;
  }
  const ids = new Set(current.map((finding) => finding.id));
  for (const old of exact.values()) {
    if (!old.selectedOption || !old.copyKey || ids.has(old.id)) continue;
    const option = old.options.find((item) => item.id === old.selectedOption);
    const content = copy.find((part) => part.slot === old.copyKey)?.text ?? "";
    if (option && (option.preview ? content.includes(option.preview) : !content)) current.push(old);
  }
  return current;
}

export function applyProductFinding(copy: ProductAdCopy | undefined, finding: Finding, option: ComplianceOption) {
  if (!copy) return;
  const slot = finding.copyKey;
  const match = finding.copyMatch;
  const replacement = "dimension" in finding && finding.dimension === "度量衡习惯";
  if (slot?.startsWith("bullet:")) {
    const index = Number(slot.split(":")[1]);
    const old = copy.bullets[index] ?? "";
    copy.bullets[index] = replacement && match ? old.replace(match, option.preview) : option.preview;
  } else if (slot && !slot.startsWith("bullet:")) {
    const field = slot as keyof typeof copyLabels;
    copy[field] = replacement && match ? (copy[field] ?? "").replace(match, option.preview) : option.preview;
  }
  if ("injectDisclaimer" in finding && finding.injectDisclaimer && option.id === "rewrite") {
    const old = copy.disclaimer ?? "";
    const alreadyCoversConsent = finding.injectDisclaimer === recordingConsentDisclaimer && /consent\s+before\s+recording|all-party\s+consent|Penal\s+Code\s*§?\s*632/i.test(old);
    if (!old.includes(finding.injectDisclaimer) && !alreadyCoversConsent) {
      copy.disclaimer = [old, finding.injectDisclaimer].filter(Boolean).join(" ");
    }
  }
}

export function productBlockers(p: ProjectData) {
  const { adLaw, cultural } = scanProductCompliance(p);
  return [...adLaw, ...cultural].filter((finding) => finding.severity === "blocker" && !finding.selectedOption);
}

export function productFindingLink(p: ProjectData, f: Finding) {
  const subject = "clause" in f ? f.clause : f.dimension;
  return zhihuSearchUrl(p.market + " " + subject + " " + f.excerpt.slice(0, 32) + " 出海广告");
}

