import { cutSheet, userTime } from "./cutSheet";
import { analyzeDramaCue, parseTimecodeRange, type DramaExportFormat } from "../../engine/parser";
import { LANG_META, MARKET_META, PLATFORM_META, store, type DramaCue, type LangKey, type ProjectData } from "../../mock/store";
import {
  type Decision, type Offer, MODE_LABELS, cueNo, isOfferCue, isPlaceholder, offerLabel, currentOffer, sceneFor, latestDecisions, matchesContext, PICTURE, pictureWarning, repeatedQuestion,
} from "./model";

export interface Issue {
  index: number;
  severity: "stop" | "check";
  message: string;
}

// These are conservative checks against a brief supplied by an editor, not platform or legal rulings.
export function promiseConflict(raw: string, offer: Offer): string {
  const text = raw.normalize("NFKC").toLowerCase().replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632));
  const free = /\bfree\b|at no (?:cost|charge)|\bgratis\b|sin (?:coste|costo)|gratuit[oa]s?|無料|タダ|免费|免費|مجان/.test(text);
  const paid = /\b(?:pay|paid|purchase|buy|subscribe|payment|fee|subscription)\b|de pago|compr[aá]|pagar|有料|購入|付费|收费|مدفوع|اشتر|شراء|ادفع/.test(text);
  if (!free && !paid) return "";
  if (offer.kind === "unknown") return "先向运营确认收费范围，或改用不含价格承诺的片尾。";
  if (offer.kind === "paid") return free ? "当前全剧付费，不能承诺免费收看。" : "";
  if (offer.kind === "all") return paid && !/no (?:payment|fee|purchase|subscription) (?:is )?required/.test(text)
    ? "已确认全集免费，仍出现收费描述。" : "";
  if (!free && paid) return /(?:whole|entire|all|全話|全集|toda la serie|جميع)/.test(text) ? "前几集免费，不能把整部写成付费。" : "";
  if (/(?:whole|entire) (?:show|series|season)|all (?:episodes|seasons)|(?:toda la serie|todos los episodios)|全集|全話|全編|جميع الحلقات|كل الحلقات/.test(text)) {
    return "仅前 " + offer.episodes + " 集免费，不能承诺全集免费。";
  }
  const range = text.match(/(?:episodes?|episodios?|第|前|الحلقات)\s*(\d{1,4})\s*[-–—~〜～]\s*(\d{1,4})/u);
  if (range && +range[1] !== 1) return "免费范围应从第 1 集开始，请核对起止集数。";
  const match = text.match(/(?:\b1\s*[-–—~]\s*|first\s+|primeros\s+|前\s*|第\s*|حتى الحلقة\s*)(\d{1,4})\b/u)
    ?? text.match(/(?:第|前)(\d{1,4})(?:話|集)/u)
    ?? text.match(/(?:episode|episodio)\s+(1)\b/);
  if (!match) return "请明确写出免费集数，并核对后续解锁条件。";
  if (+match[1] !== offer.episodes) return "字幕写的是 " + match[1] + " 集，目前仅前 " + offer.episodes + " 集免费。";
  if (!paid) return "请说明免费范围以外的集数需要付费。";
  return "";
}

// The promotional card is a separate asset, never a 47th subtitle.
export function gateCard(p:ProjectData){
  if(p.id!=="heir-gate"||!p.isDemo)return;
  const text=p.adaptation?.endCard??"First 3 episodes free. Pay to unlock the rest.";
  const offer=currentOffer(p);
  return {text,offer:offerLabel(offer),conflict:promiseConflict(text,offer)};
}

export function likelyWrongLanguage(raw: string, lang: LangKey) {
  const text = raw.trim();
  if (!text || !/\p{L}/u.test(text)) return false;
  if (lang === "ja") return !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text) && text.length > 10;
  if (lang === "ar") return !/\p{Script=Arabic}/u.test(text) && text.length > 10;
  return /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Arabic}]{3,}/u.test(text);
}

export function decisionIsCurrent(p: ProjectData, d: Decision, latest = latestDecisions(p)) {
  if (!latest.includes(d)) return false;
  const index = p.dramaCues?.findIndex(c => c.id === d.changes[0]?.id) ?? -1;
  if (index < 0) return false;
  const s = sceneFor(p,index,d.changes.length);
  return s.signature === d.signature && matchesContext(d,s) && s.cues.every((c,i) => c.en === d.changes[i].text && c.approvedText?.[s.lang] === c.en);
}

function brokenEcho(prev: DramaCue, c: DramaCue): boolean {
  if (!/下跪|跪下|磕头/.test(prev.zh) || !/^(跪下|下跪|磕头)[?？]/.test(c.zh)) return false;
  const actions = [
    /kneel|knees|土下座|rodillas|اركع|أركع|ركوع/i,
    /guest list|the list|リスト|lista|قائمة|القائمة/i,
    /apolog|謝|disculp|discúlp|اعتذر|أعتذر/i,
  ];
  const question = c.en.split(/[?？؟]/)[0];
  const response = actions.find(re => re.test(question));
  return !!response && !response.test(prev.en);
}

// A changed wording is a prompt to read both lines, never an automatic rewrite.
function weakEcho(prev:DramaCue,c:DramaCue,lang:string) {
  const fragment = repeatedQuestion(prev,c);
  if (!fragment || lang !== "en" || isPlaceholder(prev.en)) return;
  const question = c.en.split("?")[0].toLowerCase().trim();
  if (question.length > 36 || !c.en.includes("?")) return;
  const words = question.match(/[a-z]{3,}/g)?.filter(w=>!/^(the|you|him|her|they|she|why|what|don|our|are|your)$/.test(w));
  if (!words?.length || words.some(w => prev.en.toLowerCase().includes(w))) return;
  return cueNo(prev.index)+" 与反问「"+fragment+"？」的英文关键词不同，请连读确认。";
}

export function inspectDelivery(p: ProjectData, override?: Map<string,string>): Issue[] {
  const issues: Issue[] = [];
  const lang = store.getTargetLang(p);
  const offer = currentOffer(p);
  const script = p.dramaCues ?? [];
  let prev: DramaCue | undefined;
  let end: number | undefined;
  if (!script.length) return [{index:0,severity:"stop",message:"请先导入剧本。"}];
  for (const row of script) {
    const c = override?.has(row.id) ? {...row,en:override.get(row.id)!} : row;
    const add = (message: string, severity: Issue["severity"] = "stop") => issues.push({index:c.index,severity,message});
    const m = analyzeDramaCue(c,end,lang,{maxCpl:p.dramaMaxCpl,maxCps:p.dramaMaxCps});
    const tc = parseTimecodeRange(c.timecode);
    if (!tc || tc.endSec <= tc.startSec || !/^\d{2}:[0-5]\d:[0-5]\d[.,]\d{3}\s*-->\s*\d{2}:[0-5]\d:[0-5]\d[.,]\d{3}$/.test(c.timecode.trim())) add("时间码无效，结束时间必须晚于开始时间。");
    if (m.overlap) add("与上一句时间重叠，请核对时间轴。","check");
    if (m.tooShort) add("在屏时间不足 0.8 秒。","check");
    if (!c.zh.trim() || /\r?\n\s*\r?\n|-->/.test(c.zh)) add("原文为空或含断行标记，双语文件会断句。");
    if (c.reviewSource?.[lang]) add("原文已更改，译文沿用旧稿。请在场景改编核对并锁定。","check");
    if (isPlaceholder(c.en)) add("译文为空或仍含占位符。");
    else {
      if (/\r?\n\s*\r?\n/.test(c.en) || /-->/.test(c.en)) add("译文含空行或时间轴标记，字幕文件会断句。");
      if (likelyWrongLanguage(c.en,lang)) add("文字与当前目标语不符，请核对。","check");
      if (!m.cpsOk || !m.cplOk) add([!m.cpsOk ? m.cps+" 字/秒" : "",!m.cplOk ? "单行 "+m.cpl+" 字" : ""].filter(Boolean).join("、")+"，超过项目预算。","check");
      if (isOfferCue(c) || /(?:episodes?|series|episodios?|話|الحلقات|الحلقة).{0,25}(?:free|gratis|無料|مجان)|(?:free|gratis).{0,20}(?:episodes?|series|episodios?)/i.test(c.en)) {
        const error = promiseConflict(c.en,offer);
        if (error) add(error);
        else if (offer.kind === "unknown" && isOfferCue(c)) add("收费范围未确认，译文未作价格承诺。检查画面中的贴纸与落地页。","check");
      }
      if (prev && brokenEcho(prev,c)) add(cueNo(prev.index)+" 的命令和这句反问没有接上，请联查两句。");
      else if (prev) {
        const echo = weakEcho(prev,c,lang);
        if (echo) add(echo,"check");
      }
      if (/谁才是主人|家族信托管/.test(c.zh) && /\bowns?\b|dueñ[ao]|يملك|所有者/i.test(c.en)) add("原文只说明管理权或谁说了算，请核实是否能写成所有权。","check");
      if (/彩礼/.test(c.zh) && /prenup|inheritance|prenupcial|herencia|婚前契約|遺産|إرث|ميراث/i.test(c.en)) add("彩礼被改成协议或遗产，请核对剧本与授权。","check");
    }
    prev = c;
    end = tc?.endSec;
  }
  const card=gateCard(p);
  if(card?.conflict)issues.push({index:script.at(-1)!.index,severity:"stop",message:"片尾投流卡 · "+card.conflict});
  const latest = latestDecisions(p);
  for (const d of latest) {
    if (d.lang !== lang) continue;
    const row = script.find(c => c.id === d.changes[0].id);
    if (!row) continue;
    if (!decisionIsCurrent(p,d,latest)) {
      issues.push({index:row.index,severity:"check",message:"原稿、依据、镜头或投放条件已变，上次改编需要复核。"});
    } else {
      const scene = sceneFor(p,script.indexOf(row),d.changes.length);
      const mismatch = pictureWarning(scene,d.mode,d.changes.map(c => c.text));
      if (mismatch) issues.push({index:row.index,severity:"check",message:mismatch});
      if (d.mode === "remake") issues.push({index:row.index,severity:"check",message:"翻拍需核对镜头 · "+d.shot});
    }
  }
  return issues.sort((a,b) => Number(b.severity === "stop")-Number(a.severity === "stop") || a.index-b.index);
}

export function downloadSubtitles(p: ProjectData, format: DramaExportFormat, review = false, primary = false) {
  const blocks = inspectDelivery(p).filter(i => i.severity === "stop");
  if (blocks.length && !review) {
    window.zbToast("暂缓交付 · "+cueNo(blocks[0].index)+" "+blocks[0].message+" 可下载审阅稿。");
    return false;
  }
  const out = store.buildDramaExportByFormat(p,format);
  window.zbDownloadText(primary && !review ? p.id+"-primary."+out.ext : `${p.id}-${store.getTargetLang(p)}-${format}${review ? "-审阅稿" : ""}.${out.ext}`,out.content);
  return true;
}

export function handoff(p: ProjectData) {
  const lang = store.getTargetLang(p);
  const latest = latestDecisions(p);
  const decisions = latest.filter(d => d.lang === lang && decisionIsCurrent(p,d,latest));
  const issues = inspectDelivery(p);
  const cuts = cutSheet(p);
  const shots = (p.dramaCues ?? []).map(c => {
    const d = decisions.find(row => row.changes.some(change => change.id === c.id));
    const m = analyzeDramaCue(c,undefined,lang,{maxCpl:p.dramaMaxCpl,maxCps:p.dramaMaxCps});
    const clips = cuts.filter(s => s.cueNumbers.includes(c.index));
    return {
      index:c.index, timecode:c.timecode, speaker:c.speaker, source:c.zh, subtitle:c.en, cps:m.cps,
      durationSec:+(m.endSec-m.startSec).toFixed(3), startSec:m.startSec, endSec:m.endSec,
      scene:clips[0]?.label, clipNumbers:clips.map(s=>s.order), shot:d?.shot, picture:d && PICTURE[d.picture ?? "unknown"], shotNote:d?.shotNote || undefined,
      instruction:d?.instruction || undefined, sourceType:d?.origin, mode:d && MODE_LABELS[d.mode], before:isOfferCue(c) ? undefined : d?.changes.find(r => r.id === c.id)?.previous,
      invariant:d?.invariant, reason:d?.reason, tradeoff:d?.tradeoff, related:d?.related, edited:d?.edited,
      references:d?.reviews.map((r,i) => ({citedByModel:d.citedReview === i+1,url:r.url, title:r.title, verdict:r.verdict, scope:r.note, mode:MODE_LABELS[r.mode], origin:r.origin, reviewedAt:r.reviewedAt, retrievedAt:r.retrievedAt, author:r.author})),
      checks:issues.filter(i => i.index === c.index).map(i => i.message),
    };
  });
  return {
    project:p.name, target:LANG_META[lang].short, market:MARKET_META[p.market].label,
    platform:PLATFORM_META[p.platform ?? "general"].label,
    status:issues.some(i => i.severity === "stop") ? "审阅稿 · 存在交付冲突" : "制作交接 · 需核对镜头",
    endCard:gateCard(p),offer:offerLabel(currentOffer(p)), offerRecord:currentOffer(p).kind === "unknown" ? undefined : p.adaptation?.offerRecord, aspectRatio:"9:16", timeUnit:"seconds",
    totalSec:cuts.at(-1)?.endSec ?? 0, cuts, shots,
  };
}

export function shotListMarkdown(p: ProjectData, pack = handoff(p)) {
  return [
    "# "+pack.project+" · 分镜交接单", "", [pack.target,pack.market,pack.platform,pack.offer,pack.status].join(" · "),
    pack.endCard?"片尾投流卡 · "+pack.endCard.text+" · "+(pack.endCard.conflict||"未发现收费冲突"):"",
    pack.offerRecord ? "投放依据 · "+pack.offerRecord.source+" · 确认人 "+pack.offerRecord.owner+" · "+pack.offerRecord.time : "",
    "9:16 竖屏 · 逐句时长为当前字幕在屏时间。连续镜头可合并拍摄，原时码保留给剪辑。剧照只作场景示意。",
    "先核对人物、服装、视线、场地与道具连续性。生成无字画面，最终在剪辑软件中叠加交付字幕。未确认的镜头由制作方补充。", "",
    "## 剧照切换 · "+pack.cuts.length+" 段 · "+pack.totalSec+" 秒",
    "时间段包含对白间的停顿。素材库画面只作节奏参考，替换视频时以原片为准。跨切点字幕保留整句，不要重复配音。",
    ...pack.cuts.map(c => [
      "第 "+c.order+" 段　"+c.label+"　"+userTime(c.startSec)+" → "+userTime(c.endSec)+"（"+c.durationSec+" 秒）",
      c.image ? "示例参考图　"+c.image : "",
      c.cueNumbers.length ? c.cueNumbers.map(cueNo).join(" ")+"　"+c.speakers.join("、") : "留白 · 无对白",
      c.continuesFromPrevious.length ? "延续上一个镜头的 "+c.continuesFromPrevious.map(cueNo).join("、") : "",
    ].filter(Boolean).join("  \n")),
    "## 按字幕核对 · "+pack.shots.length+" 句",
    ...pack.shots.flatMap(s => [
      "### "+cueNo(s.index)+" "+s.speaker+" · "+s.timecode+" · "+s.durationSec+" 秒",
      s.scene ? "场景 · "+s.scene : "", "原文 · "+s.source, "当前字幕 · "+s.subtitle+"（"+s.cps+" 字/秒）",
      s.mode ? [s.mode+(s.edited ? " · 已手改" : ""), s.before ? "改前 · "+s.before : "", "保留 · "+s.invariant, "原因 · "+s.reason,
        "代价 · "+s.tradeoff, "镜头 · "+s.shot, s.picture ? "拍摄条件 · "+s.picture : "", s.shotNote ? "剪辑批注 · "+s.shotNote : "",
        s.instruction ? "编审要求 · "+s.instruction : "", s.related?.length ? "联查 · "+s.related.map(cueNo).join(" ") : ""].filter(Boolean).join("\n\n") : "",
      ...(s.references ?? []).map(r => "参考 · "+r.mode+" · "+({support:"支持",against:"反对",context:"背景"})[r.verdict]+" · "+r.scope+" "+r.url),
      ...s.checks.map(msg => "待核对 · "+msg), "",
    ].filter(Boolean)),
  ].join("\n\n");
}
