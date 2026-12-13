import { GATE } from "./remake/project";
import { cleanFilm, filmPath } from "./remake/story";
import film from "./remake/films.json";
import { mountStudio } from "./adaptation/studio";
import { postUrl, type Scene } from "./adaptation/model";
import { parseTimecodeRange } from "../engine/parser";
import { resolveDramaScenesForProject } from "./scenePacks";
import {
  LANG_META,
  MARKET_META,
  store,
  type AdLawFinding,
  type CulturalFinding,
  type DramaCue,
  type DramaScene,
  type InsightItem,
  type LangKey,
  type ProjectData,
} from "../mock/store";
import { escapeHtml } from "../ui/html";
import { icon } from "../ui/icons";

/** Handlers are attached only in the browser, so SSR-loaded tests can import this module. */
const browserWindow = (typeof window === "undefined" ? {} : window) as Window;

type MarkerLevel = "danger" | "warn" | "insight" | "none";
type CompareMode = "localized" | "literal";
type BilingualMode = "bi" | "target";

interface TheaterFinding {
  kind: "cultural" | "adlaw";
  severity: "blocker" | "high" | "medium";
  badge: string;
  title: string;
  reason: string;
  zhihuCite?: string;
  zhihuUrl?: string;
  resolved: boolean;
}

interface TheaterInsight {
  term: string;
  literal: string;
  misread?: string;
  localized: string;
  reason: string;
  zhihuTitle?: string;
  zhihuCite: string;
  zhihuUrl?: string;
  /** AI suggestion the user has not switched on yet. */
  pending?: boolean;
}

interface TheaterEvidence {
  badge: string;
  markerLevel: MarkerLevel;
  zh: string;
  literal: string;
  misread: string;
  localized: string;
  reason: string;
  zhihuUrl?: string;
  zhihuLabel?: string;
  secondaryTitle?: string;
}

interface TheaterCuePayload {
  idx: number;
  id: string;
  index: number;
  timecode: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  speaker: string;
  zh: string;
  en: string;
  literal?: string;
  note?: string;
  translations: Partial<Record<LangKey, string>>;
  markerLevel: MarkerLevel;
  hasFinding: boolean;
  hasInsight: boolean;
  markerLabel: string;
  riskAlertText: string;
  evidence: TheaterEvidence;
}

interface TheaterPayload {
  projectId: string;
  title: string;
  channel: string;
  marketLabel: string;
  lang: LangKey;
  langShort: string;
  isRtl: boolean;
  /** True only after Step 04 (双语字幕) is unlocked; Steps 01–03 stay in Chinese script preview mode without finished scenes/bilingual subs. */
  bilingualReady: boolean;
  demo: boolean;
  totalSec: number;
  totalCues: number;
  riskCount: number;
  localizedCount: number;
  markedIndices: number[];
  scenes: DramaScene[];
  cues: TheaterCuePayload[];
}

interface TheaterStyleState {
  enSize: number;
  zhSize: number;
  lineHeight: number;
  gap: number;
  bottom: number;
  bgPct: number;
}

interface TheaterRuntime {
  data: TheaterPayload;
  playing: boolean;
  currentSec: number;
  speed: 1 | 2;
  compareMode: CompareMode;
  bilingual: BilingualMode;
  safeZone: boolean;
  platformUi: boolean;
  fourMarketOpen: boolean;
  styleDrawerOpen: boolean;
  fullscreenOpen: boolean;
  fsRatio: "9:16" | "16:9";
  activeCueIdx: number;
  lastCueIdx: number;
  activeSceneId: string | null;
  activeSceneSlot: "a" | "b";
  fsSceneSlot: "a" | "b";
  evidenceCueIdx: number | null;
  hasVideo: boolean;
  style: TheaterStyleState;
  lastFrameMs: number;
}

declare global {
  interface Window {
    zbDramaSelectCue: (idx: number) => void;
    zbDramaLiveEdit: (idx: number, field: "zh" | "en", val: string) => void;
    zbTheaterTogglePlay: () => void;
    zbTheaterStepCue: (delta: number) => void;
    zbTheaterSetSpeed: (speed: 1 | 2) => void;
    zbTheaterToggleSpeed: () => void;
    zbTheaterSetCompare: (mode: CompareMode) => void;
    zbTheaterSetBilingual: (mode: BilingualMode) => void;
    zbTheaterToggleFourMarket: () => void;
    zbTheaterTogglePlatformUi: () => void;
    zbTheaterToggleSafeZone: () => void;
    zbTheaterToggleStyleDrawer: () => void;
    zbTheaterApplyStyle: () => void;
    zbTheaterResetStyle: () => void;
    zbTheaterOpenCue: (idx: number) => void;
    zbStopPreview: () => void;
    zbTheaterCloseEvidence: () => void;
    zbTheaterStepMarked: (delta: number) => void;
    zbTheaterLoadVideo: (input: HTMLInputElement) => void;
    zbTheaterClearVideo: () => void;
    zbTheaterOpenFullscreen: () => void;
    zbTheaterCloseFullscreen: () => void;
    zbTheaterSetFsRatio: (ratio: "9:16" | "16:9") => void;
  }
}

const FOUR_MARKETS: { key: LangKey; code: string; region: string; dir?: "rtl" }[] = [
  { key: "en", code: "US · EN", region: "北美英语" },
  { key: "ar", code: "GCC · AR", region: "中东阿语", dir: "rtl" },
  { key: "ja", code: "JP · JA", region: "日本日语" },
  { key: "es", code: "EU · ES", region: "欧盟西语" },
];

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function severityLabel(severity: "blocker" | "high" | "medium"): string {
  if (severity === "blocker") return "阻断风险";
  if (severity === "high") return "高风险";
  return "中风险";
}

function parseLocationCueNumber(location: string | undefined): number | null {
  if (!location) return null;
  const match = location.match(/#\s*0*(\d+)/);
  return match ? Number(match[1]) : null;
}

function cleanDramaTitle(name: string): string {
  return name.replace(/\s*·\s*短剧字幕\s*$/, "").trim() || name;
}

const normalizeUrl = (url?:string) => postUrl(url) || undefined;

function buildTheaterPayload(p: ProjectData): TheaterPayload {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const rawCues: DramaCue[] = p.dramaCues ?? [];
  const rawScenes: DramaScene[] = p.dramaScenes ?? [];

  // Only the current market's findings: another market's risks must never show on this timeline.
  const culturalFindings: CulturalFinding[] = (p.culturalFindings ?? []).filter((f) => f.market === p.market);
  const adLawFindings: AdLawFinding[] = (p.adLawFindings ?? []).filter((f) => f.market === p.market);
  // Switched-off AI suggestions still show on the timeline (marked as pending) so an upload is never a blank timeline.
  const enabledInsights: InsightItem[] = (p.insights ?? []).filter((item) => item.enabled || item.origin === "ai");

  // Map findings to cue index (1-based cue.index)
  const findingsByCueIndex = new Map<number, TheaterFinding[]>();
  const registerFinding = (finding: CulturalFinding | AdLawFinding, kind: "cultural" | "adlaw") => {
    const num = parseLocationCueNumber(finding.location);
    if (num === null) return;
    const list = findingsByCueIndex.get(num) ?? [];
    list.push({
      kind,
      severity: finding.severity,
      badge: severityLabel(finding.severity),
      title: finding.title,
      reason: finding.reason,
      zhihuCite: finding.zhihuCite,
      zhihuUrl: normalizeUrl(finding.zhihuUrl),
      resolved: Boolean(finding.selectedOption),
    });
    findingsByCueIndex.set(num, list);
  };
  for (const f of culturalFindings) registerFinding(f, "cultural");
  for (const f of adLawFindings) registerFinding(f, "adlaw");

  // Compute cue timings and annotations
  let cursor = 0;
  let maxEnd = 0;
  const cues: TheaterCuePayload[] = rawCues.map((cue, idx) => {
    const range = parseTimecodeRange(cue.timecode);
    const parsed = range && range.endSec > range.startSec ? range : null;
    const startSec = parsed ? parsed.startSec : +cursor.toFixed(3);
    const durationSec = parsed ? parsed.durationSec : Math.max(0.8, cue.durationSec || 2.8);
    const endSec = parsed ? parsed.endSec : +(startSec + durationSec).toFixed(3);
    cursor = endSec + 0.4;
    if (endSec > maxEnd) maxEnd = endSec;

    const matchedFindings = findingsByCueIndex.get(cue.index) ?? [];
    // Sort findings by severity: blocker > high > medium
    const severityRank = { blocker: 0, high: 1, medium: 2 };
    matchedFindings.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

    const matchedInsights: TheaterInsight[] = enabledInsights
      .filter((ins) => {
        // A rule tied to a specific line marks only that line; a general rule marks every line using the term.
        if (ins.sourceQuote) return cue.zh.includes(ins.sourceQuote) || ins.sourceQuote.includes(cue.zh);
        return Boolean(ins.term && cue.zh.includes(ins.term));
      })
      .map((ins) => ({
        term: ins.term,
        literal: ins.literal,
        misread: ins.misread,
        localized: ins.localized,
        reason: ins.reason,
        zhihuTitle: ins.zhihuTitle,
        zhihuCite: ins.zhihuCite,
        zhihuUrl: normalizeUrl(ins.zhihuUrl),
        pending: !ins.enabled,
      }));

    const primaryFinding = matchedFindings[0];
    const primaryInsight = matchedInsights[0];

    let markerLevel: MarkerLevel = "none";
    if (primaryFinding) {
      markerLevel = primaryFinding.severity === "blocker" || primaryFinding.severity === "high" ? "danger" : "warn";
    } else if (primaryInsight) {
      markerLevel = "insight";
    }

    const badge = primaryFinding
      ? primaryFinding.badge
      : primaryInsight
        ? (primaryInsight.pending ? "AI 建议 · 待确认" : "知乎转译")
        : "字幕详情";

    const markerLabel = primaryFinding
      ? primaryFinding.title
      : primaryInsight
        ? `「${primaryInsight.term}」知乎转译`
        : cue.zh.slice(0, 18);

    const literalText = (cue.literal?.trim() || primaryInsight?.literal?.trim() || "");
    const misreadText = primaryInsight?.misread?.trim() || primaryFinding?.title?.trim() || "";
    const secondaryTitle =
      primaryInsight?.misread?.trim() && primaryFinding?.title?.trim()
        ? primaryFinding.title.trim()
        : undefined;

    const reasonParts: string[] = [];
    if (primaryFinding?.reason?.trim()) reasonParts.push(primaryFinding.reason.trim());
    if (primaryInsight?.reason?.trim() && !reasonParts.includes(primaryInsight.reason.trim())) {
      reasonParts.push(primaryInsight.reason.trim());
    }
    if (reasonParts.length === 0 && cue.note?.trim()) reasonParts.push(cue.note.trim());

    const zhihuUrl = primaryInsight?.zhihuUrl || primaryFinding?.zhihuUrl;
    const zhihuLabel =
      primaryInsight?.zhihuTitle?.trim() ||
      primaryFinding?.zhihuCite?.trim() ||
      primaryInsight?.zhihuCite?.trim() ||
      undefined;

    const riskAlertText =
      primaryInsight?.misread?.trim() ||
      primaryFinding?.reason?.trim() ||
      primaryInsight?.reason?.trim() ||
      primaryFinding?.title?.trim() ||
      "";

    const translations: Partial<Record<LangKey, string>> = {
      ...(cue.translations ?? {}),
      [lang]: cue.en,
    };
    if (lang === "en") translations.en = cue.en;

    return {
      idx,
      id: cue.id,
      index: cue.index,
      timecode: cue.timecode,
      startSec,
      endSec,
      durationSec,
      speaker: cue.speaker,
      zh: cue.zh,
      en: cue.en,
      literal: cue.literal,
      note: cue.note,
      translations,
      markerLevel,
      hasFinding: matchedFindings.length > 0,
      hasInsight: matchedInsights.length > 0,
      markerLabel,
      riskAlertText,
      evidence: {
        badge,
        markerLevel,
        zh: cue.zh,
        literal: literalText,
        misread: misreadText,
        localized: cue.en,
        reason: reasonParts.join(" "),
        zhihuUrl,
        zhihuLabel,
        secondaryTitle,
      },
    };
  });

  const bilingualReady = store.isStepUnlocked(p, "content");
  const scenes: DramaScene[] = bilingualReady
    ? rawScenes.length > 0
      ? rawScenes
      : resolveDramaScenesForProject(p, Math.max(maxEnd, 12))
    : [];
  const sceneMaxEnd = scenes.reduce((acc, s) => Math.max(acc, s.endSec), 0);
  // The still pack may include a final hold or a longer template. It never extends the subtitle timeline.
  const totalSec = p.id===GATE ? Math.max(maxEnd,film.durationMs/1000) : Math.max(maxEnd || sceneMaxEnd, 0.1);

  const markedIndices = cues.filter((c) => c.markerLevel !== "none").map((c) => c.idx);
  const riskCount = [...culturalFindings,...adLawFindings].filter(f => !/^(law|cul)-pass/.test(f.id)).length;
  const localizedCount = markedIndices.length;

  return {
    projectId: p.id,
    demo: !!p.isDemo,
    title: cleanDramaTitle(p.name),
    channel: p.channel || "TikTok / ReelShort",
    marketLabel: `${MARKET_META[p.market].short} · ${langMeta.short}`,
    lang,
    langShort: langMeta.short,
    isRtl: lang === "ar",
    bilingualReady,
    totalSec,
    totalCues: cues.length,
    riskCount,
    localizedCount,
    markedIndices,
    scenes,
    cues,
  };
}

function getSceneAt(scenes: DramaScene[], t: number): DramaScene | null {
  if (!scenes.length) return null;
  for (const s of scenes) {
    if (t >= s.startSec && t < s.endSec) return s;
  }
  if (t < scenes[0].startSec) return scenes[0];
  return scenes[scenes.length - 1];
}

function getCueIndexAt(cues: TheaterCuePayload[], t: number): number {
  for (let i = 0; i < cues.length; i++) {
    if (t >= cues[i].startSec && t <= cues[i].endSec) return i;
  }
  return -1;
}

function renderEvidenceHtml(cue: TheaterCuePayload, data: TheaterPayload, markedPos: number): string {
  const ev = cue.evidence;
  const toneClass =
    ev.markerLevel === "danger"
      ? "zb-tone-danger"
      : ev.markerLevel === "warn"
        ? "zb-tone-warn"
        : ev.markerLevel === "insight"
          ? "zb-tone-info"
          : "zb-tone-neutral";

  const markerTotal = data.markedIndices.length;
  const posText =
    markerTotal > 0
      ? markedPos >= 0
        ? `第 ${markedPos + 1} / ${markerTotal} 处标记`
        : `共 ${markerTotal} 处提醒与转译`
      : `第 ${cue.index} / ${data.totalCues} 句`;

  const literalHtml = ev.literal
    ? `<p class="zb-ev-literal-strike">${escapeHtml(ev.literal)}</p>`
    : `<p class="text-xs text-muted-foreground">此句无直译差异</p>`;

  const misreadHtml = ev.misread
    ? `<p class="zb-ev-misread-text">${escapeHtml(ev.misread)}</p>${
        ev.secondaryTitle
          ? `<p class="mt-1 text-[11px] text-muted-foreground">关联排查：${escapeHtml(ev.secondaryTitle)}</p>`
          : ""
      }`
    : `<p class="text-xs text-muted-foreground">本句没有对应标记，请结合前后文自行复核。</p>`;

  const reasonHtml = ev.reason
    ? `<p class="mt-1 text-[11.5px] leading-relaxed text-foreground/85">${escapeHtml(ev.reason)}</p>`
    : "";

  const zhihuHtml = ev.zhihuUrl
    ? `
      <div class="zb-ev-step is-evidence">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>线索 · 知乎原帖</span></div>
        <a
          href="${escapeHtml(ev.zhihuUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="zb-ev-zhihu-link"
        >
          <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
          <span class="min-w-0 flex-1 line-clamp-2">${escapeHtml(ev.zhihuLabel || "查看知乎相关讨论")}</span>
          ${icon("external", "size-3.5 shrink-0 opacity-75")}
        </a>
      </div>`
    : `
      <div class="zb-ev-step is-evidence">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据</span></div>
        <p class="text-xs text-muted-foreground">暂无可核对的知乎原帖，可在「知乎依据」中补充。</p>
      </div>`;

  return `
    <div class="zb-ev-header">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <span class="zb-ev-index">#${String(cue.index).padStart(2, "0")}</span>
        <span class="truncate text-xs font-semibold text-foreground">${escapeHtml(cue.speaker)}</span>
        <span class="zb-chip ${toneClass}">${escapeHtml(ev.badge)}</span>
      </div>
      <button
        type="button"
        onclick="window.zbTheaterCloseEvidence?.()"
        class="zb-th-icon-btn shrink-0"
        aria-label="收起证据卡"
        title="收起证据卡"
      >${icon("x", "size-3.5")}</button>
    </div>

    <div class="zb-ev-body">
      <div class="zb-ev-step is-source">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文原台词</span></div>
        <p class="text-sm font-medium leading-relaxed text-foreground">${escapeHtml(ev.zh)}</p>
      </div>

      <div class="zb-ev-step is-issue ${ev.markerLevel === "danger" ? "" : "is-warn"}">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 直译会被读成</span></div>
        ${literalHtml}
        <div class="mt-1.5 pt-1.5 border-t border-border/50">
          <div class="text-[11px] font-semibold text-[var(--warn-ink)] mb-0.5">海外观众可能这样理解</div>
          ${misreadHtml}
          ${reasonHtml}
        </div>
      </div>

      ${zhihuHtml}

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>当前字幕 · 交付稿</span></div>
        <p class="text-sm font-semibold leading-relaxed text-foreground" ${data.isRtl ? 'dir="rtl"' : ""}>${escapeHtml(ev.localized)}</p>
      </div>
    </div>

    <div class="zb-ev-footer">
      <button
        type="button"
        onclick="window.zbTheaterStepMarked?.(-1)"
        class="zb-th-pill-btn"
        ${markerTotal === 0 ? "disabled" : ""}
      >← 上一处风险</button>
      <span class="text-[11px] font-mono tabular-nums text-muted-foreground">${posText}</span>
      <button
        type="button"
        onclick="window.zbTheaterStepMarked?.(1)"
        class="zb-th-pill-btn"
        ${markerTotal === 0 ? "disabled" : ""}
      >下一处风险 →</button>
    </div>
  `;
}

export function renderDramaTheater(p: ProjectData, opts?: { compact?: boolean }): string {
  const compact = Boolean(opts?.compact);
  const data = buildTheaterPayload(p);
  const firstCue = data.cues[0];
  const initialSec = firstCue ? firstCue.startSec + 0.05 : 0;
  const initialScene = getSceneAt(data.scenes, initialSec);
  const initialCueIdx = firstCue ? 0 : -1;
  const initialPlayheadPct = Math.min(100, Math.max(0, (initialSec / data.totalSec) * 100));

  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");

  // Highlight list shown in the calm desktop side panel before a marker is clicked
  const highlightedCues = data.markedIndices.map((idx) => data.cues[idx]);

  const timelineMarkersHtml = data.cues
    .filter((c) => c.markerLevel !== "none")
    .map((c) => {
      const centerPct = Math.min(99, Math.max(1, (((c.startSec + c.endSec) / 2) / data.totalSec) * 100));
      const dualClass = c.hasFinding && c.hasInsight ? " is-dual" : "";
      const aria = `第 ${c.index} 句 · ${c.evidence.badge}：${c.markerLabel}`;
      return `
        <button
          type="button"
          class="zb-th-marker is-${c.markerLevel}${dualClass}"
          style="left: ${centerPct.toFixed(3)}%;"
          data-th-marker="${c.idx}"
          data-cue-idx="${c.idx}"
          aria-label="${escapeHtml(aria)}"
          onclick="window.zbTheaterOpenCue?.(${c.idx})"
        >
          <span class="zb-th-marker-ring" aria-hidden="true"></span>
          <span class="zb-th-marker-dot" aria-hidden="true"></span>
        </button>`;
    })
    .join("");

  const timelineBlocksHtml = data.cues
    .map((c) => {
      const leftPct = Math.min(99.5, Math.max(0, (c.startSec / data.totalSec) * 100));
      const widthPct = Math.max(0.8, ((c.endSec - c.startSec) / data.totalSec) * 100);
      const isActive = c.idx === initialCueIdx;
      return `
        <button
          type="button"
          class="zb-th-block is-${c.markerLevel}${isActive ? " is-active" : ""}"
          style="left: ${leftPct.toFixed(3)}%; width: ${widthPct.toFixed(3)}%;"
          data-th-block="${c.idx}"
          data-cue-idx="${c.idx}"
          aria-label="跳到第 ${c.index} 句：${escapeHtml(c.zh.slice(0, 24))}"
          onclick="window.zbTheaterOpenCue?.(${c.idx})"
        ></button>`;
    })
    .join("");

  const idleListHtml =
    highlightedCues.length > 0
      ? highlightedCues
          .map((c) => {
            const dotTone =
              c.markerLevel === "danger"
                ? "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.75)]"
                : c.markerLevel === "warn"
                  ? "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)]"
                  : "bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.75)]";
            return `
              <button
                type="button"
                onclick="window.zbTheaterOpenCue?.(${c.idx})"
                data-th-rail-item="${c.idx}"
                class="zb-th-rail-item"
              >
                <span class="size-2 shrink-0 rounded-full ${dotTone}" aria-hidden="true"></span>
                <span class="font-mono text-[11px] font-semibold text-primary shrink-0">#${String(c.index).padStart(2, "0")}</span>
                <span class="min-w-0 flex-1 truncate text-xs font-medium text-foreground">${escapeHtml(c.markerLabel)}</span>
                <span class="text-[11px] text-muted-foreground shrink-0">${escapeHtml(c.evidence.badge)}</span>
              </button>`;
          })
          .join("")
      : `<div class="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-4 text-xs text-muted-foreground">
          点击下方时间轴上的任意字幕块，即可暂停并查看该句台词详情。
        </div>`;

  const fourMarketHtml = FOUR_MARKETS.map((m) => {
    const initialText = firstCue
      ? firstCue.translations[m.key] || ""
      : "";
    return `
      <div class="zb-th-mini-card" data-mini-lang="${m.key}">
        <div class="zb-th-mini-screen">
          <div class="zb-th-fallback" aria-hidden="true"></div>
          ${
            p.id===GATE ? `<canvas class="zb-th-mini-img" width="216" height="384" aria-hidden="true"></canvas>` : initialScene
              ? `<img class="zb-th-mini-img is-active" data-mini-img="${m.key}" src="${escapeHtml(initialScene.src)}" alt="${escapeHtml(initialScene.label)}" onerror="this.classList.add('is-broken')" />`
              : `<img class="zb-th-mini-img is-broken" data-mini-img="${m.key}" alt="" />`
          }
          <div class="zb-th-scrim" aria-hidden="true"></div>
          <div class="zb-th-mini-badge">
            <span class="font-mono font-bold">${m.code}</span>
            <span class="opacity-75">${m.region}</span>
          </div>
          <div class="zb-th-mini-sub-wrap">
            <div
              class="zb-th-mini-sub${initialText ? "" : " is-missing"}"
              data-mini-sub="${m.key}"
              ${m.dir ? `dir="${m.dir}"` : ""}
            >${escapeHtml(initialText || "该语种未生成")}</div>
          </div>
        </div>
      </div>`;
  }).join("");

  return `
    <section
      id="zb-drama-theater"
      class="zb-theater ${compact ? "is-compact" : ""} @container rounded-2xl"
      data-project-id="${escapeHtml(p.id)}"
      data-compare="localized"
      data-playing="0"
      data-evidence-open="0"
      data-four-market="0"
      ${compact ? 'data-compact="1"' : ""}
      aria-label="${compact ? "短剧放映厅实时预览" : "短剧放映厅"}"
    >
      <!-- Top Cinema Header & Mode Switch -->
      <div class="zb-th-topbar">
        <div class="flex min-w-0 items-center gap-2">
          <span class="zb-th-live-pill">
            <span class="zb-th-live-dot" aria-hidden="true"></span>
            <span>${compact ? "放映厅预览" : "短剧放映厅"}</span>
          </span>
          <span id="zb-th-scene-pill" class="zb-th-scene-pill truncate">
            ${escapeHtml(data.bilingualReady ? (initialScene?.label ?? data.marketLabel) : "待生成成片 · 第 04 步匹配剧照")}
          </span>
        </div>

        <!-- Primary Segmented Control: Localized vs Literal (unlocked once Step 04 bilingual subs are ready) -->
        ${
          data.bilingualReady
            ? `<div class="zb-th-segment" role="group" aria-label="字幕对照模式">
                <button
                  type="button"
                  id="zb-th-mode-localized"
                  aria-pressed="true"
                  onclick="window.zbTheaterSetCompare?.('localized')"
                  class="zb-th-seg-btn is-active"
                >当前稿</button>
                <button
                  type="button"
                  id="zb-th-mode-literal"
                  aria-pressed="false"
                  onclick="window.zbTheaterSetCompare?.('literal')"
                  class="zb-th-seg-btn"
                >直译示意</button>
                <strong hidden id="zb-trial-label" role="status"></strong>
              </div>`
            : `<span class="zb-chip zb-tone-neutral text-[11px] shrink-0">中文原稿预览</span>`
        }

        ${compact ? "" : `<!-- Secondary Utility Toggles -->
        <button type="button" id="zb-project-toggle" class="zb-th-tool-btn" aria-pressed="false" title="收起工作栏，放大字幕和判断，Esc 退出">
          ${icon("expand","size-3.5")} <span>大字审片</span>
        </button>
        <button id="zb-tools-toggle" class="zb-th-tool-btn" type="button" aria-expanded="false" aria-controls="zb-th-tools" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')!=='true')">工具 ${icon("chevronDown","size-3")}</button>
        <div id="zb-th-tools" class="zb-th-utilities flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            id="zb-th-btn-four-market"
            aria-pressed="false"
            onclick="window.zbTheaterToggleFourMarket?.()"
            class="zb-th-tool-btn"
          >
            ${icon("globe", "size-3.5")}
            <span>四市场对照</span>
          </button>

          <button
            type="button"
            id="zb-th-btn-platform"
            aria-pressed="false"
            onclick="window.zbTheaterTogglePlatformUi?.()"
            class="zb-th-tool-btn"
          >平台界面</button>

          <button
            type="button"
            id="zb-th-btn-safe"
            aria-pressed="false"
            onclick="window.zbTheaterToggleSafeZone?.()"
            class="zb-th-tool-btn"
          >安全区</button>

          <button
            type="button"
            id="zb-th-btn-style"
            aria-pressed="false"
            onclick="window.zbTheaterToggleStyleDrawer?.()"
            class="zb-th-tool-btn"
          >
            ${icon("sliders", "size-3.5")}
            <span>排版</span>
          </button>

          ${p.id===GATE?"":`<button
            type="button"
            id="zb-th-btn-ai-scenes"
            onclick="window.zbRegenDramaScenes?.('${escapeHtml(p.id)}')"
            class="zb-th-tool-btn"
            title="根据当前字幕剧情调用 AI 重新生成 9:16 视频示意图"
          >
            ${icon("sparkles", "size-3.5")}
            <span>AI 分镜图</span>
          </button>`}

          <label class="zb-th-tool-btn cursor-pointer" title="导入本地 MP4 视频替换当前画面">
            ${icon("upload", "size-3.5")}
            <span id="zb-th-video-lbl">导入视频</span>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              class="sr-only"
              onchange="window.zbTheaterLoadVideo?.(this)"
            />
          </label>

          <button
            type="button"
            id="zb-th-btn-clear-video"
            onclick="window.zbTheaterClearVideo?.()"
            class="zb-th-tool-btn hidden"
            title="移除本地视频并恢复默认画面"
          >${p.id===GATE?"切回成片":"切回剧照"}</button>

          <button
            type="button"
            onclick="window.zbTheaterOpenFullscreen?.()"
            class="zb-th-tool-btn"
            title="进入全屏影院"
          >
            ${icon("expand", "size-3.5")}
            <span>全屏</span>
          </button>
        </div>`}
      </div>

      ${compact ? "" : `<!-- Optional Collapsible Typography & Spacing Drawer (Hidden by default) -->
      <div id="zb-th-style-drawer" class="zb-th-style-drawer hidden">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border/60">
          <div class="inline-flex items-center rounded-lg bg-muted/70 p-0.5 text-xs">
            <button
              type="button"
              id="zb-th-bi-btn"
              onclick="window.zbTheaterSetBilingual?.('bi')"
              class="zb-th-mini-seg is-active"
            >双语字幕</button>
            <button
              type="button"
              id="zb-th-target-btn"
              onclick="window.zbTheaterSetBilingual?.('target')"
              class="zb-th-mini-seg"
            >纯${data.langShort}版</button>
          </div>
          <button type="button" onclick="window.zbTheaterResetStyle?.()" class="zb-th-pill-btn">恢复默认排版</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2.5 text-[11px]">
          <label class="space-y-1">
            <div class="flex justify-between text-muted-foreground"><span>${data.langShort}字号</span><span id="zb-th-lbl-en" class="font-mono text-foreground">12.5px</span></div>
            <input id="zb-th-ctl-en" type="range" min="10" max="18" step="0.5" value="12.5" oninput="window.zbTheaterApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
          </label>
          <label class="space-y-1">
            <div class="flex justify-between text-muted-foreground"><span>中文字号</span><span id="zb-th-lbl-zh" class="font-mono text-foreground">10px</span></div>
            <input id="zb-th-ctl-zh" type="range" min="8.5" max="15" step="0.5" value="10" oninput="window.zbTheaterApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
          </label>
          <label class="space-y-1">
            <div class="flex justify-between text-muted-foreground"><span>行间距</span><span id="zb-th-lbl-lh" class="font-mono text-foreground">1.24</span></div>
            <input id="zb-th-ctl-lh" type="range" min="1.05" max="1.65" step="0.05" value="1.24" oninput="window.zbTheaterApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
          </label>
          <label class="space-y-1">
            <div class="flex justify-between text-muted-foreground"><span>双语间距</span><span id="zb-th-lbl-gap" class="font-mono text-foreground">3px</span></div>
            <input id="zb-th-ctl-gap" type="range" min="0" max="12" step="1" value="3" oninput="window.zbTheaterApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
          </label>
          <label class="space-y-1">
            <div class="flex justify-between text-muted-foreground"><span>底部高度</span><span id="zb-th-lbl-bottom" class="font-mono text-foreground">11%</span></div>
            <input id="zb-th-ctl-bottom" type="range" min="6" max="36" step="1" value="11" oninput="window.zbTheaterApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
          </label>
          <label class="space-y-1">
            <div class="flex justify-between text-muted-foreground"><span>字幕底色</span><span id="zb-th-lbl-bg" class="font-mono text-foreground">42%</span></div>
            <input id="zb-th-ctl-bg" type="range" min="0" max="85" step="5" value="42" oninput="window.zbTheaterApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
          </label>
        </div>
      </div>`}

      <!-- Main Stage Area: 9:16 Nebula Phone + Right Glass Evidence Card -->
      <div class="zb-th-stage-grid">
        <!-- Left: 9:16 Vertical Cinema Phone Stage -->
        <div class="zb-th-phone-column">
          <div id="zb-th-phone-halo" class="zb-th-phone-halo">
            <div class="zb-th-phone-bezel">
              ${compact ? "" : '<span id="zb-ad-stage-mode">当前交付稿</span><span id="zb-frame-source"></span>'}
              <button type="button" id="zb-ad-stop" hidden onclick="window.zbStopPreview?.()" aria-label="停止片段试播，返回当前稿"></button>
              <!-- Dynamic Island -->
              <div class="zb-th-island" aria-hidden="true">
                <span class="zb-th-island-lens"></span>
              </div>

              <!-- 9:16 Screen Viewport -->
              <div
                id="zb-th-screen"
                class="zb-th-screen"
                onclick="window.zbTheaterTogglePlay?.()"
                title="点击画面播放或暂停"
              >
                <!-- Fallback Cinema Gradient + Subtle Film Grain -->
                <div class="zb-th-fallback" aria-hidden="true">
                  <div class="zb-th-fallback-glow"></div>
                  <div class="zb-th-fallback-emblem">
                    <span id="zb-th-fallback-speaker" class="text-xs font-semibold text-white/80">${escapeHtml(firstCue?.speaker ?? data.title)}</span>
                    <span id="zb-th-fallback-scene" class="mt-1 text-[10px] text-white/55 px-3 text-center leading-relaxed">${escapeHtml(data.bilingualReady ? (initialScene?.label ?? "竖屏放映舞台") : "中文原稿试播 · 推进至 04 场景改编后自动匹配 9:16 剧照")}</span>
                  </div>
                </div>

                ${p.id===GATE?"":`
                <img
                  id="zb-th-scene-a"
                  class="zb-th-scene-img zb-kb-a${initialScene ? " is-active" : " is-broken"}"
                  ${initialScene ? `src="${escapeHtml(initialScene.src)}" alt="${escapeHtml(initialScene.label)}"` : 'alt=""'}
                  onerror="this.classList.add('is-broken')"
                />
                <img
                  id="zb-th-scene-b"
                  class="zb-th-scene-img zb-kb-b"
                  alt=""
                  onerror="this.classList.add('is-broken')"
                />

                `}
                <video id="zb-th-video" class="zb-th-video${p.id===GATE?"":" hidden"}" playsinline></video>

                <!-- Cinema Top & Bottom Scrim -->
                <div class="zb-th-scrim" aria-hidden="true"></div>

                <!-- Literal Mode Risk Alert Pill (Top of screen) -->
                <div id="zb-th-risk-banner" class="zb-th-risk-banner hidden" role="status" aria-live="polite">
                  <span class="zb-th-risk-banner-icon" aria-hidden="true">⚠</span>
                  <span id="zb-th-risk-banner-text" class="min-w-0 flex-1"></span>
                </div>

                <!-- Center Play/Pause Tap Feedback -->
                <div id="zb-th-tap-glyph" class="zb-th-tap-glyph" aria-hidden="true"></div>

                <!-- Optional Subtle Platform UI Overlay (Default OFF, zero fake metrics) -->
                <div id="zb-th-platform-ui" class="zb-th-platform-ui hidden" aria-hidden="true">
                  <div class="zb-th-platform-rail">
                    <span class="zb-th-platform-icon" title="点赞">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                    </span>
                    <span class="zb-th-platform-icon" title="评论">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
                    </span>
                    <span class="zb-th-platform-icon" title="分享">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>
                    </span>
                  </div>
                  <div class="zb-th-platform-meta">
                    <div class="zb-th-platform-title">${escapeHtml(data.title)}</div>
                    <div class="zb-th-platform-channel">${escapeHtml(data.channel)}</div>
                  </div>
                </div>

                <!-- Optional Safe-Zone Overlay (Default OFF) -->
                <div id="zb-th-safe-zone" class="zb-th-safe-zone hidden" aria-hidden="true">
                  <div class="zb-th-safe-right">
                    <span>互动栏安全区</span>
                  </div>
                  <div class="zb-th-safe-bottom">
                    <span>底部安全区</span>
                  </div>
                </div>

                <!-- Lower-Third ReelShort / TikTok Subtitle Layer -->
                <div
                  id="zb-th-sub-layer"
                  class="zb-th-sub-layer"
                  style="bottom: 11%; gap: 3px;"
                >
                  <div id="zb-th-sub-box" class="zb-th-sub-box">
                    <div
                      id="zb-th-sub-main"
                      class="zb-th-sub-main"
                      ${data.bilingualReady && data.isRtl ? 'dir="rtl"' : ""}
                      style="font-size: 12.5px; line-height: 1.24; background: rgba(6, 12, 24, 0.42);"
                    >${escapeHtml(data.bilingualReady ? (firstCue?.en ?? "") : (firstCue?.zh ?? ""))}</div>
                    <div id="zb-th-sub-nodiff" class="zb-th-sub-nodiff hidden">此句无差异</div>
                    <div
                      id="zb-th-sub-zh"
                      class="zb-th-sub-zh${data.bilingualReady ? "" : " hidden"}"
                      style="font-size: 10px; line-height: 1.2;"
                    >${escapeHtml(firstCue?.zh ?? "")}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right (Wide) / Bottom (Narrow): Glass Evidence Card + Idle Highlights -->
        <div class="zb-th-side-column">
          ${compact ? "" : '<div id="zb-studio" class="zb-adapt zb-th-glass-panel" aria-label="场景改编"></div>'}
          <!-- Desktop Idle Overview (Hidden once Evidence Card is opened, hidden on mobile to keep clean) -->
          <div id="zb-th-idle-panel" class="zb-th-glass-panel zb-th-idle-panel${compact ? "" : " hidden"}">
            ${compact ? "" : '<button type="button" class="zb-th-pill-btn mb-2" onclick="window.zbTheaterCloseEvidence()">返回场景改编</button>'}
            <div class="flex items-center justify-between gap-2 pb-3 border-b border-border/60">
              <div class="flex items-center gap-2 min-w-0">
                <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  ${icon("sparkles", "size-4")}
                </span>
                <div class="min-w-0">
                  <h3 class="text-sm font-semibold text-foreground truncate">风险与知乎转译导览</h3>
                  <p class="text-[11px] text-muted-foreground">点击任意标记点，查看「直译误读 → 本地化证据」</p>
                </div>
              </div>
              <span class="zb-chip zb-tone-info shrink-0">${data.markedIndices.length} 处标记</span>
            </div>

            <div class="zb-th-rail-list" role="list" aria-label="本集风险与转译标记列表">
              ${idleListHtml}
            </div>
          </div>

          <!-- Pop-in Glassmorphic Evidence Card -->
          <div
            id="zb-th-evidence-card"
            class="zb-th-glass-panel zb-th-evidence-card hidden"
            role="region"
            aria-label="台词本地化证据卡"
          ></div>
        </div>
      </div>

      ${compact ? "" : `<!-- Expandable 4-Market Synchronized Comparison Panel -->
      <div id="zb-th-four-market" class="zb-th-four-market hidden" aria-label="一剧四市场实时对照">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-foreground">一剧四市场同步对照</span>
            <span class="text-[11px] text-muted-foreground">与主舞台同步播放，实时对比四语种本地化表现</span>
          </div>
          <button
            type="button"
            onclick="window.zbTheaterToggleFourMarket?.()"
            class="zb-th-pill-btn"
          >收起对照</button>
        </div>
        <div class="zb-th-four-grid">
          ${fourMarketHtml}
        </div>
      </div>`}

      ${compact ? "" : '<nav class="ad-dock" aria-label="片段快捷操作"></nav>'}
      <!-- Timeline, Dynamic Stats & Transport Controls -->
      <div class="zb-th-deck">
        <!-- Dynamic Stats Line + Legend -->
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div id="zb-th-stats" class="flex flex-wrap items-center gap-1.5 font-medium text-foreground">
            <span>本集 <strong class="font-mono tabular-nums text-foreground">${data.totalCues}</strong> 句</span>
            <span class="text-muted-foreground">·</span>
            <span>排查 <strong class="font-mono tabular-nums text-rose-500 dark:text-rose-400">${data.riskCount}</strong> 处风险</span>
            <span class="text-muted-foreground">·</span>
            <span>时间轴标记 <strong class="font-mono tabular-nums text-primary">${data.localizedCount}</strong> 处</span>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
            <span class="inline-flex items-center gap-1.5"><span class="zb-th-legend-dot is-danger"></span>阻断 / 高危</span>
            <span class="inline-flex items-center gap-1.5"><span class="zb-th-legend-dot is-warn"></span>中度风险</span>
            <span class="inline-flex items-center gap-1.5"><span class="zb-th-legend-dot is-insight"></span>知乎转译</span>
          </div>
        </div>

        <!-- Interactive Horizontal Timeline with Markers + Cue Blocks + Playhead -->
        <div id="zb-th-timeline" class="zb-th-timeline" role="group" aria-label="字幕时间轴与风险标记">
          <div id="zb-th-tooltip" class="zb-th-tooltip hidden" role="tooltip"></div>
          <div class="zb-th-marker-lane">
            ${timelineMarkersHtml}
          </div>
          <div id="zb-th-track" class="zb-th-block-lane">
            ${timelineBlocksHtml}
            <div id="zb-th-playhead" class="zb-th-playhead" style="left: ${initialPlayheadPct.toFixed(3)}%;" aria-hidden="true">
              <span class="zb-th-playhead-knob"></span>
            </div>
          </div>
        </div>

        <!-- Playback Controls Bar -->
        <div class="zb-th-controls">
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              onclick="window.zbTheaterStepCue?.(-1)"
              class="zb-th-ctrl-btn"
              title="上一句 (←)"
              aria-label="上一句"
            >
              <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" x2="5" y1="19" y2="5"/></svg>
            </button>

            <button
              type="button"
              id="zb-th-play-btn"
              onclick="window.zbTheaterTogglePlay?.()"
              class="zb-th-play-btn"
              title="播放 / 暂停 (空格)"
              aria-label="播放"
            >
              <svg id="zb-th-play-icon" class="size-3.5" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
              <span id="zb-th-play-label">播放</span>
            </button>

            <button
              type="button"
              onclick="window.zbTheaterStepCue?.(1)"
              class="zb-th-ctrl-btn"
              title="下一句 (→)"
              aria-label="下一句"
            >
              <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/></svg>
            </button>
          </div>

          <div class="flex min-w-0 flex-1 items-center justify-center gap-2.5 text-xs">
            <span id="zb-th-clock" class="font-mono tabular-nums font-semibold text-foreground shrink-0">
              ${formatClock(initialSec)} / ${formatClock(data.totalSec)}
            </span>
            <span id="zb-th-cue-status" class="truncate text-[11px] text-muted-foreground max-sm:hidden">
              ${firstCue ? `第 ${String(firstCue.index).padStart(2, "0")} / ${String(data.totalCues).padStart(2, "0")} 句 · ${escapeHtml(firstCue.speaker)}` : "暂无字幕"}
            </span>
          </div>

          <div class="flex items-center gap-2">
            ${compact ? "" : '<span class="hidden xl:inline text-[11px] text-muted-foreground">空格 播放 · ←/→ 切句</span>'}
            <div class="inline-flex items-center rounded-lg bg-muted/70 p-0.5 text-[11px]" role="group" aria-label="播放倍速">
              <button
                type="button"
                id="zb-th-speed-1"
                onclick="window.zbTheaterSetSpeed?.(1)"
                class="zb-th-mini-seg is-active font-mono"
              >1×</button>
              <button
                type="button"
                id="zb-th-speed-2"
                onclick="window.zbTheaterSetSpeed?.(2)"
                class="zb-th-mini-seg font-mono"
              >2×</button>
            </div>
          </div>
        </div>
      </div>

      ${compact ? "" : `<!-- Fullscreen Cinema Lightbox -->
      <div id="zb-th-fs-modal" role="dialog" aria-modal="true" aria-label="全屏影院预览" class="zb-th-fs-modal hidden">
        <div class="zb-th-fs-header">
          <div class="flex min-w-0 items-center gap-2.5">
            <span class="truncate text-sm font-semibold text-white">${escapeHtml(data.title)}</span>
            <span class="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-white/80 shrink-0">${escapeHtml(data.marketLabel)}</span>
            <span id="zb-th-fs-clock" class="font-mono text-xs tabular-nums text-white/65 shrink-0">${formatClock(initialSec)} / ${formatClock(data.totalSec)}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="inline-flex items-center rounded-lg bg-white/10 p-0.5 text-xs">
              <button type="button" id="zb-th-fs-mode-loc" onclick="window.zbTheaterSetCompare?.('localized')" class="px-2.5 py-1 rounded-md font-medium bg-white text-slate-950 cursor-pointer">当前稿</button>
              <button type="button" id="zb-th-fs-mode-lit" onclick="window.zbTheaterSetCompare?.('literal')" class="px-2.5 py-1 rounded-md font-medium text-white/75 hover:text-white cursor-pointer">直译示意</button>
              <strong id="zb-fs-trial-label" class="px-2 text-white" hidden></strong>
            </div>
            <div class="inline-flex items-center rounded-lg bg-white/10 p-0.5 text-xs">
              <button type="button" id="zb-th-fs-916" onclick="window.zbTheaterSetFsRatio?.('9:16')" class="px-2.5 py-1 rounded-md font-medium bg-white text-slate-950 cursor-pointer">9:16 竖屏</button>
              <button type="button" id="zb-th-fs-169" onclick="window.zbTheaterSetFsRatio?.('16:9')" class="px-2.5 py-1 rounded-md font-medium text-white/75 hover:text-white cursor-pointer">16:9 宽屏</button>
            </div>
            <button type="button" onclick="window.zbTheaterToggleSafeZone?.()" class="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs text-white hover:bg-white/20 cursor-pointer">安全区</button>
            <button type="button" onclick="window.zbTheaterCloseFullscreen?.()" class="rounded-lg bg-white/15 px-3 py-1 text-xs font-medium text-white hover:bg-white/25 cursor-pointer">退出全屏</button>
          </div>
        </div>

        <div id="zb-th-fs-frame" class="zb-th-fs-frame is-916" onclick="window.zbTheaterTogglePlay?.()">
          <div class="zb-th-fallback" aria-hidden="true">
            <div class="zb-th-fallback-glow"></div>
          </div>
          ${p.id===GATE?"":`<img
            id="zb-th-fs-scene-a"
            class="zb-th-scene-img zb-kb-a${initialScene ? " is-active" : " is-broken"}"
            ${initialScene ? `src="${escapeHtml(initialScene.src)}" alt="${escapeHtml(initialScene.label)}"` : 'alt=""'}
            onerror="this.classList.add('is-broken')"
          />
          <img id="zb-th-fs-scene-b" class="zb-th-scene-img zb-kb-b" alt="" onerror="this.classList.add('is-broken')" />
          `}
          <video id="zb-th-fs-video" class="zb-th-video hidden object-contain bg-black" playsinline></video>
          <div class="zb-th-scrim" aria-hidden="true"></div>

          <div id="zb-th-fs-risk-banner" class="zb-th-risk-banner hidden">
            <span class="zb-th-risk-banner-icon" aria-hidden="true">⚠</span>
            <span id="zb-th-fs-risk-text" class="min-w-0 flex-1"></span>
          </div>

          <div id="zb-th-fs-safe-zone" class="zb-th-safe-zone hidden" aria-hidden="true">
            <div class="zb-th-safe-right"><span>互动栏安全区</span></div>
            <div class="zb-th-safe-bottom"><span>底部安全区</span></div>
          </div>

          <div id="zb-th-fs-sub-layer" class="zb-th-sub-layer" style="bottom: 14%; gap: 6px;">
            <div id="zb-th-fs-sub-box" class="zb-th-sub-box">
              <div
                id="zb-th-fs-sub-main"
                class="zb-th-sub-main"
                ${data.isRtl ? 'dir="rtl"' : ""}
                style="font-size: 21px; line-height: 1.26; background: rgba(6, 12, 24, 0.48);"
              >${escapeHtml(firstCue?.en ?? "")}</div>
              <div id="zb-th-fs-sub-nodiff" class="zb-th-sub-nodiff hidden">此句无差异</div>
              <div
                id="zb-th-fs-sub-zh"
                class="zb-th-sub-zh"
                style="font-size: 16px; line-height: 1.22;"
              >${escapeHtml(firstCue?.zh ?? "")}</div>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3 text-xs">
          <button type="button" onclick="window.zbTheaterStepCue?.(-1)" class="rounded-lg border border-white/20 bg-white/10 px-3.5 py-1.5 text-white hover:bg-white/20 cursor-pointer">← 上一句</button>
          <button type="button" id="zb-th-fs-play-btn" onclick="window.zbTheaterTogglePlay?.()" class="rounded-lg bg-primary px-5 py-1.5 font-semibold text-white hover:opacity-90 cursor-pointer">播放</button>
          <button type="button" onclick="window.zbTheaterStepCue?.(1)" class="rounded-lg border border-white/20 bg-white/10 px-3.5 py-1.5 text-white hover:bg-white/20 cursor-pointer">下一句 →</button>
          <button type="button" id="zb-th-fs-speed-btn" onclick="window.zbTheaterToggleSpeed?.()" class="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-white hover:bg-white/20 cursor-pointer">1×</button>
        </div>
      </div>`}

      <script type="application/json" id="zb-theater-data">${safeJson}</script>
    </section>
  `;
}

// ===== Client Runtime (Single Global rAF Loop, Leak-Free Across HTMX Swaps) =====

let excerpt: {start:number;end:number;lines:Map<string,string>} | null = null;
let runtime: TheaterRuntime | null = null;
let rafId: number | null = null;
let videoObjectUrl: string | null = null;
function activeVideoSource() {
  return videoObjectUrl ?? (runtime?.data.projectId===GATE ? cleanFilm("cn") : null);
}

function attachVideo() {
  const vid=getPrimaryVideo(), src=activeVideoSource();
  if(!runtime || !vid || !src)return;
  runtime.hasVideo=true;
  vid.src=src;
  if(!videoObjectUrl)vid.poster=filmPath+"cn.webp";
  vid.classList.remove("hidden");
  vid.playbackRate=runtime.speed;
  vid.currentTime=runtime.currentSec;
  vid.onerror=()=>{
    if(!vid.isConnected)return;
    pausePlayback();
    window.zbToast?.("视频加载失败，请重新加载或导入本地视频。");
  };
  document.getElementById("zb-th-btn-clear-video")?.classList.toggle("hidden",!videoObjectUrl);
}
let tapGlyphTimer: number | undefined;
let keydownBound = false;
let projecting = false;

function setProjection(root:HTMLElement, active:boolean) {
  projecting = active;
  root.dataset.projecting = String(active);
  const control = root.querySelector("#zb-project-toggle");
  control?.setAttribute("aria-pressed",String(active));
  const text = control?.querySelector("span");
  if (text) text.textContent = active ? "退出大字审片" : "大字审片";
}
function toggleProjection() {
  const root = getTheaterRoot();
  if (!root) return;
  setProjection(root,!projecting);
  const area = root.closest("#workspace-scroll");
  if (area) area.scrollTop = 0;
  root.querySelector<HTMLButtonElement>("#zb-project-toggle")?.focus({preventScroll:true});
}


const PLAY_SVG = `<polygon points="6 4 20 12 6 20 6 4"/>`;
const PAUSE_SVG = `<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>`;

function stopRaf(): void {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function getTheaterRoot(): HTMLElement | null {
  return document.getElementById("zb-drama-theater");
}

function getPrimaryVideo(): HTMLVideoElement | null {
  return document.getElementById("zb-th-video") as HTMLVideoElement | null;
}

function getFsVideo(): HTMLVideoElement | null {
  return document.getElementById("zb-th-fs-video") as HTMLVideoElement | null;
}

function updatePlayButtons(): void {
  if (!runtime) return;
  const root = getTheaterRoot();
  if (root) root.dataset.playing = runtime.playing ? "1" : "0";

  const iconEl = document.getElementById("zb-th-play-icon");
  const labelEl = document.getElementById("zb-th-play-label");
  const playBtn = document.getElementById("zb-th-play-btn");
  const fsBtn = document.getElementById("zb-th-fs-play-btn");
  if (iconEl) iconEl.innerHTML = runtime.playing ? PAUSE_SVG : PLAY_SVG;
  if (labelEl) labelEl.textContent = runtime.playing ? "暂停" : "播放";
  if (playBtn) playBtn.setAttribute("aria-label", runtime.playing ? "暂停" : "播放");
  if (fsBtn) fsBtn.textContent = runtime.playing ? "暂停" : "播放";
}

function flashTapGlyph(playing: boolean): void {
  const el = document.getElementById("zb-th-tap-glyph");
  if (!el) return;
  if (tapGlyphTimer) window.clearTimeout(tapGlyphTimer);
  el.innerHTML = `<svg class="size-7" viewBox="0 0 24 24" fill="currentColor">${playing ? PLAY_SVG : PAUSE_SVG}</svg>`;
  el.classList.remove("is-visible");
  void el.offsetWidth;
  el.classList.add("is-visible");
  tapGlyphTimer = window.setTimeout(() => el.classList.remove("is-visible"), 480);
}

function updateSceneImage(scene: DramaScene | null): void {
  if (!runtime) return;
  const nextId = scene?.id ?? null;
  if (nextId === runtime.activeSceneId) return;
  runtime.activeSceneId = nextId;

  const pill = document.getElementById("zb-th-scene-pill");
  if (pill) pill.textContent = scene?.label ?? runtime.data.marketLabel;
  const fbScene = document.getElementById("zb-th-fallback-scene");
  if (fbScene) fbScene.textContent = scene?.label ?? "竖屏放映舞台";

  const crossfadePair = (idA: string, idB: string, slotKey: "activeSceneSlot" | "fsSceneSlot") => {
    const imgA = document.getElementById(idA) as HTMLImageElement | null;
    const imgB = document.getElementById(idB) as HTMLImageElement | null;
    if (!imgA || !imgB) return;
    if (!scene) {
      imgA.classList.remove("is-active");
      imgB.classList.remove("is-active");
      return;
    }
    const nextSlot = runtime![slotKey] === "a" ? "b" : "a";
    const incoming = nextSlot === "a" ? imgA : imgB;
    const outgoing = nextSlot === "a" ? imgB : imgA;
    incoming.classList.remove("is-broken");
    incoming.src = scene.src;
    incoming.alt = scene.label;
    incoming.classList.add("is-active");
    outgoing.classList.remove("is-active");
    runtime![slotKey] = nextSlot;
  };

  crossfadePair("zb-th-scene-a", "zb-th-scene-b", "activeSceneSlot");
  crossfadePair("zb-th-fs-scene-a", "zb-th-fs-scene-b", "fsSceneSlot");

  // Sync 4-market mini screen backgrounds
  for (const m of FOUR_MARKETS) {
    const img = document.querySelector<HTMLImageElement>(`[data-mini-img="${m.key}"]`);
    if (!img) continue;
    if (!scene) {
      img.classList.add("is-broken");
    } else {
      img.classList.remove("is-broken");
      img.src = scene.src;
      img.alt = scene.label;
    }
  }
}

function triggerMarkerPulse(cueIdx: number): void {
  const marker = document.querySelector<HTMLElement>(`[data-th-marker="${cueIdx}"]`);
  if (!marker) return;
  marker.classList.remove("is-pulsing");
  void marker.offsetWidth;
  marker.classList.add("is-pulsing");
}

function updateSubtitles(cueIdx: number, animateSwap: boolean): void {
  if (!runtime) return;
  const cue = cueIdx >= 0 ? runtime.data.cues[cueIdx] : null;
  const isLiteral = runtime.compareMode === "literal";
  const source = document.getElementById("zb-frame-source");
  const still = getSceneAt(runtime.data.scenes,runtime.currentSec);
  if (source) source.textContent = runtime.hasVideo ? (videoObjectUrl?"本地视频":"中式成片") : runtime.data.demo ? "示例剧照"
    : !still ? "字幕预览" : still.src.startsWith("/assets/drama/") ? "素材库示意" : "分镜示意";
  const tag = document.getElementById("zb-ad-stage-mode");
  if (tag) { tag.hidden = !!excerpt; tag.textContent = isLiteral ? "直译示意 · 英语" : tag.closest("[data-editing-cues]") ? "手改预览 · 未保存" : "当前交付稿"; }
  const showZh = runtime.bilingual === "bi";

  const pairs: {
    box: string;
    main: string;
    nodiff: string;
    zh: string;
    banner: string;
    bannerText: string;
  }[] = [
    {
      box: "zb-th-sub-box",
      main: "zb-th-sub-main",
      nodiff: "zb-th-sub-nodiff",
      zh: "zb-th-sub-zh",
      banner: "zb-th-risk-banner",
      bannerText: "zb-th-risk-banner-text",
    },
    {
      box: "zb-th-fs-sub-box",
      main: "zb-th-fs-sub-main",
      nodiff: "zb-th-fs-sub-nodiff",
      zh: "zb-th-fs-sub-zh",
      banner: "zb-th-fs-risk-banner",
      bannerText: "zb-th-fs-risk-text",
    },
  ];

  const bilingualReady = runtime.data.bilingualReady;
  const hasLiteralDiff = Boolean(bilingualReady && cue?.literal?.trim() && cue.literal.trim() !== cue.en.trim());
  const candidate = cue ? excerpt?.lines.get(cue.id) : undefined;
  const mainText = cue
    ? candidate ?? (!bilingualReady
      ? cue.zh
      : isLiteral
        ? hasLiteralDiff
          ? cue.literal!.trim()
          : cue.en
        : cue.en)
    : "";
  const showNoDiff = Boolean(bilingualReady && cue && isLiteral && !hasLiteralDiff);
  const showRiskAlert = Boolean(bilingualReady && cue && isLiteral && cue.markerLevel !== "none" && cue.riskAlertText);

  const halo = document.getElementById("zb-th-phone-halo");
  if (halo) halo.classList.toggle("is-risk-alert", showRiskAlert);

  for (const ids of pairs) {
    const box = document.getElementById(ids.box);
    const main = document.getElementById(ids.main);
    const nodiff = document.getElementById(ids.nodiff);
    const zh = document.getElementById(ids.zh);
    const banner = document.getElementById(ids.banner);
    const bannerText = document.getElementById(ids.bannerText);

    if (box) {
      box.classList.toggle("is-empty", !cue);
      box.classList.toggle("is-literal-mode", bilingualReady && isLiteral);
      box.classList.toggle("is-risk-flash", showRiskAlert);
      if (animateSwap && cue) {
        box.classList.remove("is-swapping");
        void box.offsetWidth;
        box.classList.add("is-swapping");
      }
    }

    if (main) {
      main.textContent = mainText;
      if (!bilingualReady || (isLiteral && hasLiteralDiff)) {
        main.removeAttribute("dir");
      } else if (runtime.data.isRtl) {
        main.setAttribute("dir", "rtl");
      } else {
        main.removeAttribute("dir");
      }
    }

    if (nodiff) nodiff.classList.toggle("hidden", !showNoDiff);
    if (zh) {
      zh.textContent = cue?.zh ?? "";
      zh.classList.toggle("hidden", !bilingualReady || !showZh || !cue);
    }

    if (banner && bannerText) {
      banner.classList.toggle("hidden", !showRiskAlert);
      if (showRiskAlert && cue) {
        bannerText.textContent = `海外观众可能这样理解：${cue.riskAlertText}`;
      }
    }
  }

  document.querySelectorAll<HTMLElement>("#zb-studio [data-listen]").forEach(el => el.setAttribute("aria-current",String(Number(el.dataset.listen) === cueIdx)));
  // Update fallback speaker name & status bar
  const fbSpeaker = document.getElementById("zb-th-fallback-speaker");
  if (fbSpeaker) fbSpeaker.textContent = cue?.speaker ?? runtime.data.title;

  const cueStatus = document.getElementById("zb-th-cue-status");
  if (cueStatus) {
    cueStatus.textContent = cue
      ? `第 ${String(cue.index).padStart(2, "0")} / ${String(runtime.data.totalCues).padStart(2, "0")} 句 · ${cue.speaker}`
      : "台词间隙";
  }

  // Update 4-market mini screens
  for (const m of FOUR_MARKETS) {
    const subEl = document.querySelector<HTMLElement>(`[data-mini-sub="${m.key}"]`);
    if (!subEl) continue;
    if (!cue) {
      subEl.textContent = "";
      subEl.classList.add("is-empty");
      subEl.classList.remove("is-missing");
      continue;
    }
    subEl.classList.remove("is-empty");
    const tr = m.key === runtime.data.lang ? candidate ?? cue.en : cue.translations[m.key] || "";
    if (tr.trim()) {
      subEl.textContent = tr.trim();
      subEl.classList.remove("is-missing");
    } else {
      subEl.textContent = "该语种未生成";
      subEl.classList.add("is-missing");
    }
  }

  // Sync active highlight on timeline blocks, markers, idle rail, and editor cards
  document.querySelectorAll<HTMLElement>("[data-th-block]").forEach((el) => {
    el.classList.toggle("is-active", Number(el.dataset.thBlock) === cueIdx);
  });
  document.querySelectorAll<HTMLElement>("[data-th-marker]").forEach((el) => {
    el.classList.toggle("is-active", Number(el.dataset.thMarker) === cueIdx);
  });
  document.querySelectorAll<HTMLElement>("[data-th-rail-item]").forEach((el) => {
    el.classList.toggle("is-active", Number(el.dataset.thRailItem) === cueIdx);
  });
  document.querySelectorAll<HTMLElement>("[data-cue-index]").forEach((card) => {
    card.classList.toggle("bg-secondary/20", Number(card.dataset.cueIndex) === cueIdx);
  });
}

// All four subtitle previews share one decoder and one soundtrack.
function mirrorGateFrame() {
  if(!runtime?.fourMarketOpen || runtime.data.projectId!==GATE)return;
  const video=runtime.fullscreenOpen?getFsVideo():getPrimaryVideo();
  if(!video || video.readyState<2)return;
  document.querySelectorAll<HTMLCanvasElement>("#zb-th-four-market canvas").forEach(canvas=>{
    canvas.getContext("2d")?.drawImage(video,0,0,canvas.width,canvas.height);
  });
}

function syncFrame(forceSubtitle = false, animateSwap = false, fromPlayback = false): void {
  if (!runtime) return;
  const t = Math.min(runtime.data.totalSec, Math.max(0, runtime.currentSec));
  runtime.currentSec = t;

  const pct = (t / runtime.data.totalSec) * 100;
  const playhead = document.getElementById("zb-th-playhead");
  if (playhead) playhead.style.left = `${pct.toFixed(3)}%`;

  const clockStr = `${formatClock(t)} / ${formatClock(runtime.data.totalSec)}`;
  const clockEl = document.getElementById("zb-th-clock");
  if (clockEl) clockEl.textContent = clockStr;
  const fsClock = document.getElementById("zb-th-fs-clock");
  if (fsClock) fsClock.textContent = clockStr;

  const scene = getSceneAt(runtime.data.scenes, t);
  updateSceneImage(scene);
  mirrorGateFrame();

  const nextCueIdx = getCueIndexAt(runtime.data.cues, t);
  const changed = nextCueIdx !== runtime.activeCueIdx;
  if (changed) {
    runtime.activeCueIdx = nextCueIdx;
    if (nextCueIdx >= 0) runtime.lastCueIdx = nextCueIdx;
  }

  if (changed || forceSubtitle) {
    updateSubtitles(nextCueIdx, animateSwap);
    if (fromPlayback && changed && nextCueIdx >= 0) {
      const cue = runtime.data.cues[nextCueIdx];
      if (cue && cue.markerLevel !== "none") triggerMarkerPulse(nextCueIdx);
    }
  }
}

function tick(now: number): void {
  if (!runtime || !runtime.playing || !getTheaterRoot()) {
    stopRaf();
    return;
  }

  // Real elapsed time (capped at 2 s so a long background pause does not skip half the episode).
  const dtSec = Math.min(2, Math.max(0, (now - runtime.lastFrameMs) / 1000));
  runtime.lastFrameMs = now;

  const activeVid = runtime.hasVideo
    ? runtime.fullscreenOpen
      ? getFsVideo()
      : getPrimaryVideo()
    : null;

  if (activeVid && !activeVid.classList.contains("hidden") && Number.isFinite(activeVid.currentTime)) {
    runtime.currentSec = activeVid.currentTime;
    if (activeVid.ended) {
      syncFrame(false, false, true);
      pausePlayback();
      return;
    }
  } else {
    runtime.currentSec += dtSec * runtime.speed;
    if (!excerpt && runtime.currentSec >= runtime.data.totalSec) {
      runtime.currentSec = runtime.data.totalSec;
      syncFrame(false, false, true);
      pausePlayback();
      return;
    }
  }

  if (excerpt && runtime.currentSec >= excerpt.end - 0.01) {
    pausePlayback();
    seekToTime(Math.max(excerpt.start,excerpt.end-0.06),false,true);
    return;
  }
  syncFrame(false, false, true);
  rafId = window.requestAnimationFrame(tick);
}

function startPlayback(): void {
  if (!runtime) return;
  if (excerpt && runtime.currentSec >= excerpt.end-0.08) seekToTime(excerpt.start,false,true);
  if (runtime.currentSec >= runtime.data.totalSec - 0.05) {
    runtime.currentSec = 0;
  }
  runtime.playing = true;
  runtime.lastFrameMs = performance.now();
  updatePlayButtons();

  if (runtime.hasVideo) {
    const vid = runtime.fullscreenOpen ? getFsVideo() : getPrimaryVideo();
    if (vid && !vid.classList.contains("hidden")) {
      vid.playbackRate = runtime.speed;
      if (Math.abs(vid.currentTime - runtime.currentSec) > 0.25) {
        try {
          vid.currentTime = runtime.currentSec;
        } catch {
          // ignore
        }
      }
      vid.play().catch((err)=>{
        if(vid.isConnected && err.name!=="AbortError"){
          pausePlayback();
          window.zbToast?.("播放失败，请重新加载或导入本地视频。");
        }
      });
    }
  }

  stopRaf();
  rafId = window.requestAnimationFrame(tick);
}

function pausePlayback(): void {
  if (!runtime) return;
  runtime.playing = false;
  stopRaf();
  updatePlayButtons();
  getPrimaryVideo()?.pause();
  getFsVideo()?.pause();
}

function previewLabel(label?:string) {
  const root = getTheaterRoot();
  if (root) root.dataset.compare = label ? "preview" : runtime?.compareMode ?? "localized";
  for (const id of ["zb-trial-label","zb-fs-trial-label"]) {
    const badge = document.getElementById(id);
    if (badge) { badge.textContent = label ?? ""; badge.hidden = !label; }
  }
  for (const id of ["zb-th-mode-localized","zb-th-fs-mode-loc"]) {
    const loc = document.getElementById(id);
    if (!loc) continue;
    loc.textContent = label ? "返回当前稿" : "当前稿";
    loc.setAttribute("aria-pressed",String(!label && runtime?.compareMode === "localized"));
    loc.classList.toggle("is-active",!label && runtime?.compareMode === "localized");
    if (id === "zb-th-fs-mode-loc") loc.className = !label && runtime?.compareMode === "localized"
      ? "px-2.5 py-1 rounded-md font-medium bg-white text-slate-950 cursor-pointer"
      : "px-2.5 py-1 rounded-md font-medium text-white/75 hover:text-white cursor-pointer";
  }
}

function stopPreview() {
  if (!excerpt) return;
  excerpt = null;
  previewLabel();
  const btn = document.getElementById("zb-ad-stop");
  if (btn) btn.hidden = true;
  if (runtime) {
    pausePlayback();
    syncFrame(true);
  }
}
browserWindow.zbStopPreview = stopPreview;

function previewScene(scene:Scene,texts:string[],label:string) {
  if (!runtime) return;
  const cues = runtime.data.cues.filter(cue => scene.cues.some(c => c.id === cue.id));
  if (!cues.length) return;
  const start = cues[0].startSec+0.02, end = cues.at(-1)!.endSec;
  if (start >= end) { window.zbToast("请先修正时间码。"); return; }
  stopPreview();
  pausePlayback();
  window.zbTheaterSetCompare("localized");
  excerpt = {start,end,lines:new Map(cues.map((c,i) => [c.id,texts[i]]))};
  const btn = document.getElementById("zb-ad-stop");
  previewLabel(label);
  if (btn) { btn.hidden = false; btn.textContent = label+"  ×"; }
  seekToTime(start,true,true);
  startPlayback();
}

function seekToTime(sec: number, shouldPause = false, keepPreview = false): void {
  if (!runtime) return;
  if (!keepPreview) stopPreview();
  if (shouldPause && runtime.playing) pausePlayback();
  runtime.currentSec = Math.min(runtime.data.totalSec, Math.max(0, sec));
  if (runtime.hasVideo) {
    for (const vid of [getPrimaryVideo(), getFsVideo()]) {
      if (vid && !vid.classList.contains("hidden")) {
        try {
          vid.currentTime = runtime.currentSec;
        } catch {
          // ignore
        }
      }
    }
  }
  syncFrame(true, false, false);
}

function openEvidenceForCue(cueIdx: number): void {
  if (!runtime) return;
  const cue = runtime.data.cues[cueIdx];
  if (!cue) return;
  runtime.evidenceCueIdx = cueIdx;

  const root = getTheaterRoot();
  if (root) root.dataset.evidenceOpen = "1";

  const idlePanel = document.getElementById("zb-th-idle-panel");
  const card = document.getElementById("zb-th-evidence-card");
  const studio = document.getElementById("zb-studio");
  if (studio) studio.hidden = true;
  if (idlePanel) idlePanel.classList.add("hidden");
  if (card) {
    const markedPos = runtime.data.markedIndices.indexOf(cueIdx);
    card.dataset.level = cue.markerLevel;
    card.innerHTML = renderEvidenceHtml(cue, runtime.data, markedPos) + (studio ?
      `<button type="button" class="zb-th-pill-btn mt-3" onclick="window.zbEditScene?.(${cueIdx})">改编这句与上下文 →</button>` : "");
    card.classList.remove("hidden", "zb-ev-enter");
    void card.offsetWidth;
    card.classList.add("zb-ev-enter");
    if (root?.dataset.compact === "1") {
      card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
}

function closeEvidenceCard(): void {
  if (!runtime) return;
  runtime.evidenceCueIdx = null;
  const root = getTheaterRoot();
  if (root) root.dataset.evidenceOpen = "0";
  document.getElementById("zb-th-evidence-card")?.classList.add("hidden");
  const studio = document.getElementById("zb-studio");
  if (studio) studio.hidden = false;
  document.getElementById("zb-th-idle-panel")?.classList.toggle("hidden",!!studio);
}

function applyTypography(): void {
  if (!runtime) return;
  const readNum = (id: string, fallback: number) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    return el ? Number(el.value) : fallback;
  };
  const s: TheaterStyleState = {
    enSize: readNum("zb-th-ctl-en", runtime.style.enSize),
    zhSize: readNum("zb-th-ctl-zh", runtime.style.zhSize),
    lineHeight: readNum("zb-th-ctl-lh", runtime.style.lineHeight),
    gap: readNum("zb-th-ctl-gap", runtime.style.gap),
    bottom: readNum("zb-th-ctl-bottom", runtime.style.bottom),
    bgPct: readNum("zb-th-ctl-bg", runtime.style.bgPct),
  };
  runtime.style = s;

  const setText = (id: string, val: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setText("zb-th-lbl-en", `${s.enSize}px`);
  setText("zb-th-lbl-zh", `${s.zhSize}px`);
  setText("zb-th-lbl-lh", s.lineHeight.toFixed(2));
  setText("zb-th-lbl-gap", `${s.gap}px`);
  setText("zb-th-lbl-bottom", `${s.bottom}%`);
  setText("zb-th-lbl-bg", `${s.bgPct}%`);

  const bgRgba = `rgba(6, 12, 24, ${(s.bgPct / 100).toFixed(2)})`;
  const subLayer = document.getElementById("zb-th-sub-layer");
  const subMain = document.getElementById("zb-th-sub-main");
  const subZh = document.getElementById("zb-th-sub-zh");
  if (subLayer) {
    subLayer.style.bottom = `${s.bottom}%`;
    subLayer.style.gap = `${s.gap}px`;
  }
  if (subMain) {
    subMain.style.fontSize = `${s.enSize}px`;
    subMain.style.lineHeight = String(s.lineHeight);
    subMain.style.background = bgRgba;
  }
  if (subZh) {
    subZh.style.fontSize = `${s.zhSize}px`;
    subZh.style.lineHeight = String(Math.max(1.05, +(s.lineHeight - 0.04).toFixed(2)));
  }

  // Scale proportionally for fullscreen cinema
  const fsLayer = document.getElementById("zb-th-fs-sub-layer");
  const fsMain = document.getElementById("zb-th-fs-sub-main");
  const fsZh = document.getElementById("zb-th-fs-sub-zh");
  if (fsLayer) {
    fsLayer.style.bottom = `${Math.max(8, s.bottom - 2)}%`;
    fsLayer.style.gap = `${Math.round(s.gap * 1.4)}px`;
  }
  if (fsMain) {
    fsMain.style.fontSize = `${Math.round(s.enSize * 1.6)}px`;
    fsMain.style.lineHeight = String(s.lineHeight);
    fsMain.style.background = bgRgba;
  }
  if (fsZh) {
    fsZh.style.fontSize = `${Math.round(s.zhSize * 1.5)}px`;
    fsZh.style.lineHeight = String(Math.max(1.05, +(s.lineHeight - 0.04).toFixed(2)));
  }
}

function bindTimelineInteractions(root: HTMLElement): void {
  const timeline = root.querySelector<HTMLElement>("#zb-th-timeline");
  const track = root.querySelector<HTMLElement>("#zb-th-track");
  const tooltip = root.querySelector<HTMLElement>("#zb-th-tooltip");
  if (!timeline || !track || !tooltip) return;

  const showTooltipForCue = (cueIdx: number, anchorEl: HTMLElement) => {
    if (!runtime) return;
    const cue = runtime.data.cues[cueIdx];
    if (!cue) return;
    const tlRect = timeline.getBoundingClientRect();
    const elRect = anchorEl.getBoundingClientRect();
    const centerPx = elRect.left - tlRect.left + elRect.width / 2;
    const clampedPx = Math.min(tlRect.width - 96, Math.max(96, centerPx));

    const badgeHtml =
      cue.markerLevel !== "none"
        ? `<span class="zb-th-tt-badge is-${cue.markerLevel}">${escapeHtml(cue.evidence.badge)}</span>`
        : "";
    tooltip.innerHTML = `
      <div class="flex items-center gap-1.5">
        <span class="font-mono font-bold text-sky-300">#${String(cue.index).padStart(2, "0")}</span>
        <span class="text-white/75 truncate">${escapeHtml(cue.speaker)}</span>
        ${badgeHtml}
      </div>
      <div class="mt-0.5 truncate text-white/95">${escapeHtml(cue.zh)}</div>
    `;
    tooltip.style.left = `${clampedPx.toFixed(1)}px`;
    tooltip.classList.remove("hidden");
  };

  const describe = (event:Event) => {
    const target = (event.target as Element).closest<HTMLElement>("[data-cue-idx]");
    if (!target) return;
    const idx = Number(target.dataset.cueIdx);
    if (Number.isFinite(idx)) showTooltipForCue(idx, target);
  };
  timeline.addEventListener("pointerover", describe);
  timeline.addEventListener("focusin", describe);
  timeline.addEventListener("focusout", () => tooltip.classList.add("hidden"));
  timeline.addEventListener("keydown", event => { if (event.key === "Escape") tooltip.classList.add("hidden"); });

  timeline.addEventListener("pointerleave", () => {
    tooltip.classList.add("hidden");
  });

  // Clicking empty track gap scrubs directly to that timestamp
  track.addEventListener("click", (event) => {
    if ((event.target as Element).closest("[data-th-block]")) return;
    if (!runtime) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    seekToTime(ratio * runtime.data.totalSec, false);
  });
}

function bindGlobalKeyboardOnce(): void {
  if (keydownBound) return;
  keydownBound = true;

  document.addEventListener("keydown", (event) => {
    if (!runtime || !getTheaterRoot() || document.querySelector("dialog[open]")) return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot && modalRoot.innerHTML.trim().length > 0) return;

    if (event.key === "Escape") {
      if (excerpt && !runtime.fullscreenOpen) stopPreview();
      else if (!runtime.fullscreenOpen && projecting) toggleProjection();
      if (runtime.fullscreenOpen) {
        event.preventDefault();
        window.zbTheaterCloseFullscreen();
      }
      return;
    }

    if (event.code === "Space" || event.key === " ") {
      // Avoid hijacking spacebar when focus is explicitly on a button/link
      if (target && (target.closest("button, a, summary") || target.getAttribute("role") === "button")) {
        return;
      }
      event.preventDefault();
      window.zbTheaterTogglePlay();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      window.zbTheaterStepCue(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      window.zbTheaterStepCue(1);
    }
  });
}

// ===== Window Action Bindings =====

browserWindow.zbTheaterTogglePlay = () => {
  if (!runtime) return;
  if (runtime.playing) {
    pausePlayback();
    flashTapGlyph(false);
  } else {
    startPlayback();
    flashTapGlyph(true);
  }
};

browserWindow.zbTheaterStepCue = (delta: number) => {
  if (!runtime || !runtime.data.cues.length) return;
  const total = runtime.data.cues.length;
  const base = runtime.activeCueIdx >= 0 ? runtime.activeCueIdx : runtime.lastCueIdx;
  const next = ((base + delta) % total + total) % total;
  const cue = runtime.data.cues[next];
  if (!cue) return;
  seekToTime(cue.startSec + 0.05, false);
  if (runtime.evidenceCueIdx !== null) {
    openEvidenceForCue(next);
  }
};

browserWindow.zbTheaterSetSpeed = (speed: 1 | 2) => {
  if (!runtime) return;
  runtime.speed = speed;
  const b1 = document.getElementById("zb-th-speed-1");
  const b2 = document.getElementById("zb-th-speed-2");
  const fsBtn = document.getElementById("zb-th-fs-speed-btn");
  b1?.classList.toggle("is-active", speed === 1);
  b2?.classList.toggle("is-active", speed === 2);
  if (fsBtn) {
    fsBtn.textContent = `${speed}×`;
  }
  for (const vid of [getPrimaryVideo(), getFsVideo()]) {
    if (vid) vid.playbackRate = speed;
  }
};

browserWindow.zbTheaterToggleSpeed = () => {
  if (!runtime) return;
  window.zbTheaterSetSpeed(runtime.speed === 1 ? 2 : 1);
};

browserWindow.zbTheaterSetCompare = (mode: CompareMode) => {
  if (!runtime) return;
  stopPreview();
  const changed = runtime.compareMode !== mode;
  runtime.compareMode = mode;
  const root = getTheaterRoot();
  if (root) root.dataset.compare = mode;

  const locBtn = document.getElementById("zb-th-mode-localized");
  const litBtn = document.getElementById("zb-th-mode-literal");
  locBtn?.classList.toggle("is-active", mode === "localized");
  litBtn?.classList.toggle("is-active", mode === "literal");
  locBtn?.setAttribute("aria-pressed", String(mode === "localized"));
  litBtn?.setAttribute("aria-pressed", String(mode === "literal"));

  const fsLoc = document.getElementById("zb-th-fs-mode-loc");
  const fsLit = document.getElementById("zb-th-fs-mode-lit");
  if (fsLoc && fsLit) {
    fsLoc.className =
      mode === "localized"
        ? "px-2.5 py-1 rounded-md font-medium bg-white text-slate-950 cursor-pointer"
        : "px-2.5 py-1 rounded-md font-medium text-white/75 hover:text-white cursor-pointer";
    fsLit.className =
      mode === "literal"
        ? "px-2.5 py-1 rounded-md font-medium bg-rose-500 text-white cursor-pointer"
        : "px-2.5 py-1 rounded-md font-medium text-white/75 hover:text-white cursor-pointer";
  }

  updateSubtitles(runtime.activeCueIdx, changed);
};

browserWindow.zbTheaterSetBilingual = (mode: BilingualMode) => {
  if (!runtime) return;
  runtime.bilingual = mode;
  document.getElementById("zb-th-bi-btn")?.classList.toggle("is-active", mode === "bi");
  document.getElementById("zb-th-target-btn")?.classList.toggle("is-active", mode === "target");
  updateSubtitles(runtime.activeCueIdx, false);
};

browserWindow.zbTheaterToggleFourMarket = () => {
  if (!runtime) return;
  runtime.fourMarketOpen = !runtime.fourMarketOpen;
  const root = getTheaterRoot();
  if (root) root.dataset.fourMarket = runtime.fourMarketOpen ? "1" : "0";
  const panel = document.getElementById("zb-th-four-market");
  const btn = document.getElementById("zb-th-btn-four-market");
  panel?.classList.toggle("hidden", !runtime.fourMarketOpen);
  btn?.classList.toggle("is-active", runtime.fourMarketOpen);
  btn?.setAttribute("aria-pressed", String(runtime.fourMarketOpen));
  if (runtime.fourMarketOpen) {
    syncFrame(true, false, false);
  }
};

browserWindow.zbTheaterTogglePlatformUi = () => {
  if (!runtime) return;
  runtime.platformUi = !runtime.platformUi;
  document.getElementById("zb-th-platform-ui")?.classList.toggle("hidden", !runtime.platformUi);
  const btn = document.getElementById("zb-th-btn-platform");
  btn?.classList.toggle("is-active", runtime.platformUi);
  btn?.setAttribute("aria-pressed", String(runtime.platformUi));
};

browserWindow.zbTheaterToggleSafeZone = () => {
  if (!runtime) return;
  runtime.safeZone = !runtime.safeZone;
  document.getElementById("zb-th-safe-zone")?.classList.toggle("hidden", !runtime.safeZone);
  document.getElementById("zb-th-fs-safe-zone")?.classList.toggle("hidden", !runtime.safeZone);
  const subLayer = document.getElementById("zb-th-sub-layer");
  subLayer?.classList.toggle("is-safe-inset", runtime.safeZone);
  const btn = document.getElementById("zb-th-btn-safe");
  btn?.classList.toggle("is-active", runtime.safeZone);
  btn?.setAttribute("aria-pressed", String(runtime.safeZone));

  const bottomCtl = document.getElementById("zb-th-ctl-bottom") as HTMLInputElement | null;
  if (bottomCtl) {
    bottomCtl.value = runtime.safeZone ? "21" : "11";
    applyTypography();
  }
};

browserWindow.zbTheaterToggleStyleDrawer = () => {
  if (!runtime) return;
  runtime.styleDrawerOpen = !runtime.styleDrawerOpen;
  document.getElementById("zb-th-style-drawer")?.classList.toggle("hidden", !runtime.styleDrawerOpen);
  const btn = document.getElementById("zb-th-btn-style");
  btn?.classList.toggle("is-active", runtime.styleDrawerOpen);
  btn?.setAttribute("aria-pressed", String(runtime.styleDrawerOpen));
};

browserWindow.zbTheaterApplyStyle = () => applyTypography();

browserWindow.zbTheaterResetStyle = () => {
  if (!runtime) return;
  const setVal = (id: string, val: string) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.value = val;
  };
  setVal("zb-th-ctl-en", "12.5");
  setVal("zb-th-ctl-zh", "10");
  setVal("zb-th-ctl-lh", "1.24");
  setVal("zb-th-ctl-gap", "3");
  setVal("zb-th-ctl-bottom", runtime.safeZone ? "21" : "11");
  setVal("zb-th-ctl-bg", "42");
  applyTypography();
  window.zbToast?.("已恢复默认字幕排版");
};

browserWindow.zbTheaterOpenCue = (idx: number) => {
  if (!runtime) return;
  const cue = runtime.data.cues[idx];
  if (!cue) return;
  seekToTime(cue.startSec + Math.min(0.05, (cue.endSec - cue.startSec) / 2), true);
  openEvidenceForCue(idx);
  if (cue.markerLevel !== "none") triggerMarkerPulse(idx);
};

browserWindow.zbTheaterCloseEvidence = () => closeEvidenceCard();

browserWindow.zbTheaterStepMarked = (delta: number) => {
  if (!runtime || !runtime.data.markedIndices.length) return;
  const list = runtime.data.markedIndices;
  const curIdx = runtime.evidenceCueIdx ?? runtime.activeCueIdx;
  const curPos = list.indexOf(curIdx);
  let nextPos = 0;
  if (curPos >= 0) {
    nextPos = ((curPos + delta) % list.length + list.length) % list.length;
  } else {
    const found = delta > 0 ? list.findIndex((i) => i > curIdx) : -1;
    nextPos = found >= 0 ? found : delta > 0 ? 0 : list.length - 1;
  }
  window.zbTheaterOpenCue(list[nextPos]);
};

browserWindow.zbTheaterLoadVideo = (input: HTMLInputElement) => {
  if (!runtime) return;
  const file = input.files?.[0];
  if (!file) return;
  const vid = getPrimaryVideo();
  if (!vid) return;

  if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
  videoObjectUrl = URL.createObjectURL(file);
  runtime.hasVideo = true;

  vid.src = videoObjectUrl;
  vid.classList.remove("hidden");
  vid.playbackRate = runtime.speed;
  const lbl = document.getElementById("zb-th-video-lbl");
  if (lbl) lbl.textContent = file.name.slice(0, 10);
  document.getElementById("zb-th-btn-clear-video")?.classList.remove("hidden");

  vid.onloadedmetadata = () => {
    if (!runtime) return;
    // Keep the timeline scale tied to the subtitles so blocks and markers stay where they are.
    seekToTime(0, false);
    startPlayback();
    window.zbToast?.(`已载入本地视频「${file.name}」并同步字幕时间轴`);
  };
  vid.onerror = () => {
    vid.onerror = null;
    window.zbTheaterClearVideo();
    window.zbToast?.("这个视频无法在浏览器里播放，可换成 H.264 编码的 MP4 再试");
  };
};

browserWindow.zbTheaterClearVideo = () => {
  if (!runtime) return;
  pausePlayback();
  runtime.hasVideo = false;
  if (videoObjectUrl) {
    URL.revokeObjectURL(videoObjectUrl);
    videoObjectUrl = null;
  }
  for (const vid of [getPrimaryVideo(), getFsVideo()]) {
    if (!vid) continue;
    vid.pause();
    vid.onloadedmetadata = vid.onerror = null;
    vid.removeAttribute("src");
    vid.load();
    vid.classList.add("hidden");
  }
  const lbl = document.getElementById("zb-th-video-lbl");
  if (lbl) lbl.textContent = "导入视频";
  document.getElementById("zb-th-btn-clear-video")?.classList.add("hidden");
  attachVideo();
  syncFrame(true, false, false);
  window.zbToast?.(runtime.hasVideo?"已切回中式成片":"已切回剧照放映模式");
};

browserWindow.zbTheaterOpenFullscreen = () => {
  if (!runtime) return;
  const modal = document.getElementById("zb-th-fs-modal");
  if (!modal) return;
  runtime.fullscreenOpen = true;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  const fsVid = getFsVideo();
  const mainVid = getPrimaryVideo();
  const src=activeVideoSource();
  if (runtime.hasVideo && src && fsVid) {
    mainVid?.pause();
    fsVid.src = src;
    fsVid.classList.remove("hidden");
    fsVid.playbackRate = runtime.speed;
    try {
      fsVid.currentTime = runtime.currentSec;
    } catch {
      // ignore
    }
    if (runtime.playing) fsVid.play().catch(() => {});
  }
  const fsSpeed = document.getElementById("zb-th-fs-speed-btn");
  if (fsSpeed) {
    fsSpeed.textContent = `${runtime.speed}×`;
  }
  applyTypography();
  syncFrame(true, false, false);
};

browserWindow.zbTheaterCloseFullscreen = () => {
  if (!runtime) return;
  const modal = document.getElementById("zb-th-fs-modal");
  if (!modal) return;
  runtime.fullscreenOpen = false;
  modal.classList.add("hidden");
  document.body.style.overflow = "";

  const fsVid = getFsVideo();
  const mainVid = getPrimaryVideo();
  if (fsVid) {
    fsVid.pause();
    if (runtime.hasVideo && mainVid && !mainVid.classList.contains("hidden")) {
      try {
        mainVid.currentTime = runtime.currentSec;
      } catch {
        // ignore
      }
      if (runtime.playing) mainVid.play().catch(() => {});
    }
  }
};

browserWindow.zbTheaterSetFsRatio = (ratio: "9:16" | "16:9") => {
  if (!runtime) return;
  runtime.fsRatio = ratio;
  const frame = document.getElementById("zb-th-fs-frame");
  const b916 = document.getElementById("zb-th-fs-916");
  const b169 = document.getElementById("zb-th-fs-169");
  if (frame) {
    frame.classList.toggle("is-916", ratio === "9:16");
    frame.classList.toggle("is-169", ratio === "16:9");
  }
  if (b916 && b169) {
    b916.className =
      ratio === "9:16"
        ? "px-2.5 py-1 rounded-md font-medium bg-white text-slate-950 cursor-pointer"
        : "px-2.5 py-1 rounded-md font-medium text-white/75 hover:text-white cursor-pointer";
    b169.className =
      ratio === "16:9"
        ? "px-2.5 py-1 rounded-md font-medium bg-white text-slate-950 cursor-pointer"
        : "px-2.5 py-1 rounded-md font-medium text-white/75 hover:text-white cursor-pointer";
  }
};

// Keep seamless sync with the editable subtitle cards in dramaWorkbench.ts
browserWindow.zbDramaSelectCue = (idx: number) => {
  if (!runtime) return;
  const cue = runtime.data.cues[idx];
  if (!cue) return;
  seekToTime(cue.startSec + 0.05, true);
  if (runtime.evidenceCueIdx !== null) {
    openEvidenceForCue(idx);
  }
};

browserWindow.zbDramaLiveEdit = (idx: number, field: "zh" | "en", val: string) => {
  if (!runtime) return;
  const cue = runtime.data.cues[idx];
  if (!cue) return;
  cue[field] = val;
  if (field === "zh") {
    cue.evidence.zh = val;
  } else {
    cue.evidence.localized = val;
    cue.translations[runtime.data.lang] = val;
    const cplEl = document.getElementById(`cue-cpl-${idx}`);
    const cpsEl = document.getElementById(`cue-cps-${idx}`);
    const cpl = Math.max(...val.split("\n").map((l) => l.trim().length), 0);
    const cps = +(val.replace(/\n/g, " ").length / Math.max(cue.durationSec, 0.4)).toFixed(1);
    const maxCpl = Number(cplEl?.dataset.maxCpl || 64);
    const maxCps = Number(cpsEl?.dataset.maxCps || 22);
    if (cplEl) {
      cplEl.textContent = `· ${cpl} 字符`;
      cplEl.className = `text-[11px] ${cpl <= maxCpl ? "text-muted-foreground" : "text-destructive font-medium"}`;
    }
    if (cpsEl) {
      cpsEl.textContent = `${cps} CPS`;
      cpsEl.className = `text-xs font-medium ${cps <= maxCps ? "text-primary" : "text-destructive"}`;
    }
  }
  if (runtime.activeCueIdx === idx) {
    updateSubtitles(idx, false);
  }
  if (runtime.evidenceCueIdx === idx) {
    openEvidenceForCue(idx);
  }
};

export function stopDramaTheater(): void {
  excerpt = null;
  stopRaf();
  if (runtime?.fullscreenOpen) {
    document.body.style.overflow = "";
  }
  getPrimaryVideo()?.pause();
  getFsVideo()?.pause();
  runtime = null;
}

export function initDramaTheater(view: HTMLElement, sameRoute: boolean): void {
  excerpt = null;
  stopRaf();
  document.body.style.overflow = "";

  const root = view.querySelector<HTMLElement>("#zb-drama-theater");
  if (!root) {
    projecting = false;
    if (videoObjectUrl) {
      URL.revokeObjectURL(videoObjectUrl);
      videoObjectUrl = null;
    }
    runtime = null;
    return;
  }

  const projectButton = root.querySelector<HTMLButtonElement>("#zb-project-toggle");
  setProjection(root,!!projectButton && sameRoute && projecting);
  if (projectButton) projectButton.onclick = toggleProjection;
  const dataScript = root.querySelector<HTMLScriptElement>("#zb-theater-data");
  if (!dataScript?.textContent) {
    runtime = null;
    return;
  }

  let data: TheaterPayload;
  try {
    data = JSON.parse(dataScript.textContent) as TheaterPayload;
  } catch {
    runtime = null;
    return;
  }

  const prev = sameRoute ? runtime : null;
  if (!sameRoute && videoObjectUrl) {
    URL.revokeObjectURL(videoObjectUrl);
    videoObjectUrl = null;
  }

  const firstCue = data.cues[0];
  const defaultSec = firstCue ? firstCue.startSec + 0.05 : 0;

  runtime = {
    data,
    playing: false,
    currentSec: prev ? Math.min(data.totalSec, prev.currentSec) : defaultSec,
    speed: prev?.speed ?? 1,
    compareMode: prev?.compareMode ?? "localized",
    bilingual: prev?.bilingual ?? "bi",
    safeZone: prev?.safeZone ?? false,
    platformUi: prev?.platformUi ?? false,
    fourMarketOpen: prev?.fourMarketOpen ?? false,
    styleDrawerOpen: false,
    fullscreenOpen: false,
    fsRatio: "9:16",
    activeCueIdx: -2,
    lastCueIdx: firstCue ? 0 : -1,
    activeSceneId: null,
    activeSceneSlot: "a",
    fsSceneSlot: "a",
    evidenceCueIdx: prev?.evidenceCueIdx !== null && prev?.evidenceCueIdx !== undefined && prev.evidenceCueIdx < data.cues.length
      ? prev.evidenceCueIdx
      : null,
    hasVideo: false,
    style: prev?.style ?? { enSize: 12.5, zhSize: 10, lineHeight: 1.24, gap: 3, bottom: 11, bgPct: 42 },
    lastFrameMs: performance.now(),
  };

  attachVideo();
  if(data.projectId===GATE){
    getPrimaryVideo()?.addEventListener("seeked",mirrorGateFrame);
    getPrimaryVideo()?.addEventListener("loadeddata",mirrorGateFrame);
  }

  // Restore non-default UI toggles cleanly on same-route HTMX refreshes
  if (runtime.compareMode === "literal") window.zbTheaterSetCompare("literal");
  if (runtime.speed === 2) window.zbTheaterSetSpeed(2);
  if (runtime.bilingual === "target") window.zbTheaterSetBilingual("target");
  if (runtime.platformUi) {
    document.getElementById("zb-th-platform-ui")?.classList.remove("hidden");
    document.getElementById("zb-th-btn-platform")?.classList.add("is-active");
  }
  if (runtime.safeZone) {
    document.getElementById("zb-th-safe-zone")?.classList.remove("hidden");
    document.getElementById("zb-th-sub-layer")?.classList.add("is-safe-inset");
    document.getElementById("zb-th-btn-safe")?.classList.add("is-active");
  }
  if (runtime.fourMarketOpen) {
    document.getElementById("zb-th-four-market")?.classList.remove("hidden");
    document.getElementById("zb-th-btn-four-market")?.classList.add("is-active");
    root.dataset.fourMarket = "1";
  }

  bindTimelineInteractions(root);
  bindGlobalKeyboardOnce();
  applyTypography();
  syncFrame(true, false, false);

  // HTMX restores same-id inline styles at settle. Reapply user settings and the actual playhead.
  view.closest("#main-view")?.addEventListener("htmx:afterSettle", () => {
    if (!root.isConnected || runtime?.data !== data) return;
    if(runtime.hasVideo)getPrimaryVideo()?.classList.remove("hidden");
    applyTypography();
    syncFrame(true);
  },{once:true});
  const studio = root.querySelector<HTMLElement>("#zb-studio");
  if (studio) mountStudio(studio,store.get(data.projectId),{
    current:()=>runtime ? Math.max(0,runtime.activeCueIdx >= 0 ? runtime.activeCueIdx : runtime.lastCueIdx) : 0,
    seek:i=>{if (data.cues[i]) seekToTime(data.cues[i].startSec+0.02,true);},
    preview:previewScene, stop:()=>{pausePlayback(); stopPreview();}, scenes:data.scenes,
  },sameRoute);
  if (runtime.evidenceCueIdx !== null) {
    openEvidenceForCue(runtime.evidenceCueIdx);
  }
}
