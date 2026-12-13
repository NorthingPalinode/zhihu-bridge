import { leadsAt } from "../remake/story";
import type { DramaCue, LangKey, ProjectData } from "../../mock/store";

export const MODES = ["faithful", "local", "remake"] as const;
export type Mode = typeof MODES[number];
export const MODE_LABELS: Record<Mode, string> = { faithful: "保真译制", local: "文化适配", remake: "本土翻拍" };
export const MODE_LIMITS: Record<Mode, string> = {
  faithful: "保留原动作、称谓与人物动机",
  local: "按当地口语调整，不改变剧情事实",
  remake: "允许重新设计冲突和道具，需复核镜头",
};

export type Offer = { kind: "unknown" } | { kind: "all" } | { kind: "paid" } | { kind: "first"; episodes: number };
export interface OfferRecord {
  market: string;
  platform: string;
  source: string;
  owner: string;
  time: string;
}
export interface Source {
  author?: string;
  retrievedAt?: string;
  /** Original search snippet retained for checking a selected excerpt. */
  snippet?: string;
  url: string;
  title: string;
  excerpt?: string;
  origin: "live" | "cache" | "reference" | "manual";
}
export interface Review extends Source {
  reviewedAt?: string;
  verdict: "support" | "against" | "context";
  /** Editor's own interpretation, never presented as a quotation. */
  note: string;
  mode: Mode;
}
export interface Variant {
  lines: string[];
  reason: string;
  shot: string;
  tradeoff: string;
  /** Index into the reviewed references, only allowed with an anchored quote. */
  citation?: { source: number; quote: string };
}
export interface Analysis {
  title: string;
  conflict: string;
  arc: string;
  invariant: string;
  question: string;
  variants: Record<Mode, Variant>;
  origin: "sample" | "rules" | "ai" | "manual";
  related?: number[];
}
export const PICTURE = {
  unknown:"镜头待核对",
  kneel:"画面有下跪，或导演要求保留",
  verbal:"只拍到口头对峙，可弱化动作",
  fixed:"沿用原片，不能补拍",
  flexible:"可按改编方案补拍",
} as const;
export type Picture = keyof typeof PICTURE;

export interface Scene {
  heirDemo: boolean;
  gateDemo?: boolean;
  cues: DramaCue[];
  key: string;
  lang: LangKey;
  /** Fingerprint of source text, speaker, time and publishing context. */
  signature: string;
  offer: Offer;
  reviews: Review[];
  instruction: string;
  picture: Picture;
  shotNote: string;
}
export interface Change {
  id: string;
  index: number;
  original: string;
  previous: string;
  text: string;
  oldNote?: string;
  previousLock?: string;
  previousReview?: boolean;
}
export interface Decision {
  key: string;
  signature: string;
  lang: LangKey;
  mode: Mode;
  title: string;
  origin: Analysis["origin"];
  edited: boolean;
  invariant: string;
  shot: string;
  reason: string;
  tradeoff: string;
  reviews: Review[];
  picture?: Picture;
  shotNote?: string;
  instruction?: string;
  citedReview?: number;
  changes: Change[];
  related: number[];
  at: string;
}
export interface SceneNotes {
  picture?: Picture;
  shotNote?: string;
  instruction?: string;
  reviews?: Review[];
  proposal?: { fingerprint: string; analysis: Analysis; baseline?: Analysis };
  draftSignature?: string;
  drafts?: Partial<Record<Mode, string[]>>;
}
export interface Adaptation {
  offer?: Offer;
  offerRecord?: OfferRecord;
  endCard?: string;
  scenes: Record<string, SceneNotes>;
  history: Decision[];
}
export interface ScanPart {
  truncated?: boolean;
  start: number;
  end: number;
  attempts: number;
  status: "ok" | "partial" | "failed";
}
export interface ScanState {
  key: string;
  parts: ScanPart[];
}

export const cueNo = (i: number) => "#" + String(i).padStart(2,"0");
export const cueRange = (cues: DramaCue[]) => cues.length > 1
  ? cueNo(cues[0].index) + "–" + cueNo(cues.at(-1)!.index)
  : cues.length ? cueNo(cues[0].index) : "";
export function adaptation(p: ProjectData): Adaptation {
  return p.adaptation ??= { scenes: {}, history: [] };
}

export function currentOffer(p: ProjectData): Offer {
  const record = p.adaptation?.offerRecord;
  if (record && (record.market !== p.market || record.platform !== (p.platform ?? "general"))) return {kind:"unknown"};
  return p.adaptation?.offer ?? {kind:"unknown"};
}

export function sceneFor(p: ProjectData, start: number, count: number): Scene {
  const cues = (p.dramaCues ?? []).slice(Math.max(0, start), Math.max(0, start) + Math.min(4, Math.max(1, count)));
  const lang = p.targetLang ?? (p.market === "JP" ? "ja" : p.market === "GCC" ? "ar" : "en");
  const key = JSON.stringify([p.market, lang, p.platform, cues.map(c => [c.id, c.zh, c.speaker])]);
  const notes = p.adaptation?.scenes[key];
  const offer = currentOffer(p);
  const basis = offer.kind !== "unknown" && p.adaptation?.offerRecord?.time;
  const signature = JSON.stringify([key, cues.map(c => c.timecode), cues.some(isOfferCue) ? (basis ? [offer,basis] : offer) : null]);
  return { key, lang, cues, signature, offer, gateDemo: !!p.isDemo && p.id==="heir-gate", heirDemo: !!p.isDemo && p.id === "heir-ep01", reviews: notes?.reviews ?? [], instruction: notes?.instruction ?? "", picture: notes?.picture ?? "unknown", shotNote: notes?.shotNote ?? "" };
}

export function sceneNotes(p: ProjectData, scene: Scene) {
  return adaptation(p).scenes[scene.key] ??= {};
}

export function scriptContext(p: ProjectData, scene: Scene) {
  const cues = p.dramaCues ?? [];
  const offset = cues.findIndex(c => c.id === scene.cues[0]?.id);
  const adjacent = cues.slice(Math.max(0,offset-2),offset+scene.cues.length+2);
  const related = linkedCues(p,scene).slice(0,8).map(r => r.cue);
  return [...new Set([...adjacent, ...related])].map(c => ({ index:c.index, speaker:c.speaker, zh:c.zh.slice(0,220) }));
}

export function confirmedFacts(p:ProjectData) {
  return p.facts.filter(f => f.status === "confirmed").slice(0,10).map(f => f.value.slice(0,180));
}

// Keep only the actual prompt inputs in the cache key, never a copy of the entire episode.
export function fingerprint(p: ProjectData, scene: Scene) {
  const inputs = JSON.stringify([scene.signature, scene.instruction, scene.picture, scene.shotNote, scene.reviews,
    p.tone, p.dramaMaxCps, p.dramaMaxCpl, confirmedFacts(p), scene.cues.map(c => c.en), scriptContext(p,scene)]);
  let a = 2166136261, b = 5381;
  for (let i=0;i<inputs.length;i++) {
    a = Math.imul(a ^ inputs.charCodeAt(i),16777619);
    b = Math.imul(b,33) ^ inputs.charCodeAt(i);
  }
  return [inputs.length,a>>>0,b>>>0].join("-");
}

export function pictureWarning(scene: Scene, mode: Mode, texts: string[]) {
  if (scene.picture === "fixed" && mode === "remake") return "原片不能补拍。请先确认这版没有新增道具或动作。";
  if (scene.picture === "kneel" && !/kneel|knees|土下座|ひざまず|跪|rodillas|arrod[ií]ll|اركع|أركع|ركوع/i.test(texts[0] ?? "")) {
    return "要求保留下跪，这版却没有说出动作。建议对照保真译制。";
  }
  return "";
}

// A short repeated question often depends on the wording of the preceding command.
export function repeatedQuestion(first?:DramaCue, next?:DramaCue) {
  if (!first || !next) return "";
  const fragment = next.zh.trim().match(/^[“「『"‘]?([^，。！？、…\s?;；!]{2,12})[?？]/u)?.[1];
  return fragment && first.zh.includes(fragment) ? fragment : "";
}

export const isOfferCue = (cue: DramaCue) =>
  /免费(?:看|解锁|观看|试|畅|领|播|全集)|全(?:集|剧)免费|前.{1,6}集免费|按集付费|全剧付费|付费解锁|解锁大结局/.test(cue.zh)
  || /片尾引导|投放文案|广告旁白/.test(cue.speaker);
export const offerLabel = (offer: Offer) => offer.kind === "all" ? "全集免费" : offer.kind === "paid" ? "全剧付费"
  : offer.kind === "first" ? `前 ${offer.episodes} 集免费，其余付费` : "收费条件未确认";

export function isPlaceholder(text: string) {
  if (/^\s*[NX]\s*$|(?:\b(?:first|episodes?|episodios?|primeros)\s+[NX]\b|\b[NX]\s+(?:episodes?|episodios?)\b)|第\s*[NX]\s*話|(?:أول|الحلقات)\s*[NX]\b/iu.test(text)) return true;
  return !text.trim() || /\b(?:TODO|TBD|FIXME|XXX)\b/.test(text) || /Localized (?:English|Japanese|Arabic|Spanish) line|Pending AI translation|日本語訳待ち|بانتظار الترجمة|Pendiente de traducci[oó]n|\[(?:N|X|填.+?|\w+_COUNT)\]|\{(?:[A-Z_]+|\d+)\}|1\s*[-–—~至]\s*[nNxX]\b|(?:前|第)\s*[nNxX]\s*集|待(?:翻译|填写|补充)|\{\{.+?\}\}/iu.test(text);
}

export function postUrl(raw?: string) {
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !/(^|\.)zhihu\.com$/i.test(url.hostname)) return "";
    if (url.hostname==="www.zhihu.com" && /^\/tardis\/bd\/ans\/\d+$/.test(url.pathname)) return url.origin+url.pathname;
    if (!/^\/(?:question|p|answer|zvideo)\/\d+(?:\/answer\/\d+)?\/?$/.test(url.pathname)) return "";
    return url.origin + url.pathname;
  } catch { return ""; }
}

export function references(p: ProjectData, scene: Scene): Source[] {
  const hits = new Map<string, Source>();
  const add = (raw?: string, title?: string, excerpt?: string, origin?: Source["origin"]) => {
    const url = postUrl(raw);
    if (!url || !title || hits.get(url)?.excerpt) return;
    hits.set(url, { url, title, excerpt, origin: origin ?? "reference" });
  };
  for (const c of scene.cues) {
    if(scene.gateDemo && c.id==="gate-film-"+c.index)for(const lead of leadsAt(c.index-1))add(lead.url,lead.title);
    for (const ins of p.insights) {
      if (ins.sourceQuote ? c.zh.includes(ins.sourceQuote) : ins.term && c.zh.includes(ins.term)) {
        add(ins.zhihuUrl, ins.zhihuTitle || ins.zhihuCite, ins.zhihuExcerpt,
          ins.zhihuExcerpt && (ins.sourceMode === "live" || ins.sourceMode === "cache") ? ins.sourceMode : "reference");
      }
    }
    for (const f of [...p.culturalFindings, ...p.adLawFindings]) {
      if (f.market === p.market && f.excerpt && c.zh.includes(f.excerpt)) add(f.zhihuUrl, f.zhihuCite, f.zhihuExcerpt, f.zhihuOrigin);
    }
  }
  for (const r of scene.reviews) add(r.url, r.title, r.excerpt, r.origin);
  return [...hits.values()];
}

// Match motifs across distant cues. These are inspection targets, never automatic edits.
const MOTIFS = [
  /跪下|下跪|磕头|道歉|认错/g, /彩礼|聘礼|嫁妆|婚前|婚约|礼金/g, /股份|股权|信托|庄园|签字人|产权/g,
  /协议|合同|契约|签字|签下/g, /父亲|父亲大人|爸爸|家父/g, /免费|付费|解锁/g, /王爷|陛下|娘娘|天子/g,
  /白莲花|绿茶|装无辜/g, /婚礼|结婚|订婚|求婚/g, /辞退|解雇|裁员|开除|离职/g,
];

export function linkedCues(p: ProjectData, scene: Scene, additional: number[] = []) {
  const selected = new Set(scene.cues.map(c => c.id));
  const script = scene.cues.map(c => c.zh).join("\n");
  const topics = MOTIFS.filter(re => script.match(re));
  const anchors = [...new Set([
    ...p.insights.map(i => i.term).filter(t => t.length >= 2 && t.length <= 12 && script.includes(t)),
    ...(script.match(/[A-Za-z0-9]{3,}|[「《“][^」》”]{2,12}[」》”]/g) ?? []),
  ])];
  return (p.dramaCues ?? []).flatMap(c => {
    if (selected.has(c.id)) return [];
    const word = anchors.find(t => c.zh.includes(t)) || topics.flatMap(re => c.zh.match(re) ?? [])[0];
    return word || additional.includes(c.index) ? [{ cue: c, reason: word || "建议联查" }] : [];
  });
}

export function sameScene(p: ProjectData, scene: Scene) {
  const start = p.dramaCues?.findIndex(c => c.id === scene.cues[0]?.id) ?? -1;
  return start >= 0 && sceneFor(p, start, scene.cues.length).signature === scene.signature;
}

// A newer edit supersedes the whole linked decision, including when the text happens to match.
export function latestDecisions(p:ProjectData) {
  const touched = new Set<string>();
  return (p.adaptation?.history ?? []).filter(d => {
    const keys = d.changes.map(c => d.lang+"|"+c.id);
    const available = keys.every(k => !touched.has(k));
    keys.forEach(k => touched.add(k));
    return available;
  });
}

function reversibleScene(p:ProjectData, d:Decision) {
  const start = p.dramaCues?.findIndex(c => c.id === d.changes[0]?.id) ?? -1;
  if (start < 0) return;
  const scene = sceneFor(p,start,d.changes.length);
  if (scene.signature === d.signature && scene.cues.every((c,i) => c.en === d.changes[i].text && c.approvedText?.[scene.lang] === c.en)) return scene;
}

export function lastReversible(p:ProjectData, key?:string) {
  return latestDecisions(p).find(d => (!key || d.key === key) && reversibleScene(p,d));
}

export function matchesContext(d:Decision, scene:Scene) {
  return JSON.stringify(d.reviews) === JSON.stringify(scene.reviews) && (d.picture ?? "unknown") === scene.picture
    && (d.shotNote ?? "") === scene.shotNote && (d.instruction ?? "") === scene.instruction;
}

export function applyChoice(p: ProjectData, scene: Scene, analysis: Analysis, mode: Mode, texts: string[], confirmed: boolean) {
  if (!sameScene(p, scene)) throw new Error("原稿或投放条件已变化，请重新选择片段。");
  if (texts.length !== scene.cues.length || texts.some(isPlaceholder)) throw new Error("请写完整每句译文，去掉占位符。");
  const variant = analysis.variants[mode];
  if ((mode === "remake" || pictureWarning(scene,mode,texts) || scene.reviews.some(r => r.mode === mode && r.verdict === "against")) && !confirmed) {
    throw new Error("请先确认改编权限和反对意见。");
  }
  const changes = scene.cues.map((c, i): Change => ({
    id: c.id, index: c.index, original: c.zh, previous: c.en, text: texts[i].trim(),
    oldNote: c.note, previousLock: c.approvedText?.[scene.lang], previousReview:c.reviewSource?.[scene.lang],
  }));
  const existing = lastReversible(p,scene.key);
  if (existing && existing.key === scene.key && existing.mode === mode && existing.signature === scene.signature
    && changes.every(c => c.previousLock === c.text && c.previous === c.text)
    && matchesContext(existing,scene)
    && existing.shot === variant.shot) throw new Error("这组字幕已确认，无需重复写入。");
  const entry: Decision = {
    key: scene.key, signature: scene.signature, title: analysis.title, mode, lang: scene.lang,
    origin: analysis.origin, edited: changes.some((c,i) => c.text !== variant.lines[i]),
    reason: variant.reason, shot: variant.shot, invariant: analysis.invariant, tradeoff: variant.tradeoff,
    reviews: structuredClone(scene.reviews), citedReview:variant.citation?.source, picture:scene.picture, shotNote:scene.shotNote, instruction:scene.instruction, changes, at: new Date().toISOString(),
    related: linkedCues(p, scene, analysis.related).map(r => r.cue.index),
  };
  const state = adaptation(p);
  state.history.unshift(entry);
  // Bound old snapshots without losing the current shot directions on a long episode.
  if (state.history.length > 40) {
    const retained = new Set(latestDecisions(p));
    state.history = state.history.filter((d,i) => i < 40 || retained.has(d));
  }
  for (const [i, c] of scene.cues.entries()) {
    c.en = changes[i].text;
    (c.translations ??= {})[scene.lang] = c.en;
    (c.approvedText ??= {})[scene.lang] = c.en;
    if (c.reviewSource) delete c.reviewSource[scene.lang];
    c.note = `已确认 · ${MODE_LABELS[mode]}${entry.edited ? " · 手动修改" : ""}`;
  }
  p.zhihuFeedback = undefined;
  const proposal = state.scenes[scene.key]?.proposal;
  if (proposal && proposal.analysis === analysis) proposal.fingerprint = fingerprint(p,scene);
  p.updatedAt = `已改编 ${cueRange(scene.cues)}`;
  return entry;
}

export function undoDecision(p: ProjectData, entry = p.adaptation?.history[0]): Decision {
  const history = adaptation(p).history;
  if (!entry) throw new Error("没有可以撤销的改编。");
  const scene = reversibleScene(p,entry);
  if (!scene || !latestDecisions(p).includes(entry)) {
    throw new Error("片段、语言或投放条件已更改。为保护后续编辑，本次未撤销。");
  }
  for (const [i,c] of scene.cues.entries()) {
    const change = entry.changes[i];
    c.en = change.previous;
    (c.translations ??= {})[entry.lang] = c.en;
    (c.approvedText ??= {})[entry.lang] = change.previousLock;
    if (change.previousReview) (c.reviewSource ??= {})[entry.lang] = true;
    c.note = change.oldNote;
  }
  history.splice(history.indexOf(entry),1);
  p.zhihuFeedback = undefined;
  p.updatedAt = "已撤销上次改编";
  return entry;
}
