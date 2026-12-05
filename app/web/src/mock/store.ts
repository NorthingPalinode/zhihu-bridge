import {
  buildProductCopyFromRaw,
  extractStructuredFacts,
  parseSrtOrScript,
  scanComplianceRules,
  type UploadedFilePayload,
} from "../engine/parser";
import type { ProductPosterLayout } from "../product/posterPro";
import type { PosterRatio, PosterTheme } from "../product/posterThemes";
import { applyProductFinding, scanProductCompliance, type ProductCopyKey } from "../product/compliance";
import { productComplianceReport, productRiskLines } from "../product/report";
import { demoProductInsights, normalizeProductInsights } from "../product/insights";
import { demoFacts, demoPosterLayout, demoSources } from "../product/demo";
import { REAL_PRODUCT_PROJECTS } from "../product/realDemos";
import { extractProductFacts, isFactPending, isSpecification } from "../product/facts";

const VISITOR_KEY = "zb_visitor_id";
let visitorFallback = "";

/** 浏览器级匿名访客标识：公网演示时后端据此隔离每位访客的项目，本机模式下后端忽略它。 */
export function visitorHeaders(): Record<string, string> {
  let id = "";
  try {
    id = localStorage.getItem(VISITOR_KEY) || "";
  } catch {
    // 隐私模式下不可用时退回内存标识
  }
  if (!/^[A-Za-z0-9-]{16,64}$/.test(id)) {
    id = visitorFallback || (globalThis.crypto?.randomUUID?.() ?? `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`);
    visitorFallback = id;
    try {
      localStorage.setItem(VISITOR_KEY, id);
    } catch {
      // ignore
    }
  }
  return { "X-Bridge-Visitor": id };
}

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
  status?: "parsed" | "unsupported" | "failed";
  note?: string;
  role?: "evidence" | "draft";
  category?: string;
}

export interface FactItem {
  id: string;
  label: string;
  value: string;
  source: string;
  status: "confirmed" | "pending";
  kind?: "fact" | "conflict" | "unverified_claim";
  quote?: string;
  why?: string;
  options?: { id: string; label: string; value: string; source: string; recommended?: boolean }[];
  selectedOption?: string | null;
  customValue?: string;
}

export interface InsightItem {
  id: string;
  term: string;
  literal: string;
  localized: string;
  reason: string;
  zhihuCite: string;
  zhihuUrl?: string;
  sourceMode?: "live" | "cache" | "seed" | "ai_inferred" | "custom";
  factRef?: string;
  enabled: boolean;
  /** "jargon" = Chinese marketing slang: wording guidance for AI rewrites, never a standalone poster bullet. */
  kind?: "term" | "jargon";
  /** How an overseas reader actually reads the literal translation. */
  misread?: string;
  /** The Chinese sentence the term was found in, and the file it came from. */
  sourceQuote?: string;
  sourceFile?: string;
  /** Zhihu discussion backing the rule (title without vote counts, short excerpt). */
  zhihuTitle?: string;
  zhihuExcerpt?: string;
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

export interface ProductBulletTrace {
  factLabel?: string;
  factQuote?: string;
  factSource?: string;
  insightTerm?: string;
  insightLiteral?: string;
  insightLocalized?: string;
  zhihuUrl?: string;
  complianceTag?: string;
  conflictDecision?: string;
  unitTag?: string;
}

export interface ProductAdCopy {
  brand: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  bullets: string[];
  cta: string;
  disclaimer?: string;
  posterLayout?: ProductPosterLayout;
  productImageDataUrl?: string;
  bulletTraces?: ProductBulletTrace[];
  supplementalTraces?: ProductBulletTrace[];
  userEditedFields?: string[];
  syncedFingerprint?: string;
  posterRatio: PosterRatio;
  posterTheme: PosterTheme;
  /** Poster design generation; 2 = Lab / Studio / Aurora with tech palettes. */
  posterDesign?: number;
  /** AI commercial posters generated with Seedream, one per ratio (the image lives in the server asset store). */
  aiPosters?: Partial<Record<PosterRatio, AiPosterRecord>>;
  /** Which poster the live panel and exports use when an AI poster exists for the ratio. */
  posterSource?: "ai" | "vector";
  aiPosterTemplate?: string;
  /** Text the model is asked to draw; prefilled from the verified copy, editable before generating. */
  aiPosterText?: AiPosterText;
}

export interface AiPosterText {
  name: string;
  headline: string;
  badges: string[];
  cta: string;
}

export interface AiPosterRecord {
  assetUrl: string;
  template: string;
  model: string;
  size: string;
  /** Exactly what the model was asked to render, for the user to check against the image. */
  texts: string[];
  createdAt: string;
}

export interface ComplianceOption {
  id: string;
  label: string;
  preview: string;
}

export interface AdLawFinding {
  category?: "adlaw" | "numeric_guard";
  injectDisclaimer?: string;
  targetField?: "headline" | "subheadline" | "bullet" | "cta" | "disclaimer";
  factHint?: string;
  copyKey?: ProductCopyKey;
  copyMatch?: string;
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
  targetField?: "headline" | "subheadline" | "bullet" | "cta";
  copyKey?: ProductCopyKey;
  copyMatch?: string;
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

export interface RedTeamReviewItem {
  id: string;
  persona: string;
  roleTag: string;
  riskLevel: "high" | "medium" | "low";
  misreading: string;
  targetField: "headline" | "subheadline" | "bullet:0" | "bullet:1" | "bullet:2" | "cta" | "disclaimer";
  excerpt: string;
  suggestedFix: string;
  zhihuTopic: string;
  applied?: boolean;
}

export interface RedTeamReport {
  mode: string;
  overallScore: number;
  summary: string;
  reviews: RedTeamReviewItem[];
}

export interface ZhihuFeedbackBundle {
  mode: string;
  questions: { title: string; url: string; source: string }[];
  draft: string;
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
  zhihuConsensusSummary?: string;
  redteamReport?: RedTeamReport;
  zhihuFeedback?: ZhihuFeedbackBundle;
  zhihuFeedbackTopics?: string[];
  productCopy?: ProductAdCopy;
  productGuardHistory?: { field: ProductCopyKey; excerpt: string; replacement?: string }[];
  dramaCues?: DramaCue[];
  adLawFindings: AdLawFinding[];
  culturalFindings: CulturalFinding[];
}

const STORAGE_KEY = "zb-projects-v5";

/** Older saves carry copy that named the third-party model vendor; keep persisted text about Zhihu only. */
const LEGACY_VENDOR = "硅基流动";
/**
 * Version 2: saved retro poster styles (Mondo / Bass / Swiss) no longer exist; move those projects to the new styles.
 * Version 3: Studio replaced Lab as the default layout; move projects still on the old default.
 */
export const POSTER_DESIGN = 3;
function upgradePosterDesign(project: ProjectData): void {
  const copy = project.productCopy;
  const design = copy?.posterDesign ?? 1;
  if (!copy || design >= POSTER_DESIGN) return;
  if (design < 2) copy.posterTheme = "clean-light";
  if (design < 2 || copy.posterLayout === "minimal-spec") copy.posterLayout = "editorial";
  copy.posterDesign = POSTER_DESIGN;
}

function stripLegacyVendorCopy(project: ProjectData): ProjectData {
  upgradePosterDesign(project);
  const dropSentences = (text: string) =>
    (text.match(/[^。]+。?/g) ?? []).filter((s) => !s.includes(LEGACY_VENDOR)).join("").replace(/，$/, "。");
  if (project.zhihuConsensusSummary?.includes(LEGACY_VENDOR)) {
    project.zhihuConsensusSummary = dropSentences(project.zhihuConsensusSummary);
  }
  if (project.redteamReport?.summary.includes(LEGACY_VENDOR)) {
    project.redteamReport.summary = dropSentences(project.redteamReport.summary);
  }
  for (const item of project.insights ?? []) {
    if (item.zhihuCite?.includes(LEGACY_VENDOR)) item.zhihuCite = item.zhihuCite.split(LEGACY_VENDOR).join("").replace(/^\s*[×xX]\s*/, "").trim();
  }
  return project;
}

/** Demo cases taken off the product; removed from saved sessions on load. */
const RETIRED_DEMOS = new Set(["ringconn-gen2"]);
/**
 * Built-in fixtures the regression suites drive by id (store.get / direct URL) that are not shown to users:
 * the fictional PulseRing X1 ring. Project lists use visible(), which leaves them out.
 */
const UNLISTED_DEMOS = new Set(["pulsering-x1"]);

const INITIAL_PROJECTS: ProjectData[] = [
  ...REAL_PRODUCT_PROJECTS,
  {
    id: "pulsering-x1",
    name: "PulseRing X1 智能戒指 · 出海广告与海报",
    scenario: "product",
    market: "US",
    channel: "Kickstarter / Meta Ads",
    tone: "克制专业",
    updatedAt: "内置示例",
    isDemo: true,
    sources: demoSources,
    facts: demoFacts,
    insights: demoProductInsights,
    productCopy: {
      brand: "PULSERING X1",
      eyebrow: "Smart Health Ring · Kickstarter Launch",
      headline: "Precision Wellness, Engineered on a 6-Layer PCB.",
      subheadline: "Featherweight titanium shell with high-precision optical sensors for sleep, HRV, and daily recovery.",
      bullets: [
        "Custom 6-layer PCB with curated low-power components",
        "5 ATM water resistance (164 ft pressure equivalent) for shallow-water activity",
        "Power-optimized design (runtime testing in progress)",
      ],
      cta: "Reserve Early Bird",
      posterRatio: "portrait",
      posterTheme: "clean-light",
      posterLayout: demoPosterLayout,
      posterDesign: POSTER_DESIGN,
    },
    adLawFindings: [],
    culturalFindings: [],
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
          this.projects = parsed.map((project) => {
            if (project.scenario !== "product") return project;
            const demo = project.id === "pulsering-x1" && project.isDemo;
            const legacyInsights = project.insights.some((item) => /^i[12]$/.test(item.id) && !item.sourceMode);
            project.insights = normalizeProductInsights(project.insights);
            if (demo && legacyInsights) project.insights.push(...structuredClone(demoProductInsights));
            if (!demo) return project;
            if (project.productCopy) project.productCopy.posterLayout ??= demoPosterLayout;
            const certification = project.sources.find((source) => source.id === "s5");
            if (certification) {
              if (certification.status === "unsupported" && certification.note === "此示例模拟扫描件，请粘贴文字补录") {
                Object.assign(certification, demoSources.find((source) => source.id === "s5"), { note: undefined });
              }
              return project;
            }
            const base = INITIAL_PROJECTS.find((item) => item.id === "pulsering-x1") ?? INITIAL_PROJECTS[0];
            return {
              ...project,
              sources: [...structuredClone(demoSources), ...project.sources.filter((source) => !["s1", "s2"].includes(source.id))],
              facts: [...structuredClone(demoFacts), ...project.facts.filter((fact) => !["f1", "f2", "f3"].includes(fact.id))],
              productCopy: project.productCopy && {
                ...project.productCopy,
                bullets: project.productCopy.bullets.map((bullet) => bullet === "Up to 5–7 days lab-tested battery life without screens"
                  ? base.productCopy!.bullets[2] : bullet),
              },
            };
          });
          // 为已有本地缓存的旧会话平滑补入真实出海案例，保持置顶；已下线的示例（RingConn）从旧缓存中移除
          this.projects = this.projects.filter((p) => !(p.isDemo && RETIRED_DEMOS.has(p.id)));
          const existingIds = new Set(this.projects.map((p) => p.id));
          const missingReal = REAL_PRODUCT_PROJECTS.filter((p) => !existingIds.has(p.id));
          if (missingReal.length > 0 && this.projects.some((p) => p.id === "pulsering-x1")) {
            this.projects = [...structuredClone(missingReal), ...this.projects];
          }
          this.projects.forEach(stripLegacyVendorCopy);
          return;
        }
      }
    } catch {
      // ignore
    }
    this.projects = structuredClone(INITIAL_PROJECTS);
  }

  private syncTimers = new Map<string, number>();

  private queueBackendSync(projectId?: string): void {
    if (typeof window === "undefined" || typeof fetch === "undefined") return;
    const targets = projectId
      ? this.projects.filter((p) => p.id === projectId)
      : this.projects;
    for (const proj of targets) {
      const prev = this.syncTimers.get(proj.id);
      if (prev) window.clearTimeout(prev);
      const timer = window.setTimeout(() => {
        this.syncTimers.delete(proj.id);
        fetch(`/api/projects/${encodeURIComponent(proj.id)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...visitorHeaders() },
          body: JSON.stringify({ project: proj }),
        }).catch(() => {});
      }, 180);
      this.syncTimers.set(proj.id, timer);
    }
  }

  async hydrateFromBackend(): Promise<boolean> {
    if (typeof fetch === "undefined") return false;
    try {
      const resp = await fetch("/api/projects", { headers: visitorHeaders() });
      if (!resp.ok) return false;
      const data = (await resp.json()) as { ok?: boolean; projects?: ProjectData[] };
      if (!data.ok || !Array.isArray(data.projects) || data.projects.length === 0) return false;
      // 合并 SQLite 中已持久化的项目（后端记录优先，保留前端缺失的默认示例）
      const byId = new Map<string, ProjectData>();
      for (const proj of data.projects) {
        if (proj && typeof proj.id === "string") byId.set(proj.id, proj);
      }
      for (const local of this.projects) {
        if (!byId.has(local.id)) byId.set(local.id, local);
      }
      this.projects = Array.from(byId.values()).filter((p) => !(p.isDemo && RETIRED_DEMOS.has(p.id))).map(stripLegacyVendorCopy);
      try {
        if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
      } catch {
        // ignore quota errors; SQLite holds the full payload
      }
      return true;
    } catch {
      return false;
    }
  }

  save(projectId?: string): boolean {
    this.queueBackendSync(projectId);
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
      return true;
    } catch {
      return false;
    }
  }

  setProductImage(projectId: string, image?: string): boolean {
    const copy = this.projects.find((p) => p.id === projectId && p.scenario === "product")?.productCopy;
    if (!copy) return false;
    const previous = copy.productImageDataUrl;
    copy.productImageDataUrl = image;
    if (this.save(projectId)) return true;
    copy.productImageDataUrl = previous;
    return false;
  }

  resetDefaults(): void {
    this.projects = structuredClone(INITIAL_PROJECTS);
    this.save();
  }

  list(filter: "all" | ScenarioKey = "all"): ProjectData[] {
    if (filter === "all") return this.projects;
    return this.projects.filter((p) => p.scenario === filter);
  }

  /** Projects shown in the sidebar and the project overview (unlisted built-in fixtures left out). */
  visible(filter: "all" | ScenarioKey = "all"): ProjectData[] {
    return this.list(filter).filter((p) => !(p.isDemo && UNLISTED_DEMOS.has(p.id)));
  }

  get(id: string): ProjectData {
    return this.projects.find((p) => p.id === id) ?? this.projects[0];
  }

  deleteProject(id: string): void {
    this.projects = this.projects.filter((p) => p.id !== id);
    if (typeof fetch !== "undefined") {
      fetch(`/api/projects/${encodeURIComponent(id)}`, { method: "DELETE", headers: visitorHeaders() }).catch(() => {});
    }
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
    if (p.scenario === "product") return scanProductCompliance(p).adLaw;
    let list = p.adLawFindings.filter((f) => f.market === p.market);
    if (!list.length) {
      list = scanComplianceRules(this.collectAllText(p), p.market, p.name).adLaw;
      p.adLawFindings.push(...list);
      this.save();
    }
    return list;
  }

  getCulturalFindings(p: ProjectData): CulturalFinding[] {
    if (p.scenario === "product") return scanProductCompliance(p).cultural;
    const list = p.culturalFindings.filter((f) => f.market === p.market);
    if (list.length > 0) return list;
    const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name);
    p.culturalFindings.push(...scanned.cultural);
    this.save();
    return scanned.cultural;
  }

  rescanProject(projectId: string): ProjectData {
    const p = this.get(projectId);
    const scanned = p.scenario === "product" ? scanProductCompliance(p) : scanComplianceRules(this.collectAllText(p), p.market, p.name);
    p.adLawFindings = [...p.adLawFindings.filter((f) => f.market !== p.market), ...scanned.adLaw];
    p.culturalFindings = [...p.culturalFindings.filter((f) => f.market !== p.market), ...scanned.cultural];
    p.updatedAt = "刚刚重新扫描";
    this.save();
    return p;
  }

  openCount(p: ProjectData): number {
    const openFacts = p.facts.filter((f) => p.scenario === "product" ? isFactPending(f) : f.status === "pending").length;
    if (p.scenario === "product" && !this.isStepUnlocked(p, "review")) return openFacts;
    const openLaw = this.getAdLawFindings(p).filter((f) => !f.selectedOption).length;
    const openCul = this.getCulturalFindings(p).filter((f) => !f.selectedOption).length;
    return openFacts + openLaw + openCul;
  }

  progressPct(p: ProjectData): number {
    const law = this.getAdLawFindings(p);
    const cul = this.getCulturalFindings(p);
    const facts = p.scenario === "product" ? p.facts.filter((f) => f.kind !== "unverified_claim") : p.facts;
    const total = facts.length + law.length + cul.length;
    if (total === 0) return 100;
    const done =
      facts.filter((f) => p.scenario === "product" ? !isFactPending(f) : f.status === "confirmed").length +
      law.filter((f) => Boolean(f.selectedOption)).length +
      cul.filter((f) => Boolean(f.selectedOption)).length;
    return Math.round((done / total) * 100);
  }

  // --- Step Unlock & Fact CRUD ---
  isStepUnlocked(p: ProjectData, step: StepKey): boolean {
    if (p.isDemo && p.scenario === "drama") return true;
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
    for (const f of p.facts) {
      if (p.scenario === "drama" || isSpecification(f)) f.status = "confirmed";
    }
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
    if (f && (p.scenario === "drama" || isSpecification(f))) f.status = f.status === "confirmed" ? "pending" : "confirmed";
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
        id: `ins-${Date.now().toString(36)}${p.scenario === "product" ? "-" + Math.random().toString(36).slice(2, 9) : ""}`,
        term: term.trim(),
        literal: literal.trim() || term.trim(),
        localized: localized.trim(),
        reason: reason.trim() || "自定义本地化表达规则",
        ...(p.scenario === "product" ? { sourceMode: "custom" as const } : {}),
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

  recordProductGuard(p: ProjectData, events: NonNullable<ProjectData["productGuardHistory"]>) {
    if (p.scenario !== "product" || !events.length) return;
    p.productGuardHistory = [...(p.productGuardHistory ?? []), ...events.map((event) => ({
      ...event, excerpt: event.excerpt.slice(0, 500), replacement: event.replacement?.slice(0, 500),
    }))].slice(-20);
    this.save();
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
    if (p.scenario === "product") {
      const f = this.rescanProject(projectId).adLawFindings.find((item) => item.market === p.market && item.id === findingId);
      const option = f?.options.find((item) => item.id === optionId);
      if (!f || !option) return p;
      f.selectedOption = option.id;
      if (!p.productCopy?.syncedFingerprint || f.copyKey) applyProductFinding(p.productCopy, f, option);
      p.updatedAt = "已应用合规改写";
      this.save();
      return p;
    }
    const f = this.getAdLawFindings(p).find((x) => x.id === findingId);
    if (f) {
      const opt = f.options.find((o) => o.id === optionId);
      f.selectedOption = optionId;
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
    if (p.scenario === "product") {
      const f = this.rescanProject(projectId).culturalFindings.find((item) => item.market === p.market && item.id === findingId);
      const option = f?.options.find((item) => item.id === optionId);
      if (!f || !option) return p;
      f.selectedOption = option.id;
      if (!p.productCopy?.syncedFingerprint || f.copyKey) applyProductFinding(p.productCopy, f, option);
      p.updatedAt = "已应用风俗适配";
      this.save();
      return p;
    }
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

  private updateProductFacts(p: ProjectData, previous: FactItem[]): void {
    const saved = new Map(p.facts.map((fact) => [fact.id, fact]));
    const oldIds = new Set(previous.map((fact) => fact.id));
    const extracted = extractProductFacts(p.sources);
    const conflictLabels = new Set(extracted.filter((fact) => fact.kind === "conflict").map((fact) => fact.label));
    const current = p.facts.filter((fact) => !fact.id.startsWith("auto-") && !conflictLabels.has(fact.label + "冲突"));
    const visible = extracted.filter((fact) => saved.has(fact.id) || !oldIds.has(fact.id));
    p.facts = [...current, ...visible.map((fact) => saved.get(fact.id) ?? fact)];
  }

  pasteProductSource(projectId: string, sourceId: string, text: string): boolean {
    const p = this.projects.find((project) => project.id === projectId && project.scenario === "product");
    const source = p?.sources.find((item) => item.id === sourceId);
    const content = text.trim();
    if (!p || !source || !content || content.length > 200_000 || !source.status || source.status === "parsed") return false;
    const previous = extractProductFacts(p.sources);
    source.content = content;
    source.status = "parsed";
    source.note = "由人工粘贴补录";
    this.updateProductFacts(p, previous);
    p.updatedAt = "已补录素材";
    this.save();
    return true;
  }

  decideProductFact(projectId: string, factId: string, optionId: string, text: string): boolean {
    const p = this.projects.find((project) => project.id === projectId && project.scenario === "product");
    const fact = p?.facts.find((item) => item.id === factId && item.kind === "conflict");
    if (!p || !fact) return false;
    const custom = text.trim();
    const option = fact.options?.find((item) => item.id === optionId);
    if (!option && (optionId !== "custom" || !custom || custom.length > 300)) return false;
    fact.selectedOption = optionId;
    fact.customValue = optionId === "custom" ? custom : undefined;
    fact.value = option?.value ?? custom;
    fact.source = option?.source ?? "人工拍板";
    fact.status = "confirmed";
    p.updatedAt = "已更新事实拍板";
    this.save();
    return true;
  }

  appendSources(projectId: string, files: UploadedFilePayload[]): ProjectData {
    const p = this.get(projectId);
    if (!files.length) return p;
    const previous = p.scenario === "product" ? extractProductFacts(p.sources) : [];
    for (const f of files) {
      p.sources.push({
        id: `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        name: f.name,
        size: f.size,
        type: f.type,
        content: f.content,
        ...(p.scenario === "product"
          ? { status: f.status, note: f.note, ...(f.role ? { role: f.role } : {}), ...(f.category ? { category: f.category } : {}) }
          : {}),
      });
      if (p.scenario === "product") continue;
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
    if (p.scenario === "product") this.updateProductFacts(p, previous);
    p.updatedAt = "已追加素材";
    this.save(projectId);
    return p;
  }

  deleteProductSource(projectId: string, sourceId: string): boolean {
    const p = this.projects.find((project) => project.id === projectId && project.scenario === "product");
    const target = p?.sources.find((item) => item.id === sourceId);
    if (!p || !target) return false;
    const previous = extractProductFacts(p.sources);
    p.sources = p.sources.filter((item) => item.id !== sourceId);
    // Remove facts exclusively sourced from the deleted file
    p.facts = p.facts.filter((fact) => fact.source !== target.name);
    this.updateProductFacts(p, previous);
    p.updatedAt = "已移除素材";
    this.save(projectId);
    return true;
  }

  toggleProductSourceRole(projectId: string, sourceId: string): boolean {
    const p = this.projects.find((project) => project.id === projectId && project.scenario === "product");
    const target = p?.sources.find((item) => item.id === sourceId);
    if (!p || !target) return false;
    const previous = extractProductFacts(p.sources);
    const currentlyDraft = target.role === "draft" || (!target.role && /初稿|营销|推广|文案|投放|ad_draft/i.test(target.name));
    target.role = currentlyDraft ? "evidence" : "draft";
    target.category = target.role === "draft" ? "待审宣传文案" : "原始产品素材";
    this.updateProductFacts(p, previous);
    p.updatedAt = "已切换素材归属";
    this.save(projectId);
    return true;
  }

  addPastedProductSource(
    projectId: string,
    title: string,
    text: string,
    role: "evidence" | "draft",
    category?: string
  ): boolean {
    const p = this.projects.find((project) => project.id === projectId && project.scenario === "product");
    const content = text.trim();
    if (!p || !content || content.length > 200_000) return false;
    const cleanTitle = title.trim() || (role === "draft" ? "粘贴宣传推广文案.txt" : "粘贴原始产品资料.md");
    const ext = cleanTitle.includes(".") ? cleanTitle.split(".").pop()!.toUpperCase() : role === "draft" ? "TXT" : "MD";
    this.appendSources(projectId, [{
      name: cleanTitle,
      size: `${content.length} 字`,
      type: ext,
      content,
      status: "parsed",
      role,
      category: category || (role === "draft" ? "待审宣传文案" : "粘贴原始资料"),
    }]);
    return true;
  }

  createProject(
    name: string,
    scenario: ScenarioKey,
    market: MarketKey,
    rawText: string,
    uploadedFiles: UploadedFilePayload[] = [],
    draftText = "",
    draftFiles: UploadedFilePayload[] = []
  ): ProjectData {
    const id = `proj-${Date.now().toString(36)}${scenario === "product" ? "-" + Math.random().toString(36).slice(2, 9) : ""}`;
    const cleanName = name.trim() || (scenario === "drama" ? "未命名短剧字幕" : "未命名产品广告");
    const meta = SCENARIO_META[scenario];
    const allFiles = scenario === "product"
      ? [
          ...uploadedFiles,
          ...draftFiles.map((f) => ({ ...f, role: "draft" as const, category: f.category || "待审宣传文案" })),
        ]
      : uploadedFiles;
    const filesContent = allFiles.map((f) => f.content).filter(Boolean).join("\n\n").trim();
    const combinedRaw = scenario === "product"
      ? [rawText.trim(), draftText.trim(), filesContent].filter(Boolean).join("\n\n")
      : (rawText.trim() || filesContent).trim();

    const sources: SourceFile[] =
      allFiles.length > 0
        ? allFiles.map((f, i) => ({
            id: `s-${id}-${i + 1}`,
            name: f.name,
            size: f.size,
            type: f.type,
            content: f.content,
            ...(scenario === "product"
              ? {
                  status: f.status,
                  note: f.note,
                  ...(f.role ? { role: f.role } : {}),
                  ...(f.category ? { category: f.category } : {}),
                }
              : {}),
          }))
        : [
            {
              id: `s-${id}-1`,
              name: scenario === "drama" ? "粘贴剧本字幕.srt" : "粘贴产品资料.md",
              size: `${Math.max(1, Math.ceil((combinedRaw.length || 200) / 1024))} KB`,
              type: scenario === "drama" ? "SRT" : "MD",
              content: combinedRaw,
              ...(scenario === "product" ? { role: "evidence" as const, status: "parsed" as const } : {}),
            },
          ];

    if (scenario === "product") {
      if (allFiles.length && rawText.trim()) {
        const content = rawText.trim();
        sources.push({
          id: `s-${id}-paste`,
          name: "粘贴产品资料.md",
          size: `${content.length} 字`,
          type: "MD",
          content,
          status: "parsed",
          role: "evidence",
          category: "粘贴原始资料",
        });
      } else if (!allFiles.length && !rawText.trim() && !draftText.trim()) {
        sources.length = 0;
      } else if (!allFiles.length && !rawText.trim() && draftText.trim()) {
        sources.length = 0;
      }
      if (draftText.trim()) {
        const dContent = draftText.trim();
        sources.push({
          id: `s-${id}-draft-paste`,
          name: "粘贴宣传推广文案.txt",
          size: `${dContent.length} 字`,
          type: "TXT",
          content: dContent,
          status: "parsed",
          role: "draft",
          category: "待审宣传文案",
        });
      }
    }
    const primarySourceName = sources[0]?.name ?? "初始输入";
    const extractedFacts = scenario === "product"
      ? extractProductFacts(sources)
      : extractStructuredFacts(combinedRaw, primarySourceName);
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
        ? buildProductCopyFromRaw(cleanName, market, combinedRaw, extractedFacts.filter(isSpecification))
        : undefined;

    const scanned = scenario === "drama" ? scanComplianceRules(`${cleanName}\n${combinedRaw}`, market, cleanName)
      : { adLaw: [], cultural: [] };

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
      insights: scenario === "product" ? [] : [
        {
          id: `i-${id}-1`,
          term: "中式强冲突台词",
          literal: "Direct word-for-word subtitle",
          localized: "Punchy, culturally adapted English dialogue",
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
      ...(c?.disclaimer ? ["", "## Disclaimer", c.disclaimer] : []),
      ...(p.scenario === "product" ? productRiskLines(p) : []),
    ].join("\n");
    return { label: "英文广告文案 (MD)", ext: "md", content: md };
  }

  buildComplianceReport(p: ProjectData): string {
    if (p.scenario === "product") return productComplianceReport(p);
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
