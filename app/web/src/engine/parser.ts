import type {
  AdLawFinding,
  CulturalFinding,
  DramaCue,
  FactItem,
  MarketKey,
  ProductAdCopy,
} from "../mock/store";
import { MARKET_META } from "../mock/store";

export interface UploadedFilePayload {
  name: string;
  size: string;
  type: string;
  content: string;
  status?: "parsed" | "unsupported" | "failed";
  note?: string;
  bytes?: number;
  role?: "evidence" | "draft";
  category?: string;
}

// Clean natural English translation rules (zero ugly [Localized Draft] prefixes)
const SENTENCE_RULES: [RegExp, string][] = [
  [/三年之期已到.*回府/, "Three years are up. The estate is hers again."],
  [/三年之期已到.*金丹/, "Three years are up—you've finally reached Golden Core."],
  [/三年之期已到.*签字/, "Three years are up. Sign the buyout agreement tonight."],
  [/跪下磕头认错/, "Drop the act and sign the settlement right now."],
  [/家族信托.*唯一签字人/, "Look closer. Only one name is on that trust—mine."],
  [/家族信托归我/, "This family trust belongs to me now."],
  [/彩礼.*进.*门/, "You expect to join this family without signing the pre-nup?"],
  [/庄园归我管.*搬出去/, "This estate is mine now. You have ten minutes to leave."],
  [/免费看全集/, "Watch Episodes 1–5 free. Unlock the full season in-app."],
  [/欢迎各位来到.*晚宴/, "Welcome everyone to tonight's corporate gala."],
  [/举起香槟庆祝/, "Raise your glasses to celebrate tonight's milestone."],
  [/晚宴露肩礼服/, "She steps into the grand hall in a striking evening gown."],
  [/顶级红酒.*敬酒/, "Pour a glass—I'm making a toast to the chairman."],
  [/入内门.*旧账.*清算/, "Now that I'm in the inner sect, it's time to settle old scores."],
  [/宗门大比.*擂台/, "Hold on. Sect rules stand—settle this in tomorrow's tournament."],
  [/明日擂台.*真正.*实力/, "Tomorrow's arena will show everyone what I can truly do."],
  // Product / Spec rules
  [/2%\s*植物胜肽.*玻尿酸/, "2% plant peptides + hyaluronic acid, fragrance-free & alcohol-free"],
  [/28\s*天.*保湿提亮/, "28-day user-tested hydration and visibly brighter tone"],
  [/26g.*钛合金/, "26g featherweight titanium memory frame"],
  [/IP68.*防水.*32GB/, "IP68 swim-ready waterproofing with built-in 32GB offline storage"],
  [/10\s*小时.*续航/, "Up to 10 hours lab-tested battery life with magnetic fast charge"],
  [/20\s*Bar.*180\s*秒/, "20-bar stable extraction heating cold water to 92°C in 180 seconds"],
  [/0\.8\s*lbs.*5\s*杯/, "Lightweight 360g portable body, up to 5 espressos per USB-C charge"],
  [/6\s*层.*主板.*钛合金/, "Custom 6-layer PCB housed in a Grade-5 titanium chassis"],
  [/5\s*ATM.*防水/, "5 ATM water resistance (164 ft) for daily swim tracking"],
];

export function localTranslateLine(zh: string): string {
  const clean = zh.replace(/^[-*•\d.\s]+/, "").trim();
  if (!clean) return "";
  if (!/[\u4e00-\u9fa5]/.test(clean)) return clean;

  for (const [re, en] of SENTENCE_RULES) {
    if (re.test(clean)) return en;
  }

  // Extract ASCII/numeric specs cleanly if present
  const tokens = clean.match(/[A-Za-z0-9][A-Za-z0-9.%/-]{1,24}/g) ?? [];
  if (tokens.length > 0) {
    return `Verified feature: ${tokens.join(" · ")} (ready for fine-tuning)`;
  }
  return "Localized English line ready for review and editing.";
}

export function extractStructuredFacts(raw: string, fallbackSource: string): FactItem[] {
  const lines = raw
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  const facts: FactItem[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const cleaned = line.replace(/^[-*•]\s*/, "").trim();
    const kv = cleaned.match(/^([^：:]{2,14})[：:]\s*(.{3,120})$/);
    if (kv) {
      const label = kv[1].trim();
      const value = kv[2].trim();
      if (!seen.has(label) && !/^(角色|台词|注)$/.test(label)) {
        seen.add(label);
        facts.push({
          id: `f-${Date.now().toString(36)}-${facts.length + 1}`,
          label,
          value,
          source: fallbackSource,
          status: "pending",
        });
      }
    }
    if (facts.length >= 6) break;
  }

  if (facts.length === 0) {
    const firstBody = lines.find((l) => l.length > 4) ?? "已导入初始资料";
    facts.push({
      id: `f-${Date.now().toString(36)}-1`,
      label: "核心内容摘要",
      value: firstBody.replace(/^[-*•]\s*/, "").slice(0, 90),
      source: fallbackSource,
      status: "pending",
    });
  }

  return facts;
}

export function buildProductCopyFromRaw(name: string, market: MarketKey, raw: string, facts: FactItem[]): ProductAdCopy {
  const asciiBrand =
    (name.match(/[A-Za-z][A-Za-z0-9 ]{1,18}/)?.[0] ||
      raw.match(/[A-Za-z][A-Za-z0-9 ]{2,18}/)?.[0] ||
      "ZHIHU BRIDGE")
      .trim()
      .toUpperCase();

  // Build clean English bullets from extracted facts (skipping headings & raw Chinese)
  const bulletCandidates: string[] = [];
  for (const f of facts) {
    if (f.label === "目标市场" || f.label === "产品名称") continue;
    const translated = localTranslateLine(f.value);
    if (translated && !bulletCandidates.includes(translated)) {
      bulletCandidates.push(translated);
    }
    if (bulletCandidates.length >= 3) break;
  }

  while (bulletCandidates.length < 3) {
    const defaults = [
      "Verified specifications backed by real testing data",
      "Culturally localized messaging aligned with target market standards",
      "Compliance-checked copy ready for social ads and landing pages",
    ];
    bulletCandidates.push(defaults[bulletCandidates.length]);
  }

  const headline =
    /精华|serum|护肤|胜肽/i.test(`${name} ${raw}`)
      ? `${asciiBrand}: Gentle Peptide Hydration, Zero Irritation.`
      : /耳机|buds|声学|音频/i.test(`${name} ${raw}`)
        ? `${asciiBrand}: Open-Ear Comfort Built for Every Mile.`
        : /咖啡|espresso|brew/i.test(`${name} ${raw}`)
          ? `${asciiBrand}: Real 20-Bar Espresso, Anywhere Off the Grid.`
          : `${asciiBrand}: Engineered for Everyday Clarity.`;

  const subheadline =
    bulletCandidates[0] && bulletCandidates[1]
      ? `${bulletCandidates[0]}. ${bulletCandidates[1]}.`
      : "Clean, compliance-ready English copy localized for your target market.";

  return {
    brand: asciiBrand,
    eyebrow: `${MARKET_META[market].short} Launch Campaign`,
    headline,
    subheadline,
    bullets: bulletCandidates.slice(0, 3),
    cta: "Learn More",
    posterRatio: "portrait",
    posterTheme: "clean-light",
    posterDesign: 3,
  };
}

export function parseSrtOrScript(raw: string): DramaCue[] {
  const text = raw.replace(/\r\n/g, "\n").trim();
  if (!text) return [];

  const srtRegex =
    /(\d+)\s*\n(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*\n([\s\S]*?)(?=\n\n|\n*$)/g;
  const cues: DramaCue[] = [];
  let match: RegExpExecArray | null;

  const toSec = (tc: string): number => {
    const [h, m, sMs] = tc.replace(",", ".").split(":");
    return Number(h) * 3600 + Number(m) * 60 + Number(sMs);
  };

  while ((match = srtRegex.exec(text)) !== null) {
    const idx = cues.length + 1;
    const start = match[2].replace(".", ",");
    const end = match[3].replace(".", ",");
    const dur = Math.max(1.2, +(toSec(end) - toSec(start)).toFixed(1));
    const lines = match[4]
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const zh = lines[0] ?? "";
    const en = lines[1] ?? localTranslateLine(zh);
    cues.push({
      id: `cue-${Date.now().toString(36)}-${idx}`,
      index: idx,
      timecode: `${start} --> ${end}`,
      durationSec: dur,
      speaker: `角色 ${idx}`,
      zh,
      en,
      note: "已从 SRT 时间轴自动解析",
    });
  }

  if (cues.length > 0) return cues;

  const plainLines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .slice(0, 30);

  return plainLines.map((line, i) => {
    const sep = line.match(/^([^：:]{1,12})[：:]\s*(.+)$/);
    const speaker = sep ? sep[1].trim() : `角色 ${i + 1}`;
    const zh = sep ? sep[2].trim() : line;
    const startSec = i * 3 + 1;
    const endSec = startSec + 3;
    const fmt = (s: number) => `00:00:${String(s).padStart(2, "0")},000`;
    return {
      id: `cue-${Date.now().toString(36)}-${i + 1}`,
      index: i + 1,
      timecode: `${fmt(startSec)} --> ${fmt(endSec)}`,
      durationSec: 3.0,
      speaker,
      zh,
      en: localTranslateLine(zh),
      note: "已从剧本文本自动拆句生成",
    };
  });
}

export function scanComplianceRules(
  fullText: string,
  market: MarketKey,
  projectName: string
): { adLaw: AdLawFinding[]; cultural: CulturalFinding[] } {
  const adLaw: AdLawFinding[] = [];
  const cultural: CulturalFinding[] = [];
  const uid = Date.now().toString(36);

  // Strip explicit parenthetical disclaimer notes like (注：无 3 天...) before matching claims
  const claimText = fullText.replace(/[（(]注[：:][^）)]*[）)]/g, "");

  // 1. Ad Law Rules
  const medMatch = claimText.match(/(医疗级[^\n。！,，]{0,10}|medical[- ]?grade|clinical[- ]?grade|3\s*天抚平法令纹|逆转肌龄)/i);
  if (medMatch) {
    adLaw.push({
      id: `law-med-${uid}`,
      market,
      severity: "blocker",
      clause: market === "JP" ? "日本《药机法》第 66 条" : "US FTC §255 & FDA Wellness Policy",
      title: "越界医疗/速效宣称（无临床认证）",
      location: `${projectName} · 检出正文`,
      excerpt: medMatch[0],
      reason: "普通消费品与护肤品禁止宣称医疗诊断或改变生理结构，须限定在日常健康追踪或视觉保湿体验。",
      options: [
        { id: "opt-med-a", label: "改为日常健康/视觉体验（推荐）", preview: "Helps visibly hydrate and smooth skin texture over 28 days." },
        { id: "opt-med-b", label: "仅保留温和实测参数描述", preview: "Dermatologist-tested gentle formula for everyday comfort." },
      ],
      selectedOption: null,
    });
  }

  const absMatch = claimText.match(/(全网最强|行业第一|吊打[^\n。！,，]{0,10}|100%\s*保证见效|guaranteed)/i);
  if (absMatch) {
    adLaw.push({
      id: `law-abs-${uid}`,
      market,
      severity: market === "JP" ? "blocker" : "high",
      clause:
        market === "JP"
          ? "日本《景品表示法》第 5 条 · 优良误认"
          : market === "GCC"
            ? "UAE Media Council · Art. 19"
            : "US FTC Endorsement Guides §255",
      title: "绝对化/贬损竞品宣称缺少第三方依据",
      location: `${projectName} · 核心卖点`,
      excerpt: absMatch[0],
      reason: "缺少独立第三方检测样本说明的绝对化用词与贬损对比，在欧美/日本极易触发监管处罚或拒审。",
      options: [
        { id: "opt-abs-a", label: "转为具体工艺与价值表达（推荐）", preview: "Luxury-grade craft without the retail markup." },
        { id: "opt-abs-b", label: "补充测试条件边界", preview: "Verified under standard internal lab testing conditions." },
      ],
      selectedOption: null,
    });
  }

  const attrMatch = claimText.match(/(你是不是也[^\n。？！]{0,14}|免费看全集|限时\s*50%\s*OFF|100%\s*Eco-friendly)/i);
  if (attrMatch) {
    const isEuPromo = /50%\s*OFF|Eco-friendly/i.test(attrMatch[0]);
    adLaw.push({
      id: `law-attr-${uid}`,
      market,
      severity: "blocker",
      clause: isEuPromo ? "EU Omnibus Directive 2019/2161" : "Meta / TikTok Ads · Personal Attributes",
      title: isEuPromo ? "限时折扣与泛化环保词缺少法定依据" : "触碰平台个人特征断言或诱导解锁红线",
      location: `${projectName} · 钩子/引导文案`,
      excerpt: attrMatch[0],
      reason: isEuPromo
        ? "欧盟要求划线折扣标注近 30 天最低价，且禁止无认证的 100% Eco-friendly 洗绿宣称。"
        : "Meta/TikTok 严禁反问用户外貌缺陷，也禁止对付费解锁短剧使用「免费看全集」误导文案。",
      options: isEuPromo
        ? [
            { id: "opt-eu-a", label: "规范促销与认证材料表述（推荐）", preview: "Launch offer valid through Sunday. FSC-certified packaging." },
            { id: "opt-eu-b", label: "聚焦 2 年欧盟法定质保", preview: "Direct pricing with 2-year EU statutory warranty." },
          ]
        : [
            { id: "opt-attr-a", label: "转为正向愿望/试看引导（推荐）", preview: "Ready for a brighter daily routine? Watch Episodes 1–5 free." },
            { id: "opt-attr-b", label: "改为第一人称体验分享", preview: "Why I upgraded my everyday routine—try it risk-free." },
          ],
      selectedOption: null,
    });
  }

  if (adLaw.length === 0) {
    adLaw.push({
      id: `law-ok-${uid}`,
      market,
      severity: "medium",
      clause:
        market === "GCC"
          ? "UAE Media Council · Art. 19"
          : market === "JP"
            ? "日本《景品表示法》合规建议"
            : market === "EU"
              ? "EU Omnibus Directive 2019/2161"
              : "US FTC Truth-in-Advertising",
      title: "未检出高危违禁词，建议保留标准免责声明",
      location: `${projectName} · 全文扫描`,
      excerpt: "当前文案基础合规",
      reason: "建议在发布页底部保留标准退换或免责声明，确保投放零拒审。",
      options: [
        { id: "opt-ok-a", label: "保持当前合规文案（推荐）", preview: "Standard consumer terms and 30-day return policy apply." },
        { id: "opt-ok-b", label: "追加适用条件脚注", preview: "Results may vary depending on individual usage." },
      ],
      selectedOption: "opt-ok-a",
    });
  }

  // 2. Cultural Customs Rules (5 Dimensions)
  const deiMatch = claimText.match(/(跪下磕头[^\n。！]{0,6}|野丫头|脸黄暗沉|白到发光|kowtow)/i);
  if (deiMatch) {
    cultural.push({
      id: `cul-dei-${uid}`,
      market,
      dimension: "价值观与 DEI",
      severity: "blocker",
      title: /脸黄|白到发光/.test(deiMatch[0]) ? "肤色焦虑/美白表述易触碰欧美 Colorism 敏感线" : "下跪羞辱/封建压迫桥段易触发海外差评",
      location: `${projectName} · 台词/文案`,
      excerpt: deiMatch[0],
      reason: /脸黄|白到发光/.test(deiMatch[0])
        ? "欧美市场忌讳将“去黄/变白”等同于美，应改为提亮光泽（radiance / even tone）。"
        : "欧美观众对人格羞辱与下跪顺从高度反感，建议转为法律协议、资产控制权等现代冲突。",
      zhihuCite: "知乎海外本地化踩坑复盘 · 1.8k 赞同",
      options: /脸黄|白到发光/.test(deiMatch[0])
        ? [
            { id: "opt-dei-a", label: "改为透亮光泽表达（推荐）", preview: "Supports a visibly brighter, more even-looking glow." },
            { id: "opt-dei-b", label: "聚焦水润通透感", preview: "Deep hydration for a fresh, dewy finish." },
          ]
        : [
            { id: "opt-dei-a", label: "改为法律/财务压迫感（推荐）", preview: "Drop the act and sign the settlement right now." },
            { id: "opt-dei-b", label: "改为冷峻驱逐台词", preview: "You don't belong here. Leave before I call security." },
          ],
      selectedOption: null,
    });
  }

  const gccMatch = claimText.match(/(香槟[^\n。！]{0,6}|顶级红酒|晚宴露肩礼服|猪肉|champagne|wine)/i);
  if (market === "GCC" || gccMatch) {
    cultural.push({
      id: `cul-gcc-${uid}`,
      market,
      dimension: "宗教与节庆",
      severity: market === "GCC" ? "blocker" : "medium",
      title: "饮酒/着装画面在中东市场存在宗教与风俗禁忌",
      location: `${projectName} · 场景/道具`,
      excerpt: gccMatch?.[0] ?? "社交宴会/饮品画面",
      reason: "海湾地区（GCC）严禁酒精饮品、猪肉及暴露着装画面，需替换为无酒精饮品与得体着装。",
      zhihuCite: "知乎中东出海避坑清单 · 1.6k 赞同",
      options: [
        { id: "opt-gcc-a", label: "替换为无酒精晚宴/阿拉伯咖啡（推荐）", preview: "Sparkling date juice toast with modest evening attire." },
        { id: "opt-gcc-b", label: "使用中景人物对话规避道具", preview: "Focus framing on facial expressions without drink props." },
      ],
      selectedOption: null,
    });
  }

  const jpMatch = claimText.match(/(4\s*大必买|不买就亏了|白菊)/i);
  if (market === "JP" || jpMatch) {
    cultural.push({
      id: `cul-jp-${uid}`,
      market,
      dimension: "符号数字色彩",
      severity: "high",
      title: "日本受众忌讳数字「4」与压迫式催单语气",
      location: `${projectName} · 编号与 CTA`,
      excerpt: jpMatch?.[0] ?? "数字 4 / 强推销语气",
      reason: "日本文化忌讳数字 4（谐音死），且受众反感压迫式催单，偏好克制礼貌的「ご提案」口吻。",
      zhihuCite: "知乎日本跨境营销专栏 · 980 赞同",
      options: [
        { id: "opt-jp-a", label: "精简为 3 大亮点 + 礼貌引导（推荐）", preview: "3 Key Features — Discover how it fits your daily run." },
        { id: "opt-jp-b", label: "取消数字编号改为场景展示", preview: "Engineered for running, swimming, and everyday comfort." },
      ],
      selectedOption: null,
    });
  }

  if (/(彩礼|过门|金丹期|宗门大比)/.test(claimText)) {
    cultural.push({
      id: `cul-ctx-${uid}`,
      market,
      dimension: "幽默与语境",
      severity: "medium",
      title: "中式特定文化词（彩礼/修仙境界）需对齐海外认知锚点",
      location: `${projectName} · 剧情台词`,
      excerpt: claimText.match(/(彩礼|金丹期|宗门大比)/)?.[0] ?? "中式文化词",
      reason: "直接字面翻译易让海外观众一头雾水，建议转为婚前协议（Pre-nup）或海外网文通用境界词（Golden Core）。",
      zhihuCite: "知乎跨文化影视/网文出海讨论 · 1.1k 赞同",
      options: [
        { id: "opt-ctx-a", label: "采用海外通用锚点词（推荐）", preview: "Align with Pre-nup / Golden Core standard overseas terms." },
        { id: "opt-ctx-b", label: "保留原词并补充简短语境", preview: "Keep original term with a brief contextual cue." },
      ],
      selectedOption: null,
    });
  }

  if (/(lbs|oz|°F)/.test(claimText) && market === "EU") {
    cultural.push({
      id: `cul-eu-u-${uid}`,
      market,
      dimension: "度量衡习惯",
      severity: "medium",
      title: "欧盟市场检测到英制单位（lbs/oz），需转为公制（g/ml）",
      location: `${projectName} · 规格参数`,
      excerpt: claimText.match(/[0-9.]+\s*(lbs|oz)/i)?.[0] ?? "lbs / oz",
      reason: "欧洲消费者习惯公制单位（g / kg / ml / °C），保留美式英制会显著降低本地信任感。",
      zhihuCite: "知乎欧洲独立站本地化清单 · 640 赞同",
      options: [
        { id: "opt-euu-a", label: "自动换算为公制单位（推荐）", preview: "Lightweight 360g portable body with USB-C fast charging." },
        { id: "opt-euu-b", label: "公英制双标兼容英国用户", preview: "360g (0.8 lbs) portable body with USB-C fast charging." },
      ],
      selectedOption: null,
    });
  }

  if (cultural.length === 0) {
    cultural.push({
      id: `cul-unit-${uid}`,
      market,
      dimension: "度量衡习惯",
      severity: "medium",
      title: market === "US" ? "美区建议补充盎司/英尺等英制换算" : "建议统一目标地区度量衡与日期格式",
      location: `${projectName} · 参数与时间`,
      excerpt: "公英制/日期格式校验",
      reason: "符合当地日常度量衡习惯可显著提升海外用户的专业信任感。",
      zhihuCite: "知乎出海本地化细节清单 · 860 赞同",
      options: [
        { id: "opt-u-a", label: "采用目标市场本地单位（推荐）", preview: market === "US" ? "Use US imperial + metric dual units (e.g. 0.13 oz / 3.8 g)." : "Use standard metric units and DD/MM/YYYY date format." },
        { id: "opt-u-b", label: "保持国际标准公制", preview: "Keep clean international metric units." },
      ],
      selectedOption: "opt-u-a",
    });
  }

  return { adLaw, cultural };
}
