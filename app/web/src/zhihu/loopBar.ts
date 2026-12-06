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

const isPost = (url?: string) => !!url && /zhihu\.com\/(question|p\/|answer|zvideo)|zhuanlan\.zhihu\.com/.test(url) && !/\/search\?/.test(url);

export function zhihuLoopStats(p: ProjectData): ZhihuLoopStats {
  const items: { zhihuUrl?: string }[] = [
    ...p.insights.filter((i) => i.enabled || i.origin === "ai"),
    ...p.culturalFindings,
    ...p.adLawFindings,
  ];
  const urls = new Set(items.map((i) => i.zhihuUrl).filter(isPost));
  return { posts: urls.size, backed: items.filter((i) => isPost(i.zhihuUrl)).length, total: items.length };
}

export function renderZhihuLoopBar(p: ProjectData): string {
  const s = zhihuLoopStats(p);
  const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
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
