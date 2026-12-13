import type { DramaScene, LangKey, ProjectData } from "../../mock/store";
import { escapeHtml as e } from "../../ui/html";
import { parseTimecodeRange } from "../../engine/parser";
import { MODES, MODE_LABELS, cueRange, isPlaceholder, type Mode, type Scene } from "./model";

export type Versions = Record<Mode,string[]>;
export type Pair = [Mode,Mode];
interface Response {
  scene: string;
  versions: {mode:Mode; lines:string[]}[];
  question: string;
  background: string;
  answers: string[];
  choice: Mode | "equal";
  at: string;
}

const localKey = (p:ProjectData) => "zb:read:v1:"+p.id;
export function responses(p: ProjectData): Response[] {
  try {
    const list = JSON.parse(localStorage.getItem(localKey(p)) || "[]");
    return Array.isArray(list) ? list.filter(r => typeof r.scene === "string" && Array.isArray(r.versions) && r.versions.length === 2 && Array.isArray(r.answers)) : [];
  } catch { return []; }
}

export function removeResponses(p: ProjectData, scene: Scene) {
  const key = localKey(p);
  const rest = responses(p).filter(r => r.scene !== scene.signature);
  if (rest.length) localStorage.setItem(key, JSON.stringify(rest));
  else localStorage.removeItem(key);
}

export function compareReady(pair:Pair, versions:Versions) {
  return pair[0] !== pair[1] && pair.every(m => versions[m].every(t => !isPlaceholder(t)))
    && JSON.stringify(versions[pair[0]]) !== JSON.stringify(versions[pair[1]]);
}

export function responseSummary(p:ProjectData, scene:Scene, versions:Versions, pair:Pair) {
  const all = responses(p).filter(r => r.scene === scene.signature);
  const relevant = all.filter(r => r.versions.every(v => pair.includes(v.mode) && JSON.stringify(versions[v.mode]) === JSON.stringify(v.lines)));
  const label = (choice:Response["choice"]) => choice === "equal" ? "无差异" : MODE_LABELS[choice];
  return `<div class="ad-row"><h3>同段盲读</h3><span class="ad-muted">${cueRange(scene.cues)} · 仅存在本机</span></div>
    <p>让读者先用目标语复述，再选哪版更清楚。随机显示 A、B 两版，提交前隐藏方案名、中文原文和编辑意见。</p>
    <div class="ad-row ad-form">${pair.map((selected,i) => `<label>版本 ${i+1}<select data-pair="${i}">${MODES.map(mode => `<option value="${mode}" ${mode === selected ? "selected" : ""}>${MODE_LABELS[mode]}</option>`).join("")}</select></label>`).join("")}
      <button type="button" class="ad-btn main" data-act="read" ${compareReady(pair,versions) ? "" : "disabled"}>开始盲读</button>
    </div>
    ${!compareReady(pair,versions) ? `<p class="ad-warn">请选择两份不同且完整的台词。可回到场景改编补写。</p>` : ""}
    <div class="ad-box"><strong>当前版本 · ${relevant.length} 份反馈</strong>
    ${relevant.length ? `<p>${[...pair,"equal" as const].map(mode => label(mode)+" "+relevant.filter(r => r.choice === mode).length).join("　·　")}</p>
      <div class="ad-stack">${relevant.slice(0,6).map(r => `<details><summary>${e(r.background)} · ${label(r.choice)} · ${e(new Date(r.at).toLocaleString())}</summary>
        <p>${e(r.question)}</p>${r.versions.map((v,i) => `<p><b>${MODE_LABELS[v.mode]}</b>　<bdi>${e(r.answers[i] ?? "")}</bdi></p>`).join("")}</details>`).join("")}</div>` : `<p class="ad-muted">还没有这两份台词的试读记录。建议先邀请一位独立读者。</p>`}
    ${all.length > relevant.length ? `<p class="ad-muted">另有 ${all.length-relevant.length} 份其他版本的记录，未混入本次统计。</p>` : ""}</div>
    <div class="ad-row"><small>同一人可以重复试读。结果只反映这些反馈，不能代表整个市场。</small>
      ${all.length ? `<button class="ad-btn" data-act="responses">导出记录</button><button class="ad-link" data-act="clear-responses">清除此段</button>` : ""}</div>`;
}

// Reader sees no source dialogue, mode names, editorial guidance or recommendation.
const copy = {
  en: ["Scene reading","What happened here? Tell it in your own words.","Next","Which version was easier to understand?","No difference","Submit","How often do you watch videos in English?","Often","Sometimes","Rarely","No names or contact details. Responses stay on this device.","I'm not sure","Close","Your answer"],
  ja: ["シーンの試読","何が起きましたか？ 自分の言葉で説明してください。","次へ","どちらが理解しやすかったですか？","差はない","送信","日本語の動画を見る頻度は？","よく見る","時々","ほとんど見ない","名前や連絡先は不要です。回答はこの端末だけに保存されます。","分かりません","閉じる","回答"],
  es: ["Lectura de escena","¿Qué pasó aquí? Cuéntalo con tus propias palabras.","Siguiente","¿Qué versión fue más fácil de entender?","Sin diferencia","Enviar","¿Con qué frecuencia ves vídeos en español?","A menudo","A veces","Rara vez","No escribas datos personales. Se guarda solo en este dispositivo.","No lo sé","Cerrar","Tu respuesta"],
  ar: ["قراءة المشهد","ماذا حدث هنا؟ صفه بكلماتك.","التالي","أي نسخة كانت أسهل في الفهم؟","لا فرق","إرسال","كم مرة تشاهد مقاطع بالعربية؟","كثيرًا","أحيانًا","نادرًا","لا تكتب معلومات شخصية. تحفظ الإجابات على هذا الجهاز فقط.","لا أعرف","إغلاق","إجابتك"],
} satisfies Record<LangKey,string[]>;

function promptFor(scene:Scene) {
  const first = scene.cues[0].zh;
  if (scene.lang === "en") {
    if (/跪下磕头认错/.test(first) && scene.cues.length > 1) return "Who decides who gets in? What makes you think so?";
    if (/贪图彩礼和股份/.test(first)) return "Why was she forced out? What did the others want?";
    if (/免费看全集/.test(first)) return "What, if anything, can you watch without paying? What is unclear?";
  }
  return copy[scene.lang][1];
}

export function startReading(host: HTMLElement, p:ProjectData, scene:Scene, versions:Versions, pair:Pair, scenes:DramaScene[], done:()=>void) {
  if (!compareReady(pair,versions)) return;
  const t = copy[scene.lang], question = promptFor(scene);
  const order = crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? pair : [...pair].reverse();
  const choices = order.map(mode => ({mode,lines:[...versions[mode]]}));
  const answers:string[] = [];
  const dialog = document.createElement("dialog");
  dialog.className = "ad-dialog ad-reader";
  dialog.lang = scene.lang;
  dialog.dir = scene.lang === "ar" ? "rtl" : "ltr";
  dialog.setAttribute("aria-label",t[0]);
  const image = scenes.find(s => {
    const start = parseTimecodeRange(scene.cues[0].timecode)?.startSec;
    return start !== undefined && start >= s.startSec && start < s.endSec;
  });
  const actors = [...new Set(scene.cues.map(c => c.speaker))];
  const render = () => {
    const index = answers.length;
    const current = choices[index];
    dialog.innerHTML = `<form class="ad-stack ad-form">
      <div class="ad-row between"><h3 tabindex="-1">${t[0]} · ${index+1} / 3</h3><button type="button" class="ad-btn" data-close>${t[12]}</button></div>
      <small>${t[10]}</small>
      ${current ? `<div class="ad-reading">
        ${image && /^\/assets\/|^data:image\//.test(image.src) ? `<img src="${e(image.src)}" alt="">` : ""}
        <div><b>${index ? "B" : "A"}</b>${current.lines.map((line,i) => `<p><small>${actors.indexOf(scene.cues[i].speaker)+1}</small> <bdi>${e(line)}</bdi></p>`).join("")}</div></div>
        <label>${e(question)}<textarea required name="answer" placeholder="${t[13]}" rows="3" maxlength="500"></textarea></label>
        <div class="ad-row between"><button type="button" data-unsure class="ad-link">${t[11]}</button><button class="ad-btn main">${t[2]}</button></div>`
      : `<fieldset><legend>${t[3]}</legend><div class="ad-row">${["A","B",t[4]].map((v,i) => `<label class="ad-radio"><input required type="radio" name="choice" value="${i}">${v}</label>`).join("")}</div></fieldset>
        <label>${t[6]}<select required name="background"><option value="">—</option>${t.slice(7,10).map((v,i) => `<option value="${i}">${v}</option>`).join("")}</select></label>
        <button class="ad-btn main">${t[5]}</button>`}
      <p role="alert"></p></form>`;
    dialog.querySelector("[data-close]")!.addEventListener("click",()=>dialog.close());
    dialog.querySelector("[data-unsure]")?.addEventListener("click",()=>{answers.push(t[11]);render();});
    dialog.querySelector("form")!.onsubmit = event => {
      event.preventDefault();
      const body = new FormData(event.currentTarget as HTMLFormElement);
      if (current) {
        const answer = String(body.get("answer") ?? "").trim();
        if (!answer) return;
        answers.push(answer);
        render();
        return;
      }
      const record: Response = {
        scene:scene.signature, versions:choices, question, answers, choice:choices[Number(body.get("choice"))]?.mode ?? "equal",
        at:new Date().toISOString(), background:["经常观看","有时观看","很少观看"][Number(body.get("background"))],
      };
      try { localStorage.setItem(localKey(p),JSON.stringify([record,...responses(p)])); }
      catch { dialog.querySelector("[role=alert]")!.textContent="保存失败，请检查浏览器储存空间。"; return; }
      dialog.close("saved");
    };
    dialog.querySelector("h3")?.focus();
  };
  dialog.onclose = () => {
    dialog.remove();
    if (dialog.returnValue === "saved") done();
  };
  host.appendChild(dialog);
  render();
  dialog.showModal();
}
