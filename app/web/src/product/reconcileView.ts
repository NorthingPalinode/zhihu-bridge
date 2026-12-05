import type { ProjectData } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml as esc } from "../ui/html";
import { getDraftSourcesText, isDraftSource } from "./evidence";
import { KIND_LABEL, applyFixes, reconcileDraft, type ReconcileFinding, type ReconcileResult } from "./reconcile";

const KIND_TONE: Record<ReconcileFinding["kind"], string> = {
  numeric: "zb-tone-danger",
  prohibition: "zb-tone-danger",
  comparative: "zb-tone-warn",
  absolute: "zb-tone-warn",
};
const VISIBLE_ROWS = 4;

/** 评委「一键改字试测」的临时状态：只存在于当前页面，不写入项目 */
const tried = new Map<string, Set<string>>();
const lastDelta = new Map<string, string>();

function officialDocs(project: ProjectData) {
  return project.sources
    .filter((s) => !isDraftSource(s) && (!s.status || s.status === "parsed") && s.content?.trim())
    .map((s) => ({ name: s.name, content: s.content! }));
}

export function reconcileProject(project: ProjectData): { base: ReconcileResult; current: ReconcileResult; applied: Set<string> } | null {
  const draft = getDraftSourcesText(project);
  const docs = officialDocs(project);
  if (!draft.trim() || !docs.length) return null;
  const base = reconcileDraft(draft, docs);
  const applied = tried.get(project.id) ?? new Set<string>();
  const fixes = base.findings.filter((f) => applied.has(f.id));
  const current = fixes.length ? reconcileDraft(applyFixes(draft, fixes), docs) : base;
  return { base, current, applied };
}

function highlight(sentence: string, hit: string): string {
  const at = sentence.indexOf(hit);
  if (at < 0) return esc(sentence);
  return `${esc(sentence.slice(0, at))}<mark class="zb-rc-hit">${esc(hit)}</mark>${esc(sentence.slice(at + hit.length))}`;
}

function shortSource(name?: string): string {
  if (!name) return "";
  return name.replace(/\.(pdf|docx?|md|txt|csv)$/i, "").replace(/_/g, " ").slice(0, 34);
}

function row(projectId: string, f: ReconcileFinding, fixed: boolean): string {
  return `<li class="zb-rc-row ${fixed ? "is-fixed" : ""}" data-finding="${esc(f.id)}">
    <div class="zb-rc-cell">
      <div class="zb-rc-label"><span class="zb-chip ${KIND_TONE[f.kind]}">${KIND_LABEL[f.kind]}</span><span>推广初稿</span></div>
      <p class="zb-rc-draft">${highlight(f.sentence, f.hit)}</p>
    </div>
    <div class="zb-rc-cell">
      <div class="zb-rc-label">${icon("file", "size-3.5")}<span>${f.officialQuote ? "官方原件原文" : "官方依据"}</span></div>
      ${f.officialQuote
        ? `<blockquote class="zb-rc-quote">${esc(f.officialQuote.replace(/^[•·\s]+/, ""))}</blockquote>
           <p class="zb-rc-src" title="${esc(f.officialSource ?? "")}">${esc(shortSource(f.officialSource))}</p>`
        : `<p class="zb-rc-why">原始资料中没有任何依据。</p>`}
      <p class="zb-rc-why">${esc(f.why)}</p>
    </div>
    <div class="zb-rc-cell">
      <div class="zb-rc-label">${icon("check", "size-3.5")}<span>合规改法</span></div>
      <p class="zb-rc-fix">${esc(f.fix)}</p>
      <button type="button" class="zb-rc-try" aria-pressed="${fixed}"
        onclick="window.zbReconcileTry?.('${encodeURIComponent(projectId)}','${esc(f.id)}')">
        ${fixed ? `${icon("refresh", "size-3")}撤回试改` : `${icon("sparkles", "size-3")}按此试改`}
      </button>
    </div>
  </li>`;
}

export function renderReconcileCard(project: ProjectData): string {
  const data = reconcileProject(project);
  if (!data) return "";
  const { base, current, applied } = data;
  if (!base.findings.length) {
    return `<section id="zb-reconcile" class="zb-rc zb-rc-clean">
      ${icon("shield", "size-5")}<div><h2>推广初稿已与官方原件逐句对账</h2>
      <p>${base.sentenceCount} 句全部有依据，未发现数值不符、违背官方警示、绝对化或贬低竞品的说法。</p></div>
    </section>`;
  }
  const counts = (Object.keys(KIND_LABEL) as ReconcileFinding["kind"][])
    .map((k) => [k, base.findings.filter((f) => f.kind === k).length] as const)
    .filter(([, n]) => n);
  const quoted = base.findings.filter((f) => f.officialQuote).length;
  const delta = lastDelta.get(project.id);
  const rows = base.findings.map((f) => row(project.id, f, applied.has(f.id)));
  return `<section id="zb-reconcile" class="zb-rc" aria-labelledby="zb-rc-title">
    <header class="zb-rc-head">
      <div class="min-w-0">
        <p class="zb-rc-kicker">${icon("shield", "size-3.5")}推广初稿 × 官方原件 · 逐句对账</p>
        <h2 id="zb-rc-title">拦下 ${base.findings.length} 处会出事的说法，其中 ${quoted} 处由官方原文直接推翻</h2>
        <div class="zb-rc-counts">${counts.map(([k, n]) => `<span class="zb-chip ${KIND_TONE[k]}">${KIND_LABEL[k]} ${n}</span>`).join("")}</div>
      </div>
      <div class="zb-rc-score" role="img" aria-label="上线风险 ${base.score} 分，按建议修改后 ${base.scoreAfter} 分">
        <div><span class="zb-rc-score-label">上线前风险</span><strong class="is-bad">${current.score}</strong></div>
        ${icon("arrowRight", "size-5 opacity-60")}
        <div><span class="zb-rc-score-label">全部按官方改后</span><strong class="is-good">${base.scoreAfter}</strong></div>
      </div>
    </header>
    <ol class="zb-rc-list">${rows.slice(0, VISIBLE_ROWS).join("")}</ol>
    ${rows.length > VISIBLE_ROWS ? `<details class="zb-rc-more"><summary>展开其余 ${rows.length - VISIBLE_ROWS} 处</summary><ol class="zb-rc-list">${rows.slice(VISIBLE_ROWS).join("")}</ol></details>` : ""}
    <p class="zb-rc-foot">${delta ? `<span class="zb-rc-delta" role="status">${esc(delta)}</span>` : `${icon("sparkles", "size-3.5")}<span>规则判定、零模型调用：同一份资料每次结果一致。点「按此试改」可实时重算风险。</span>`}</p>
  </section>`;
}

/** 切换某一处的试改状态，返回给用户看的变化说明 */
export function toggleReconcileTry(project: ProjectData, findingId: string): string {
  const before = reconcileProject(project);
  if (!before) return "";
  const set = new Set(tried.get(project.id) ?? []);
  const finding = before.base.findings.find((f) => f.id === findingId);
  if (!finding) return "";
  const undo = set.has(findingId);
  if (undo) set.delete(findingId);
  else set.add(findingId);
  tried.set(project.id, set);
  const after = reconcileProject(project)!;
  const msg = `已实时重算 · 风险 ${before.current.score} → ${after.current.score} · ${undo ? "撤回" : "改掉"} 1 处「${KIND_LABEL[finding.kind]}」：${finding.hit.slice(0, 18)}`;
  lastDelta.set(project.id, msg);
  return msg;
}
