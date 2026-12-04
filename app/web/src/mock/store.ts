import {
  buildSingleCorpusInsight,
  buildZhihuSearchUrl,
  extractCharacterProfiles,
  extractMatchedCorpusInsights,
  getPresetPackInsights,
  IDIOM_PROVERB_CORPUS,
  planTimelineFixes,
  type CorpusPackKey,
  type TimelineFixPreview,
} from "../engine/knowledgeBase";
import {
  buildDramaExport,
  buildProductCopyFromRaw,
  extractStructuredFacts,
  localTranslateLine,
  parseSrtOrScript,
  parseTimecodeRange,
  scanComplianceRules,
  type DramaExportFormat,
  type UploadedFilePayload,
} from "../engine/parser";
import type { PosterRatio, PosterTheme } from "../engine/poster";

export type StepKey = "materials" | "insights" | "content" | "review";
export type ScenarioKey = "product" | "drama";
export type MarketKey = "US" | "GCC" | "JP" | "EU";
export type LangKey = "en" | "ja" | "ar" | "es";
export type PlatformKey = "general" | "tiktok" | "youtube" | "bilibili" | "meta";
export type ReviewTab = "adlaw" | "customs";

export const LANG_META: Record<
  LangKey,
  { label: string; short: string; englishName: string; maxCps: number; maxCpl: number }
> = {
  en: { label: "英语（EN）", short: "英语", englishName: "English", maxCps: 22, maxCpl: 64 },
  ja: { label: "日语（JA）", short: "日语", englishName: "Japanese", maxCps: 11, maxCpl: 32 },
  ar: { label: "阿拉伯语（AR）", short: "阿语", englishName: "Arabic", maxCps: 20, maxCpl: 58 },
  es: { label: "西班牙语（ES）", short: "西语", englishName: "Spanish", maxCps: 22, maxCpl: 64 },
};

export function defaultLangForMarket(market: MarketKey): LangKey {
  if (market === "JP") return "ja";
  if (market === "GCC") return "ar";
  return "en";
}

export const PLATFORM_META: Record<
  PlatformKey,
  { label: string; short: string; policyHint: string; aiStyleHint: string }
> = {
  general: {
    label: "默认通用平台",
    short: "通用平台",
    policyHint: "跨平台通用法规与文化基线",
    aiStyleHint: "Use clean, natural, compliance-safe phrasing suitable across major global platforms.",
  },
  tiktok: {
    label: "TikTok / ReelShort",
    short: "TikTok",
    policyHint: "TikTok 防限流 Algospeak（避开暴力/精神污名/站外导流，推荐 cooked / unhinged / out of pocket 等爆款口语）",
    aiStyleHint:
      "Target TikTok / ReelShort vertical drama audience. Avoid shadowban triggers (kill/murder/suicide/psycho/free full episodes); prefer viral, punchy Gen-Z/drama phrasing like 'cooked', 'unhinged', 'out of pocket', 'take them down', 'drop her @'.",
  },
  youtube: {
    label: "YouTube（防黄标）",
    short: "YouTube",
    policyHint: "YouTube 广告主友好规范（重点严防前 30 秒暴力/粗口/战争词汇触发 Limited Ads 黄标）",
    aiStyleHint:
      "Target YouTube Advertiser-Friendly (green-icon) monetization standards. Strictly avoid graphic violence, death, war, or profanity especially in the opening 30 seconds; use clean high-tension phrasing like 'take down', 'clash', 'lose control', 'cross the line'.",
  },
  bilibili: {
    label: "B站（哔哩哔哩）",
    short: "B站",
    policyHint: "B站防隐形限流与社区友好规范（严防暴力直白词/拉踩网暴/诱导三连/私域导流，适配弹幕玩梗语境）",
    aiStyleHint:
      "Target Bilibili bilingual/drama audience. Avoid graphic violence, harassment, or off-platform funneling; keep English crisp and witty so it pairs naturally with popular Bilibili-safe phrasing (game over / rattled / absurd).",
  },
  meta: {
    label: "Meta / IG Reels",
    short: "Meta",
    policyHint: "Meta Ads 防拒审红线（严禁 Personal Attributes 外貌痛点断言、免费全集误导与夸大承诺）",
    aiStyleHint:
      "Target Meta / Instagram Reels ad & drama policy. Never assert user personal attributes or misleading free promises; frame hooks around curiosity, story conflict, and positive aspiration.",
  },
};
export type CulturalDim = "宗教与节庆" | "价值观与 DEI" | "符号数字色彩" | "幽默与语境" | "度量衡习惯";

export const SCENARIO_META: Record<ScenarioKey, { label: string; short: string; defaultChannel: string }> = {
  product: {
    label: "产品广告与海报",
    short: "广告与海报",
    defaultChannel: "TikTok / Meta Ads & 海报",
  },
  drama: {
    label: "AI 短剧字幕",
    short: "AI 短剧",
    defaultChannel: "ReelShort / YouTube 短剧",
  },
};

export const MARKET_META: Record<MarketKey, { label: string; short: string; lawFramework: string }> = {
  US: { label: "北美（US）", short: "北美 US", lawFramework: "美国 FTC §255 + FDA + Meta/TikTok 投流政策" },
  GCC: { label: "中东（GCC）", short: "中东 GCC", lawFramework: "阿联酋 UAE 媒体委员会广告准则 + GCC 宗教内容规范" },
  JP: { label: "日本（JP）", short: "日本 JP", lawFramework: "日本《景品表示法》+《药机法》广告审查标准" },
  EU: { label: "欧盟（EU）", short: "欧盟 EU", lawFramework: "欧盟 Omnibus 消费者指令 + CE/GDPR 宣称规范" },
};

export const TONE_OPTIONS = ["自然生活化", "强冲突快节奏", "克制专业", "高转化口播"] as const;
export const DEFAULT_TONE = "自然生活化";

export const CULTURAL_DIMS: CulturalDim[] = [
  "宗教与节庆",
  "价值观与 DEI",
  "符号数字色彩",
  "幽默与语境",
  "度量衡习惯",
];

export interface SourceFile {
  id: string;
  name: string;
  size: string;
  type: string;
  content?: string;
}

export interface FactItem {
  id: string;
  label: string;
  value: string;
  source: string;
  status: "confirmed" | "pending";
}

export interface InsightItem {
  id: string;
  term: string;
  literal: string;
  localized: string;
  reason: string;
  zhihuCite: string;
  zhihuUrl?: string;
  enabled: boolean;
  lang?: LangKey;
  origin?: "ai" | "auto" | "manual" | "corpus";
}

export interface CharacterProfile {
  speaker: string;
  targetName: string;
  voiceStyle: string;
  lineCount: number;
}

export interface DramaCue {
  id: string;
  index: number;
  timecode: string;
  durationSec: number;
  speaker: string;
  zh: string;
  en: string;
  note?: string;
  complianceTag?: string;
}

export interface ProductAdCopy {
  brand: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  bullets: string[];
  cta: string;
  posterRatio: PosterRatio;
  posterTheme: PosterTheme;
}

export interface ComplianceOption {
  id: string;
  label: string;
  preview: string;
}

export interface AdLawFinding {
  id: string;
  market: MarketKey;
  severity: "blocker" | "high" | "medium";
  clause: string;
  title: string;
  location: string;
  excerpt: string;
  reason: string;
  zhihuCite?: string;
  zhihuUrl?: string;
  options: ComplianceOption[];
  selectedOption: string | null;
}

export interface CulturalFinding {
  id: string;
  market: MarketKey;
  dimension: CulturalDim;
  severity: "blocker" | "high" | "medium";
  title: string;
  location: string;
  excerpt: string;
  reason: string;
  zhihuCite: string;
  zhihuUrl?: string;
  options: ComplianceOption[];
  selectedOption: string | null;
}

export interface ProjectData {
  id: string;
  name: string;
  scenario: ScenarioKey;
  market: MarketKey;
  targetLang?: LangKey;
  platform?: PlatformKey;
  channel: string;
  tone: string;
  updatedAt: string;
  isDemo?: boolean;
  unlockedSteps?: StepKey[];
  needsAiFactExtraction?: boolean;
  aiFactExtractError?: string;
  sources: SourceFile[];
  facts: FactItem[];
  insights: InsightItem[];
  characters?: CharacterProfile[];
  lastTimelineFixNote?: string;
  lastTimelineFixes?: TimelineFixPreview[];
  productCopy?: ProductAdCopy;
  dramaCues?: DramaCue[];
  adLawFindings: AdLawFinding[];
  culturalFindings: CulturalFinding[];
}

const STORAGE_KEY = "zb-projects-v5";

const INITIAL_PROJECTS: ProjectData[] = [
  {
    id: "pulsering-x1",
    name: "PulseRing X1 智能戒指 · 出海广告与海报",
    scenario: "product",
    market: "US",
    channel: "Kickstarter / Meta Ads",
    tone: "克制专业",
    updatedAt: "内置示例",
    isDemo: true,
    sources: [
      { id: "s1", name: "PulseRing_X1_产品说明_v1.2.md", size: "2.0 KB", type: "MD" },
      { id: "s2", name: "中文预热营销初稿.docx", size: "1.3 KB", type: "DOCX" },
    ],
    facts: [
      { id: "f1", label: "PCB 结构", value: "定制 6 层高密度主板，五级钛合金外壳", source: "产品说明 P1", status: "confirmed" },
      { id: "f2", label: "防水与续航", value: "5 ATM 游泳级防水，实验室典型续航 5–7 天", source: "硬件规格表", status: "confirmed" },
      { id: "f3", label: "认证边界", value: "日常健康追踪（非 FDA 医疗诊断器械）", source: "认证清单", status: "pending" },
    ],
    insights: [
      {
        id: "i1",
        term: "高密度堆料主板",
        literal: "High-density stacking motherboard",
        localized: "Custom 6-layer PCB with curated components",
        reason: "英文语境下 stacking 易产生歧义，改为具体层数与选型更可信。",
        zhihuCite: "知乎硬件出海讨论 · 1.2k 赞同",
        enabled: true,
      },
      {
        id: "i2",
        term: "全天候医疗级预警",
        literal: "24/7 medical-grade cardiac alert",
        localized: "Continuous wellness insights (non-medical)",
        reason: "避开 FDA 医疗器械审核红线，防止海外众筹与投流被下架。",
        zhihuCite: "知乎跨境硬件合规帖 · 980 赞同",
        enabled: true,
      },
    ],
    productCopy: {
      brand: "PULSERING X1",
      eyebrow: "Smart Health Ring · Kickstarter Launch",
      headline: "Precision Wellness, Engineered on a 6-Layer PCB.",
      subheadline: "Featherweight titanium shell with high-precision optical sensors for sleep, HRV, and daily recovery.",
      bullets: [
        "Custom 6-layer PCB with curated low-power components",
        "5 ATM water resistance (164 ft) for daily swim tracking",
        "Up to 5–7 days lab-tested battery life without screens",
      ],
      cta: "Reserve Early Bird",
      posterRatio: "portrait",
      posterTheme: "zhihu-blue",
    },
    adLawFindings: [
      {
        id: "p-law-1",
        market: "US",
        severity: "blocker",
        clause: "FDA General Wellness Policy",
        title: "初稿含“医疗级预警”，无 FDA 认证禁止投放",
        location: "产品广告初稿 · 核心卖点",
        excerpt: "全天候医疗级心电预警",
        reason: "北美平台严格区分一般健康追踪（Wellness）与医疗器械，须改为日常健康洞察并补充免责。",
        options: [
          { id: "pl-1a", label: "改为日常健康追踪（推荐）", preview: "High-precision optical sensors for daily wellness insights (not a medical device)." },
          { id: "pl-1b", label: "仅陈述传感器规格", preview: "Dual-wavelength optical PPG sensors for sleep and HRV tracking." },
        ],
        selectedOption: null,
      },
    ],
    culturalFindings: [
      {
        id: "p-cul-1",
        market: "US",
        dimension: "度量衡习惯",
        severity: "medium",
        title: "美区海报建议补充英制单位（oz / ft）",
        location: "海报卖点第 2 条",
        excerpt: "仅标注 3.8g / 50 米防水",
        reason: "北美消费者对 50m 缺乏直观体感，补充 164 ft 更容易理解。",
        zhihuCite: "知乎 Kickstarter 众筹复盘 · 860 赞同",
        options: [
          { id: "pc-1a", label: "采用美英双单位（推荐）", preview: "5 ATM water resistance (164 ft) for daily swim tracking" },
          { id: "pc-1b", label: "保持国际标准公制", preview: "5 ATM (50 m) water resistance for daily swim tracking" },
        ],
        selectedOption: "pc-1a",
      },
    ],
  },
  {
    id: "heir-ep01",
    name: "《豪门真千金归来》第 1 集 · 短剧字幕",
    scenario: "drama",
    market: "US",
    channel: "ReelShort / YouTube 短剧",
    tone: "强冲突快节奏",
    updatedAt: "内置示例",
    isDemo: true,
    sources: [
      { id: "s1", name: "EP01_原始时间轴.srt", size: "18 KB", type: "SRT" },
      { id: "s2", name: "人物关系与人设表.csv", size: "6 KB", type: "CSV" },
    ],
    facts: [
      { id: "f1", label: "核心爽点", value: "女主隐忍 3 年后以家族信托唯一受益人身份回归", source: "剧本 S01", status: "confirmed" },
      { id: "f2", label: "字幕规范", value: "单行 ≤ 42 字符，阅读速率 CPS ≤ 17 字符/秒", source: "ReelShort 规范", status: "confirmed" },
      { id: "f3", label: "角色译名", value: "林晚 → Evelyn；继母 → Victoria", source: "人设表", status: "pending" },
    ],
    insights: [
      {
        id: "i1",
        term: "三年之期已到，恭迎小姐回府",
        literal: "The 3-year period has arrived, welcome Miss back to the mansion",
        localized: "Three years are up. The estate is hers.",
        reason: "直译节奏拖沓；压缩为短句更符合北美短剧前 3 秒钩子节奏。",
        zhihuCite: "知乎海外短剧编剧讨论 · 2.4k 赞同",
        enabled: true,
      },
      {
        id: "i2",
        term: "还不快给老爷跪下磕头认错",
        literal: "Kneel down and kowtow to the master to admit your mistake",
        localized: "Drop the act and sign the settlement.",
        reason: "欧美观众对“下跪磕头”极易产生封建压迫反感，改为签和解协议保留冲突张力。",
        zhihuCite: "知乎短剧出海本土化专栏 · 1.8k 赞同",
        enabled: true,
      },
    ],
    dramaCues: [
      {
        id: "c1",
        index: 1,
        timecode: "00:00:01,200 --> 00:00:04,000",
        durationSec: 2.8,
        speaker: "管家 · Arthur",
        zh: "三年之期已到，恭迎大小姐回府！",
        en: "Three years are up. The estate is hers.",
        note: "前 3 秒钩子 · 语速达标",
      },
      {
        id: "c2",
        index: 2,
        timecode: "00:00:04,300 --> 00:00:07,500",
        durationSec: 3.2,
        speaker: "继母 · Victoria",
        zh: "一个被赶出门的野丫头，还不快跪下磕头认错！",
        en: "Drop the act and sign the settlement now.",
        note: "礼节适配 · 已去除下跪羞辱表述",
      },
      {
        id: "c3",
        index: 3,
        timecode: "00:00:07,800 --> 00:00:11,200",
        durationSec: 3.4,
        speaker: "女主 · Evelyn",
        zh: "看清楚，这份家族信托的唯一签字人，是我。",
        en: "Look closer. Only one name is on that trust—mine.",
        note: "爽点反转 · Trust Fund 锚点",
      },
    ],
    adLawFindings: [
      {
        id: "d-law-1",
        market: "US",
        severity: "high",
        clause: "TikTok / YouTube Paid Drama Disclosure",
        title: "切片投流结尾禁止使用“免费看全集”误导",
        location: "EP01 结尾 00:58 引导贴片",
        excerpt: "点击免费看全集！",
        reason: "按集解锁的短剧在北美严禁宣称“免费看全集”，须标明试看集数。",
        options: [
          { id: "dl-1a", label: "改为试看引导（推荐）", preview: "Watch Episodes 1–5 free. Unlock the full season in-app." },
          { id: "dl-1b", label: "强调立即追更", preview: "Stream the next episode now in the app." },
        ],
        selectedOption: null,
      },
    ],
    culturalFindings: [
      {
        id: "d-cul-1",
        market: "US",
        dimension: "价值观与 DEI",
        severity: "blocker",
        title: "“跪下磕头”与羞辱女性台词易触发北美差评",
        location: "EP01 · 字幕 #02",
        excerpt: "一个被赶出门的野丫头，还不快跪下磕头认错！",
        reason: "欧美女性向短剧观众对下跪顺从、人格羞辱高度敏感，易引发 Toxic 差评。",
        zhihuCite: "知乎海外短剧复盘 · 1.8k 赞同",
        options: [
          { id: "dc-1a", label: "转为法律/财务压迫感（推荐）", preview: "Drop the act and sign the settlement now." },
          { id: "dc-1b", label: "改为冷峻驱逐台词", preview: "You don't belong here. Leave before I call security." },
        ],
        selectedOption: "dc-1a",
      },
      {
        id: "d-cul-2",
        market: "US",
        dimension: "幽默与语境",
        severity: "medium",
        title: "“彩礼 / 过门”缺乏北美观众生活锚点",
        location: "EP01 · 后续剧情",
        excerpt: "连一分钱彩礼都没给就想进门？",
        reason: "建议转为婚前协议（Pre-nup）或信托条款冲突，海外观众一秒看懂。",
        zhihuCite: "知乎中美婚恋文化对比 · 940 赞同",
        options: [
          { id: "dc-2a", label: "改为婚前协议冲突（推荐）", preview: "You expect to join this family without signing the pre-nup?" },
          { id: "dc-2b", label: "改为家族董事会席位", preview: "You think a ring alone earns you a seat on the board?" },
        ],
        selectedOption: null,
      },
    ],
  },
];

class ProjectStore {
  projects: ProjectData[] = [];

  constructor() {
    this.load();
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProjectData[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.projects = parsed;
          // Auto-clean stale English placeholders & legacy regex-bug SRT timecode facts from earlier sessions
          let dirty = false;
          for (const p of this.projects) {
            const lang = this.getTargetLang(p);
            const before = JSON.stringify(p.dramaCues);
            this.relocalizeCorpusInsightsForLang(p, lang);
            if (JSON.stringify(p.dramaCues) !== before) dirty = true;
            const beforeFacts = p.facts.length;
            p.facts = p.facts.filter((f) => !(/^\d{1,2}$/.test(f.label.trim()) && f.value.includes("-->")));
            if (p.facts.length !== beforeFacts) {
              p.needsAiFactExtraction = true;
              dirty = true;
            }
          }
          if (dirty) this.save();
          return;
        }
      }
    } catch {
      // ignore
    }
    this.projects = structuredClone(INITIAL_PROJECTS);
  }

  save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
    } catch {
      // ignore quota error
    }
  }

  resetDefaults(): void {
    this.projects = structuredClone(INITIAL_PROJECTS);
    this.save();
  }

  list(filter: "all" | ScenarioKey = "all"): ProjectData[] {
    if (filter === "all") return this.projects;
    return this.projects.filter((p) => p.scenario === filter);
  }

  get(id: string): ProjectData {
    return this.projects.find((p) => p.id === id) ?? this.projects[0];
  }

  deleteProject(id: string): void {
    this.projects = this.projects.filter((p) => p.id !== id);
    if (this.projects.length === 0) this.projects = structuredClone(INITIAL_PROJECTS);
    this.save();
  }

  private collectAllText(p: ProjectData): string {
    const parts: string[] = [p.name];
    for (const f of p.facts) parts.push(f.value);
    for (const s of p.sources) if (s.content) parts.push(s.content);
    if (p.productCopy) {
      parts.push(p.productCopy.headline, p.productCopy.subheadline, ...p.productCopy.bullets, p.productCopy.cta);
    }
    if (p.dramaCues) {
      for (const c of p.dramaCues) parts.push(c.zh, c.en);
    }
    return parts.join("\n");
  }

  getAdLawFindings(p: ProjectData): AdLawFinding[] {
    const list = p.adLawFindings.filter((f) => f.market === p.market);
    if (list.length > 0) return list;
    const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name, p.scenario, p.platform ?? "general");
    p.adLawFindings.push(...scanned.adLaw);
    this.save();
    return scanned.adLaw;
  }

  getCulturalFindings(p: ProjectData): CulturalFinding[] {
    const list = p.culturalFindings.filter((f) => f.market === p.market);
    if (list.length > 0) return list;
    const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name, p.scenario, p.platform ?? "general");
    p.culturalFindings.push(...scanned.cultural);
    this.save();
    return scanned.cultural;
  }

  rescanProject(projectId: string): ProjectData {
    const p = this.get(projectId);
    const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name, p.scenario, p.platform ?? "general");
    p.adLawFindings = [...p.adLawFindings.filter((f) => f.market !== p.market), ...scanned.adLaw];
    p.culturalFindings = [...p.culturalFindings.filter((f) => f.market !== p.market), ...scanned.cultural];
    p.updatedAt = "刚刚重新扫描";
    this.save();
    return p;
  }

  openCount(p: ProjectData): number {
    const openFacts = p.facts.filter((f) => f.status === "pending").length;
    const openLaw = this.getAdLawFindings(p).filter((f) => !f.selectedOption).length;
    const openCul = this.getCulturalFindings(p).filter((f) => !f.selectedOption).length;
    return openFacts + openLaw + openCul;
  }

  progressPct(p: ProjectData): number {
    const law = this.getAdLawFindings(p);
    const cul = this.getCulturalFindings(p);
    const total = p.facts.length + law.length + cul.length;
    if (total === 0) return 100;
    const done =
      p.facts.filter((f) => f.status === "confirmed").length +
      law.filter((f) => Boolean(f.selectedOption)).length +
      cul.filter((f) => Boolean(f.selectedOption)).length;
    return Math.round((done / total) * 100);
  }

  // --- Step Unlock & Fact CRUD ---
  isStepUnlocked(p: ProjectData, step: StepKey): boolean {
    if (p.isDemo) return true;
    const list = p.unlockedSteps ?? ["materials"];
    return list.includes(step);
  }

  unlockStep(projectId: string, step: StepKey): ProjectData {
    const p = this.get(projectId);
    if (!p.unlockedSteps) p.unlockedSteps = ["materials"];
    if (!p.unlockedSteps.includes(step)) p.unlockedSteps.push(step);
    this.save();
    return p;
  }

  confirmAllFacts(projectId: string): ProjectData {
    const p = this.get(projectId);
    for (const f of p.facts) f.status = "confirmed";
    p.updatedAt = "已一键确认全部事实";
    this.save();
    return p;
  }

  attachZhihuToFindings(projectId: string, cite: string, url: string): void {
    const p = this.get(projectId);
    for (const f of this.getAdLawFindings(p)) {
      if (!f.zhihuUrl) {
        f.zhihuCite = cite;
        f.zhihuUrl = url;
      }
    }
    for (const c of this.getCulturalFindings(p)) {
      if (!c.zhihuUrl) {
        c.zhihuUrl = url;
      }
    }
    this.save();
  }

  toggleFact(projectId: string, factId: string): ProjectData {
    const p = this.get(projectId);
    const f = p.facts.find((x) => x.id === factId);
    if (f) f.status = f.status === "confirmed" ? "pending" : "confirmed";
    this.save();
    return p;
  }

  addFact(projectId: string, label: string, value: string): ProjectData {
    const p = this.get(projectId);
    if (label.trim() && value.trim()) {
      p.facts.push({
        id: `f-${Date.now().toString(36)}`,
        label: label.trim(),
        value: value.trim(),
        source: "人工补充",
        status: "confirmed",
      });
      p.updatedAt = "刚刚更新";
      this.save();
    }
    return p;
  }

  updateFact(projectId: string, factId: string, label: string, value: string): ProjectData {
    const p = this.get(projectId);
    const f = p.facts.find((x) => x.id === factId);
    if (f) {
      if (label.trim()) f.label = label.trim();
      if (value.trim()) f.value = value.trim();
      f.source = f.source.includes("已矫正") ? f.source : `${f.source} · 已矫正`;
      f.status = "confirmed";
      p.updatedAt = "已矫正核心事实";
      this.save();
    }
    return p;
  }

  replaceAiExtractedFacts(
    projectId: string,
    items: { label: string; value: string; source?: string }[]
  ): ProjectData {
    const p = this.get(projectId);
    // Keep manually added/confirmed facts and project config facts; replace pending placeholder/previous AI facts
    const preserved = p.facts.filter(
      (f) =>
        f.label === "目标市场" ||
        f.source.includes("人工") ||
        f.source.includes("已矫正") ||
        (f.status === "confirmed" && !/^(SRT 字幕规模|核心内容摘要)$/.test(f.label))
    );
    const seen = new Set(preserved.map((f) => f.label));
    const fresh: FactItem[] = [];
    for (const item of items) {
      const label = (item.label || "").trim().slice(0, 24);
      const value = (item.value || "").trim().slice(0, 200);
      if (!label || !value || seen.has(label)) continue;
      seen.add(label);
      fresh.push({
        id: `f-ai-${Date.now().toString(36)}-${fresh.length + 1}`,
        label,
        value,
        source: item.source || "AI Agent 提取",
        status: "pending",
      });
    }
    p.facts = [...fresh, ...preserved];
    p.needsAiFactExtraction = false;
    p.aiFactExtractError = undefined;
    p.updatedAt = `AI 已提取 ${fresh.length} 条核心事实`;
    this.save();
    return p;
  }

  setAiFactExtractError(projectId: string, errMsg?: string): ProjectData {
    const p = this.get(projectId);
    p.needsAiFactExtraction = false;
    p.aiFactExtractError = errMsg;
    this.save();
    return p;
  }

  deleteFact(projectId: string, factId: string): ProjectData {
    const p = this.get(projectId);
    p.facts = p.facts.filter((f) => f.id !== factId);
    this.save();
    return p;
  }

  // --- Insight CRUD, Target-Language Corpus Sync & Character Consistency ---
  getTargetLang(p: ProjectData): LangKey {
    return p.targetLang ?? defaultLangForMarket(p.market);
  }

  getCharacters(p: ProjectData): CharacterProfile[] {
    if (p.characters && p.characters.length > 0) return p.characters;
    if (!p.dramaCues || p.dramaCues.length === 0) return [];
    p.characters = extractCharacterProfiles(p.dramaCues, this.getTargetLang(p));
    this.save();
    return p.characters;
  }

  updateCharacter(projectId: string, speaker: string, targetName: string, voiceStyle: string): ProjectData {
    const p = this.get(projectId);
    const chars = this.getCharacters(p);
    const hit = chars.find((c) => c.speaker === speaker);
    if (hit) {
      if (targetName.trim()) hit.targetName = targetName.trim();
      if (voiceStyle.trim()) hit.voiceStyle = voiceStyle.trim();
      p.updatedAt = "已更新人物设定一致性";
      this.save();
    }
    return p;
  }

  fixTimelineOverlaps(projectId: string, mode: "overlaps" | "all" = "overlaps"): { count: number; summary: string } {
    const p = this.get(projectId);
    if (!p.dramaCues || p.dramaCues.length === 0) return { count: 0, summary: "" };
    const plan = planTimelineFixes(p.dramaCues, mode);
    if (plan.length === 0) return { count: 0, summary: "当前所有时间轴均正常，无需调整" };

    const actions = new Set<string>();
    for (const fix of plan) {
      const cue = p.dramaCues.find((c) => c.index === fix.cueIndex);
      if (cue) {
        cue.timecode = fix.afterTimecode;
        cue.durationSec = fix.newDurationSec;
        cue.note = `已自动校准时间轴（${fix.actionLabel}）`;
        actions.add(fix.actionLabel);
      }
    }
    const summary = `已按「${Array.from(actions).join(" + ")}」修正 ${plan.length} 条时间轴（首条变更：#${plan[0].cueIndex} → ${plan[0].afterTimecode}）`;
    p.lastTimelineFixNote = summary;
    p.lastTimelineFixes = plan;
    p.updatedAt = `已校准 ${plan.length} 条时间轴`;
    this.save();
    return { count: plan.length, summary };
  }

  undoTimelineFix(projectId: string): number {
    const p = this.get(projectId);
    const prevFixes = p.lastTimelineFixes;
    if (!p.dramaCues || !prevFixes || prevFixes.length === 0) return 0;
    let restored = 0;
    for (const fx of prevFixes) {
      const cue = p.dramaCues.find((c) => c.index === fx.cueIndex);
      if (cue) {
        cue.timecode = fx.beforeTimecode;
        cue.durationSec = fx.beforeDurationSec;
        cue.note = "已撤销自动校准，恢复原始时间轴";
        restored++;
      }
    }
    p.lastTimelineFixNote = undefined;
    p.lastTimelineFixes = undefined;
    p.updatedAt = `已撤销 ${restored} 条时间轴修改`;
    this.save();
    return restored;
  }

  syncCorpusInsights(projectId: string): number {
    const p = this.get(projectId);
    const lang = this.getTargetLang(p);
    const existing = new Set(p.insights.map((i) => i.term));
    const matched = extractMatchedCorpusInsights(this.collectAllText(p), p.market, lang).filter(
      (m) => !existing.has(m.term)
    );
    if (matched.length > 0) {
      // Append AFTER existing AI-generated insights so AI items are never pushed away or overwritten!
      p.insights.push(...matched);
      this.save();
    }
    return matched.length;
  }

  toggleCorpusEntry(projectId: string, entryId: string): { added: boolean; term: string } {
    const p = this.get(projectId);
    const lang = this.getTargetLang(p);
    const entry = IDIOM_PROVERB_CORPUS.find((e) => e.id === entryId);
    if (!entry) return { added: false, term: "" };
    const existingIdx = p.insights.findIndex((i) => i.term === entry.term);
    if (existingIdx >= 0) {
      // Only remove if it's a corpus/auto item; never wipe a user's AI-generated insight
      if (p.insights[existingIdx].origin !== "ai") {
        p.insights.splice(existingIdx, 1);
        this.save();
      }
      return { added: false, term: entry.term };
    }
    const item = buildSingleCorpusInsight(entryId, lang);
    if (item) {
      // Append cleanly below any AI-generated insights so AI findings remain top & untouched
      p.insights.push(item);
      p.updatedAt = `已选用语料：${entry.term}`;
      this.save();
      return { added: true, term: entry.term };
    }
    return { added: false, term: "" };
  }

  applyCorpusPack(projectId: string, pack: CorpusPackKey): number {
    const p = this.get(projectId);
    const lang = this.getTargetLang(p);
    const existing = new Set(p.insights.map((i) => i.term));
    const toAdd = getPresetPackInsights(pack, existing, lang);
    if (toAdd.length > 0) {
      p.insights.push(...toAdd);
      p.updatedAt = "已补充预置语料";
      this.save();
    }
    return toAdd.length;
  }

  private relocalizeCorpusInsightsForLang(p: ProjectData, lang: LangKey): void {
    // Update BOTH literal & localized for all corpus/auto/starter cards to match the active language cleanly;
    // STRICTLY preserve user's AI-generated ("ai") and manually-added ("manual") insights!
    const starterByLang: Record<LangKey, { literal: string; localized: string }> = {
      en: {
        literal: "逐字直译中文长句（易超 17 字符/秒）",
        localized: "Concise, punchy spoken English aligned with reading speed",
      },
      ja: {
        literal: "中国語の長文をそのまま直訳（1秒7文字を超過しやすい）",
        localized: "自然でテンポの良い日本語字幕（1秒7文字以内）",
      },
      ar: {
        literal: "ترجمة حرفية طويلة تفوق سرعة القراءة",
        localized: "ترجمة عربية طبيعية وسريعة الإيقاع للعرض الرأسي",
      },
      es: {
        literal: "Traducción literal larga que excede el ritmo de lectura",
        localized: "Subtítulos naturales y concisos en español",
      },
    };
    for (const ins of p.insights) {
      if (ins.origin === "ai" || ins.origin === "manual") continue;
      const entry = IDIOM_PROVERB_CORPUS.find((e) => e.term === ins.term || e.pattern.test(ins.term));
      if (entry) {
        ins.literal = entry.literalByLang[lang] || entry.literal;
        ins.localized = entry.localizedByLang[lang] || entry.localized;
        ins.lang = lang;
      } else if (/短剧口语节奏|卖点本地化表达|中式强冲突台词|国内爆款绝对化卖点/.test(ins.term)) {
        ins.term = p.scenario === "drama" ? `${LANG_META[lang].short}短剧口语节奏` : `${LANG_META[lang].short}卖点本地化表达`;
        ins.literal = starterByLang[lang].literal;
        ins.localized = starterByLang[lang].localized;
        ins.lang = lang;
      }
    }
    // Also refresh un-translated placeholder OR mismatched-script drama cues into the active target language
    if (p.dramaCues) {
      const isLatinOnly = (s: string) => /^[A-Za-z0-9\s.,!?'"—\-:;\(\)@\/&%$#]+$/.test(s.trim());
      for (const c of p.dramaCues) {
        const trimmed = c.en.trim();
        const isPlaceholder = /^(Localized English line|\(Pending AI|\(Pendiente de|（日本語訳待ち|（بانتظار الترجمة)/i.test(trimmed);
        const wrongScript = (lang === "ja" || lang === "ar") && isLatinOnly(trimmed);
        if (isPlaceholder || wrongScript) {
          c.en = localTranslateLine(c.zh, lang);
        }
      }
    }
  }

  toggleInsight(projectId: string, insightId: string): ProjectData {
    const p = this.get(projectId);
    const ins = p.insights.find((x) => x.id === insightId);
    if (ins) ins.enabled = !ins.enabled;
    this.save();
    return p;
  }

  addInsight(
    projectId: string,
    term: string,
    literal: string,
    localized: string,
    reason: string,
    zhihuCite?: string,
    zhihuUrl?: string,
    origin: "ai" | "manual" = "manual"
  ): ProjectData {
    const p = this.get(projectId);
    const lang = this.getTargetLang(p);
    if (term.trim() && localized.trim()) {
      p.insights.unshift({
        id: `ins-${Date.now().toString(36)}`,
        term: term.trim(),
        literal: literal.trim() || term.trim(),
        localized: localized.trim(),
        reason: reason.trim() || "自定义本地化表达规则",
        zhihuCite: zhihuCite || "知乎跨文化转译讨论",
        zhihuUrl: zhihuUrl || `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(term.trim() + " 出海 翻译")}`,
        enabled: true,
        lang,
        origin,
      });
      this.save();
    }
    return p;
  }

  deleteInsight(projectId: string, insightId: string): ProjectData {
    const p = this.get(projectId);
    p.insights = p.insights.filter((i) => i.id !== insightId);
    this.save();
    return p;
  }

  // --- Product Copy & Poster Mutations ---
  updateProductCopy(projectId: string, patch: Partial<ProductAdCopy>): ProjectData {
    const p = this.get(projectId);
    if (!p.productCopy) return p;
    p.productCopy = { ...p.productCopy, ...patch };
    p.updatedAt = "刚刚更新";
    this.save();
    return p;
  }

  // --- Drama Subtitle CRUD ---
  updateDramaCue(projectId: string, cueId: string, patch: Partial<DramaCue>): ProjectData {
    const p = this.get(projectId);
    const cue = p.dramaCues?.find((c) => c.id === cueId);
    if (cue) {
      Object.assign(cue, patch);
      if (patch.timecode) {
        const parsed = parseTimecodeRange(patch.timecode);
        if (parsed) cue.durationSec = parsed.durationSec;
      }
      p.updatedAt = "刚刚更新";
      this.save();
    }
    return p;
  }

  private findTargetDramaCue(p: ProjectData, excerpt?: string, location?: string): DramaCue | undefined {
    const cues = p.dramaCues;
    if (!cues || cues.length === 0) return undefined;
    // 1. Match explicit cue index in location like "#02" or "第 2 条"
    const numMatch = (location ?? "").match(/#0?(\d+)|第\s*(\d+)\s*条/);
    if (numMatch) {
      const idx = Number(numMatch[1] || numMatch[2]);
      const byIdx = cues.find((c) => c.index === idx);
      if (byIdx) return byIdx;
    }
    // 2. Match exact excerpt or clean keyword tokens against zh or en
    const clean = (excerpt ?? "").replace(/[「」『』“”"']/g, "").trim();
    if (clean) {
      const exact = cues.find((c) => c.zh.includes(clean) || c.en.toLowerCase().includes(clean.toLowerCase()));
      if (exact) return exact;
      const tokens = clean
        .split(/[\s，。！？、·/]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2);
      for (const tok of tokens) {
        const hit = cues.find((c) => c.zh.includes(tok) || c.en.toLowerCase().includes(tok.toLowerCase()));
        if (hit) return hit;
      }
      if (clean.length >= 3) {
        const prefix = clean.slice(0, 3);
        const hit = cues.find((c) => c.zh.includes(prefix));
        if (hit) return hit;
      }
    }
    return undefined;
  }

  addDramaCue(projectId: string, speaker: string, zh: string, en: string): ProjectData {
    const p = this.get(projectId);
    if (!p.dramaCues) p.dramaCues = [];
    const idx = p.dramaCues.length + 1;
    const startSec = idx * 3 + 1;
    const fmt = (s: number) => `00:00:${String(s).padStart(2, "0")},000`;
    p.dramaCues.push({
      id: `cue-${Date.now().toString(36)}`,
      index: idx,
      timecode: `${fmt(startSec)} --> ${fmt(startSec + 3)}`,
      durationSec: 3.0,
      speaker: speaker.trim() || `角色 ${idx}`,
      zh: zh.trim() || "新增中文台词",
      en: en.trim() || "New English subtitle line.",
      note: "手动新增字幕",
    });
    this.save();
    return p;
  }

  deleteDramaCue(projectId: string, cueId: string): ProjectData {
    const p = this.get(projectId);
    if (!p.dramaCues) return p;
    p.dramaCues = p.dramaCues.filter((c) => c.id !== cueId).map((c, i) => ({ ...c, index: i + 1 }));
    this.save();
    return p;
  }

  // --- Compliance Apply (actually mutates copy/subtitles with accurate cue targeting!) ---
  resolveAdLaw(projectId: string, findingId: string, optionId: string): ProjectData {
    const p = this.get(projectId);
    const f = this.getAdLawFindings(p).find((x) => x.id === findingId);
    if (f) {
      f.selectedOption = optionId;
      const opt = f.options.find((o) => o.id === optionId);
      if (opt && p.scenario === "drama" && p.dramaCues && p.dramaCues.length > 0) {
        const target = this.findTargetDramaCue(p, f.excerpt, f.location) ?? p.dramaCues[p.dramaCues.length - 1];
        target.en = opt.preview;
        target.complianceTag = `广告法已改写 · ${f.clause.split("·")[0].trim()}`;
        target.note = `已按 ${f.clause} 自动替换高风险台词`;
      } else if (opt && p.productCopy) {
        p.productCopy.subheadline = opt.preview;
      }
      p.updatedAt = "已应用合规改写";
      this.save();
    }
    return p;
  }

  resolveCultural(projectId: string, findingId: string, optionId: string): ProjectData {
    const p = this.get(projectId);
    const f = this.getCulturalFindings(p).find((x) => x.id === findingId);
    if (f) {
      f.selectedOption = optionId;
      const opt = f.options.find((o) => o.id === optionId);
      if (opt && p.scenario === "drama" && p.dramaCues && p.dramaCues.length > 0) {
        const target = this.findTargetDramaCue(p, f.excerpt, f.location);
        if (target) {
          target.en = opt.preview;
          target.complianceTag = `礼节已改写 · ${f.dimension}`;
          target.note = `已应用风俗改写（${f.dimension}）`;
        }
      } else if (opt && p.productCopy && p.productCopy.bullets.length > 0) {
        p.productCopy.bullets[1] = opt.preview;
      }
      p.updatedAt = "已应用风俗适配";
      this.save();
    }
    return p;
  }

  updateSettings(
    projectId: string,
    market?: MarketKey,
    tone?: string,
    platform?: PlatformKey,
    targetLang?: LangKey
  ): ProjectData {
    const p = this.get(projectId);
    let needRescan = false;
    if (market && MARKET_META[market] && p.market !== market) {
      p.market = market;
      needRescan = true;
      // When market switches and user didn't explicitly pick another lang in the same submit, align default language smoothly
      if (!targetLang) {
        const autoLang = defaultLangForMarket(market);
        p.targetLang = autoLang;
        this.relocalizeCorpusInsightsForLang(p, autoLang);
      }
    }
    if (targetLang && LANG_META[targetLang] && this.getTargetLang(p) !== targetLang) {
      p.targetLang = targetLang;
      this.relocalizeCorpusInsightsForLang(p, targetLang);
    }
    if (platform && PLATFORM_META[platform] && (p.platform ?? "general") !== platform) {
      p.platform = platform;
      needRescan = true;
    }
    if (tone) p.tone = tone;
    if (needRescan) {
      const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name, p.scenario, p.platform ?? "general");
      p.adLawFindings = [...p.adLawFindings.filter((f) => f.market !== p.market), ...scanned.adLaw];
      p.culturalFindings = [...p.culturalFindings.filter((f) => f.market !== p.market), ...scanned.cultural];
      p.updatedAt = `已按 ${PLATFORM_META[p.platform ?? "general"].short} 重扫`;
    }
    this.save();
    return p;
  }

  appendSources(projectId: string, files: UploadedFilePayload[]): ProjectData {
    const p = this.get(projectId);
    if (!files.length) return p;
    for (const f of files) {
      p.sources.push({
        id: `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        name: f.name,
        size: f.size,
        type: f.type,
        content: f.content,
      });
      const extraFacts = extractStructuredFacts(f.content, f.name, p.scenario);
      for (const ef of extraFacts) {
        if (!p.facts.some((x) => x.label === ef.label)) p.facts.push(ef);
      }
      if (p.scenario === "drama" && f.content.trim()) {
        const extraCues = parseSrtOrScript(f.content, this.getTargetLang(p));
        if (!p.dramaCues) p.dramaCues = [];
        const baseIdx = p.dramaCues.length;
        p.dramaCues.push(...extraCues.map((c, i) => ({ ...c, index: baseIdx + i + 1 })));
      }
    }
    p.needsAiFactExtraction = true;
    p.updatedAt = "已追加素材";
    this.save();
    return p;
  }

  createProject(
    name: string,
    scenario: ScenarioKey,
    market: MarketKey,
    rawText: string,
    uploadedFiles: UploadedFilePayload[] = [],
    explicitLang?: LangKey,
    explicitPlatform?: PlatformKey,
    explicitTone?: string
  ): ProjectData {
    const id = `proj-${Date.now().toString(36)}`;
    const cleanName = name.trim() || (scenario === "drama" ? "未命名短剧字幕" : "未命名产品广告");
    const meta = SCENARIO_META[scenario];
    const filesContent = uploadedFiles.map((f) => f.content).filter(Boolean).join("\n\n").trim();
    const combinedRaw = (rawText.trim() || filesContent).trim();

    const sources: SourceFile[] =
      uploadedFiles.length > 0
        ? uploadedFiles.map((f, i) => ({
            id: `s-${id}-${i + 1}`,
            name: f.name,
            size: f.size,
            type: f.type,
            content: f.content,
          }))
        : [
            {
              id: `s-${id}-1`,
              name: scenario === "drama" ? "粘贴剧本字幕.srt" : "粘贴产品资料.md",
              size: `${Math.max(1, Math.ceil((combinedRaw.length || 200) / 1024))} KB`,
              type: scenario === "drama" ? "SRT" : "MD",
              content: combinedRaw,
            },
          ];

    const primarySourceName = sources[0]?.name ?? "初始输入";
    const extractedFacts = extractStructuredFacts(combinedRaw, primarySourceName, scenario);
    extractedFacts.push({
      id: `f-${id}-market`,
      label: "目标市场",
      value: `${MARKET_META[market].label} · ${meta.defaultChannel}`,
      source: "项目配置",
      status: "confirmed",
    });

    const targetLang = explicitLang ?? defaultLangForMarket(market);
    const platform: PlatformKey = explicitPlatform ?? (scenario === "drama" ? "tiktok" : "general");
    const tone = explicitTone?.trim() || DEFAULT_TONE;

    const dramaCues =
      scenario === "drama"
        ? parseSrtOrScript(combinedRaw || "角色 1：请在下方新增或导入本集 .srt 字幕文件。", targetLang)
        : undefined;

    const productCopy =
      scenario === "product"
        ? buildProductCopyFromRaw(cleanName, market, combinedRaw, extractedFacts)
        : undefined;

    const scanned = scanComplianceRules(`${cleanName}\n${combinedRaw}`, market, cleanName, scenario, platform);
    const matchedInsights = extractMatchedCorpusInsights(combinedRaw, market, targetLang);
    const defaultQuery =
      scenario === "drama"
        ? `${MARKET_META[market].short} ${LANG_META[targetLang].short} 短剧字幕 成语 本地化`
        : `${MARKET_META[market].short} ${LANG_META[targetLang].short} 产品出海 本地化`;
    const initialInsights =
      matchedInsights.length > 0
        ? matchedInsights
        : [
            {
              id: `i-${id}-1`,
              term:
                scenario === "drama"
                  ? `${LANG_META[targetLang].short}短剧口语节奏`
                  : `${LANG_META[targetLang].short}卖点本地化表达`,
              literal: scenario === "drama" ? "逐字直译中文长句（易超阅读速率）" : "中式堆砌形容词与绝对化卖点",
              localized:
                targetLang === "ja"
                  ? "自然でテンポの良い日本語字幕（1秒7文字以内）"
                  : targetLang === "ar"
                    ? "ترجمة عربية طبيعية وسريعة الإيقاع للعرض الرأسي"
                    : "Concise, punchy spoken lines aligned with target reading speed",
              reason: `当前原文未直接命中高频成语词条；可展开下方「预置语义语料库」按需点选，或由 AI 自动提炼。`,
              zhihuCite: `知乎站内检索：${defaultQuery.slice(0, 18)}`,
              zhihuUrl: buildZhihuSearchUrl(defaultQuery),
              enabled: true,
              lang: targetLang,
              origin: "auto" as const,
            },
          ];

    const proj: ProjectData = {
      id,
      name: cleanName,
      scenario,
      market,
      targetLang,
      platform,
      channel: meta.defaultChannel,
      tone,
      updatedAt: "刚刚创建",
      unlockedSteps: ["materials"],
      needsAiFactExtraction: combinedRaw.length >= 10,
      sources,
      facts: extractedFacts,
      insights: initialInsights,
      characters: dramaCues ? extractCharacterProfiles(dramaCues, targetLang) : undefined,
      productCopy,
      dramaCues,
      adLawFindings: scanned.adLaw,
      culturalFindings: scanned.cultural,
    };

    this.projects.unshift(proj);
    this.save();
    return proj;
  }

  buildDramaExportByFormat(p: ProjectData, format: DramaExportFormat): { label: string; ext: string; content: string } {
    return buildDramaExport(p.dramaCues ?? [], format, p.name);
  }

  buildPrimaryExport(p: ProjectData): { label: string; ext: string; content: string } {
    if (p.scenario === "drama" && p.dramaCues) {
      return buildDramaExport(p.dramaCues, "srt-bi", p.name);
    }
    const c = p.productCopy;
    const md = [
      `# ${p.name} (${MARKET_META[p.market].label})`,
      ``,
      `**Brand**: ${c?.brand ?? p.name}`,
      `**Eyebrow**: ${c?.eyebrow ?? ""}`,
      ``,
      `## Headline`,
      c?.headline ?? "",
      ``,
      `## Subheadline`,
      c?.subheadline ?? "",
      ``,
      `## Key Selling Points`,
      ...(c?.bullets ?? []).map((b) => `- ${b}`),
      ``,
      `**CTA**: ${c?.cta ?? ""}`,
    ].join("\n");
    return { label: "英文广告文案 (MD)", ext: "md", content: md };
  }

  buildComplianceReport(p: ProjectData): string {
    const law = this.getAdLawFindings(p);
    const cul = this.getCulturalFindings(p);
    return [
      `# 合规与礼节习俗排查报告 · ${p.name}`,
      `适用市场：${MARKET_META[p.market].label}`,
      `法规框架：${MARKET_META[p.market].lawFramework}`,
      ``,
      `## 一、当地广告法排查 (${law.length} 项)`,
      ...law.map((f) => {
        const chosen = f.options.find((o) => o.id === f.selectedOption);
        return `- [${f.clause}] ${f.title} → ${chosen ? `已应用：${chosen.preview}` : "待拍板"}`;
      }),
      ``,
      `## 二、当地礼节与风俗禁忌排查 (${cul.length} 项)`,
      ...cul.map((f) => {
        const chosen = f.options.find((o) => o.id === f.selectedOption);
        return `- [${f.dimension}] ${f.title} → ${chosen ? `已应用：${chosen.preview}` : "待拍板"}`;
      }),
    ].join("\n");
  }
}

export const store = new ProjectStore();
