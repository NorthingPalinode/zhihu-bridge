import { loadDraft } from "../remake/model";
import { publicRecap } from "../remake/review";
import { analyzeDramaCue } from "../../engine/parser";
import { type ProjectData, store, LANG_META } from "../../mock/store";
import { cueNo, MODE_LABELS, latestDecisions, currentOffer, isOfferCue, isPlaceholder, offerLabel } from "./model";
import { decisionIsCurrent, inspectDelivery } from "./delivery";
import { responses } from "./feedback";

/** The public draft is local by default. No project name, lines, author notes or pricing numbers. */
export function editorialRecap(p:ProjectData, includeText=false) {
  if(p.id==="heir-gate"&&!includeText){
    const {draft,stale}=loadDraft(p);
    return publicRecap(draft,stale);
  }
  const cues = p.dramaCues ?? [];
  const lang = store.getTargetLang(p);
  const latest = latestDecisions(p);
  const current = latest.filter(d => d.lang === lang && decisionIsCurrent(p,d,latest));
  const past = p.adaptation?.history.filter(d => d.lang === lang) ?? [];
  const selected = new Set(current.flatMap(d => d.changes.map(c => c.id)));
  const prior = new Set(past.flatMap(d => d.changes.filter(change => change.text === cues.find(r => r.id === change.id)?.en).map(change => change.id)));
  const changed = cues.filter(c => !selected.has(c.id) && !prior.has(c.id) && (c.approvedText?.[lang] || c.complianceTag));
  const metrics = cues.map(c => analyzeDramaCue(c,undefined,lang,{maxCps:p.dramaMaxCps,maxCpl:p.dramaMaxCpl}));
  const over = metrics.filter((m,i) => !isPlaceholder(cues[i].en) && !m.cpsOk).length;
  const incomplete = cues.filter(c => isPlaceholder(c.en)).length;
  const reviews = current.flatMap(d => d.reviews.filter(r => r.mode === d.mode));
  const against = reviews.filter(r => r.verdict === "against");
  const stops = inspectDelivery(p).filter(i => i.severity === "stop");
  const paired = current.some(d => d.changes.length > 1);
  const feedback = responses(p).filter(r => current.some(d => d.signature === r.scene &&
    r.versions.some(v => v.mode === d.mode && v.lines.length === d.changes.length && v.lines.every((t,i) => t === d.changes[i].text))));
  const sample = p.isDemo && p.id === "heir-ep01";
  const problem = paired ? "改掉前一句的动作，下一句反问还接得上吗？"
    : current.some(d => d.changes.some(c => /彩礼/.test(c.original))) ? "为什么把彩礼换成婚前协议，可能改掉整场戏的动机？"
    : cues.some(isOfferCue) ? "字幕读得完，为什么交片前还要核对片尾承诺？" : "短剧出海时，怎样逐句复核改稿？";
  const illustration = sample && paired && current.some(d => d.changes.some(c => c.original.includes("跪下磕头认错")))
    ? "在这个原创示例里，一人以下跪为进门条件，另一人反问。如果删掉命令里的动作，反问却还在重复旧词，观众看到的就是两段接不上的对白。"
    : "只看一个词怎么翻，很难判断人物为什么要这样说。放回同一段里，检查前后的动作、角色动机和阅读时间，才能决定改到哪一步。";
  return [
    problem,
    "这次复核能补充什么",
    illustration,
    "实际做了什么",
    (sample ? "这次使用内置示例和预置字幕。" : "这次使用一份短剧工作稿。")+"目标语为"+LANG_META[lang].short+"，共 "+cues.length+" 句。按当前时码与 "+(p.dramaMaxCps ?? LANG_META[lang].maxCps)+" 字/秒的项目预算，已有译文中 "+over+" 句超速，另有 "+incomplete+" 句待补。",
    ...current.slice(0,6).map(d => {
      const rows = d.changes.map(c => cues.find(row => row.id === c.id)!);
      return [rows.map(c => cueNo(c.index)).join("、")+" 采用"+MODE_LABELS[d.mode]+(d.edited ? "，并手动调整台词" : "")+"。",
        d.mode === "remake" ? "这一步涉及镜头变化，需要剪辑和导演复核。" : "",
        includeText ? rows.map(c => c.zh+" → "+c.en).join("\n")+"\n镜头要求 · "+d.shot+(d.shotNote ? "\n剪辑批注 · "+d.shotNote : "") : "",
        includeText && !d.edited ? "候选理由 · "+d.reason+"\n取舍 · "+d.tradeoff : ""].filter(Boolean).join("\n");
    }),
    ...changed.slice(0,6).map(c => cueNo(c.index)+" 已按当前"+(c.complianceTag ? "排查选择" : "手改稿")+"复核。"+(includeText ? "\n"+c.zh+" → "+c.en : "")),
    !current.length && !changed.length ? (past.length ? "以前的确认已有变化，需以最新工作稿重新复核。" : "暂未确认改编，不把候选稿当作采用结果。") : "",
    cues.some(isOfferCue) ? "涉及片尾承诺时，还要对照发行条件。"+(includeText ? offerLabel(currentOffer(p))+"。" : "资料不足时不补写免费范围。") : "",
    "有哪些不同意见",
    ...current.flatMap(d=>d.reviews.filter(r=>r.mode !== d.mode && r.verdict === "against").map(r=>
      cueNo(d.changes[0].index)+" 的"+MODE_LABELS[r.mode]+"方案未采用。编辑曾记录反对意见。"+(includeText ? r.note+" "+r.url : ""))),
    reviews.length ? "已确认方案附有 "+reviews.length+" 条编辑判断，其中 "+against.length+" 条持反对意见。"+(includeText ? "\n"+reviews.map(r => r.note+" "+r.url).join("\n") : "具体摘录和不同意见保留在工作稿中。")
      : "尚未记录能支持或反对当前方案的原帖摘录。标题只提供检索方向。",
    "试读与分歧",
    feedback.length ? "本机有 "+feedback.length+" 份反馈包含当前锁定的版本。反馈份数不等于独立读者人数，未附读者原话。"
      : "本机暂无与当前锁定稿匹配的试读反馈。",
    !current.length && !changed.length ? "目前没有新决定，建议先核对原问题已有回答和实际改动，再考虑发布。" : "",
    "目前不能推出什么",
    (stops.length ? "还存在 "+stops.length+" 项交付冲突。" : "")+"阅读速度符合预算，只能说明字幕长度与时码相容。没有独立试读和发行数据，无法据此推断当地观众的偏好、留存或平台审核结果。",
  ].filter(Boolean).join("\n\n");
}
