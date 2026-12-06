import htmx from "htmx.org";
import { callLlmChat, hasLiveLlm } from "../engine/llm";
import { analyzeDramaCue, localCondenseEnglish, localTranslateLine, type DramaExportFormat } from "../engine/parser";
import { LANG_META, MARKET_META, PLATFORM_META, store, type ProjectData } from "../mock/store";
import { runWithAiTransition } from "../ui/aiLoader";

declare global {
  interface Window {
    zbAiExtractFacts: (projectId: string) => Promise<void>;
    zbCondenseDramaCue: (projectId: string, cueId: string) => Promise<void>;
    zbTlVizSetMode: (mode: "conflict" | "planA" | "planB") => void;
    zbTlVizToggleAuto: () => void;
    zbExportDrama: (projectId: string, format: DramaExportFormat) => void;
    zbDramaSelectCue: (idx: number) => void;
    zbDramaLiveEdit: (idx: number, field: "zh" | "en", val: string) => void;
    zbDramaLoadVideo: (input: HTMLInputElement) => void;
    zbDramaOnVideoTime: (currentTime: number) => void;
    zbDramaSetDisplay: (mode: "bi" | "en") => void;
    zbDramaToggleSafeZone: () => void;
    zbDramaStepCue: (delta: number) => void;
    zbDramaTogglePlay: () => void;
    zbDramaApplyStyle: () => void;
    zbDramaResetStyle: (safeZoneOn: boolean) => void;
    zbDramaOpenFullscreen: () => void;
    zbDramaCloseFullscreen: () => void;
    zbDramaFsSetRatio: (ratio: "9:16" | "16:9") => void;
  }
}

const showToast = (message: string) => window.zbToast(message);

function reportDevAiError(stage: string, error: unknown): string {
  if (import.meta.env.DEV) console.error(stage, error);
  return "AI 暂时不可用，请稍后重试";
}

const activeFactExtractions = new Set<string>();

window.zbAiExtractFacts = async (projectId: string) => {
  if (activeFactExtractions.has(projectId)) return;
  activeFactExtractions.add(projectId);
  const p = store.list("drama").find((project) => project.id === projectId);
  if (!p) { activeFactExtractions.delete(projectId); return; }

  // Build representative excerpt across all uploaded files / cues (opening, middle, climax)
  let excerpt = "";
  if (p.scenario === "drama" && p.dramaCues && p.dramaCues.length > 0) {
    const cues = p.dramaCues;
    const step = Math.max(1, Math.floor(cues.length / 36));
    const sampled = cues.filter((_, idx) => idx % step === 0 || idx < 10 || idx >= cues.length - 6).slice(0, 42);
    excerpt = sampled.map((c) => `#${c.index} [${c.speaker}] ${c.zh}`).join("\n");
  } else {
    excerpt = p.sources
      .map((s) => `【${s.name}】\n${(s.content || "").slice(0, 1200)}`)
      .join("\n\n");
  }
  excerpt = excerpt.slice(0, 2600).trim();

  if (!excerpt) {
    activeFactExtractions.delete(projectId);
    showToast("当前素材为空，无法提取核心事实");
    return;
  }

  let extractedCount = 0;
  let errorMsg = "";

  try {
    await runWithAiTransition(
      "正在调用 AI Agent 深度提取核心事实与设定…",
      [
        `读取全部 ${p.sources.length} 份真实素材内容`,
        p.scenario === "drama" ? "识别人物关系、主线冲突与称谓设定" : "提炼产品核心参数、卖点与合规事实",
        "生成可逐条矫正的核验清单",
      ],
      async () => {
        try {
          if (!hasLiveLlm()) {
            throw new Error("未配置可用的实时 AI 引擎（请在 AI 引擎设置中配置模型）");
          }
          const sysPrompt =
            p.scenario === "drama"
              ? `你是资深短剧本地化制片统筹。请从用户上传的中文短剧字幕中，精准提取 4 到 6 条「翻译前必须锁定的核心事实与剧情设定」。
  严格要求：
  1. 只返回合法 JSON 数组，格式：[{"label":"简短类别(4-10字)","value":"具体可核验的剧情/人物/设定描述(15-65字)"}]，不要输出任何额外文字或解释。
  2. 类别建议涵盖：主角与人物关系、核心剧情冲突、故事背景与行业设定、固定称谓/口吻规则、关键道具或反转线索。
  3. 严禁出现时间码（如 00:00:03）或编造原文不存在的信息，全部依据给定台词提炼。`
              : `你是资深出海产品文案与合规审核官。请从用户提供的产品资料中提取 4 到 6 条核心可核验事实。
  严格要求：只返回合法 JSON 数组：[{"label":"简短类别(4-10字)","value":"具体参数或事实描述(15-65字)"}]，不要输出额外解释。`;

          const userPrompt = `项目名称：${p.name}\n目标地区：${MARKET_META[p.market].label}\n目标语种：${LANG_META[store.getTargetLang(p)].label}\n素材文件：${p.sources.map((s) => s.name).join("、")}\n\n真实素材节选：\n${excerpt}`;

          const reply = await callLlmChat(sysPrompt, userPrompt, 700);
          if (!reply) throw new Error("AI Agent 返回空内容");

          const cleaned = reply.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
          const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
          if (!jsonMatch) throw new Error(`AI 返回格式不是 JSON 数组：${cleaned.slice(0, 140)}`);

          const parsed = JSON.parse(jsonMatch[0]) as { label?: string; value?: string }[];
          const valid = (Array.isArray(parsed) ? parsed : []).filter(
            (x) =>
              x &&
              typeof x.label === "string" &&
              typeof x.value === "string" &&
              x.label.trim().length >= 2 &&
              x.value.trim().length >= 4 &&
              !x.value.includes("-->")
          ) as { label: string; value: string }[];

          if (valid.length === 0) throw new Error("AI 提取结果为空或未通过校验");

          store.replaceAiExtractedFacts(
            projectId,
            valid.slice(0, 6).map((v) => ({ label: v.label, value: v.value, source: "AI Agent 提取" }))
          );
          extractedCount = Math.min(valid.length, 6);
        } catch (error) {
          errorMsg = reportDevAiError("短剧核心事实提取", error);
          store.setAiFactExtractError(projectId, errorMsg);
        }
      }
    );
  } catch (err) {
    errorMsg = reportDevAiError("Step 01 核心事实提取", err);
    store.setAiFactExtractError(projectId, errorMsg);
  } finally {
    activeFactExtractions.delete(projectId);
  }

  htmx.ajax("get", `/hx/workbench/${projectId}/materials`, { target: "#main-view", swap: "innerHTML show:none" });
  if (errorMsg) {
    showToast(import.meta.env.DEV ? `AI 提取失败（详见开发控制台）：${errorMsg.slice(0, 48)}` : "AI 核心事实提取暂时不可用，请稍后重试或手动添加");
  } else {
    showToast(`AI Agent 已提取 ${extractedCount} 条核心事实（可点击「编辑」直接矫正）`);
  }
};

function buildDramaBatchPrompt(
  p: ProjectData,
  batch: NonNullable<ProjectData["dramaCues"]>,
  prevContext: NonNullable<ProjectData["dramaCues"]>
): { systemPrompt: string; userPrompt: string } {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const verifiedFacts = p.facts
    .filter((f) => f.status === "confirmed")
    .slice(0, 6)
    .map((f) => `- ${f.label}: ${f.value}`)
    .join("\n");
  const characters = store
    .getCharacters(p)
    .map((ch) => `- ${ch.speaker} => Name: "${ch.targetName}", Persona: ${ch.voiceStyle}`)
    .join("\n");
  const glossary = p.insights
    .filter((i) => i.enabled)
    .slice(0, 12)
    .map((i) => `- "${i.term}" => "${i.localized}"`)
    .join("\n");
  const prevLines = prevContext.map((c) => `[Context] ${c.speaker}: ${c.zh} => ${c.en}`).join("\n");
  const lines = batch
    .map((c, i) => {
      const m = analyzeDramaCue(c, undefined, lang);
      return `${i + 1}. [${c.speaker} | ${m.durationSec}s | <= ${m.maxChars} chars] ${c.zh}`;
    })
    .join("\n");

  const platMeta = PLATFORM_META[p.platform ?? "general"];
  const systemPrompt = [
    `You are an elite short-drama subtitle localizer translating Chinese into ${langMeta.englishName} (${langMeta.label}) for ${MARKET_META[p.market].label} on ${platMeta.label}.`,
    `Style & tone: ${p.tone}. Platform rule: ${platMeta.aiStyleHint}`,
    `STRICT RULES:`,
    `1. Output strictly in ${langMeta.englishName} ONLY (never output English if ${langMeta.englishName} is not English).`,
    `2. Keep character names & voice personas consistent with the Character Bible.`,
    `3. Follow the Mandatory Glossary terms accurately.`,
    `4. Keep each line natural and within its character budget (CPS <= ${langMeta.maxCps}).`,
    `5. Return EXACTLY ${batch.length} numbered lines formatted as "1. <translation>" up to "${batch.length}. <translation>". No commentary.`,
  ].join("\n");

  const userPrompt = [
    verifiedFacts ? `Story Facts:\n${verifiedFacts}` : "",
    characters ? `Character Bible:\n${characters}` : "",
    glossary ? `Mandatory Glossary (${langMeta.englishName}):\n${glossary}` : "",
    prevLines ? `Previous Context (do not re-translate):\n${prevLines}` : "",
    `Translate these ${batch.length} lines into ${langMeta.englishName}:\n${lines}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { systemPrompt, userPrompt };
}

function normalizeDigits(s: string): string {
  // Normalize Arabic-Indic (٠-٩), Eastern Arabic-Indic (۰-۹), and Fullwidth (０-９) digits to ASCII 0-9
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[０-９]/g, (d) => String(d.charCodeAt(0) - 0xff10));
}

export async function runDramaAiTranslation(p: ProjectData): Promise<boolean> {
  if (!p.dramaCues || p.dramaCues.length === 0 || !hasLiveLlm()) return false;
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const cues = p.dramaCues;
  const batchSize = 20;

  const batches: { batch: typeof cues; prevContext: typeof cues }[] = [];
  for (let start = 0; start < cues.length; start += batchSize) {
    batches.push({
      batch: cues.slice(start, start + batchSize),
      prevContext: start > 0 ? cues.slice(Math.max(0, start - 2), start) : [],
    });
  }

  let anySuccess = false;
  // Run up to 3 batches in parallel (3x faster for 30-40 cue episodes!)
  const translateBatch = async ({ batch, prevContext }: typeof batches[number]) => {
    try {
      const { systemPrompt, userPrompt } = buildDramaBatchPrompt(p, batch, prevContext);
      const reply = await callLlmChat(systemPrompt, userPrompt, 1200);
      if (!reply) return false;
      const lines = reply
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const mapped = new Map<number, string>();
      lines.forEach((raw, idx) => {
        const norm = normalizeDigits(raw);
        const numMatch = norm.match(/^(\d+)[\.\):：\-]\s*(.+)$/);
        if (numMatch) {
          mapped.set(Number(numMatch[1]) - 1, numMatch[2].replace(/^["'「]|["'」]$/g, "").trim());
        } else if (!mapped.has(idx)) {
          mapped.set(idx, raw.replace(/^\[[^\]]+\]\s*/, "").trim());
        }
      });
      let hit = false;
      batch.forEach((c, i) => {
        const tr = mapped.get(i);
        if (tr && store.getTargetLang(p) === lang && p.dramaCues?.includes(c)) {
          c.en = tr;
          c.note = `已按「${langMeta.short} · ${PLATFORM_META[p.platform ?? "general"].short}」并发精译`;
          hit = true;
        }
      });
      return hit;
    } catch (err) {
      reportDevAiError(`Step 04 短剧字幕翻译 (${langMeta.short})`, err);
      return false;
    }
  };
  for (let start = 0; start < batches.length; start += 3) {
    const results = await Promise.all(batches.slice(start, start + 3).map(translateBatch));
    anySuccess ||= results.some(Boolean);
  }
  if (anySuccess) store.save(p.id);
  return anySuccess;
}

// Live LLM or Local Engine Translation for Short Drama Subtitles (Chunked Batch + Target Language + Glossary)
window.zbAiTranslateDrama = async (projectId: string) => {
  const p = store.list("drama").find((project) => project.id === projectId);
  if (!p?.dramaCues || p.dramaCues.length === 0) return;
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  let usedLive = false;

  await runWithAiTransition(
    `正在按「${langMeta.label}」分批精译全集字幕…`,
    [
      `注入人物一致性表与 ${langMeta.short} 术语库`,
      `按 ${PLATFORM_META[p.platform ?? "general"].short} 风格滑动窗口分批翻译`,
      `校验 ${langMeta.short} 舒适语速（CPS ≤ ${langMeta.maxCps}）`,
    ],
    async () => {
      usedLive = await runDramaAiTranslation(p);
      if (!usedLive && store.getTargetLang(p) === lang) {
        p.dramaCues!.forEach((c) => {
          const m = analyzeDramaCue(c, undefined, lang);
          const draft = localTranslateLine(c.zh, lang);
          c.en = lang === "en" && draft.length > m.maxChars ? localCondenseEnglish(draft, m.maxChars) : draft;
          c.note = `已按本地 ${langMeta.short} 语料规则更新`;
        });
        store.save(projectId);
      }
    }
  );

  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
  showToast(
    usedLive
      ? `AI ${langMeta.short}分批精译完成（共 ${p.dramaCues.length} 条）`
      : `已按本地 ${langMeta.short} 语料更新（可在顶栏「AI 引擎」检查后台接口）`
  );
};

// Single-Cue AI Condense (Trims over-long subtitle to target language relaxed limit)
window.zbCondenseDramaCue = async (projectId: string, cueId: string) => {
  const p = store.get(projectId);
  const cue = p.dramaCues?.find((c) => c.id === cueId);
  if (!cue) return;
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const metrics = analyzeDramaCue(cue, undefined, lang);
  const targetMax = metrics.maxChars;
  let usedLive = false;

  await runWithAiTransition(
    `正在压字精简 #${String(cue.index).padStart(2, "0")} 字幕（${langMeta.short}）…`,
    [`目标上限：≤ ${targetMax} 字符（满足 ${langMeta.short} CPS ≤ ${langMeta.maxCps}）`, "保留角色戏剧冲突与口语张力"],
    async () => {
      if (hasLiveLlm()) {
        try {
          const reply = await callLlmChat(
            `You are a vertical short-drama subtitle editor. Shorten the ${langMeta.englishName} subtitle to STRICTLY <= ${targetMax} characters while keeping maximum dramatic punch in ${langMeta.englishName}. Return ONLY the shortened ${langMeta.englishName} line.`,
            `Speaker: ${cue.speaker}\nOriginal Chinese: ${cue.zh}\nCurrent ${langMeta.englishName} (${cue.en.length} chars): ${cue.en}`,
            120
          );
          const clean = reply?.split("\n")[0]?.replace(/^["'「]|["'」]$/g, "").trim();
          if (clean && clean.length > 2) {
            store.updateDramaCue(projectId, cueId, {
              en: clean,
              note: `已 AI 压字至 ${clean.length} 字符（参考上限 ${targetMax}）`,
            });
            usedLive = true;
            return;
          }
        } catch (err) {
          reportDevAiError("Step 04 单条 AI 压字", err);
        }
      }
      const condensed = lang === "en" ? localCondenseEnglish(cue.en, targetMax) : cue.en.slice(0, targetMax);
      store.updateDramaCue(projectId, cueId, {
        en: condensed,
        note: `已精简至 ${condensed.length} 字符（CPS ≤ ${langMeta.maxCps}）`,
      });
    }
  );

  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
  showToast(usedLive ? "单条字幕 AI 压字完成" : "已精简该条字幕至舒适长度");
};

// Multi-Format Short Drama Export (Bilingual SRT / Pure Target SRT / WebVTT / 9:16 Safe-Zone ASS)
window.zbExportDrama = (projectId: string, format: DramaExportFormat) => {
  const p = store.get(projectId);
  const out = store.buildDramaExportByFormat(p, format);
  window.zbDownloadText(`${p.id}-${format}.${out.ext}`, out.content);
};

// 9:16 + Fullscreen Short Drama Previewer & Live Typography Controller
interface DramaPreviewCue {
  id: string;
  index: number;
  timecode: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  speaker: string;
  zh: string;
  en: string;
  cps: number;
  cpl: number;
  cplOk: boolean;
  cpsOk: boolean;
  maxCps?: number;
  maxCpl?: number;
}

let dramaActiveIdx = 0;
let dramaDisplayMode: "bi" | "en" = "bi";
let dramaSimTimer: number | undefined;
let dramaVideoUrl: string | null = null;

function readDramaPreviewCues(): DramaPreviewCue[] {
  const el = document.getElementById("drama-cues-data");
  if (!el?.textContent) return [];
  try {
    return JSON.parse(el.textContent) as DramaPreviewCue[];
  } catch {
    return [];
  }
}

function renderDramaStageAt(idx: number, seekVideo = false): void {
  const cues = readDramaPreviewCues();
  if (!cues.length) return;
  const clamped = ((idx % cues.length) + cues.length) % cues.length;
  dramaActiveIdx = clamped;
  const c = cues[clamped];

  const counterText = `#${String(c.index).padStart(2, "0")} / ${String(cues.length).padStart(2, "0")}`;
  // Sync compact preview AND fullscreen lightbox simultaneously
  const syncPairs: [string, string][] = [
    ["drama-stage-en", c.en],
    ["drama-fs-en", c.en],
    ["drama-stage-zh", c.zh],
    ["drama-fs-zh", c.zh],
    ["drama-stage-speaker", c.speaker],
    ["drama-fs-speaker", c.speaker],
    ["drama-stage-tc", c.timecode],
    ["drama-fs-tc", c.timecode],
    ["drama-stage-counter", counterText],
    ["drama-fs-counter", counterText],
  ];
  for (const [id, val] of syncPairs) {
    const node = document.getElementById(id);
    if (node) node.textContent = val;
  }

  for (const zhId of ["drama-stage-zh", "drama-fs-zh"]) {
    const z = document.getElementById(zhId);
    if (z) z.style.display = dramaDisplayMode === "bi" ? "block" : "none";
  }

  const maxCps = c.maxCps ?? 22;
  const maxCpl = c.maxCpl ?? 64;
  const curCpl = Math.max(...c.en.split("\n").map((l) => l.trim().length), 0);
  const curCps = +(c.en.replace(/\n/g, " ").length / Math.max(c.durationSec, 0.4)).toFixed(1);
  const cpsEl = document.getElementById("drama-stage-cps");
  if (cpsEl) cpsEl.textContent = `${curCps} CPS · ${curCpl} 字符`;

  const safeStatusEl = document.getElementById("drama-safe-status");
  if (safeStatusEl) {
    const ok = curCps <= maxCps && curCpl <= maxCpl;
    const statusSpan = safeStatusEl.querySelector("span:last-child");
    if (statusSpan) {
      statusSpan.className = `font-medium ${ok ? "text-primary" : "text-destructive"}`;
      statusSpan.textContent = ok
        ? "阅读速率舒适达标"
        : curCpl > maxCpl
          ? `超出建议 ${maxCpl} 字符，可微调字号或压字`
          : `当前 ${curCps} CPS > ${maxCps}，建议压字`;
    }
  }

  document.querySelectorAll<HTMLElement>("[data-cue-index]").forEach((card) => {
    const active = Number(card.dataset.cueIndex) === clamped;
    card.classList.toggle("bg-secondary/20", active);
  });

  if (seekVideo) {
    for (const vidId of ["drama-preview-video", "drama-fs-video"]) {
      const vid = document.getElementById(vidId) as HTMLVideoElement | null;
      if (vid && !vid.classList.contains("hidden") && Number.isFinite(c.startSec)) {
        try {
          vid.currentTime = c.startSec;
        } catch {
          // ignore
        }
      }
    }
  }
}

window.zbDramaApplyStyle = () => {
  const enSize = Number((document.getElementById("ctl-sub-en-size") as HTMLInputElement | null)?.value || 11);
  const zhSize = Number((document.getElementById("ctl-sub-zh-size") as HTMLInputElement | null)?.value || 9.5);
  const lh = Number((document.getElementById("ctl-sub-lh") as HTMLInputElement | null)?.value || 1.22);
  const gap = Number((document.getElementById("ctl-sub-gap") as HTMLInputElement | null)?.value || 2);
  const bottom = Number((document.getElementById("ctl-sub-bottom") as HTMLInputElement | null)?.value || 13);
  const bgPct = Number((document.getElementById("ctl-sub-bg") as HTMLInputElement | null)?.value || 52);

  const setText = (id: string, v: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  setText("lbl-sub-en-size", `${enSize}px`);
  setText("lbl-sub-zh-size", `${zhSize}px`);
  setText("lbl-sub-lh", lh.toFixed(2));
  setText("lbl-sub-gap", `${gap}px`);
  setText("lbl-sub-bottom", `${bottom}%`);
  setText("lbl-sub-bg", `${bgPct}%`);

  const bgRgba = `rgba(0, 0, 0, ${(bgPct / 100).toFixed(2)})`;
  const subOverlay = document.getElementById("drama-sub-overlay");
  const enEl = document.getElementById("drama-stage-en");
  const zhEl = document.getElementById("drama-stage-zh");
  if (subOverlay) {
    subOverlay.style.bottom = `${bottom}%`;
    subOverlay.style.gap = `${gap}px`;
  }
  if (enEl) {
    enEl.style.fontSize = `${enSize}px`;
    enEl.style.lineHeight = String(lh);
    enEl.style.background = bgRgba;
  }
  if (zhEl) {
    zhEl.style.fontSize = `${zhSize}px`;
    zhEl.style.lineHeight = String(Math.max(1.05, +(lh - 0.04).toFixed(2)));
  }

  // Scale proportionally onto fullscreen lightbox (~1.6x)
  const fsOverlay = document.getElementById("drama-fs-sub-overlay");
  const fsEn = document.getElementById("drama-fs-en");
  const fsZh = document.getElementById("drama-fs-zh");
  if (fsOverlay) {
    fsOverlay.style.bottom = `${bottom}%`;
    fsOverlay.style.gap = `${Math.round(gap * 1.4)}px`;
  }
  if (fsEn) {
    fsEn.style.fontSize = `${Math.round(enSize * 1.65)}px`;
    fsEn.style.lineHeight = String(lh);
    fsEn.style.background = bgRgba;
  }
  if (fsZh) {
    fsZh.style.fontSize = `${Math.round(zhSize * 1.5)}px`;
    fsZh.style.lineHeight = String(Math.max(1.05, +(lh - 0.04).toFixed(2)));
  }
};

window.zbDramaResetStyle = (safeZoneOn: boolean) => {
  const setVal = (id: string, v: string) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.value = v;
  };
  setVal("ctl-sub-en-size", "11");
  setVal("ctl-sub-zh-size", "9.5");
  setVal("ctl-sub-lh", "1.22");
  setVal("ctl-sub-gap", "2");
  setVal("ctl-sub-bottom", safeZoneOn ? "21" : "13");
  setVal("ctl-sub-bg", "52");
  window.zbDramaApplyStyle?.();
  showToast("已恢复紧凑影院默认排版");
};

window.zbDramaOpenFullscreen = () => {
  const modal = document.getElementById("drama-fs-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  if (dramaVideoUrl) {
    const fsVid = document.getElementById("drama-fs-video") as HTMLVideoElement | null;
    const fsBg = document.getElementById("drama-fs-bg");
    if (fsVid) {
      fsVid.src = dramaVideoUrl;
      fsVid.classList.remove("hidden");
      fsBg?.classList.add("hidden");
    }
  }
  renderDramaStageAt(dramaActiveIdx, false);
  window.zbDramaApplyStyle?.();
};

window.zbDramaCloseFullscreen = () => {
  const modal = document.getElementById("drama-fs-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  document.body.style.overflow = "";
  const fsVid = document.getElementById("drama-fs-video") as HTMLVideoElement | null;
  fsVid?.pause();
};

window.zbDramaFsSetRatio = (ratio: "9:16" | "16:9") => {
  const frame = document.getElementById("drama-fs-frame");
  const b916 = document.getElementById("drama-fs-ratio-916");
  const b169 = document.getElementById("drama-fs-ratio-169");
  if (!frame) return;
  if (ratio === "16:9") {
    frame.classList.remove("aspect-[9/16]", "h-[74vh]");
    frame.classList.add("aspect-video", "w-[min(92vw,1080px)]");
  } else {
    frame.classList.remove("aspect-video", "w-[min(92vw,1080px)]");
    frame.classList.add("aspect-[9/16]", "h-[74vh]");
  }
  if (b916 && b169) {
    b916.className =
      ratio === "9:16"
        ? "px-2.5 py-1 rounded-sm font-medium bg-white text-black cursor-pointer"
        : "px-2.5 py-1 rounded-sm font-medium text-white/75 hover:text-white cursor-pointer";
    b169.className =
      ratio === "16:9"
        ? "px-2.5 py-1 rounded-sm font-medium bg-white text-black cursor-pointer"
        : "px-2.5 py-1 rounded-sm font-medium text-white/75 hover:text-white cursor-pointer";
  }
};

window.zbDramaSelectCue = (idx: number) => {
  renderDramaStageAt(idx, true);
};

window.zbDramaLiveEdit = (idx: number, field: "zh" | "en", val: string) => {
  const el = document.getElementById("drama-cues-data");
  if (!el?.textContent) return;
  try {
    const cues = JSON.parse(el.textContent) as DramaPreviewCue[];
    if (cues[idx]) {
      cues[idx][field] = val;
      el.textContent = JSON.stringify(cues);
      renderDramaStageAt(idx, false);
    }
  } catch {
    // ignore
  }
};

window.zbDramaLoadVideo = (input: HTMLInputElement) => {
  const file = input.files?.[0];
  if (!file) return;
  const vid = document.getElementById("drama-preview-video") as HTMLVideoElement | null;
  const bg = document.getElementById("drama-storyboard-bg");
  const lbl = document.getElementById("drama-video-label");
  if (!vid) return;
  if (dramaVideoUrl) URL.revokeObjectURL(dramaVideoUrl);
  dramaVideoUrl = URL.createObjectURL(file);
  vid.src = dramaVideoUrl;
  vid.classList.remove("hidden");
  bg?.classList.add("hidden");
  if (lbl) lbl.textContent = file.name.slice(0, 12);
  vid.play().catch(() => {});
  const playBtn = document.getElementById("drama-play-btn");
  if (playBtn) playBtn.textContent = "暂停预览";
  showToast(`已载入本地视频「${file.name}」并同步时间轴字幕`);
};

window.zbDramaOnVideoTime = (currentTime: number) => {
  const cues = readDramaPreviewCues();
  if (!cues.length) return;
  const found = cues.findIndex((c) => currentTime >= c.startSec && currentTime <= c.endSec);
  if (found >= 0 && found !== dramaActiveIdx) {
    renderDramaStageAt(found, false);
  }
};

window.zbDramaSetDisplay = (mode: "bi" | "en") => {
  dramaDisplayMode = mode;
  const biBtn = document.getElementById("drama-mode-bi");
  const enBtn = document.getElementById("drama-mode-en");
  if (biBtn && enBtn) {
    biBtn.className =
      mode === "bi"
        ? "px-2.5 py-1 rounded-sm font-medium bg-card text-foreground shadow-xs cursor-pointer"
        : "px-2.5 py-1 rounded-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer";
    enBtn.className =
      mode === "en"
        ? "px-2.5 py-1 rounded-sm font-medium bg-card text-foreground shadow-xs cursor-pointer"
        : "px-2.5 py-1 rounded-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer";
  }
  renderDramaStageAt(dramaActiveIdx, false);
};

window.zbDramaToggleSafeZone = () => {
  const overlay = document.getElementById("drama-safe-overlay");
  const fsOverlay = document.getElementById("drama-fs-safe-overlay");
  const sub = document.getElementById("drama-sub-overlay");
  const btn = document.getElementById("drama-safe-toggle");
  if (!overlay || !btn) return;
  const next = btn.dataset.active !== "1";
  btn.dataset.active = next ? "1" : "0";
  overlay.classList.toggle("hidden", !next);
  fsOverlay?.classList.toggle("hidden", !next);
  if (sub) {
    sub.classList.toggle("left-3", next);
    sub.classList.toggle("right-[20%]", next);
    sub.classList.toggle("inset-x-3", !next);
  }
  const bottomSlider = document.getElementById("ctl-sub-bottom") as HTMLInputElement | null;
  if (bottomSlider) {
    bottomSlider.value = next ? "21" : "13";
    window.zbDramaApplyStyle?.();
  }
  btn.textContent = next ? "平台禁区参考线：开" : "平台禁区参考线：关";
  btn.setAttribute("data-variant", next ? "secondary" : "outline");
};

window.zbDramaStepCue = (delta: number) => {
  renderDramaStageAt(dramaActiveIdx + delta, true);
};

window.zbDramaTogglePlay = () => {
  const btn = document.getElementById("drama-play-btn");
  const vid = document.getElementById("drama-preview-video") as HTMLVideoElement | null;
  if (vid && !vid.classList.contains("hidden")) {
    if (vid.paused) {
      vid.play().catch(() => {});
      if (btn) btn.textContent = "暂停预览";
    } else {
      vid.pause();
      if (btn) btn.textContent = "继续播放";
    }
    return;
  }

  if (dramaSimTimer) {
    window.clearTimeout(dramaSimTimer);
    dramaSimTimer = undefined;
    if (btn) btn.textContent = "自动试播";
    return;
  }

  if (btn) btn.textContent = "停止试播";
  const stepLoop = () => {
    const cues = readDramaPreviewCues();
    if (!cues.length || !document.getElementById("drama-cues-data")) {
      dramaSimTimer = undefined;
      return;
    }
    const cur = cues[dramaActiveIdx] ?? cues[0];
    renderDramaStageAt(dramaActiveIdx, false);
    const waitMs = Math.max(1200, Math.min(4000, Math.round(cur.durationSec * 1000)));
    dramaSimTimer = window.setTimeout(() => {
      dramaActiveIdx = (dramaActiveIdx + 1) % cues.length;
      stepLoop();
    }, waitMs);
  };
  stepLoop();
};

let tlVizAutoTimer: number | undefined;
const TL_VIZ_ORDER: ("conflict" | "planA" | "planB")[] = ["conflict", "planA", "planB"];

function stopTlVizAuto(): void {
  if (tlVizAutoTimer) {
    window.clearInterval(tlVizAutoTimer);
    tlVizAutoTimer = undefined;
  }
  const btn = document.getElementById("zb-tl-auto-btn");
  if (btn) btn.textContent = "▶ 自动演示";
}

window.zbTlVizSetMode = (mode: "conflict" | "planA" | "planB") => {
  const root = document.getElementById("zb-tl-viz");
  if (!root) return;
  root.dataset.tlMode = mode;

  const isMultiEp = root.dataset.multiEp === "1";
  const sampleA = root.dataset.sampleA || "#01";
  const sampleB = root.dataset.sampleB || "#02";
  const sampleShort = root.dataset.sampleShort || "短轴";

  // Update tab pill styles
  root.querySelectorAll<HTMLButtonElement>("[data-tl-tab]").forEach((btn) => {
    const active = btn.dataset.tlTab === mode;
    btn.className = `rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
      active
        ? mode === "conflict"
          ? "bg-card text-destructive shadow-xs"
          : "bg-card text-primary shadow-xs"
        : "text-muted-foreground hover:text-foreground"
    }`;
  });

  const barA = document.getElementById("zb-tl-bar-a");
  const barB = document.getElementById("zb-tl-bar-b");
  const barBTag = document.getElementById("zb-tl-bar-b-tag");
  const barShort = document.getElementById("zb-tl-bar-short");
  const shortTag = document.getElementById("zb-tl-short-tag");
  const shortDur = document.getElementById("zb-tl-short-dur");
  const shortHint = document.getElementById("zb-tl-short-hint");
  const collisionZone = document.getElementById("zb-tl-collision-zone");
  const safeGap = document.getElementById("zb-tl-safe-gap");
  const safeBadge = document.getElementById("zb-tl-safe-badge");
  const subA = document.getElementById("zb-tl-screen-sub-a");
  const subB = document.getElementById("zb-tl-screen-sub-b");
  const statusEl = document.getElementById("zb-tl-screen-status");
  const screenNote = document.getElementById("zb-tl-screen-note");
  const caption = document.getElementById("zb-tl-caption");

  if (mode === "conflict") {
    if (barA) {
      barA.style.left = "6%";
      barA.style.width = isMultiEp ? "40%" : "48%";
    }
    if (barB) {
      barB.style.left = isMultiEp ? "6%" : "36%";
      barB.style.width = "38%";
      barB.className =
        "zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden";
    }
    if (barBTag) barBTag.className = "font-mono text-[10px] font-bold text-destructive shrink-0";
    if (collisionZone) {
      collisionZone.classList.remove("is-resolved");
      collisionZone.style.opacity = "1";
      collisionZone.style.left = isMultiEp ? "6%" : "36%";
      collisionZone.style.width = isMultiEp ? "38%" : "18%";
    }
    if (safeGap) safeGap.style.opacity = "0";
    if (barShort) {
      barShort.style.left = "80%";
      barShort.style.width = "9%";
      barShort.className =
        "zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden";
    }
    if (shortTag) shortTag.className = "font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0";
    if (shortDur) shortDur.textContent = "0.4s";
    if (shortHint) {
      shortHint.textContent = "极短轴 <0.8s →";
      shortHint.className = "absolute text-[10px] text-amber-600 dark:text-amber-400 font-medium transition-opacity duration-300";
      shortHint.style.left = "56%";
    }
    if (subA) subA.style.transform = "translate(-10px, 8px)";
    if (subB) {
      subB.style.transform = "translate(10px, -6px)";
      subB.style.opacity = "0.95";
    }
    if (statusEl) {
      statusEl.textContent = "⚠ 叠字撞车";
      statusEl.className = "rounded-full bg-destructive/90 px-2 py-0.5 text-[9px] font-semibold text-white";
    }
    if (screenNote) {
      screenNote.textContent = "同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。";
    }
    if (caption) {
      caption.textContent = isMultiEp
        ? "为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。"
        : `为什么会冲突？上一条字幕（${sampleA}）尚未消失，下一条（${sampleB}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`;
    }
  } else if (mode === "planA") {
    if (barA) {
      barA.style.left = "6%";
      barA.style.width = isMultiEp ? "38%" : "29%";
    }
    if (barB) {
      barB.style.left = isMultiEp ? "47%" : "37%";
      barB.style.width = isMultiEp ? "31%" : "38%";
      barB.className =
        "zb-tl-bar absolute h-7 rounded-md border border-emerald-500/60 bg-emerald-500/15 px-2 flex items-center gap-1.5 overflow-hidden";
    }
    if (barBTag) barBTag.className = "font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0";
    if (collisionZone) {
      collisionZone.classList.add("is-resolved");
      collisionZone.style.opacity = "0";
    }
    if (safeGap) {
      safeGap.style.left = isMultiEp ? "40%" : "31%";
      safeGap.style.opacity = "1";
    }
    if (safeBadge) safeBadge.textContent = isMultiEp ? "第 2 集顺延拼接 ✓" : "尾帧裁短 40ms ✓";
    if (barShort) {
      barShort.style.left = "80%";
      barShort.style.width = "9%";
      barShort.className =
        "zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden";
    }
    if (shortTag) shortTag.className = "font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0";
    if (shortDur) shortDur.textContent = "0.4s";
    if (shortHint) {
      shortHint.textContent = "短轴原样保留";
      shortHint.className = "absolute text-[10px] text-muted-foreground font-medium transition-opacity duration-300";
      shortHint.style.left = "58%";
    }
    if (subA) subA.style.transform = "translateY(0px)";
    if (subB) {
      subB.style.transform = "translateY(26px)";
      subB.style.opacity = "0";
    }
    if (statusEl) {
      statusEl.textContent = "✓ 无叠字 · 严守音画";
      statusEl.className = "rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] font-semibold text-white";
    }
    if (screenNote) {
      screenNote.textContent = "任意时刻画面只显示 1 句干净字幕；原音画口型零偏移，但 <0.8s 极短字幕保持原速。";
    }
    if (caption) {
      caption.textContent = isMultiEp
        ? "方案 A（保守拼接）：将归零的后集整体顺延接在前一集尾帧后，彻底消除撞车；不改动任何正常或极短单句时长，最适合严格卡原片音轨的工程。"
        : `方案 A（保守去重叠）：只把 ${sampleA} 的尾帧向左裁短 40ms 让出安全间隙，彻底告别画面叠字，同时不拉长其他短轴，保持原始口型节奏。`;
    }
  } else {
    // planB
    if (barA) {
      barA.style.left = "6%";
      barA.style.width = isMultiEp ? "36%" : "29%";
    }
    if (barB) {
      barB.style.left = isMultiEp ? "44%" : "37%";
      barB.style.width = isMultiEp ? "28%" : "35%";
      barB.className =
        "zb-tl-bar absolute h-7 rounded-md border border-emerald-500/60 bg-emerald-500/15 px-2 flex items-center gap-1.5 overflow-hidden";
    }
    if (barBTag) barBTag.className = "font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0";
    if (collisionZone) {
      collisionZone.classList.add("is-resolved");
      collisionZone.style.opacity = "0";
    }
    if (safeGap) {
      safeGap.style.left = isMultiEp ? "38%" : "31%";
      safeGap.style.opacity = "1";
    }
    if (safeBadge) safeBadge.textContent = "去重叠 + 延展短轴 ✓";
    if (barShort) {
      barShort.style.left = "76%";
      barShort.style.width = "21%";
      barShort.className =
        "zb-tl-bar absolute h-7 rounded-md border border-primary/60 bg-primary/15 px-2 flex items-center gap-1.5 overflow-hidden";
    }
    if (shortTag) shortTag.className = "font-mono text-[9px] font-bold text-primary shrink-0";
    if (shortDur) shortDur.textContent = "1.1s 读得清 ✓";
    if (shortHint) {
      shortHint.textContent = "已拉长至 ≥0.9s";
      shortHint.className = "absolute text-[10px] text-primary font-medium transition-opacity duration-300";
      shortHint.style.left = "52%";
    }
    if (subA) subA.style.transform = "translateY(0px)";
    if (subB) {
      subB.style.transform = "translateY(26px)";
      subB.style.opacity = "0";
    }
    if (statusEl) {
      statusEl.textContent = "✓ 无叠字 + 易读延展";
      statusEl.className = "rounded-full bg-primary px-2 py-0.5 text-[9px] font-semibold text-white";
    }
    if (screenNote) {
      screenNote.textContent = `画面清爽无叠字，且 ${sampleShort} 等一闪而过的极短台词被延长至 ≥0.9s，海外观众读外语不费眼。`;
    }
    if (caption) {
      caption.textContent = `方案 B（去重叠 + 拉长短轴）：先完成方案 A 全部去撞车操作，再利用后方静音空隙把 ${sampleShort} 这类 <0.8s 一闪而过的极短字幕温柔拉长到 ≥0.9s，显著提升竖屏外语阅读体验。`;
    }
  }
};

window.zbTlVizToggleAuto = () => {
  if (tlVizAutoTimer) {
    stopTlVizAuto();
    return;
  }
  const btn = document.getElementById("zb-tl-auto-btn");
  if (btn) btn.textContent = "⏸ 暂停演示";
  let idx = 0;
  window.zbTlVizSetMode("planA");
  idx = 1;
  tlVizAutoTimer = window.setInterval(() => {
    if (!document.getElementById("zb-tl-viz")) {
      stopTlVizAuto();
      return;
    }
    idx = (idx + 1) % TL_VIZ_ORDER.length;
    window.zbTlVizSetMode(TL_VIZ_ORDER[idx]);
  }, 2400);
};


export function syncDramaView(view: HTMLElement, sameRoute: boolean): void {
  stopTlVizAuto();
  if (dramaSimTimer !== undefined) {
    window.clearTimeout(dramaSimTimer);
    dramaSimTimer = undefined;
  }
  const video = view.querySelector<HTMLVideoElement>("#drama-preview-video");
  if (dramaVideoUrl && video && sameRoute) {
    video.src = dramaVideoUrl;
    video.classList.remove("hidden");
    view.querySelector("#drama-storyboard-bg")?.classList.add("hidden");
  } else {
    if (dramaVideoUrl) URL.revokeObjectURL(dramaVideoUrl);
    dramaVideoUrl = null;
    dramaActiveIdx = 0;
    dramaDisplayMode = "bi";
  }
  if (!hasLiveLlm()) return;
  const facts = view.querySelector<HTMLElement>("[data-auto-extract-facts]");
  if (facts?.dataset.autoExtractFacts) void window.zbAiExtractFacts(facts.dataset.autoExtractFacts);
  const subtitles = view.querySelector<HTMLElement>("[data-auto-translate-drama]");
  if (subtitles?.dataset.autoTranslateDrama) void window.zbAiTranslateDrama(subtitles.dataset.autoTranslateDrama);
}

document.addEventListener("keydown", (event) => {
  const fullscreen = document.getElementById("drama-fs-modal");
  if (!fullscreen || fullscreen.classList.contains("hidden")) return;
  if (event.key === "Escape") window.zbDramaCloseFullscreen();
  else if (event.key === "ArrowLeft") window.zbDramaStepCue(-1);
  else if (event.key === "ArrowRight") window.zbDramaStepCue(1);
  else return;
  event.preventDefault();
});
