import type { ProjectData } from "../../mock/store";
import { callLlmChat, getBackendCapabilities } from "../../engine/llm";
import { adaptationPrompt, parseAnalysis } from "./analysis";
import { likelyWrongLanguage } from "./delivery";
import { MODES, type Analysis, type Scene } from "./model";

// Keep prompt/response pairs in memory only. They do not go into SQLite, a share draft or the production package.
type Sample = {
  requestedModel:string; reportedModel?:string; startedAt:string; wallMs:number;
  temperature:number; requestedTokens:number; prompt:{system:string; user:string}; raw:string;
};
const samples = new WeakMap<Analysis,Sample>();

export async function generateCandidate(p:ProjectData, input:Scene) {
  const prompt = adaptationPrompt(p,input);
  const requestedModel = getBackendCapabilities().siliconflowModel;
  const startedAt = new Date().toISOString();
  const start = performance.now();
  let reportedModel:string|undefined;
  const temperature = 0.2, requestedTokens = 2600;
  const raw = await callLlmChat(prompt.system,prompt.user,requestedTokens,{
    jsonMode:true,temperature,task:"drama_adapt",onModel:value=>{reportedModel=value;},
  });
  const wallMs = Math.round(performance.now()-start);
  if (!raw) throw new Error("模型没有返回结果，原稿已保留。可重试或手动编辑。");
  const proposal = parseAnalysis(raw,p,input);
  if (MODES.some(m => proposal.variants[m].lines.some(t => likelyWrongLanguage(t,input.lang)))) {
    throw new Error("生成语种与目标语不符，请重试。");
  }
  samples.set(proposal,{requestedModel,reportedModel,startedAt,wallMs,temperature,requestedTokens,prompt,raw});
  return proposal;
}

export function experimentRecord(p:ProjectData,scene:Scene,active:Analysis) {
  const proposal = p.adaptation?.scenes[scene.key]?.proposal;
  if (!proposal || proposal.analysis !== active) return;
  const primary = samples.get(active);
  if (!primary) return;
  const input = JSON.parse(primary.prompt.user);
  // Classify by what was sent, never by the presence of a button or a successful second call.
  const C = input.reviewed.length ? primary : undefined;
  const B = C ? proposal.baseline && samples.get(proposal.baseline) : primary;
  const paired = !!(B && C) && B.prompt.system === C.prompt.system &&
    JSON.stringify({...input,reviewed:[]}) === B.prompt.user;
  const comparable = paired && !!C?.reportedModel && C.reportedModel === B?.reportedModel;
  const note = B && C
    ? "A 与 B 共用无摘录输出，A 仅看原始答复，B 另用工作台复核。C 加入已记录的摘录和判断。"
    : B ? "只有不带摘录和判断的输出，可提供给 A 和 B 分别复核。没有 C 组结果。"
    : "只有带摘录和判断的输出，没有无摘录对照。不能推断摘录对结果的贡献。";
  return {
    note:"内部实验材料。"+note+"须另记人工修改、失败和总耗时。不能从差异推断因果。",
    paired, comparable, order:B && C ? ["C","B"] : [C ? "C" : "B"], B, C,
    sources:C ? scene.reviews.map(({url,author,origin,reviewedAt},i)=>({source:i+1,url,author,origin,reviewedAt})) : [],
    current:scene.cues.map(c=>({index:c.index,timecode:c.timecode,text:c.en})),
  };
}
