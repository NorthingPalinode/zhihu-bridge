import type { ConflictProfile, ProductionStage } from "../drama/conflict";
import { gateProject, GATE, GATE_NAME, migrateGate, position, upgradeGate, archiveKey } from "../drama/remake/project";
import { key as remakeKey } from "../drama/remake/storage";
import { isPlaceholder, type Adaptation, type ScanState } from "../drama/adaptation/model";
import { refreshHeirDemo } from "../drama/demoHeir";
import { buildDramaScenesForPack, detectDramaScenePackId, getDramaPackCover } from "../drama/scenePacks";
import { localizeCompliancePreview } from "../engine/complianceI18n";
import {
  auditDramaFileHealth, buildSingleCorpusInsight, extractCharacterProfiles, extractMatchedCorpusInsights,
  getPresetPackInsights, IDIOM_PROVERB_CORPUS, planTimelineFixes,
  type CorpusPackKey, type FileAuditIssue, type TimelineFixPreview,
} from "../engine/knowledgeBase";
import {
  buildProductCopyFromRaw,
  extractStructuredFacts,
  parseSrtOrScript,
  localTranslateLine,
  parseTimecodeRange,
  buildDramaExport,
  type DramaExportFormat,
  scanComplianceRules,
  type UploadedFilePayload,
} from "../engine/parser";
import type { ProductPosterLayout } from "../product/posterPro";
import type { PosterRatio, PosterTheme } from "../product/posterThemes";
import { applyProductFinding, scanProductCompliance, type ProductCopyKey } from "../product/compliance";
import { assembleProductCopy } from "../product/generator";
import { productComplianceReport, productRiskLines } from "../product/report";
import { demoProductInsights, normalizeProductInsights } from "../product/insights";
import { demoFacts, demoPosterLayout, demoSources } from "../product/demo";
import { DINGTALK_A1_PROJECT } from "../product/realDemoDingtalk";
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

export function riskScanKey(p:ProjectData) {
  return JSON.stringify([p.market, p.targetLang ?? defaultLangForMarket(p.market), p.platform ?? "general",
    (p.dramaCues ?? []).map(c => [c.id,c.index,c.zh,c.speaker])]);
}

// A failed or offline rescan must never leave the previous script's conclusions in view.
export function clearObsoleteScan(p:ProjectData) {
  if (p.scenario !== "drama") return;
  const old = p.riskScan?.key ?? p.riskScanKey;
  if (!old || old === riskScanKey(p)) return;
  const keep = (r:{id:string}) => !r.id.startsWith("rs-");
  p.insights = p.insights.filter(keep);
  p.adLawFindings = p.adLawFindings.filter(keep);
  p.culturalFindings = p.culturalFindings.filter(keep);
  for (const c of p.dramaCues ?? []) {
    if (c.scanLiteral) { c.literal = undefined; c.scanLiteral = undefined; }
  }
  p.riskScan = undefined;
  p.riskScanKey = undefined;
  p.zhihuFeedback = undefined;
}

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
    label: "AI短剧",
    short: "AI短剧",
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
  lang?: LangKey;
  origin?: "ai" | "auto" | "manual" | "corpus";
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

export interface CharacterProfile {
  speaker: string;
  targetName: string;
  voiceStyle: string;
  lineCount: number;
  roleIdentity?: string;
  personality?: string;
  appearance?: string;
  enRoleIdentity?: string;
  enPersonality?: string;
  enAppearance?: string;
  enVoiceStyle?: string;
  avatarTone?: string;
  avatarUrl?: string;
  avatarUrlUs?: string;
  custom?: boolean;
  editedByUser?: boolean;
}

export interface ZhihuLeadCheck {
  leadKey: string;
  url: string;
  title: string;
  cues: number[];
  excerpt: string;
  stance: "support" | "against" | "conditional";
  note: string;
  checkedAt: string;
}

export interface TimelineRowEdit {
  plan: "planA" | "planB";
  beforeTimecode: string;
  beforeDurationSec: number;
  afterTimecode: string;
  afterDurationSec: number;
  actionLabel: string;
}

export interface StepBlockerInfo {
  blocked: boolean;
  count: number;
  reason: string;
  focusSelector?: string;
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
  complianceOptionLabel?: string;
  complianceOptionPreview?: string;
  complianceExcerpt?: string;
  translations?: Partial<Record<LangKey, string>>;
  /** An imported translation is protected against bulk operations, pending human approval. */
  importedText?: Partial<Record<LangKey,string>>;
  /** Per-language editor approvals take precedence over bulk AI rewrites. */
  approvedText?: Partial<Record<LangKey, string>>;
  /** Source changed while the target stayed unchanged. Only explicit review clears the flag. */
  reviewSource?: Partial<Record<LangKey,boolean>>;
  /** Word-for-word English rendering, shown in the theater's 「直译」 mode to expose what goes wrong without localization. */
  literal?: string;
  scanLiteral?: boolean;
}

export type DramaPosterStyle = "cinematic" | "neon" | "gilded" | "ink";
export type DramaCoverSource = "svg" | "custom" | "ai";

/** A keyframe shown behind the subtitles in the drama theater, active between startSec and endSec. */
export interface DramaScene {
  id: string;
  src: string;
  startSec: number;
  endSec: number;
  label: string;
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
  zhihuExcerpt?: string;
  zhihuOrigin?: "cache" | "live";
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
  zhihuExcerpt?: string;
  zhihuOrigin?: "cache" | "live";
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
  productionStage?: ProductionStage;
  conflictProfile?: ConflictProfile;
  /** New drama uploads stay in this browser unless the editor opts into backend sync. */
  browserOnly?: boolean;
  targetLang?: LangKey;
  platform?: PlatformKey;
  needsAiFactExtraction?: boolean;
  aiFactExtractError?: string;
  characters?: CharacterProfile[];
  charactersGenerated?: boolean;
  ignoredAuditIds?: string[];
  timelineHistory?: Record<number, TimelineRowEdit>;
  lastTimelineFixNote?: string;
  lastTimelineFixes?: TimelineFixPreview[];
  id: string;
  name: string;
  scenario: ScenarioKey;
  market: MarketKey;
  channel: string;
  tone: string;
  updatedAt: string;
  isDemo?: boolean;
  demoRevision?: number;
  /** Identifies projects created/hydrated under the dynamic onboarding demo flow. */
  demoOnboardingVersion?: number;
  /** The local draft and its debounced copy on the server carry the same edit revision. */
  dramaSavedAt?: number;
  productSavedAt?: number;
  /** Verified Zhihu source-post checks recorded in Step 02 (linked to loopBar & Step 04). */
  zhihuLeadChecks?: Record<string, ZhihuLeadCheck>;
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
  /** Keyframes for the drama theater (built-in demos only; uploads fall back to a gradient stage). */
  dramaScenes?: DramaScene[];
  dramaCover?: string;
  /** Uploaded local clean video URL (from ZIP auto-unpack) */
  dramaVideoUrl?: string;
  /** Real uploaded/bundled portraits & videos shown in Step 1 source list */
  dramaUploadedPortraits?: { name: string; stem?: string; size?: string; url: string }[];
  dramaUploadedVideos?: { name: string; size?: string; url: string; isClean?: boolean }[];
  /** Drama cover skin & uploaded custom cover */
  dramaPosterStyle?: DramaPosterStyle;
  dramaPosterSource?: DramaCoverSource;
  dramaCustomCoverDataUrl?: string;
  dramaPosterUpdatedAt?: string;
  dramaPosterPending?: boolean;
  /** User-adjusted Step 04 subtitle length budget overrides */
  dramaMaxCpl?: number;
  dramaMaxCps?: number;
  /** Input fingerprint of the last completed AI script risk scan (see riskScanKey). */
  riskScanKey?: string;
  riskScan?: ScanState;
  adaptation?: Adaptation;
  adLawFindings: AdLawFinding[];
  culturalFindings: CulturalFinding[];
}

const STORAGE_KEY = "zb-projects-v6-demo";
const DEMO_ONBOARDING_VERSION = 6;
const STATIC_INITIAL_IDS = new Set(["dji-action-5-pro", "shokz-openfit-2", "pulsering-x1"]);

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
  ...REAL_PRODUCT_PROJECTS.filter((p) => p.id !== "dingtalk-a1"),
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
];

class ProjectStore {
  projects: ProjectData[] = [];

  constructor() {
    this.load();
  }

  private load(): void {
    migrateGate();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProjectData[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.projects = parsed.map((project) => {
            clearObsoleteScan(project);
            if (project.id === GATE) return upgradeGate(project);
            if (project.id === "heir-ep01") return refreshHeirDemo(project);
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
          // 已下线的示例（RingConn）从旧缓存中移除；仅保留当前会话的静态与动态新建项目
          this.projects = this.projects.filter((p) => !(p.isDemo && RETIRED_DEMOS.has(p.id)));
          const existingIds = new Set(this.projects.map((p) => p.id));
          const missingStatic = REAL_PRODUCT_PROJECTS.filter((p) => p.id !== "dingtalk-a1" && !existingIds.has(p.id));
          if (missingStatic.length > 0) {
            this.projects = [...this.projects, ...structuredClone(missingStatic)];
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
      if (proj.browserOnly) {
        this.syncTimers.delete(proj.id);
        continue;
      }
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
      const resp = await fetch("/api/projects", { headers: visitorHeaders(), signal: AbortSignal.timeout(8000) });
      if (!resp.ok) return false;
      const data = (await resp.json()) as { ok?: boolean; projects?: ProjectData[] };
      if (!data.ok || !Array.isArray(data.projects) || data.projects.length === 0) return false;
      const beforeSnapshot = JSON.stringify(this.projects.map((p) => [p.id, p.dramaSavedAt ?? 0, p.productSavedAt ?? 0, p.updatedAt]));
      // An immediate reload may cancel a debounced PUT. Keep locally saved changes
      // ahead of an older copy of that same project, and finish the interrupted sync.
      const byId = new Map<string, ProjectData>();
      for (const proj of data.projects) {
        if (
          proj &&
          typeof proj.id === "string" &&
          (proj.demoOnboardingVersion === DEMO_ONBOARDING_VERSION || STATIC_INITIAL_IDS.has(proj.id))
        ) {
          clearObsoleteScan(proj);
          byId.set(proj.id, proj.id===GATE ? upgradeGate(proj) : refreshHeirDemo(proj));
        }
      }
      for (const local of this.projects) {
        const remote = byId.get(local.id);
        if (!remote || local.browserOnly) byId.set(local.id,local);
        else if (local.scenario === "drama" && remote.scenario === "drama" &&
          (local.dramaSavedAt ?? 0) > (remote.dramaSavedAt ?? 0)) {
          byId.set(local.id,local);
          this.queueBackendSync(local.id);
        } else if (local.scenario === "product" && remote.scenario === "product" &&
          (local.productSavedAt ?? 0) > (remote.productSavedAt ?? 0)) {
          byId.set(local.id,local);
          this.queueBackendSync(local.id);
        }
      }
      this.projects = Array.from(byId.values()).filter((p) => !(p.isDemo && RETIRED_DEMOS.has(p.id))).map(stripLegacyVendorCopy);
      const afterSnapshot = JSON.stringify(this.projects.map((p) => [p.id, p.dramaSavedAt ?? 0, p.productSavedAt ?? 0, p.updatedAt]));
      try {
        if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
      } catch {
        // ignore quota errors; SQLite holds the full payload
      }
      return beforeSnapshot !== afterSnapshot;
    } catch {
      return false;
    }
  }

  save(projectId?: string): boolean {
    if (projectId) {
      const p = this.projects.find(row => row.id === projectId);
      if (p) clearObsoleteScan(p);
      if (p?.scenario === "drama") p.dramaSavedAt = Math.max(Date.now(),(p.dramaSavedAt ?? 0)+1);
      if (p?.scenario === "product") p.productSavedAt = Math.max(Date.now(),(p.productSavedAt ?? 0)+1);
    }
    this.queueBackendSync(projectId);
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
      return true;
    } catch {
      return false;
    }
  }

  ensureDemoProject(id: "heir-gate" | "dingtalk-a1", unlockAll = true): ProjectData {
    const existing = this.projects.find((p) => p.id === id);
    if (existing) {
      if (unlockAll) {
        existing.unlockedSteps = ["materials", "insights", "review", "content"];
      }
      return existing;
    }
    if (id === GATE) {
      const base = gateProject();
      base.demoOnboardingVersion = DEMO_ONBOARDING_VERSION;
      base.unlockedSteps = unlockAll ? ["materials", "insights", "review", "content"] : ["materials"];
      base.updatedAt = "内置示例";
      this.projects = [base, ...this.projects.filter((p) => p.id !== GATE)];
      this.save(GATE);
      return base;
    }
    const base = structuredClone(DINGTALK_A1_PROJECT);
    base.demoOnboardingVersion = DEMO_ONBOARDING_VERSION;
    base.unlockedSteps = unlockAll ? ["materials", "insights", "review", "content"] : ["materials"];
    base.updatedAt = "内置示例";
    this.projects = [base, ...this.projects.filter((p) => p.id !== "dingtalk-a1")];
    this.save("dingtalk-a1");
    return base;
  }

  private buildRemakeSnapshotLines(p: ProjectData): { location: string; source: string; literal: string }[] {
    const english = this.getTargetLang(p) === "en";
    return (p.dramaCues ?? []).map((c) => ({
      location: "原稿 #" + c.index,
      source: [c.speaker, c.zh].filter(Boolean).join("　"),
      literal: (english ? c.en : c.translations?.en) || "",
    }));
  }

  private syncRemakeDraftFromProject(
    p: ProjectData,
    opts?: {
      transform?: (text: string) => string;
      transformFields?: ("source" | "literal" | "target" | "function" | "keep" | "gloss" | "shot")[];
      updatedCueIndices?: number[];
    }
  ): number {
    if (typeof localStorage === "undefined" || p.scenario !== "drama") return 0;
    let count = 0;
    try {
      const rawDraft = localStorage.getItem(remakeKey(p.id));
      if (!rawDraft) return 0;
      const draft = JSON.parse(rawDraft);
      if (!draft || !Array.isArray(draft.beats)) return 0;
      const lines = this.buildRemakeSnapshotLines(p);
      let dirty = false;
      const updatedSet = opts?.updatedCueIndices ? new Set(opts.updatedCueIndices) : null;
      for (let i = 0; i < Math.min(lines.length, draft.beats.length); i++) {
        const beat = draft.beats[i];
        const line = lines[i];
        if (!beat || !line) continue;
        const oldLiteral = beat.literal;
        if (beat.source !== line.source) {
          beat.source = line.source;
          dirty = true;
        }
        if (beat.literal !== line.literal) {
          beat.literal = line.literal;
          dirty = true;
          if (updatedSet?.has(i + 1) && (!beat.target || beat.target === oldLiteral)) {
            beat.target = line.literal;
          }
        }
      }
      if (opts?.transform && opts.transformFields?.length) {
        for (const b of draft.beats) {
          for (const field of opts.transformFields) {
            if (typeof b[field] === "string") {
              const next = opts.transform(b[field]);
              if (next !== b[field]) {
                b[field] = next;
                dirty = true;
                count++;
              }
            }
          }
        }
      }
      const nextSnapshot = JSON.stringify(lines);
      if (draft.snapshot !== nextSnapshot) {
        draft.snapshot = nextSnapshot;
        dirty = true;
      }
      if (dirty) {
        draft.revision = (draft.revision || 1) + 1;
        localStorage.setItem(remakeKey(p.id), JSON.stringify(draft));
      }
    } catch {
      // ignore storage errors
    }
    return count;
  }

  saveZhihuLeadCheck(
    projectId: string,
    leadKey: string,
    payload: {
      url: string;
      title: string;
      cues: number[];
      excerpt: string;
      stance: "support" | "against" | "conditional";
      note: string;
    }
  ): ProjectData {
    const p = this.get(projectId);
    if (!p.zhihuLeadChecks) p.zhihuLeadChecks = {};
    p.zhihuLeadChecks[leadKey] = {
      leadKey,
      url: payload.url,
      title: payload.title,
      cues: payload.cues,
      excerpt: payload.excerpt.trim(),
      stance: payload.stance,
      note: payload.note.trim(),
      checkedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    p.updatedAt = "已保存知乎原帖核对结论";
    this.save(projectId);
    return p;
  }

  removeZhihuLeadCheck(projectId: string, leadKey: string): ProjectData {
    const p = this.get(projectId);
    if (p.zhihuLeadChecks && p.zhihuLeadChecks[leadKey]) {
      delete p.zhihuLeadChecks[leadKey];
      p.updatedAt = "已撤回知乎原帖核对记录";
      this.save(projectId);
    }
    return p;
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
    for (const p of this.projects) {
      try { if(p.id===GATE)localStorage.removeItem(archiveKey); localStorage.removeItem(remakeKey(p.id)); localStorage.removeItem("zb-drama-mode:"+p.id); } catch { /* storage unavailable */ }
      if (!STATIC_INITIAL_IDS.has(p.id) && !p.browserOnly && typeof fetch !== "undefined") {
        fetch(`/api/projects/${encodeURIComponent(p.id)}`, { method: "DELETE", headers: visitorHeaders() }).catch(() => {});
      }
    }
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
    try { if(id===GATE)localStorage.removeItem(archiveKey); localStorage.removeItem(remakeKey(id)); localStorage.removeItem("zb-drama-mode:"+id); } catch { /* storage unavailable */ }
    const localOnly = this.projects.find(p => p.id === id)?.browserOnly;
    const pending = this.syncTimers.get(id);
    if (pending) window.clearTimeout(pending);
    this.syncTimers.delete(id);
    this.projects = this.projects.filter((p) => p.id !== id);
    if (!localOnly && typeof fetch !== "undefined") {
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
      list = scanComplianceRules(this.collectAllText(p), p.market, p.name, p.scenario, p.platform).adLaw;
      p.adLawFindings.push(...list);
      this.save(p.id);
    }
    return list;
  }

  getCulturalFindings(p: ProjectData): CulturalFinding[] {
    if (p.scenario === "product") return scanProductCompliance(p).cultural;
    const list = p.culturalFindings.filter((f) => f.market === p.market);
    if (list.length > 0) return list;
    const scanned = scanComplianceRules(this.collectAllText(p), p.market, p.name, p.scenario, p.platform);
    p.culturalFindings.push(...scanned.cultural);
    this.save(p.id);
    return scanned.cultural;
  }

  rescanProject(projectId: string): ProjectData {
    const p = this.get(projectId);
    const scanned = p.scenario === "product" ? scanProductCompliance(p) : scanComplianceRules(this.collectAllText(p), p.market, p.name, p.scenario, p.platform);
    if (p.scenario === "drama") {
      // Preserve DeepSeek AI risk-scan findings (rs-*) and user selections when refreshing rule-based findings
      const prevChoices = new Map(
        [...p.adLawFindings, ...p.culturalFindings]
          .filter((f) => f.market === p.market && f.selectedOption)
          .map((f) => [f.id, f.selectedOption])
      );
      const aiLaw = p.adLawFindings.filter((f) => f.market === p.market && (f.id.startsWith("rs-") || f.id.startsWith("h-law-")));
      const aiCul = p.culturalFindings.filter((f) => f.market === p.market && (f.id.startsWith("rs-") || f.id.startsWith("h-cul-")));
      const ruleLaw = scanned.adLaw
        .filter((f) => !(aiLaw.length > 0 && f.id.startsWith("law-pass")))
        .map((f) => ({ ...f, selectedOption: prevChoices.get(f.id) ?? f.selectedOption }));
      const ruleCul = scanned.cultural
        .filter((f) => !(aiCul.length > 0 && f.id.startsWith("cul-pass")))
        .map((f) => ({ ...f, selectedOption: prevChoices.get(f.id) ?? f.selectedOption }));
      p.adLawFindings = [...p.adLawFindings.filter((f) => f.market !== p.market), ...aiLaw, ...ruleLaw];
      p.culturalFindings = [...p.culturalFindings.filter((f) => f.market !== p.market), ...aiCul, ...ruleCul];
    } else {
      p.adLawFindings = [...p.adLawFindings.filter((f) => f.market !== p.market), ...scanned.adLaw];
      p.culturalFindings = [...p.culturalFindings.filter((f) => f.market !== p.market), ...scanned.cultural];
    }
    p.updatedAt = "刚刚重新扫描";
    this.save(projectId);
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
    if (p.isDemo && p.scenario === "drama" && !p.unlockedSteps) return true;
    const list = p.unlockedSteps ?? ["materials"];
    return list.includes(step);
  }

  unlockStep(projectId: string, step: StepKey): ProjectData {
    const p = this.get(projectId);
    if (!p.unlockedSteps) p.unlockedSteps = ["materials"];
    if (!p.unlockedSteps.includes(step)) p.unlockedSteps.push(step);
    if (step === "content" && p.scenario === "drama" && (!p.dramaScenes || p.dramaScenes.length === 0)) {
      const packId = detectDramaScenePackId({
        name: p.name,
        market: p.market,
        sourceNames: p.sources.map((s) => s.name),
        rawText: (p.dramaCues ?? []).slice(0, 12).map((c) => `${c.speaker} ${c.zh}`).join(" "),
      });
      const totalSec = (p.dramaCues ?? []).reduce((acc, c) => {
        const parsed = parseTimecodeRange(c.timecode);
        return Math.max(acc, parsed?.endSec ?? c.durationSec);
      }, 12);
      p.dramaScenes = buildDramaScenesForPack(packId, totalSec);
      if (!p.dramaCover) p.dramaCover = getDramaPackCover(packId);
    }
    this.save(projectId);
    return p;
  }

  confirmAllFacts(projectId: string): ProjectData {
    const p = this.get(projectId);
    for (const f of p.facts) {
      if (p.scenario === "drama" || isSpecification(f)) f.status = "confirmed";
    }
    p.updatedAt = "已一键确认全部事实";
    this.save(projectId);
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
    this.save(projectId);
  }

  toggleFact(projectId: string, factId: string): ProjectData {
    const p = this.get(projectId);
    const f = p.facts.find((x) => x.id === factId);
    if (f && (p.scenario === "drama" || isSpecification(f))) f.status = f.status === "confirmed" ? "pending" : "confirmed";
    this.save(projectId);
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
      this.save(projectId);
    }
    return p;
  }

  updateFact(projectId: string, factId: string, label: string, value: string): ProjectData {
    const p = this.get(projectId);
    const f = p.facts.find((x) => x.id === factId);
    if (f) {
      const prevValue = f.value;
      if (label.trim()) f.label = label.trim();
      if (value.trim()) f.value = value.trim();
      f.source = f.source.includes("已矫正") ? f.source : `${f.source} · 已矫正`;
      f.status = "confirmed";
      const syncedCount = this.propagateFactChange(p, prevValue, f.value);
      p.updatedAt = syncedCount > 0 ? `已矫正核心事实并同步联动 ${syncedCount} 处下游内容` : "已矫正核心事实并同步至下游上下文";
      this.save(projectId);
    }
    return p;
  }

  private propagateFactChange(p: ProjectData, prevValue: string, nextValue: string): number {
    if (!prevValue || prevValue === nextValue) return 0;
    let changed = 0;
    // 1. 同步更新冲突分析卡里的不可改变事实摘要，确保第 1 步与第 4 步翻拍共享最新事实
    if (p.conflictProfile && p.facts.length) {
      const keyFactSummary = p.facts
        .filter((x) => x.status === "confirmed")
        .slice(0, 3)
        .map((x) => `${x.label}：${x.value.slice(0, 48)}`)
        .join("；");
      if (keyFactSummary) p.conflictProfile.immutable = keyFactSummary;
    }
    // 2. 自动识别前后修改的核心专名/金额词对（如「五千万」→「八千万」、「陈秀兰综合楼」→新楼名），同步联动台词与翻拍稿
    const extractTokens = (text: string): string[] => {
      const out: string[] = [];
      for (const m of text.matchAll(/「([^「」]{2,16})」/g)) out.push(m[1]);
      for (const m of text.matchAll(/[一二两三四五六七八九十百千万亿\d.]+[万亿元美元]+/g)) out.push(m[0]);
      return out;
    };
    const oldTokens = extractTokens(prevValue);
    const newTokens = extractTokens(nextValue);
    const pairs: [string, string][] = [];
    if (oldTokens.length === newTokens.length) {
      for (let i = 0; i < oldTokens.length; i++) {
        if (oldTokens[i] !== newTokens[i]) {
          pairs.push([oldTokens[i], newTokens[i]]);
          // 若是带“元”的金额（如五千万元→八千万元），同步生成不含“元”的口语形式（五千万→八千万）
          if (oldTokens[i].endsWith("元") && newTokens[i].endsWith("元")) {
            const a = oldTokens[i].slice(0, -1), b = newTokens[i].slice(0, -1);
            if (a.length >= 2 && b.length >= 2) pairs.push([a, b]);
          }
        }
      }
    }
    const replaceInText = (src: string, from: string, to: string) => (src.includes(from) ? src.split(from).join(to) : src);
    for (const [from, to] of pairs) {
      for (const cue of p.dramaCues ?? []) {
        const nextZh = replaceInText(cue.zh, from, to);
        if (nextZh !== cue.zh) {
          cue.zh = nextZh;
          changed++;
        }
      }
      for (const ins of p.insights) {
        const nextReason = replaceInText(ins.reason, from, to);
        if (nextReason !== ins.reason) {
          ins.reason = nextReason;
          changed++;
        }
      }
    }
    if (pairs.length > 0) {
      changed += this.syncRemakeDraftFromProject(p, {
        transform: (text) => pairs.reduce((acc, [from, to]) => replaceInText(acc, from, to), text),
        transformFields: ["source", "function", "keep", "gloss", "shot"],
      });
    }
    return changed;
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
    this.save(projectId);
    return p;
  }

  setAiFactExtractError(projectId: string, errMsg?: string): ProjectData {
    const p = this.get(projectId);
    p.needsAiFactExtraction = false;
    p.aiFactExtractError = errMsg;
    this.save(projectId);
    return p;
  }

  deleteFact(projectId: string, factId: string): ProjectData {
    const p = this.get(projectId);
    p.facts = p.facts.filter((f) => f.id !== factId);
    this.save(projectId);
    return p;
  }

  // --- Insight CRUD ---
  getTargetLang(p: ProjectData): LangKey {
    if (p.scenario === "drama") return "en";
    return p.targetLang ?? defaultLangForMarket(p.market);
  }

  getActiveAuditIssues(p: ProjectData): FileAuditIssue[] {
    if (p.scenario !== "drama" || !p.dramaCues?.length) return [];
    const ignored = new Set(p.ignoredAuditIds ?? []);
    return auditDramaFileHealth(p.dramaCues).filter((iss) => !ignored.has(iss.id));
  }

  getStepBlockers(p: ProjectData, step: StepKey): StepBlockerInfo {
    if (step === "materials") {
      if (p.scenario === "drama") {
        const pending = p.facts.filter((f) => f.status === "pending").length;
        return pending > 0
          ? {
              blocked: true,
              count: pending,
              reason: `还有 ${pending} 条核心设定未确认，请先确认后再进入下一步`,
              focusSelector: "[data-fact-pending]",
            }
          : { blocked: false, count: 0, reason: "" };
      }
      const pendingConflicts = p.facts.filter((f) => f.kind === "conflict" && !f.selectedOption).length;
      const unreadable = p.sources.filter((s) => s.status && s.status !== "parsed").length;
      const total = pendingConflicts + unreadable;
      if (total > 0) {
        const parts: string[] = [];
        if (pendingConflicts) parts.push(`${pendingConflicts} 处事实冲突待拍板`);
        if (unreadable) parts.push(`${unreadable} 份文件待补录`);
        return {
          blocked: true,
          count: total,
          reason: `请先处理 ${parts.join("、")}，再进入下一步`,
          focusSelector: pendingConflicts ? "[data-conflict-pending]" : "[data-source-unreadable]",
        };
      }
      return { blocked: false, count: 0, reason: "" };
    }

    if (step === "insights") {
      if (p.scenario === "drama") {
        const issues = this.getActiveAuditIssues(p).filter((iss) => iss.type !== "读速过快");
        if (issues.length > 0) {
          return {
            blocked: true,
            count: issues.length,
            reason: `还有 ${issues.length} 处字幕时间轴异常未处理（可逐条应用方案 A/B、忽略或删除条目），处理后再进入下一步`,
            focusSelector: '[data-drawer-id="timeline-audit"]',
          };
        }
        return { blocked: false, count: 0, reason: "" };
      }
      if (p.insights.length > 0 && p.insights.every((i) => !i.enabled)) {
        return {
          blocked: true,
          count: 1,
          reason: "请至少启用 1 条知乎转译规则后再进入下一步",
          focusSelector: "[data-rule-id]",
        };
      }
      return { blocked: false, count: 0, reason: "" };
    }

    if (step === "review") {
      const law = this.getAdLawFindings(p);
      const cul = this.getCulturalFindings(p);
      if (p.scenario === "drama") {
        const openAll = [...law, ...cul].filter((f) => !f.selectedOption).length;
        if (openAll > 0) {
          return {
            blocked: true,
            count: openAll,
            reason: `还有 ${openAll} 项法规或礼节排查项未选定处理方案，请先选择后再生成成品`,
            focusSelector: "[data-finding-open]",
          };
        }
        return { blocked: false, count: 0, reason: "" };
      }
      const blockers = [...law, ...cul].filter((f) => f.severity === "blocker" && !f.selectedOption).length;
      if (blockers > 0) {
        return {
          blocked: true,
          count: blockers,
          reason: `还有 ${blockers} 项阻断发布红线未处理，请先选定合规方案后再生成成品`,
          focusSelector: "[data-finding-blocker]",
        };
      }
      return { blocked: false, count: 0, reason: "" };
    }

    return { blocked: false, count: 0, reason: "" };
  }

  getCharacters(p: ProjectData): CharacterProfile[] {
    if (!p.dramaCues?.length) return p.characters ?? [];
    const extracted = extractCharacterProfiles(p.dramaCues, this.getTargetLang(p));
    const previous = new Map(p.characters?.map((character) => [character.speaker, character]));
    const extractedSpeakers = new Set(extracted.map((c) => c.speaker));
    const isLegacyMock = (c: CharacterProfile) =>
      !c.editedByUser &&
      (c.targetName === "Director Vance" ||
        c.targetName === "Richard Lin" ||
        /深色剪裁利落西装裙|素雅洗旧外套或医院保洁工装|深灰高定西装、背头|珠宝华服晚宴礼裙|深色正装与院徽胸针/.test(c.appearance ?? ""));
    const merged = extracted.map((character) => {
      const saved = previous.get(character.speaker);
      if (!saved) return character;
      if (isLegacyMock(saved)) {
        return {
          ...character,
          lineCount: character.lineCount,
        };
      }
      return {
        ...character,
        ...saved,
        lineCount: character.lineCount,
        roleIdentity: saved.editedByUser ? (saved.roleIdentity ?? "") : (saved.roleIdentity || character.roleIdentity),
        personality: saved.editedByUser ? (saved.personality ?? "") : (saved.personality || character.personality),
        appearance: saved.editedByUser ? (saved.appearance ?? "") : (saved.appearance || character.appearance),
        enRoleIdentity: saved.editedByUser ? (saved.enRoleIdentity ?? "") : (saved.enRoleIdentity || character.enRoleIdentity),
        enPersonality: saved.editedByUser ? (saved.enPersonality ?? "") : (saved.enPersonality || character.enPersonality),
        enAppearance: saved.editedByUser ? (saved.enAppearance ?? "") : (saved.enAppearance || character.enAppearance),
        enVoiceStyle: saved.editedByUser ? (saved.enVoiceStyle ?? "") : (saved.enVoiceStyle || character.enVoiceStyle),
        avatarTone: saved.avatarTone || character.avatarTone,
        avatarUrl: saved.avatarUrl || character.avatarUrl,
        avatarUrlUs: saved.avatarUrlUs || character.avatarUrlUs,
      };
    });
    const customOnly = (p.characters ?? []).filter((c) => c.custom && !extractedSpeakers.has(c.speaker));
    p.characters = [...merged, ...customOnly];
    return p.characters;
  }

  generateOfflineCharacters(projectId: string): ProjectData {
    const p = this.get(projectId);
    const extracted = extractCharacterProfiles(p.dramaCues ?? [], this.getTargetLang(p));
    const previous = new Map(p.characters?.map((character) => [character.speaker, character]));
    const extractedSpeakers = new Set(extracted.map((c) => c.speaker));
    p.characters = [
      ...extracted.map((fresh) => {
        const saved = previous.get(fresh.speaker);
        return saved
          ? {
              ...fresh,
              ...saved,
              lineCount: fresh.lineCount,
              roleIdentity: saved.roleIdentity?.trim() || fresh.roleIdentity,
              personality: saved.personality?.trim() || fresh.personality,
              appearance: saved.appearance?.trim() || fresh.appearance,
              voiceStyle: saved.voiceStyle?.trim() || fresh.voiceStyle,
              enRoleIdentity: saved.enRoleIdentity?.trim() || fresh.enRoleIdentity,
              enPersonality: saved.enPersonality?.trim() || fresh.enPersonality,
              enAppearance: saved.enAppearance?.trim() || fresh.enAppearance,
              enVoiceStyle: saved.enVoiceStyle?.trim() || fresh.enVoiceStyle,
              avatarTone: saved.avatarTone || fresh.avatarTone,
              avatarUrl: saved.avatarUrl || fresh.avatarUrl,
              avatarUrlUs: saved.avatarUrlUs || fresh.avatarUrlUs,
            }
          : fresh;
      }),
      ...(p.characters ?? []).filter((c) => c.custom && !extractedSpeakers.has(c.speaker)),
    ];
    p.charactersGenerated = true;
    p.updatedAt = `已生成 ${p.characters.length} 位角色设定`;
    this.save(projectId);
    return p;
  }

  updateCharacter(
    projectId: string,
    speaker: string,
    targetName: string,
    voiceStyle: string,
    extra?: {
      roleIdentity?: string;
      personality?: string;
      appearance?: string;
      enRoleIdentity?: string;
      enPersonality?: string;
      enAppearance?: string;
      enVoiceStyle?: string;
    }
  ): ProjectData {
    const p = this.get(projectId);
    const chars = this.getCharacters(p);
    const hit = chars.find((c) => c.speaker === speaker);
    if (hit) {
      const prevTargetName = hit.targetName;
      const nextTargetName = targetName.trim() || prevTargetName;
      if (targetName.trim()) hit.targetName = nextTargetName;
      hit.voiceStyle = voiceStyle.trim();
      if (extra?.roleIdentity !== undefined) hit.roleIdentity = extra.roleIdentity.trim();
      if (extra?.personality !== undefined) hit.personality = extra.personality.trim();
      if (extra?.appearance !== undefined) hit.appearance = extra.appearance.trim();
      if (extra?.enRoleIdentity !== undefined) hit.enRoleIdentity = extra.enRoleIdentity.trim();
      if (extra?.enPersonality !== undefined) hit.enPersonality = extra.enPersonality.trim();
      if (extra?.enAppearance !== undefined) hit.enAppearance = extra.enAppearance.trim();
      if (extra?.enVoiceStyle !== undefined) hit.enVoiceStyle = extra.enVoiceStyle.trim();
      hit.editedByUser = true;
      const synced = this.propagateCharacterRename(p, prevTargetName, nextTargetName, speaker);
      p.charactersGenerated = true;
      p.updatedAt = synced > 0
        ? `已更新角色「${speaker}」双版设定，并同步替换下游 ${synced} 处译名`
        : `已更新角色「${speaker}」中英双版设定`;
      this.save(projectId);
    }
    return p;
  }

  private propagateCharacterRename(p: ProjectData, prevName: string, nextName: string, speaker?: string): number {
    const oldClean = (prevName || "").trim();
    const newClean = (nextName || "").trim();
    if (!oldClean || !newClean || oldClean === newClean) return 0;
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const newFirst = newClean.split(/\s+/)[0] || newClean;
    const oldFirst = oldClean.split(/\s+/)[0];
    const pairs: [RegExp, string][] = [[new RegExp(`\\b${esc(oldClean)}\\b`, "gi"), newClean]];
    if (oldFirst && newFirst && oldFirst !== oldClean && oldFirst.length >= 3 && oldFirst.toLowerCase() !== newFirst.toLowerCase()) {
      pairs.push([new RegExp(`\\b${esc(oldFirst)}\\b`, "gi"), newFirst]);
    }
    // 补全 5 位角色的中文拼音/尊称/英文别名联动（大小写不敏感，支持全大写 ROSA REYES 等门楣铭牌）
    const pinyinAliases: Record<string, string[]> = {
      陈秀兰: ["Chen Xiulan", "Xiulan", "Rosa Reyes", "Rosa"],
      林晚: ["Lin Wan", "Ms. Lin", "Miss Lin", "Evelyn"],
      林建成: ["Lin Jiancheng", "Jiancheng", "Mr. Lin", "Richard"],
      方琴: ["Fang Qin", "Victoria"],
      周院长: ["Director Zhou", "Dean Zhou", "Dr. Zhou", "James"],
    };
    const seenPatterns = new Set<string>([oldClean.toLowerCase(), oldFirst?.toLowerCase() || ""]);
    for (const alias of (speaker && pinyinAliases[speaker]) || []) {
      const low = alias.toLowerCase();
      if (seenPatterns.has(low) || low === newClean.toLowerCase() || low === newFirst.toLowerCase()) continue;
      seenPatterns.add(low);
      const isHonorific = /^(Ms\.|Miss|Mr\.|Dr\.|Director|Dean)\s+/i.test(alias);
      const replacement = isHonorific ? newClean : alias.includes(" ") ? newClean : newFirst;
      const boundaryEnd = /\.$/.test(alias) ? "" : "\\b";
      pairs.push([new RegExp(`\\b${esc(alias)}${boundaryEnd}`, "gi"), replacement]);
    }
    const apply = (text: string): string => {
      let out = text;
      for (const [re, rep] of pairs) {
        out = out.replace(re, (matched) => {
          const letters = matched.replace(/[^A-Za-z]/g, "");
          if (letters.length >= 2 && letters === letters.toUpperCase()) {
            return rep.toUpperCase();
          }
          return rep;
        });
      }
      return out;
    };
    let count = 0;
    for (const cue of p.dramaCues ?? []) {
      const nextEn = apply(cue.en);
      if (nextEn !== cue.en) { cue.en = nextEn; count++; }
      if (cue.literal) {
        const nextLit = apply(cue.literal);
        if (nextLit !== cue.literal) cue.literal = nextLit;
      }
      if (cue.translations?.en) {
        const nextTr = apply(cue.translations.en);
        if (nextTr !== cue.translations.en) cue.translations.en = nextTr;
      }
      if (cue.approvedText?.en) {
        const nextAp = apply(cue.approvedText.en);
        if (nextAp !== cue.approvedText.en) cue.approvedText.en = nextAp;
      }
    }
    for (const ins of p.insights) {
      for (const field of ["localized", "literal", "reason"] as const) {
        if (ins[field]) {
          const next = apply(ins[field]);
          if (next !== ins[field]) { ins[field] = next; count++; }
        }
      }
    }
    for (const f of [...p.adLawFindings, ...p.culturalFindings]) {
      for (const opt of f.options) {
        if (opt.preview) {
          const next = apply(opt.preview);
          if (next !== opt.preview) { opt.preview = next; count++; }
        }
      }
    }
    // 实时同步第 4 步海外翻拍草稿并刷新 snapshot，防止 /remake 出现 stale 锁死
    count += this.syncRemakeDraftFromProject(p, {
      transform: apply,
      transformFields: ["target", "literal", "shot"],
    });
    return count;
  }

  applyDramaZipAssets(
    projectId: string,
    zipMeta?: {
      portraits?: { name: string; stem: string; size?: string; url: string }[];
      videos?: { name: string; size?: string; url: string; isClean?: boolean }[];
      primaryVideoUrl?: string;
    }
  ): ProjectData {
    const p = this.get(projectId);
    if (!zipMeta) return p;
    if (zipMeta.primaryVideoUrl) {
      p.dramaVideoUrl = zipMeta.primaryVideoUrl;
    }
    if (zipMeta.videos?.length) {
      const existing = p.dramaUploadedVideos ?? [];
      const seen = new Set(existing.map((v) => v.name));
      p.dramaUploadedVideos = [...existing, ...zipMeta.videos.filter((v) => !seen.has(v.name))];
    }
    const portraits = zipMeta.portraits ?? [];
    if (portraits.length > 0) {
      const existing = p.dramaUploadedPortraits ?? [];
      const seen = new Set(existing.map((img) => img.name));
      p.dramaUploadedPortraits = [...existing, ...portraits.filter((img) => !seen.has(img.name))];
      const chars = this.getCharacters(p);
      const aliasMap: Record<string, string[]> = {
        林晚: ["linwan", "evelyn", "林晚"],
        陈秀兰: ["xiulan", "chenxiulan", "rosa", "陈秀兰", "养母"],
        林建成: ["jiancheng", "linjiancheng", "richard", "林建成", "父亲"],
        方琴: ["fangqin", "victoria", "方琴", "继母"],
        周院长: ["zhou", "james", "周院长", "院长"],
      };
      for (const ch of chars) {
        const keys = [
          ch.speaker.toLowerCase(),
          ch.targetName.toLowerCase().split(/\s+/)[0],
          ...(aliasMap[ch.speaker] ?? []),
        ].filter(Boolean);
        const cnHit = portraits.find((img) => {
          const stem = img.stem.toLowerCase();
          return !stem.endsWith("-us") && !stem.endsWith("_en") && keys.some((k) => stem === k || stem.includes(k));
        });
        const enHit = portraits.find((img) => {
          const stem = img.stem.toLowerCase();
          return (stem.endsWith("-us") || stem.endsWith("_en")) && keys.some((k) => stem.includes(k));
        });
        if (cnHit) ch.avatarUrl = cnHit.url;
        if (enHit) ch.avatarUrlUs = enHit.url;
      }
      // 对于自定义未知剧本，按剩余未绑定角色顺序兜底绑定证件照
      const used = new Set(chars.map((c) => c.avatarUrl).filter(Boolean));
      const freePortraits = portraits.filter((img) => !used.has(img.url) && !img.stem.toLowerCase().endsWith("-us"));
      for (const ch of chars) {
        if (!ch.avatarUrl && freePortraits.length > 0) {
          ch.avatarUrl = freePortraits.shift()!.url;
        }
      }
    }
    this.save(projectId);
    return p;
  }

  addCharacter(
    projectId: string,
    speaker: string,
    targetName: string,
    roleIdentity: string,
    personality: string,
    appearance: string,
    voiceStyle: string
  ): ProjectData {
    const p = this.get(projectId);
    const cleanSpeaker = speaker.trim();
    if (!cleanSpeaker) return p;
    const chars = this.getCharacters(p);
    const existing = chars.find((c) => c.speaker === cleanSpeaker);
    if (existing) {
      return this.updateCharacter(projectId, cleanSpeaker, targetName || existing.targetName, voiceStyle || existing.voiceStyle, {
        roleIdentity,
        personality,
        appearance,
      });
    }
    const tones = ["#056DE8", "#0D9488", "#7C3AED", "#B45309", "#BE123C", "#475569"];
    chars.push({
      speaker: cleanSpeaker,
      targetName: targetName.trim() || cleanSpeaker,
      roleIdentity: roleIdentity.trim() || "新增剧情角色",
      personality: personality.trim() || "鲜明立体、戏剧张力强",
      appearance: appearance.trim() || "贴合本剧场景的服装与神态",
      voiceStyle: voiceStyle.trim() || "自然口语化",
      avatarTone: tones[chars.length % tones.length],
      lineCount: 0,
      custom: true,
      editedByUser: true,
    });
    p.characters = chars;
    p.charactersGenerated = true;
    p.updatedAt = `已新增角色「${cleanSpeaker}」`;
    this.save(projectId);
    return p;
  }

  deleteCharacter(projectId: string, speaker: string): ProjectData {
    const p = this.get(projectId);
    const chars = this.getCharacters(p);
    p.characters = chars.filter((c) => c.speaker !== speaker);
    p.updatedAt = `已移除角色「${speaker}」`;
    this.save(projectId);
    return p;
  }

  applySingleTimelineFix(
    projectId: string,
    cueIndex: number,
    plan: "planA" | "planB"
  ): { ok: boolean; message: string } {
    const p = this.get(projectId);
    if (!p.dramaCues?.length) return { ok: false, message: "暂无字幕数据" };
    const cue = p.dramaCues.find((c) => c.index === cueIndex);
    if (!cue) return { ok: false, message: "未找到对应字幕条" };
    const history = (p.timelineHistory ??= {});
    const prev = history[cueIndex];
    // Restore original first so switching between Plan A and Plan B recalculates cleanly from baseline
    if (prev) {
      cue.timecode = prev.beforeTimecode;
      cue.durationSec = prev.beforeDurationSec;
    }
    const fixes = planTimelineFixes(p.dramaCues, plan === "planB" ? "all" : "overlaps");
    const targetFix = fixes.find((fx) => fx.cueIndex === cueIndex);
    if (!targetFix) {
      if (prev) {
        cue.timecode = prev.afterTimecode;
        cue.durationSec = prev.afterDurationSec;
      }
      return { ok: false, message: `第 #${cueIndex} 条在${plan === "planA" ? "方案 A" : "方案 B"}下无需调整` };
    }
    const beforeTimecode = prev?.beforeTimecode ?? targetFix.beforeTimecode;
    const beforeDurationSec = prev?.beforeDurationSec ?? targetFix.beforeDurationSec;
    cue.timecode = targetFix.afterTimecode;
    cue.durationSec = targetFix.newDurationSec;
    cue.note = `已单条应用${plan === "planA" ? "方案 A" : "方案 B"}（${targetFix.actionLabel}）`;
    history[cueIndex] = {
      plan,
      beforeTimecode,
      beforeDurationSec,
      afterTimecode: targetFix.afterTimecode,
      afterDurationSec: targetFix.newDurationSec,
      actionLabel: targetFix.actionLabel,
    };
    p.ignoredAuditIds = (p.ignoredAuditIds ?? []).filter((id) => !id.endsWith(`-${cueIndex}`) && !id.includes(`-${cueIndex}-`));
    p.updatedAt = `已为 #${cueIndex} 应用${plan === "planA" ? "方案 A" : "方案 B"}`;
    this.save(projectId);
    return { ok: true, message: `第 #${cueIndex} 条已切换为${plan === "planA" ? "方案 A" : "方案 B"}（${targetFix.afterTimecode} · ${targetFix.newDurationSec}s）` };
  }

  restoreSingleTimelineFix(projectId: string, cueIndex: number): boolean {
    const p = this.get(projectId);
    const prev = p.timelineHistory?.[cueIndex];
    const cue = p.dramaCues?.find((c) => c.index === cueIndex);
    if (!prev || !cue) return false;
    cue.timecode = prev.beforeTimecode;
    cue.durationSec = prev.beforeDurationSec;
    cue.note = "已恢复原始时间轴";
    delete p.timelineHistory![cueIndex];
    p.updatedAt = `已恢复 #${cueIndex} 原始时间轴`;
    this.save(projectId);
    return true;
  }

  ignoreAuditIssue(projectId: string, issueId: string): ProjectData {
    const p = this.get(projectId);
    const set = new Set(p.ignoredAuditIds ?? []);
    if (issueId.trim()) set.add(issueId.trim());
    p.ignoredAuditIds = Array.from(set);
    p.updatedAt = "已忽略该时间轴提示";
    this.save(projectId);
    return p;
  }

  restoreAllIgnoredAudits(projectId: string): ProjectData {
    const p = this.get(projectId);
    p.ignoredAuditIds = [];
    p.updatedAt = "已恢复全部被忽略的时间轴提示";
    this.save(projectId);
    return p;
  }

  fixTimelineOverlaps(projectId: string, mode: "overlaps" | "all" = "overlaps"): { count: number; summary: string } {
    const p = this.get(projectId);
    if (!p.dramaCues || p.dramaCues.length === 0) return { count: 0, summary: "" };
    // Restore previous batch/per-cue edits before switching between Plan A and Plan B cleanly
    if (p.timelineHistory && Object.keys(p.timelineHistory).length > 0) {
      for (const [idxStr, prev] of Object.entries(p.timelineHistory)) {
        const cue = p.dramaCues.find((c) => c.index === Number(idxStr));
        if (cue) {
          cue.timecode = prev.beforeTimecode;
          cue.durationSec = prev.beforeDurationSec;
        }
      }
      p.timelineHistory = {};
    }
    const plan = planTimelineFixes(p.dramaCues, mode);
    if (plan.length === 0) return { count: 0, summary: "当前所有时间轴均正常，无需调整" };

    const actions = new Set<string>();
    const history: Record<number, TimelineRowEdit> = {};
    for (const fix of plan) {
      const cue = p.dramaCues.find((c) => c.index === fix.cueIndex);
      if (cue) {
        cue.timecode = fix.afterTimecode;
        cue.durationSec = fix.newDurationSec;
        cue.note = `已自动校准时间轴（${fix.actionLabel}）`;
        actions.add(fix.actionLabel);
        history[fix.cueIndex] = {
          plan: mode === "all" ? "planB" : "planA",
          beforeTimecode: fix.beforeTimecode,
          beforeDurationSec: fix.beforeDurationSec,
          afterTimecode: fix.afterTimecode,
          afterDurationSec: fix.newDurationSec,
          actionLabel: fix.actionLabel,
        };
      }
    }
    const label = mode === "all" ? "方案 B" : "方案 A";
    const summary = `已应用${label}（${Array.from(actions).join(" + ")}），共修正 ${plan.length} 条时间轴（首条变更：#${plan[0].cueIndex} → ${plan[0].afterTimecode}）`;
    p.timelineHistory = history;
    p.lastTimelineFixNote = summary;
    p.lastTimelineFixes = plan;
    p.updatedAt = `已应用${label}（${plan.length} 条）`;
    this.save(projectId);
    return { count: plan.length, summary };
  }

  undoTimelineFix(projectId: string): number {
    const p = this.get(projectId);
    if (!p.dramaCues) return 0;
    let restored = 0;
    if (p.timelineHistory && Object.keys(p.timelineHistory).length > 0) {
      for (const [idxStr, fx] of Object.entries(p.timelineHistory)) {
        const cue = p.dramaCues.find((c) => c.index === Number(idxStr));
        if (cue) {
          cue.timecode = fx.beforeTimecode;
          cue.durationSec = fx.beforeDurationSec;
          cue.note = "已撤销自动校准，恢复原始时间轴";
          restored++;
        }
      }
      p.timelineHistory = {};
    } else if (p.lastTimelineFixes?.length) {
      for (const fx of p.lastTimelineFixes) {
        const cue = p.dramaCues.find((c) => c.index === fx.cueIndex);
        if (cue) {
          cue.timecode = fx.beforeTimecode;
          cue.durationSec = fx.beforeDurationSec;
          cue.note = "已撤销自动校准，恢复原始时间轴";
          restored++;
        }
      }
    }
    p.lastTimelineFixNote = undefined;
    p.lastTimelineFixes = undefined;
    p.updatedAt = `已撤销 ${restored} 条时间轴修改`;
    this.save(projectId);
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
      this.save(projectId);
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
        this.save(projectId);
      }
      return { added: false, term: entry.term };
    }
    const item = buildSingleCorpusInsight(entryId, lang);
    if (item) {
      // Append cleanly below any AI-generated insights so AI findings remain top & untouched
      p.insights.push(item);
      p.updatedAt = `已选用语料：${entry.term}`;
      this.save(projectId);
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
      this.save(projectId);
    }
    return toAdd.length;
  }

  updateDramaLengthBudget(projectId: string, maxCpl?: number, maxCps?: number): ProjectData {
    const p = this.get(projectId);
    if (typeof maxCpl === "number" && Number.isFinite(maxCpl)) {
      p.dramaMaxCpl = Math.max(10, Math.min(96, Math.round(maxCpl)));
    }
    if (typeof maxCps === "number" && Number.isFinite(maxCps)) {
      p.dramaMaxCps = Math.max(6, Math.min(35, Math.round(maxCps)));
    }
    p.updatedAt = "已调整字幕字数上限";
    this.save(projectId);
    return p;
  }

  updateDramaCover(
    projectId: string,
    patch: Partial<
      Pick<
        ProjectData,
        | "dramaPosterStyle"
        | "dramaPosterSource"
        | "dramaCustomCoverDataUrl"
        | "dramaPosterUpdatedAt"
        | "dramaPosterPending"
      >
    >
  ): ProjectData {
    const p = this.get(projectId);
    Object.assign(p, patch);
    if (patch.dramaCustomCoverDataUrl || patch.dramaPosterStyle) {
      p.updatedAt = patch.dramaPosterSource === "custom" ? "已更换本地封面" : "已切换短剧封面皮肤";
    }
    this.save(projectId);
    return p;
  }

  toggleInsight(projectId: string, insightId: string): ProjectData {
    const p = this.get(projectId);
    const ins = p.insights.find((x) => x.id === insightId);
    if (ins) ins.enabled = !ins.enabled;
    this.save(projectId);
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
    if (term.trim() && localized.trim()) {
      p.insights.unshift({
        id: `ins-${Date.now().toString(36)}${p.scenario === "product" ? "-" + Math.random().toString(36).slice(2, 9) : ""}`,
        term: term.trim(),
        literal: literal.trim() || term.trim(),
        localized: localized.trim(),
        reason: reason.trim() || "自定义本地化表达规则",
        ...(p.scenario === "product" ? { sourceMode: "custom" as const } : { origin, lang: this.getTargetLang(p) }),
        zhihuCite: zhihuCite || "知乎跨文化转译讨论",
        zhihuUrl: zhihuUrl || `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(term.trim() + " 出海 翻译")}`,
        enabled: p.scenario === "product" || origin !== "ai",
      });
      this.save(projectId);
    }
    return p;
  }

  deleteInsight(projectId: string, insightId: string): ProjectData {
    const p = this.get(projectId);
    p.insights = p.insights.filter((i) => i.id !== insightId);
    this.save(projectId);
    return p;
  }

  // --- Product Copy & Poster Mutations ---
  updateProductCopy(projectId: string, patch: Partial<ProductAdCopy>): ProjectData {
    const p = this.get(projectId);
    if (!p.productCopy) return p;
    p.productCopy = { ...p.productCopy, ...patch };
    p.updatedAt = "刚刚更新";
    this.save(projectId);
    return p;
  }

  recordProductGuard(p: ProjectData, events: NonNullable<ProjectData["productGuardHistory"]>) {
    if (p.scenario !== "product" || !events.length) return;
    p.productGuardHistory = [...(p.productGuardHistory ?? []), ...events.map((event) => ({
      ...event, excerpt: event.excerpt.slice(0, 500), replacement: event.replacement?.slice(0, 500),
    }))].slice(-20);
    this.save(p.id);
  }

  // --- Drama Subtitle CRUD ---
  updateDramaCue(projectId: string, cueId: string, patch: Partial<DramaCue>): ProjectData {
    this.updateDramaCues(projectId,[{id:cueId,patch}]);
    return this.get(projectId);
  }

  updateDramaCues(projectId:string,changes:{id:string;patch:Partial<DramaCue>}[]):boolean {
    const p = this.get(projectId);
    if (p.id !== projectId || !changes.length) return false;
    const byId = new Map(p.dramaCues?.map(c => [c.id,c]));
    if (changes.some(c => !byId.has(c.id))) return false;
    const updatedIndices: number[] = [];
    for (const {id,patch} of changes) {
      const target = byId.get(id)!;
      this.applyCuePatch(p,target,patch);
      updatedIndices.push(target.index);
    }
    this.syncRemakeDraftFromProject(p, { updatedCueIndices: updatedIndices });
    return this.save(projectId);
  }

  private applyCuePatch(p:ProjectData,cue:DramaCue,patch:Partial<DramaCue>) {
    const lang = this.getTargetLang(p);
    const manual = patch.en !== undefined && patch.en !== cue.en;
    const source = patch.zh !== undefined && patch.zh !== cue.zh;
    if (source) {
      cue.literal = undefined;
      // Mark every existing language for review. Keep imported, edited and locked
      // dialogue available as a draft instead of deleting the other translations.
      const drafts = {...cue.translations,[lang]:cue.en};
      cue.reviewSource = {};
      for (const key of Object.keys(drafts) as LangKey[]) {
        const previous = drafts[key];
        if (previous && !isPlaceholder(previous)) cue.reviewSource[key] = true;
      }
      cue.translations = drafts;
      cue.approvedText = {};
    }
    if (manual || source) {
      cue.complianceOptionPreview = undefined;
      cue.complianceOptionLabel = undefined;
      cue.complianceTag = undefined;
      cue.note = manual ? "手动修改 · "+LANG_META[lang].short : "原文已修改，请复核译文";
      for (const f of [...p.adLawFindings,...p.culturalFindings]) {
        if (f.market === p.market && f.selectedOption && f.excerpt && cue.zh.includes(f.excerpt)) f.selectedOption = null;
      }
    }
    Object.assign(cue,Object.fromEntries(Object.entries(patch).filter(([,v]) => v !== undefined)));
    (cue.translations ??= {})[lang] = cue.en;
    if (manual && !patch.note) {
      (cue.approvedText ??= {})[lang] = cue.en || undefined;
      if (cue.reviewSource) delete cue.reviewSource[lang];
    }
    p.zhihuFeedback = undefined;
    if (patch.timecode) cue.durationSec = parseTimecodeRange(patch.timecode)?.durationSec ?? cue.durationSec;
    p.updatedAt = "刚刚更新";
  }

  private findTargetDramaCue(p: ProjectData, excerpt?: string, location?: string): DramaCue | undefined {
    const cues = p.dramaCues;
    if (!cues || cues.length === 0) return undefined;
    // 1. Match explicit cue index in location like "#02" or "第 2 条"
    const numMatch = (location ?? "").match(/#0?(\d+)|第\s*(\d+)\s*条/);
    if (numMatch) {
      const idx = Number(numMatch[1] || numMatch[2]);
      const byIdx = cues.find((c) => c.index === idx);
      if (byIdx && (!excerpt || byIdx.zh.includes(excerpt) || byIdx.en.includes(excerpt))) return byIdx;
    }
    // 2. Match exact excerpt or clean keyword tokens against zh or en
    const clean = (excerpt ?? "").replace(/[「」『』“”"']/g, "").trim();
    if (clean) {
      const exact = cues.find((c) => c.zh.includes(clean) || c.en.toLowerCase().includes(clean.toLowerCase()));
      if (exact) return exact;
      // A shared word or prefix alone is not enough to choose a line to overwrite.
    }
    return undefined;
  }

  addDramaCue(projectId: string, speaker: string, zh: string, en: string): ProjectData {
    const p = this.get(projectId);
    if (!p.dramaCues) p.dramaCues = [];
    const idx = p.dramaCues.length + 1;
    const lastCue = p.dramaCues.at(-1);
    const startSec = lastCue ? parseTimecodeRange(lastCue.timecode)?.endSec ?? idx * 3 + 1 : 1;
    const fmt = (s: number) => new Date(s * 1000).toISOString().slice(11, 23).replace(".", ",");
    p.dramaCues.push({
      id: `cue-${Date.now().toString(36)}`,
      index: idx,
      timecode: `${fmt(startSec)} --> ${fmt(startSec + 3)}`,
      durationSec: 3.0,
      speaker: speaker.trim() || `角色 ${idx}`,
      zh: zh.trim() || "新增中文台词",
      en: en.trim() || localTranslateLine(zh, this.getTargetLang(p)),
      note: "手动新增字幕",
    });
    this.save(projectId);
    return p;
  }

  deleteDramaCue(projectId: string, cueId: string): ProjectData {
    const p = this.get(projectId);
    if (!p.dramaCues) return p;
    p.lastTimelineFixes = undefined;
    p.lastTimelineFixNote = undefined;
    p.timelineHistory = {};
    p.ignoredAuditIds = [];
    p.dramaCues = p.dramaCues.filter((c) => c.id !== cueId).map((c, i) => ({ ...c, index: i + 1 }));
    p.updatedAt = "已删除字幕条并重排编号";
    this.save(projectId);
    return p;
  }

  // --- Compliance Apply (actually mutates copy/subtitles and allows switching freely!) ---
  private applyDramaOption(p:ProjectData, finding:AdLawFinding | CulturalFinding, option:{id:string;label:string;preview:string}, tag:string) {
    const cue = this.findTargetDramaCue(p,finding.excerpt,finding.location);
    if (/^(law|cul)-pass/.test(finding.id)) { finding.selectedOption = option.id; p.updatedAt = "已记录词库检查结果"; return; }
    // Generic keyword examples have no right to replace a complete line (or two).
    if (option.id.startsWith("opt-")) {
      finding.selectedOption = option.id;
      p.updatedAt = "已切换处理方向，原句保留。请在场景改编核对完整台词。";
      return;
    }
    const lang = this.getTargetLang(p);
    const keep = option.label === "保留现有译文";
    if (keep) {
      finding.selectedOption = option.id;
      if (cue) {
        const baseline = option.preview?.trim() || cue.literal || cue.en;
        cue.en = baseline;
        (cue.translations ??= {})[lang] = baseline;
        cue.complianceTag = undefined;
        cue.complianceOptionLabel = option.label;
        cue.complianceOptionPreview = baseline;
        cue.note = "已选择「保留现有译文」（可随时切换方案）";
        if (cue.approvedText) delete cue.approvedText[lang];
        this.syncRemakeDraftFromProject(p, { updatedCueIndices: [cue.index] });
      }
      p.zhihuFeedback = undefined;
      p.updatedAt = "已切换为「保留现有译文」并同步字幕";
      return;
    }
    if (!cue) { finding.selectedOption = option.id; p.updatedAt = "已记录方案，请在场景改编中复核"; return; }
    const localized = localizeCompliancePreview(option.id,option.preview,lang);
    if (lang !== "en" && localized === option.preview && !option.id.startsWith("rs-")) {
      finding.selectedOption = option.id;
      p.updatedAt = "已记录方案，尚无该语种预设，请在场景改编中核对";
      return;
    }
    const next = p.dramaCues?.[p.dramaCues.indexOf(cue)+1];
    const paired = finding.id === "h-cul-1" && next && /^跪下.*主人/.test(next.zh);
    if (cue.importedText?.[lang] === cue.en || (paired && next?.importedText?.[lang] === next?.en)) {
      finding.selectedOption = option.id;
      p.updatedAt = "已记录处理方案（导入译文需在场景改编中比较写入）"; return;
    }
    if (cue.reviewSource?.[lang] || (paired && next?.reviewSource?.[lang])) {
      finding.selectedOption = option.id;
      p.updatedAt = "已记录处理方案，请在场景改编中复核旧译文"; return;
    }
    if (paired && next) {
      const rebuttal = option.id === "hc-1b"
        ? {en:"Kneel? You still don't know who's in charge.",ja:"土下座？ 誰に決定権があるか分かってないのね。",es:"¿De rodillas? Aún no sabes quién manda aquí.",ar:"أركع؟ ما زلتِ لا تعرفين من صاحبة القرار."}
        : {en:"Apologize? You still don't know who's in charge.",ja:"謝る？ 誰が決めるか、まだ分からないの？",es:"¿Disculparme? Aún no sabes quién manda aquí.",ar:"أعتذر؟ ما زلتِ لا تعرفين من صاحبة القرار."};
      next.en = rebuttal[lang];
      (next.translations ??= {})[lang] = next.en;
      next.note = "已与上一句同步改写反问";
    }
    finding.selectedOption = option.id;
    cue.en = localized;
    (cue.translations ??= {})[lang] = localized;
    cue.complianceTag = tag;
    cue.complianceOptionLabel = option.label;
    cue.complianceOptionPreview = localized;
    cue.complianceExcerpt = finding.excerpt;
    cue.note = "已应用第 3 步方案「"+option.label+"」";
    if (cue.approvedText) delete cue.approvedText[lang];
    this.syncRemakeDraftFromProject(p, { updatedCueIndices: paired && next ? [cue.index, next.index] : [cue.index] });
    p.zhihuFeedback = undefined;
    p.updatedAt = paired ? "已联动更新命令与反问" : `已切换为「${option.label}」并同步更新字幕`;
  }

  resolveAdLaw(projectId: string, findingId: string, optionId: string): ProjectData {
    const p = this.get(projectId);
    if (p.scenario === "product") {
      const f = this.rescanProject(projectId).adLawFindings.find((item) => item.market === p.market && item.id === findingId);
      const option = f?.options.find((item) => item.id === optionId);
      if (!f || !option) return p;
      f.selectedOption = option.id;
      p.productCopy = assembleProductCopy(p, { preserveUserEdits: true });
      if (!p.productCopy?.syncedFingerprint || f.copyKey) applyProductFinding(p.productCopy, f, option);
      p.updatedAt = `已应用合规方案「${option.label}」`;
      this.save(projectId);
      return p;
    }
    const finding = this.getAdLawFindings(p).find((item) => item.id === findingId);
    const option = finding?.options.find((item) => item.id === optionId);
    if (!finding || !option) return p;
    this.applyDramaOption(p,finding,option,"投放已改写 · "+finding.clause.split("·")[0].trim());
    this.save(projectId);
    return p;
  }

  resolveCultural(projectId: string, findingId: string, optionId: string): ProjectData {
    const p = this.get(projectId);
    if (p.scenario === "product") {
      const f = this.rescanProject(projectId).culturalFindings.find((item) => item.market === p.market && item.id === findingId);
      const option = f?.options.find((item) => item.id === optionId);
      if (!f || !option) return p;
      f.selectedOption = option.id;
      p.productCopy = assembleProductCopy(p, { preserveUserEdits: true });
      if (!p.productCopy?.syncedFingerprint || f.copyKey) applyProductFinding(p.productCopy, f, option);
      p.updatedAt = `已应用礼节方案「${option.label}」`;
      this.save(projectId);
      return p;
    }
    const finding = this.getCulturalFindings(p).find((item) => item.id === findingId);
    const option = finding?.options.find((item) => item.id === optionId);
    if (!finding || !option) return p;
    this.applyDramaOption(p,finding,option,"礼节已改写 · "+finding.dimension);
    this.save(projectId);
    return p;
  }

  applyBestCompliance(projectId: string): { applied: number; total: number } {
    const p = this.get(projectId);
    const law = this.getAdLawFindings(p);
    const cul = this.getCulturalFindings(p);
    let applied = 0;
    for (const f of law) {
      if (!f.selectedOption && f.options.length > 0) {
        const best = f.options.find((o) => o.label.includes("推荐")) ?? f.options[0];
        this.resolveAdLaw(projectId, f.id, best.id);
        if (p.scenario === "product" || f.selectedOption === best.id) applied++;
      }
    }
    for (const f of cul) {
      if (!f.selectedOption && f.options.length > 0) {
        const best = f.options.find((o) => o.label.includes("推荐")) ?? f.options[0];
        this.resolveCultural(projectId, f.id, best.id);
        if (p.scenario === "product" || f.selectedOption === best.id) applied++;
      }
    }
    return { applied, total: law.length + cul.length };
  }

  updateSettings(
    projectId: string,
    market?: MarketKey,
    tone?: string,
    platform?: PlatformKey,
    _targetLang?: LangKey
  ): ProjectData {
    const p = this.get(projectId);
    if (p.scenario === "product") {
      if (market && MARKET_META[market]) p.market = market;
      if (tone) p.tone = tone;
      this.save(projectId);
      return p;
    }
    // 短剧场景当前严格锁定英语（EN），切换目标市场绝不覆盖 46 句英文台词
    p.targetLang = "en";
    let needRescan = false;
    if (market && MARKET_META[market] && p.market !== market) {
      p.market = market;
      needRescan = true;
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
      p.updatedAt = `已按 ${MARKET_META[p.market].short} · ${PLATFORM_META[p.platform ?? "general"].short} 重扫（语种保持 EN）`;
    }
    this.save(projectId);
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
    this.save(projectId);
    return true;
  }

  decideProductFact(projectId: string, factId: string, optionId: string, text: string): boolean {
    const p = this.projects.find((project) => project.id === projectId && project.scenario === "product");
    const fact = p?.facts.find((item) => item.id === factId && item.kind === "conflict");
    if (!p || !fact) return false;
    if (optionId === "restore-original" && p.isDemo && p.id === "dingtalk-a1" && factId === "a1-f-runtime") {
      const original = DINGTALK_A1_PROJECT.facts.find(f => f.id === factId);
      if (!original || !fact.selectedOption) return false;
      p.facts[p.facts.indexOf(fact)] = structuredClone(original);
      p.updatedAt = "已撤回录音时长选择";
      this.save(projectId);
      return true;
    }
    const custom = text.trim();
    const option = fact.options?.find((item) => item.id === optionId);
    if (!option && (optionId !== "custom" || !custom || custom.length > 300)) return false;
    fact.selectedOption = optionId;
    fact.customValue = optionId === "custom" ? custom : undefined;
    fact.value = option?.value ?? custom;
    fact.source = option?.source ?? "人工拍板";
    fact.status = "confirmed";
    p.updatedAt = "已更新事实拍板";
    this.save(projectId);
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
      const extraFacts = extractStructuredFacts(f.content, f.name, "drama");
      for (const ef of extraFacts) {
        if (!p.facts.some((x) => x.label === ef.label)) p.facts.push(ef);
      }
      if (p.scenario === "drama" && f.content.trim()) {
        const extraCues = parseSrtOrScript(f.content, this.getTargetLang(p));
        if (!p.dramaCues) p.dramaCues = [];
        const baseIdx = p.dramaCues.length;
        p.dramaCues.push(...extraCues.map((c, i) => ({ ...c, id: crypto.randomUUID(), index: baseIdx + i + 1 })));
      }
    }
    if (p.scenario === "product") this.updateProductFacts(p, previous);
    else if (files.some((file) => file.content.trim())) p.needsAiFactExtraction = true;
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
    draftFiles: UploadedFilePayload[] = [],
    dramaSettings?: {
      productionStage?: ProductionStage;
      lang?: LangKey;
      platform?: PlatformKey;
      tone?: string;
      sync?: boolean;
      mockPreset?: string;
      unlockAll?: boolean;
      zipMeta?: {
        portraits?: { name: string; stem: string; size?: string; url: string }[];
        videos?: { name: string; size?: string; url: string; isClean?: boolean }[];
        primaryVideoUrl?: string;
      };
    }
  ): ProjectData {
    const cleanName = name.trim() || (scenario === "drama" ? "未命名短剧" : "未命名产品广告");
    const fileNamesJoined = [...uploadedFiles, ...draftFiles].map((f) => f.name).join(" ");
    const sampleCorpus = [cleanName, fileNamesJoined, rawText.slice(0, 1500), draftText.slice(0, 1000),
      ...uploadedFiles.map((f) => (f.content ?? "").slice(0, 800)),
      ...draftFiles.map((f) => (f.content ?? "").slice(0, 800)),
    ].join("\n");

    const isGateMatch =
      scenario === "drama" &&
      (dramaSettings?.mockPreset === "gate" ||
        /豪门认亲|保洁养母|陈秀兰|正门\s*[·_-]\s*第\s*8\s*集|\bcn\.srt\b/i.test(sampleCorpus) ||
        (/拍全家福|全家福/.test(sampleCorpus) && /走后门/.test(sampleCorpus)));

    if (isGateMatch) {
      const base = gateProject();
      base.name = cleanName || GATE_NAME;
      base.market = market;
      base.targetLang = "en";
      base.platform = dramaSettings?.platform ?? "tiktok";
      base.tone = dramaSettings?.tone || "强冲突快节奏";
      base.productionStage = dramaSettings?.productionStage ?? "overseas_remake";
      base.updatedAt = "刚刚创建";
      base.demoOnboardingVersion = DEMO_ONBOARDING_VERSION;
      base.unlockedSteps = dramaSettings?.unlockAll ? ["materials", "insights", "review", "content"] : ["materials"];
      if (uploadedFiles.length > 0) {
        base.sources = uploadedFiles.map((f, i) => ({
          id: i === 0 && /\.srt$/i.test(f.name) ? "gate-ep8" : `gate-up-${i + 1}`,
          name: f.name,
          size: f.size,
          type: f.type,
          content: f.content,
          status: "parsed" as const,
        }));
      }
      if (dramaSettings?.zipMeta?.primaryVideoUrl) {
        base.dramaVideoUrl = dramaSettings.zipMeta.primaryVideoUrl;
      }
      if (!dramaSettings?.unlockAll && base.facts[2]) {
        base.facts[2].status = "pending";
      }
      try {
        localStorage.removeItem(remakeKey(GATE));
        localStorage.removeItem("zb-drama-mode:" + GATE);
        position(GATE, 0);
      } catch {
        // storage unavailable
      }
      this.projects = [base, ...this.projects.filter((p) => p.id !== GATE)];
      if (dramaSettings?.zipMeta) {
        this.applyDramaZipAssets(base.id, dramaSettings.zipMeta);
      }
      this.save(base.id);
      return base;
    }

    const isDingtalkMatch =
      scenario === "product" &&
      (dramaSettings?.mockPreset === "dingtalk-a1" ||
        /dingtalk[\s_-]*a1|钉钉.{0,8}a1|BES2800|AI\s*录音卡.{0,12}出海/i.test(sampleCorpus));

    if (isDingtalkMatch) {
      const base = structuredClone(DINGTALK_A1_PROJECT);
      base.name = cleanName || DINGTALK_A1_PROJECT.name;
      base.market = market;
      base.updatedAt = "刚刚创建";
      base.demoOnboardingVersion = DEMO_ONBOARDING_VERSION;
      base.unlockedSteps = dramaSettings?.unlockAll ? ["materials", "insights", "review", "content"] : ["materials"];
      const hasUploaded = uploadedFiles.length > 0 || draftFiles.length > 0 || Boolean(rawText.trim()) || Boolean(draftText.trim());
      const hasDraftHint =
        dramaSettings?.mockPreset === "dingtalk-a1" ||
        draftFiles.length > 0 ||
        Boolean(draftText.trim()) ||
        uploadedFiles.some((f) => f.role === "draft" || /初稿|推广|非官方|100\s*小时|秒杀\s*Plaud/i.test(`${f.name}\n${f.content ?? ""}`)) ||
        /100\s*小时|秒杀\s*Plaud|永不泄露/.test(rawText);
      if (hasUploaded && !hasDraftHint) {
        base.sources = base.sources.filter((s) => s.role !== "draft");
        base.facts = base.facts.filter((f) => f.kind !== "conflict" && f.kind !== "unverified_claim");
      }
      this.projects = [base, ...this.projects.filter((p) => p.id !== "dingtalk-a1")];
      this.save(base.id);
      return base;
    }

    const id = `proj-${Date.now().toString(36)}${scenario === "product" ? "-" + Math.random().toString(36).slice(2, 9) : ""}`;
    const meta = SCENARIO_META[scenario];
    const allFiles = scenario === "product"
      ? [
          ...uploadedFiles,
          ...draftFiles.map((f) => ({ ...f, role: "draft" as const, category: f.category || "待审宣传文案" })),
        ]
      : uploadedFiles;
    const filesContent = allFiles.map((f) => f.content).filter(Boolean).join("\n\n").trim();
    const rawClean = rawText.trim();
    const combinedRaw = scenario === "product"
      ? [rawClean, draftText.trim(), filesContent].filter(Boolean).join("\n\n")
      : (rawClean && filesContent
          ? filesContent.includes(rawClean.slice(0, 120))
            ? filesContent
            : [rawClean, filesContent].join("\n\n")
          : rawClean || filesContent
        ).trim();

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
      : extractStructuredFacts(combinedRaw, primarySourceName, scenario);
    extractedFacts.push({
      id: `f-${id}-market`,
      label: "目标市场",
      value: `${MARKET_META[market].label} · ${meta.defaultChannel}`,
      source: "项目配置",
      status: "confirmed",
    });

    const targetLang: LangKey = scenario === "drama" ? "en" : (dramaSettings?.lang ?? defaultLangForMarket(market));
    const platform = dramaSettings?.platform ?? "tiktok";
    const srtFileContent = allFiles.find((f) => /\.srt$/i.test(f.name) && f.content)?.content;
    const dramaCues = scenario === "drama" ? parseSrtOrScript(srtFileContent || combinedRaw, targetLang) : undefined;
    // Keyframe scenes are matched once the project reaches Step 04 (双语字幕) via unlockStep(..., "content")
    const dramaScenes = undefined;
    const dramaCover = undefined;
    const dramaVideoUrl = scenario === "drama" ? dramaSettings?.zipMeta?.primaryVideoUrl : undefined;

    const productCopy =
      scenario === "product"
        ? buildProductCopyFromRaw(cleanName, market, combinedRaw, extractedFacts.filter(isSpecification))
        : undefined;

    const scanned = scenario === "drama" ? scanComplianceRules(`${cleanName}\n${combinedRaw}`, market, cleanName, scenario, platform)
      : { adLaw: [], cultural: [] };

    const proj: ProjectData = {
      id,
      name: cleanName,
      scenario,
      market,
      channel: meta.defaultChannel,
      tone: scenario === "drama" ? dramaSettings?.tone || DEFAULT_TONE : "克制专业",
      ...(scenario === "drama" ? { productionStage: dramaSettings?.productionStage ?? "dub", targetLang, platform, browserOnly: !dramaSettings?.sync, needsAiFactExtraction: combinedRaw.length >= 10 } : {}),
      updatedAt: "刚刚创建",
      demoOnboardingVersion: DEMO_ONBOARDING_VERSION,
      unlockedSteps: ["materials"],
      sources,
      facts: extractedFacts,
      insights: scenario === "product" ? [] : extractMatchedCorpusInsights(combinedRaw, market, targetLang),
      productCopy,
      dramaCues,
      dramaScenes,
      dramaCover,
      dramaVideoUrl,
      adLawFindings: scanned.adLaw,
      culturalFindings: scanned.cultural,
    };

    this.projects.unshift(proj);
    if (scenario === "drama" && dramaSettings?.zipMeta) {
      this.applyDramaZipAssets(proj.id, dramaSettings.zipMeta);
    }
    this.save(proj.id);
    return proj;
  }

  buildDramaExportByFormat(p: ProjectData, format: DramaExportFormat): { label: string; ext: string; content: string } {
    return buildDramaExport(p.dramaCues ?? [], format, p.name);
  }

  buildPrimaryExport(p: ProjectData): { label: string; ext: string; content: string } {
    if (p.scenario === "drama" && p.dramaCues) {
      return this.buildDramaExportByFormat(p, "srt-bi");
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

  private reviewOutcome(p:ProjectData, f:AdLawFinding | CulturalFinding) {
    const chosen = f.options.find(o => o.id === f.selectedOption);
    const current = this.findTargetDramaCue(p,f.excerpt,f.location);
    return current ? "当前字幕 #"+current.index+" · "+current.en+"（"+(current.approvedText?.[this.getTargetLang(p)] ? "编辑确认" : chosen ? "已选方案，按当前字幕交付" : "待复核")+"）"
      : chosen ? "已记录 · "+chosen.label : "待复核";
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
        return `- [${f.clause}] ${f.title} → ${this.reviewOutcome(p,f)}`;
      }),
      ``,
      `## 二、当地礼节与风俗禁忌排查 (${cul.length} 项)`,
      ...cul.map((f) => {
        return `- [${f.dimension}] ${f.title} → ${this.reviewOutcome(p,f)}`;
      }),
    ].join("\n");
  }
}

export const store = new ProjectStore();
