import {
  buildProductCopyFromRaw,
  extractStructuredFacts,
  parseSrtOrScript,
  scanComplianceRules,
  type UploadedFilePayload,
} from "../engine/parser";
import type { PosterRatio, PosterTheme } from "../engine/poster";

export type StepKey = "materials" | "insights" | "content" | "review";
export type ScenarioKey = "product" | "drama";
export type MarketKey = "US" | "GCC" | "JP" | "EU";
export type ReviewTab = "adlaw" | "customs";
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
  channel: string;
  tone: string;
  updatedAt: string;
  isDemo?: boolean;
  unlockedSteps?: StepKey[];
  sources: SourceFile[];
  facts: FactItem[];
  insights: InsightItem[];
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
    const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name);
    p.adLawFindings.push(...scanned.adLaw);
    this.save();
    return scanned.adLaw;
  }

  getCulturalFindings(p: ProjectData): CulturalFinding[] {
    const list = p.culturalFindings.filter((f) => f.market === p.market);
    if (list.length > 0) return list;
    const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name);
    p.culturalFindings.push(...scanned.cultural);
    this.save();
    return scanned.cultural;
  }

  rescanProject(projectId: string): ProjectData {
    const p = this.get(projectId);
    const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name);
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

  deleteFact(projectId: string, factId: string): ProjectData {
    const p = this.get(projectId);
    p.facts = p.facts.filter((f) => f.id !== factId);
    this.save();
    return p;
  }

  // --- Insight CRUD ---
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
    zhihuUrl?: string
  ): ProjectData {
    const p = this.get(projectId);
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
      p.updatedAt = "刚刚更新";
      this.save();
    }
    return p;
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

  // --- Compliance Apply (actually mutates copy/subtitles!) ---
  resolveAdLaw(projectId: string, findingId: string, optionId: string): ProjectData {
    const p = this.get(projectId);
    const f = this.getAdLawFindings(p).find((x) => x.id === findingId);
    if (f) {
      f.selectedOption = optionId;
      const opt = f.options.find((o) => o.id === optionId);
      if (opt && p.productCopy) {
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
      if (opt && p.dramaCues && p.dramaCues.length > 0) {
        const target = p.dramaCues.find((c) => f.excerpt && c.zh.includes(f.excerpt.slice(0, 4))) ?? p.dramaCues[0];
        target.en = opt.preview;
        target.note = `已应用风俗改写（${f.dimension}）`;
      } else if (opt && p.productCopy && p.productCopy.bullets.length > 0) {
        p.productCopy.bullets[1] = opt.preview;
      }
      p.updatedAt = "已应用风俗适配";
      this.save();
    }
    return p;
  }

  updateSettings(projectId: string, market?: MarketKey, tone?: string): ProjectData {
    const p = this.get(projectId);
    if (market && MARKET_META[market]) p.market = market;
    if (tone) p.tone = tone;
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
      const extraFacts = extractStructuredFacts(f.content, f.name);
      for (const ef of extraFacts) {
        if (!p.facts.some((x) => x.label === ef.label)) p.facts.push(ef);
      }
      if (p.scenario === "drama" && f.content.trim()) {
        const extraCues = parseSrtOrScript(f.content);
        if (!p.dramaCues) p.dramaCues = [];
        const baseIdx = p.dramaCues.length;
        p.dramaCues.push(...extraCues.map((c, i) => ({ ...c, index: baseIdx + i + 1 })));
      }
    }
    p.updatedAt = "已追加素材";
    this.save();
    return p;
  }

  createProject(
    name: string,
    scenario: ScenarioKey,
    market: MarketKey,
    rawText: string,
    uploadedFiles: UploadedFilePayload[] = []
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
    const extractedFacts = extractStructuredFacts(combinedRaw, primarySourceName);
    extractedFacts.push({
      id: `f-${id}-market`,
      label: "目标市场",
      value: `${MARKET_META[market].label} · ${meta.defaultChannel}`,
      source: "项目配置",
      status: "confirmed",
    });

    const dramaCues =
      scenario === "drama"
        ? parseSrtOrScript(
            combinedRaw || "管家：三年之期已到，恭迎大小姐回府！\n继母：还不快跪下磕头认错！"
          )
        : undefined;

    const productCopy =
      scenario === "product"
        ? buildProductCopyFromRaw(cleanName, market, combinedRaw, extractedFacts)
        : undefined;

    const scanned = scanComplianceRules(`${cleanName}\n${combinedRaw}`, market, cleanName);

    const proj: ProjectData = {
      id,
      name: cleanName,
      scenario,
      market,
      channel: meta.defaultChannel,
      tone: scenario === "drama" ? "强冲突快节奏" : "克制专业",
      updatedAt: "刚刚创建",
      unlockedSteps: ["materials"],
      sources,
      facts: extractedFacts,
      insights: [
        {
          id: `i-${id}-1`,
          term: scenario === "drama" ? "中式强冲突台词" : "国内爆款绝对化卖点",
          literal: scenario === "drama" ? "Direct word-for-word subtitle" : "No.1 medical-grade miracle product",
          localized: scenario === "drama" ? "Punchy, culturally adapted English dialogue" : "Verified, trustworthy benefit-led copy",
          reason: `已按 ${MARKET_META[market].label} 受众认知与平台政策生成初步改写建议。`,
          zhihuCite: "知乎内容出海实操经验 · 1.2k 赞同",
          enabled: true,
        },
      ],
      productCopy,
      dramaCues,
      adLawFindings: scanned.adLaw,
      culturalFindings: scanned.cultural,
    };

    this.projects.unshift(proj);
    this.save();
    return proj;
  }

  buildPrimaryExport(p: ProjectData): { label: string; ext: string; content: string } {
    if (p.scenario === "drama" && p.dramaCues) {
      const srt = p.dramaCues.map((c) => `${c.index}\n${c.timecode}\n${c.en}\n${c.zh}`).join("\n\n");
      return { label: "双语 SRT 字幕", ext: "srt", content: srt };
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
