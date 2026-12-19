import { postUrl, references, sceneFor } from "../drama/adaptation/model";
import { loadDraft, isCurrent } from "../drama/remake/model";
import type { ProjectData } from "../mock/store";

/**
 * 「从知乎来 · 回知乎去」loop strip shown under the step tabs of both workbenches.
 * Counts are computed from the project: Zhihu posts actually cited (search-page links excluded),
 * judgments that carry one, and whether a give-back draft exists.
 */
export interface ZhihuLoopStats {
  posts: number;
  backed: number;
  total: number;
}

const isPost = (url?: string) => Boolean(postUrl(url));

export function zhihuLoopStats(p: ProjectData): ZhihuLoopStats {
  const items: { zhihuUrl?: string }[] = [
    ...p.insights.filter((i) => i.enabled || i.origin === "ai"),
    ...p.culturalFindings,
    ...p.adLawFindings,
  ];
  const urls = new Set(items.map((i) => i.zhihuUrl).filter(isPost));
  return { posts: urls.size, backed: items.filter((i) => isPost(i.zhihuUrl)).length, total: items.length };
}

export function dramaLoopStats(p:ProjectData) {
  const urls = new Set<string>();
  const touched = new Set<string>();
  let reviewed = 0;
  const cues = p.dramaCues ?? [];
  for (let start=0;start<cues.length;start++) {
    const single = sceneFor(p,start,1);
    for (const item of references(p,single)) {
      urls.add(item.url);
      touched.add(cues[start].id);
    }
    if (!p.adaptation) continue;
    for (let count=1;count<=Math.min(4,cues.length-start);count++) {
      const scope = sceneFor(p,start,count);
      for (const r of scope.reviews) {
        if (!postUrl(r.url) || !r.excerpt) continue;
        urls.add(postUrl(r.url));
        reviewed++;
        scope.cues.forEach(c => touched.add(c.id));
      }
    }
  }
  const {draft,stale}=loadDraft(p);
  for(const note of draft.notes){
    const url=postUrl(note.url);
    if(!url||!draft.beats[note.beat]||!note.quote.trim())continue;
    urls.add(url);
    touched.add((draft.snapshot && cues[note.beat]?.id)||"remake-"+note.beat);
    if(!stale&&isCurrent(note,draft))reviewed++;
  }
  for (const check of Object.values(p.zhihuLeadChecks ?? {})) {
    const url = postUrl(check.url);
    if (!url) continue;
    urls.add(url);
    for (const cueIndex of check.cues ?? []) {
      const hit = cues.find((c) => c.index === cueIndex);
      if (hit) touched.add(hit.id);
    }
    reviewed++;
  }
  return {posts:urls.size, lines:touched.size, reviewed};
}

export function renderZhihuLoopBar(p: ProjectData): string {
  const s = zhihuLoopStats(p);
  const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  if (p.scenario === "drama") {
    const stats = dramaLoopStats(p);
    return `<div class="zb-zloop zb-drama-loop" role="group" aria-label="知乎原帖与编辑判断">
      <span class="zb-zloop-mark" aria-hidden="true">知</span>
      <div class="zb-drama-stats">
        <span><b>${stats.posts}</b> 篇原帖线索</span>
        <span>涉及 <b>${stats.lines}</b> 句</span>
        <span>已核对 <b>${stats.reviewed}</b> 条</span>
        <span>标题仅供参考，核对后再采纳</span>
      </div>
      <button type="button" class="zb-zloop-btn" onclick="window.zbZhihuGiveBack?.('${esc(p.id)}')">写复盘</button>
    </div>`;
  }
  return `
    <div class="zb-zloop" role="group" aria-label="知乎闭环">
      <span class="zb-zloop-mark" aria-hidden="true">知</span>
      <ol class="zb-zloop-steps">
        <li><b>从知乎来</b><span>${s.posts ? `引用 ${s.posts} 篇知乎原帖` : "实时检索知乎同行经验"}</span></li>
        <li><b>用在判断里</b><span>${s.backed ? `${s.backed}/${s.total} 处判断附知乎原帖` : "每处判断可一键查知乎同行经验"}</span></li>
        <li><b>回知乎去</b><span>生成复盘回答草稿，由你确认后发布</span></li>
      </ol>
      <button type="button" class="zb-zloop-btn" onclick="window.zbZhihuGiveBack?.('${esc(p.id)}')">写回知乎</button>
    </div>`;
}
