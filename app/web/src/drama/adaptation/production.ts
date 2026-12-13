import { store, type ProjectData } from "../../mock/store";
import { buildZipBlob, type ZipEntry } from "../../product/zipPack";
import { escapeHtml as e } from "../../ui/html";
import { handoff, shotListMarkdown, inspectDelivery } from "./delivery";
import { userTime } from "./cutSheet";
import { cueNo } from "./model";

type Handoff = ReturnType<typeof handoff>;

// A printable sheet that works after unzipping on an offline machine.
// All script-derived content is literal text. No JavaScript or remote assets.
function printable(sheet:Handoff) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' file:; style-src 'unsafe-inline';">
  <title>分镜交接 · ${e(sheet.project)}</title><style>
  *{box-sizing:border-box}body{margin:0 auto;background:#eef3fa;color:#102443;font:16px/1.6 system-ui,sans-serif;max-width:1000px;padding:24px;overflow-wrap:anywhere}
  h1,h2,h3,p{margin:0 0 .4em}h1{font-size:clamp(24px,4vw,34px)}h2{font-size:21px}h3{color:#154c94;font-size:14px}
  header{padding:12px 0 20px}small,time{font-size:14px;color:#455979;font-variant-numeric:tabular-nums}
  section{border:1px solid #cbd8ea;border-radius:18px;padding:22px;background:white;margin:0 0 18px;break-inside:avoid}
  .with-frame{display:grid;grid-template-columns:25% 1fr;gap:24px}
  img{width:100%;border-radius:12px;background:#101a2e;max-height:490px;object-fit:contain}
  article{border-top:1px solid #d8e1ef;margin-top:14px;padding-top:12px;break-inside:avoid}
  bdi{display:block;white-space:pre-line;font-size:19px;font-weight:650}
  aside{border-left:3px solid #1d65c8;padding:10px 14px;margin-top:10px;background:#f2f7ff}
  .warn{color:#883900;display:block} @media(max-width:650px){body,section{padding:14px}.with-frame{display:block}img{width:min(100%,240px);display:block;margin:0 auto 16px}}
  @media print{body{padding:0;background:white;font-size:12px}bdi{font-size:15px}section{padding:12px}article{margin-top:8px;padding-top:6px}}
  </style></head><body><header><h3>ZhihuBridge　/　制作交接 · 内部审阅</h3><h1>${e(sheet.project)}</h1>
  <p>${[sheet.market,sheet.target,sheet.platform,sheet.offer].map(e).join(" · ")}　/　9:16 竖屏　/　${sheet.cuts.length} 段画面 · ${sheet.shots.length} 句 · ${sheet.totalSec} 秒</p>
  <small>画面时长包含停顿，字幕以 SRT 时码为准。剧照仅供构图参考。请确认人物、视线、道具和服装连续，先制作无字幕画面，再叠加字幕。勿直接对外发送内部剧本或未获授权的资料。</small></header>
  ${sheet.cuts.map(c=>`<section class="${c.image ? "with-frame":""}">
    ${c.image ? `<img src="${e(c.image)}" alt="第 ${c.order} 段参考剧照">` : ""}
    <div><time>${userTime(c.startSec)} → ${userTime(c.endSec)} · ${c.durationSec} 秒</time><h2>${String(c.order).padStart(2,"0")}　${e(c.label)}</h2>
    ${sheet.shots.filter(s=>c.cueNumbers.includes(s.index)).map(s=>`<article>
      <h3>${cueNo(s.index)}　${e(s.speaker)}　${c.continuesFromPrevious.includes(s.index) ? "延续上段 · 不重复配音" : e(s.mode || "当前稿")}</h3>
      <small>${e(s.timecode)} · ${s.cps} 字/秒</small>
      <p>${e(s.source)}</p><bdi dir="auto">${e(s.subtitle)}</bdi>
      ${s.shot ? `<aside><strong>${e(s.picture || "待核对")}</strong>　${e(s.shot)}
      ${s.shotNote ? `<p>剪辑批注　${e(s.shotNote)}</p>`:""}
      ${s.invariant ? `<p>保留　${e(s.invariant)}</p>`:""}</aside>` : ""}
      ${s.checks.map(m=>`<small class="warn">待核对　${e(m)}</small>`).join("")}
      </article>`).join("") || "<p>留白 · 无对白</p>"}</div></section>`).join("")}
  </body></html>`;
}

export async function productionPackage(p:ProjectData) {
  if (inspectDelivery(p).some(i=>i.severity === "stop")) throw new Error("请先解决交付冲突，或下载审阅稿。");
  const sheet = handoff(p);
  const lang = store.getTargetLang(p);
  const encoder = new TextEncoder();
  const entries:ZipEntry[] = [];
  const add = (name:string,text:string)=>entries.push({name,data:encoder.encode(text)});
  add("storyboard.html", printable(sheet));
  add("shot-list.json", JSON.stringify(sheet,null,2));
  add("shot-list.md", shotListMarkdown(p,sheet));
  add("captions-"+lang+".srt", store.buildDramaExportByFormat(p,"srt-en").content);
  add("captions-"+lang+"-zh.srt", store.buildDramaExportByFormat(p,"srt-bi").content);

  const names = [...new Set(sheet.cuts.flatMap(c=>c.image ? [c.image] : []))];
  const images = await Promise.all(names.map(async name=>{
    try {
      const res = await fetch((p.id==="heir-gate"?"/assets/drama/remake/films/":"/assets/drama/heir-ep01/")+name.slice("stills/".length),
        {mode:"same-origin",redirect:"error",signal:AbortSignal.timeout(8000)});
      if (!res.ok) throw Error();
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (String.fromCharCode(...bytes.slice(8,12)) !== "WEBP" || String.fromCharCode(...bytes.slice(0,4)) !== "RIFF") throw Error();
      return {name,data:bytes};
    } catch {
      throw new Error("示例剧照读取失败，请重试。也可单独下载分镜交接单与字幕。");
    }
  }));
  return buildZipBlob([...entries,...images]);
}
