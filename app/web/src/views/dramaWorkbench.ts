import { postUrl } from "../drama/adaptation/model";
import { GATE } from "../drama/remake/project";
import { gateLeads } from "../drama/remake/story";
import { renderRiskScanBar } from "../drama/riskScan";
import { renderDramaTheater } from "../drama/theater";
import { localizeCompliancePreview } from "../engine/complianceI18n";
import { auditDramaFileHealth, IDIOM_PROVERB_CORPUS, planTimelineFixes, PLATFORM_ALGORITHMIC_RULES } from "../engine/knowledgeBase";
import { analyzeDramaCue } from "../engine/parser";
import { CULTURAL_DIMS, LANG_META, MARKET_META, PLATFORM_META, store, type ProjectData, type ReviewTab } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml } from "../ui/html";

function zhihuLinkHref(url: string | undefined, fallbackQuery: string): string {
  const post = postUrl(url);
  if (post) return post;
  return `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(fallbackQuery)}`;
}

function statTile(tone: string, label: string, value: string, note: string): string {
  return `<div class="zb-stat ${tone} min-w-0">
    <div class="text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${label}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${value}</span>
      <span class="text-[11px] font-medium text-[var(--tone-ink)]">${note}</span>
    </div>
  </div>`;
}

function highlightTerm(text: string, term: string): string {
  if (!term) return escapeHtml(text);
  const at = text.indexOf(term);
  if (at < 0) return escapeHtml(text);
  return `${escapeHtml(text.slice(0, at))}<mark class="zb-term-mark">${escapeHtml(term)}</mark>${escapeHtml(text.slice(at + term.length))}`;
}

import { conflictCard } from "../drama/conflict";
import { automaticDramaAnalysis } from "../drama/permissions";

const isRealZhihuPost = (url?:string) => Boolean(postUrl(url));

function renderCharacterStudioCard(p: ProjectData, step: "materials" | "insights"): string {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const characters = store.getCharacters(p);
  const personalityPresets = ["外柔内刚·克制反击", "质朴体面·以柔克刚", "功利体面·父权施压", "捧高踩低·变脸极快", "儒雅稳重·事实定音"];
  const appearancePresets = ["宝蓝一字肩礼服·黑长卷发", "豆沙粉针织开衫·花白短卷发", "炭灰西装·酒红领带·两鬓霜白", "香槟金旗袍·盘发多层珍珠", "藏蓝西装白胸花·圆框眼镜"];
  const enPersonalityPresets = ["直给果决·情绪外放护母", "温和有礼·双关反杀", "阶级优越·言语施压", "美剧势利贵妇·秒切假笑", "沉稳权威·事实镇场"];
  const enAppearancePresets = ["宝蓝礼服·深棕卷发蓝宝石耳坠", "暗藕荷粉开衫·银灰卷发珍珠钉", "黑无尾礼服黑领结·银灰背头", "香槟露肩缎面裙·金发盘发三层珍珠", "黑礼服黑领结·非裔短须院长"];

  return `
    <section class="surface-card rounded-2xl p-4 sm:p-5 space-y-4" data-character-studio>
      <div class="flex flex-wrap items-start justify-between gap-2.5">
        <div class="space-y-0.5 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-sm font-bold text-foreground">② 角色证件照与中英双版设定卡</h2>
            <span class="zb-chip zb-tone-info">已建档 <span class="zb-num">${characters.length}</span> 位角色</span>
            <span class="zb-chip zb-tone-ok">中英设定可分别编辑</span>
          </div>
          <p class="text-[11px] text-muted-foreground">支持分别维护中文原版与英文翻拍版的人物定位、性格张力、造型与口吻（英文版设定均以中文标注）；点击证件照或卡片内页签即可切换。</p>
        </div>
        <button
          type="button"
          hx-post="/hx/workbench/${p.id}/characters/generate?step=${step}"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
          class="btn shrink-0 whitespace-nowrap"
          data-variant="outline"
          data-size="xs"
        >${icon("sparkles", "size-3")}<span>从剧本补全角色档</span></button>
      </div>

      <div class="grid gap-3.5 @2xl:grid-cols-2">
        ${characters
          .map((ch, idx) => {
            const fid = `char-card-${step}-${idx}`;
            const tone = ch.avatarTone || "#056DE8";
            const idCode = `CAST-${String(idx + 1).padStart(2, "0")}`;
            const hasDual = Boolean(ch.avatarUrlUs || ch.enRoleIdentity || ch.enAppearance || ch.enPersonality);
            const switchFn = `var f=this.closest('form');if(!f)return;var m=this.dataset.charVer;f.dataset.charMode=m;f.querySelectorAll('[data-char-pane]').forEach(function(el){el.classList.toggle('hidden',el.dataset.charPane!==m)});f.querySelectorAll('[data-char-ver]').forEach(function(b){var on=b.dataset.charVer===m;b.setAttribute('aria-pressed',String(on));if(b.classList.contains('zb-char-tab')){b.classList.toggle('bg-primary',on);b.classList.toggle('text-primary-foreground',on);b.classList.toggle('text-muted-foreground',!on);}if(b.classList.contains('zb-char-photo')){b.classList.toggle('ring-2',on);b.classList.toggle('ring-primary',on);b.classList.toggle('opacity-75',!on);}});`;
            const portrait = ch.avatarUrl
              ? `<div class="flex shrink-0 items-center gap-1.5">
                  <button type="button" data-char-ver="cn" aria-pressed="true" onclick="${switchFn}" title="点击查看/编辑中文原版设定" class="zb-char-photo relative h-[5.5rem] w-[4.15rem] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border/90 bg-muted p-0 shadow-xs ring-2 ring-primary transition-all">
                    <img src="${escapeHtml(ch.avatarUrl)}" alt="${escapeHtml(ch.speaker)} 中文版证件照" loading="lazy" class="h-full w-full object-cover object-top" />
                    <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-1 py-0.5 text-center font-mono text-[9px] font-semibold tracking-wider text-white/95">中文 · ${idCode.slice(-2)}</span>
                  </button>
                  ${
                    ch.avatarUrlUs
                      ? `<button type="button" data-char-ver="en" aria-pressed="false" onclick="${switchFn}" title="点击查看/编辑英文翻拍版设定" class="zb-char-photo relative h-[5.5rem] w-[4.15rem] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border/90 bg-muted p-0 opacity-75 shadow-xs transition-all hover:opacity-100">
                          <img src="${escapeHtml(ch.avatarUrlUs)}" alt="${escapeHtml(ch.targetName)} 英文版证件照" loading="lazy" class="h-full w-full object-cover object-top" />
                          <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-1 py-0.5 text-center font-mono text-[9px] font-semibold tracking-wider text-white/95">英文 · ${idCode.slice(-2)}</span>
                        </button>`
                      : ""
                  }
                </div>`
              : `<div aria-hidden="true" class="relative flex h-[5.5rem] w-[4.15rem] shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-border/80 text-white shadow-xs" style="background:linear-gradient(160deg,${escapeHtml(tone)},color-mix(in srgb,${escapeHtml(tone)} 62%,#091529))">
                  <span class="text-xl font-extrabold leading-none">${escapeHtml(ch.speaker.slice(0, 1))}</span>
                  <span class="mt-1.5 font-mono text-[9px] tracking-wider text-white/80">${idCode}</span>
                </div>`;
            return `
            <form
              id="${fid}"
              data-char-mode="cn"
              hx-post="/hx/workbench/${p.id}/characters/save?step=${step}"
              hx-target="#main-view"
              hx-swap="innerHTML show:none"
              class="rounded-xl border border-border bg-card/85 p-3.5 space-y-2.5 text-xs transition-colors hover:border-primary/40"
            >
              <input type="hidden" name="speaker" value="${escapeHtml(ch.speaker)}" />
              <div class="flex items-start justify-between gap-2.5">
                <div class="flex items-start gap-3 min-w-0">
                  ${portrait}
                  <div class="min-w-0 space-y-1 pt-0.5">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-sm font-bold text-foreground">${escapeHtml(ch.speaker)}</span>
                      <span class="zb-chip zb-tone-neutral font-mono text-[10px]">${escapeHtml(ch.targetName)}</span>
                      <span class="text-[10px] text-muted-foreground">${ch.lineCount ? `${ch.lineCount} 句台词` : "自定义角色"}</span>
                    </div>
                    <p class="text-[11px] leading-snug text-foreground/85"><span class="font-semibold text-primary">中版：</span>${escapeHtml(ch.roleIdentity || "核心剧情角色")}</p>
                    ${
                      hasDual
                        ? `<p class="text-[11px] leading-snug text-muted-foreground line-clamp-2" title="${escapeHtml(ch.enRoleIdentity || ch.enAppearance || "")}"><span class="font-semibold text-foreground/80">英版：</span>${escapeHtml(ch.enRoleIdentity || ch.enAppearance || "可点击切换到英文版单独设定")}</p>`
                        : `<p class="text-[10.5px] leading-snug text-muted-foreground line-clamp-2" title="${escapeHtml(ch.appearance ?? "")}">${escapeHtml(ch.appearance || "")}</p>`
                    }
                  </div>
                </div>
                <button
                  type="button"
                  hx-post="/hx/workbench/${p.id}/characters/delete?step=${step}&speaker=${encodeURIComponent(ch.speaker)}"
                  hx-confirm="确认移除角色「${escapeHtml(ch.speaker)}」吗？移除后可重新点击「从剧本补全角色档」恢复。"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn text-muted-foreground hover:text-destructive shrink-0"
                  data-variant="ghost"
                  data-size="icon-xs"
                  title="移除该角色"
                  aria-label="移除角色 ${escapeHtml(ch.speaker)}"
                >${icon("trash", "size-3.5")}</button>
              </div>

              <div class="flex items-center justify-between gap-2 border-y border-border/60 py-1.5">
                <div class="inline-flex rounded-lg border border-border/80 bg-muted/45 p-0.5" role="group" aria-label="${escapeHtml(ch.speaker)}设定版本切换">
                  <button type="button" data-char-ver="cn" aria-pressed="true" onclick="${switchFn}" class="zb-char-tab cursor-pointer rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground transition-colors">中文原版设定</button>
                  <button type="button" data-char-ver="en" aria-pressed="false" onclick="${switchFn}" class="zb-char-tab cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">英文翻拍设定</button>
                </div>
                <span class="text-[10.5px] text-muted-foreground">双版独立保存</span>
              </div>

              <!-- 中文原版设定表单区 -->
              <div data-char-pane="cn" class="space-y-2.5">
                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">${langMeta.short}固定译名</span>
                  <input name="targetName" type="text" value="${escapeHtml(ch.targetName)}" class="input h-7 w-full text-xs" />
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">中文版身份定位</span>
                  <textarea name="roleIdentity" rows="2" placeholder="如：女主 / 保洁养母" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.roleIdentity ?? "")}</textarea>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">中文版性格设定（点击标签可快填）</span>
                  <textarea name="personality" rows="2" placeholder="描述中文原版角色性格与情绪反应" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.personality ?? "")}</textarea>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${personalityPresets.map((preset) => `<button type="button" onclick="var i=this.closest('form')?.querySelector('[name=personality]'); if(i){i.value='${preset}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${preset}</button>`).join("")}
                  </div>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">中文版形象与造型（妆造 / 服饰 / 气场）</span>
                  <textarea name="appearance" rows="2" placeholder="描述中文原版外观、服饰与镜头形象" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.appearance ?? "")}</textarea>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${appearancePresets.map((preset) => `<button type="button" onclick="var i=this.closest('form')?.querySelector('[name=appearance]'); if(i){i.value='${preset}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${preset}</button>`).join("")}
                  </div>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">中文版台词口吻</span>
                  <textarea name="voiceStyle" rows="2" placeholder="角色中文台词语气与节奏" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.voiceStyle)}</textarea>
                </label>
              </div>

              <!-- 英文翻拍版设定表单区（用中文写明英文版设定） -->
              <div data-char-pane="en" class="hidden space-y-2.5">
                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">英文版身份与文化背景（中文说明）</span>
                  <textarea name="enRoleIdentity" rows="2" placeholder="用中文写明英文翻拍版的角色身份与文化差异" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.enRoleIdentity ?? "")}</textarea>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">英文版性格张力（点击标签可快填）</span>
                  <textarea name="enPersonality" rows="2" placeholder="用中文描述英文版角色性格、冲突与表达方式" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.enPersonality ?? "")}</textarea>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${enPersonalityPresets.map((preset) => `<button type="button" onclick="var i=this.closest('form')?.querySelector('[name=enPersonality]'); if(i){i.value='${preset}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${preset}</button>`).join("")}
                  </div>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">英文版形象与造型（中文说明选角、妆造与礼服）</span>
                  <textarea name="enAppearance" rows="2" placeholder="用中文描述英文版演员外貌、发型、服饰与气场" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.enAppearance ?? "")}</textarea>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${enAppearancePresets.map((preset) => `<button type="button" onclick="var i=this.closest('form')?.querySelector('[name=enAppearance]'); if(i){i.value='${preset}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${preset}</button>`).join("")}
                  </div>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">英文版台词口吻与本土化策略（中文说明）</span>
                  <textarea name="enVoiceStyle" rows="2" placeholder="用中文描述英文台词节奏、用词与本土化风格" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.enVoiceStyle ?? "")}</textarea>
                </label>
              </div>

              <div class="flex items-center justify-end pt-0.5">
                <button type="submit" class="btn h-7 shrink-0 whitespace-nowrap" data-variant="primary" data-size="xs">保存双版设定</button>
              </div>
            </form>`;
          })
          .join("")}
      </div>

      <details class="rounded-xl border border-dashed border-border bg-muted/20 px-3.5 py-2.5 text-xs">
        <summary class="cursor-pointer font-semibold text-primary">+ 新增自定义角色</summary>
        <form
          hx-post="/hx/workbench/${p.id}/characters/add?step=${step}"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
          class="mt-2.5 grid gap-2 sm:grid-cols-2"
        >
          <input name="speaker" type="text" required placeholder="角色中文名（如：律师）" class="input h-8 text-xs" />
          <input name="targetName" type="text" placeholder="${langMeta.short}译名（如：Attorney Cole）" class="input h-8 text-xs" />
          <input name="roleIdentity" type="text" placeholder="身份定位（如：股权见证律师）" class="input h-8 text-xs" />
          <input name="voiceStyle" type="text" placeholder="台词口吻（如：冷静专业、一针见血）" class="input h-8 text-xs" />
          <input name="personality" type="text" placeholder="性格设定（如：沉稳严谨、不卑不亢）" class="input h-8 text-xs" />
          <input name="appearance" type="text" placeholder="形象造型（如：深蓝西装、公文包、利落短发）" class="input h-8 text-xs" />
          <div class="sm:col-span-2 flex justify-end">
            <button type="submit" class="btn" data-variant="outline" data-size="xs">${icon("plus", "size-3")}<span>添加到角色表</span></button>
          </div>
        </form>
      </details>
    </section>`;
}

export function renderMaterialsStep(p: ProjectData): string {
  const confirmed = p.facts.filter((f) => f.status === "confirmed").length;
  const pendingFacts = p.facts.length - confirmed;
  const marketCultural = p.culturalFindings.filter((f) => f.market === p.market);
  const marketAdLaw = p.adLawFindings.filter((f) => f.market === p.market);
  const rsInsights = p.insights.filter((i) => i.id.startsWith("rs-"));
  const aiRiskTotal = marketCultural.length + marketAdLaw.length + rsInsights.length;
  const openRisks =
    marketCultural.filter((f) => !f.selectedOption).length +
    marketAdLaw.filter((f) => !f.selectedOption).length +
    rsInsights.filter((i) => !i.enabled).length;

  const uploadedPortraits = p.dramaUploadedPortraits ?? (p.id === "heir-gate"
    ? [
        { name: "linwan.webp", url: "/assets/drama/remake/characters/linwan.webp" },
        { name: "xiulan.webp", url: "/assets/drama/remake/characters/xiulan.webp" },
        { name: "jiancheng.webp", url: "/assets/drama/remake/characters/jiancheng.webp" },
        { name: "fangqin.webp", url: "/assets/drama/remake/characters/fangqin.webp" },
        { name: "zhou.webp", url: "/assets/drama/remake/characters/zhou.webp" },
      ]
    : []);
  const uploadedVideos = p.dramaUploadedVideos ?? (p.id === "heir-gate"
    ? [
        { name: "豪门认亲_中文原片_无字幕干净轨.mp4", size: "9.0 MB", url: "/assets/drama/remake/films/cn-clean.mp4", isClean: true },
        { name: "豪门认亲_中文原片_字幕版.mp4", size: "9.0 MB", url: "/assets/drama/remake/films/cn.mp4", isClean: false },
      ]
    : []);
  const totalAssetsCount = p.sources.length + uploadedPortraits.length + uploadedVideos.length;

  const tiles = [
    statTile("zb-tone-info", "已解析素材", String(totalAssetsCount), `${p.sources.length} 文稿${uploadedPortraits.length ? ` · ${uploadedPortraits.length} 证件照` : ""}${uploadedVideos.length ? ` · ${uploadedVideos.length} 视频` : ""}`),
    statTile(pendingFacts ? "zb-tone-warn" : "zb-tone-ok", "待确认设定", String(pendingFacts), pendingFacts ? `已确认 ${confirmed}/${p.facts.length}` : "已全部确认"),
    statTile(openRisks ? "zb-tone-danger" : aiRiskTotal ? "zb-tone-info" : "zb-tone-ok", "复核标记", String(aiRiskTotal),
      openRisks ? `${openRisks} 处待处理` : aiRiskTotal ? "已处理现有标记" : "暂无标记"),
  ];

  const guide = pendingFacts
    ? `<div class="zb-guide zb-tone-warn">${icon("arrowRight", "mt-0.5 size-4 shrink-0")}<span><strong>先确认 ${pendingFacts} 条剧情与角色设定</strong>，再核对人名、称谓与口吻是否一致。</span></div>`
    : `<div class="zb-guide zb-tone-ok">${icon("check", "mt-0.5 size-4 shrink-0")}<span><strong>剧情与核心设定已全部确认</strong>：点击底部「下一步」，进入知乎语境转译与时间轴体检。</span></div>`;

  const devErrorHtml =
    import.meta.env.DEV && p.aiFactExtractError
      ? `
        <div class="rounded-xl border border-destructive/45 bg-destructive/10 px-4 py-3 text-xs space-y-1.5" role="alert">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 font-semibold text-destructive">
              ${icon("alert", "size-3.5")}
              <span>核心事实自动提取失败</span>
            </div>
            <button
              type="button"
              onclick="window.zbAiExtractFacts?.('${p.id}')"
              class="btn whitespace-nowrap"
              data-variant="outline"
              data-size="xs"
            >重试 AI 提取</button>
          </div>
          <p class="font-mono text-[11px] text-foreground/90 break-all">${escapeHtml(p.aiFactExtractError)}</p>
        </div>`
      : "";

  return `
    <div class="space-y-5">
      <div class="space-y-2.5">
        <div class="grid grid-cols-3 gap-2.5 sm:gap-3">${tiles.join("")}</div>
        ${!p.isDemo ? `<p class="text-xs text-muted-foreground" data-drama-privacy>${p.browserOnly ? "仅保存在此浏览器，请及时导出备份" : "已启用工作台后端同步"} · ${automaticDramaAnalysis(p.id) ? "已允许自动分析，刷新后关闭" : "自动分析已关闭，可手动调用 AI 或检索知乎"}</p>` : ""}
        ${guide}
      </div>

      ${conflictCard(p)}
      <div class="grid gap-5 @3xl:grid-cols-12">
        <aside class="min-w-0 @3xl:col-span-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-foreground whitespace-nowrap">原始素材</h2>
              <span class="zb-chip zb-tone-info">共 ${totalAssetsCount} 项</span>
            </div>
            <label class="btn cursor-pointer whitespace-nowrap" data-variant="outline" data-size="xs">
              ${icon("plus", "size-3")}
              <span class="text-primary">追加文件</span>
              <input
                type="file"
                multiple
                accept=".zip,.srt,.md,.txt,.csv"
                class="sr-only"
                onchange="window.zbAppendProjectFiles?.('${p.id}', this)"
              />
            </label>
          </div>
          <div class="surface-card divide-y divide-border/70 rounded-2xl overflow-hidden">
            ${p.sources
              .map(
                (s) => `
              <details class="group">
                <summary class="flex cursor-pointer list-none items-center gap-3 p-3.5 transition-colors hover:bg-muted/30">
                  <div class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--navy)] font-mono text-[10px] font-bold uppercase text-white dark:bg-secondary dark:text-secondary-foreground">
                    ${escapeHtml(s.type)}
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-[13px] font-semibold text-foreground" title="${escapeHtml(s.name)}">${escapeHtml(s.name)}</div>
                    <div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span class="font-mono">${escapeHtml(s.size)}</span>
                      <span class="zb-chip zb-tone-ok">已解析</span>
                      <span class="text-[10px] text-primary/80 group-open:hidden">点开预览</span>
                    </div>
                  </div>
                </summary>
                <pre class="max-h-48 overflow-auto border-t border-border/60 bg-muted/25 px-3.5 py-2.5 text-[11px] leading-relaxed whitespace-pre-wrap text-foreground/85">${escapeHtml((s.content ?? "").slice(0, 1600))}${(s.content ?? "").length > 1600 ? "\n…（完整内容请下载素材包查看）" : ""}</pre>
              </details>`
              )
              .join("")}
            ${
              uploadedPortraits.length > 0
                ? `<div class="p-3.5 space-y-2 bg-muted/15">
                    <div class="flex items-center justify-between gap-2 text-[11px]">
                      <span class="font-semibold text-foreground">角色证件照</span>
                      <span class="font-mono text-muted-foreground">${uploadedPortraits.length} 张 · 已绑定角色卡</span>
                    </div>
                    <div class="grid grid-cols-5 gap-1.5">
                      ${uploadedPortraits
                        .map(
                          (img) => `<figure class="space-y-0.5 text-center" title="${escapeHtml(img.name)}">
                          <img src="${escapeHtml(img.url)}" alt="${escapeHtml(img.name)}" loading="lazy" class="aspect-[3/4] w-full rounded-md border border-border object-cover object-top bg-muted" />
                          <figcaption class="truncate font-mono text-[9.5px] text-muted-foreground">${escapeHtml(img.name.replace(/\.[^.]+$/, ""))}</figcaption>
                        </figure>`
                        )
                        .join("")}
                    </div>
                  </div>`
                : ""
            }
            ${
              uploadedVideos.length > 0
                ? `<div class="p-3.5 space-y-2 bg-muted/10">
                    <div class="flex items-center justify-between gap-2 text-[11px]">
                      <span class="font-semibold text-foreground">原片视频轨</span>
                      <span class="font-mono text-muted-foreground">${uploadedVideos.length} 条</span>
                    </div>
                    <div class="space-y-1.5">
                      ${uploadedVideos
                        .map(
                          (v) => `<div class="flex items-center gap-2.5 rounded-lg border border-border/70 bg-card/90 px-2.5 py-2">
                          <div class="flex size-7 shrink-0 items-center justify-center rounded-md bg-[var(--navy)] font-mono text-[9.5px] font-bold text-white">MP4</div>
                          <div class="min-w-0 flex-1">
                            <div class="truncate text-[11.5px] font-semibold text-foreground" title="${escapeHtml(v.name)}">${escapeHtml(v.name)}</div>
                            <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                              ${v.size ? `<span class="font-mono">${escapeHtml(v.size)}</span>` : ""}
                              ${v.isClean ? `<span class="zb-chip zb-tone-ok text-[9.5px]">当前放映轨</span>` : `<span class="zb-chip zb-tone-neutral text-[9.5px]">原片参考</span>`}
                            </div>
                          </div>
                        </div>`
                        )
                        .join("")}
                    </div>
                  </div>`
                : ""
            }
            ${
              p.id === "heir-gate"
                ? `<div class="bg-[var(--info-soft)]/55 p-3.5 space-y-2 text-xs">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-semibold text-foreground">导出原始素材包</span>
                      <span class="font-mono text-[10.5px] text-muted-foreground">SRT · 大纲 · 证件照</span>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                      <a download="豪门认亲_别动我保洁养母_中文原始素材包.zip" href="/assets/drama/remake/heir-gate-source-pack.zip" class="btn flex-1 justify-center whitespace-nowrap" data-variant="outline" data-size="xs">${icon("download", "size-3.5")}<span>下载文稿与证件照 (.zip)</span></a>
                      <a download="豪门认亲_中文原片.mp4" href="/assets/drama/remake/films/cn-clean.mp4" class="btn whitespace-nowrap" data-variant="outline" data-size="xs">原片 MP4</a>
                    </div>
                  </div>`
                : ""
            }
          </div>
        </aside>

        <section class="min-w-0 @3xl:col-span-8 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-sm font-bold text-foreground whitespace-nowrap">核心事实与设定核验</h2>
                <span class="zb-chip ${confirmed === p.facts.length ? "zb-tone-ok" : "zb-tone-info"}">已确认 <span class="zb-num">${confirmed}/${p.facts.length}</span></span>
              </div>
              <p class="text-[11px] text-muted-foreground mt-0.5">核对已整理的人物关系、情节和关键道具。缺少依据的内容可以暂留待确认。</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onclick="window.zbAiExtractFacts?.('${p.id}')"
                class="btn whitespace-nowrap"
                data-variant="outline"
                data-size="xs"
              >
                ${icon("sparkles", "size-3")}
                <span>AI 重新提取</span>
              </button>
              ${
                confirmed < p.facts.length
                  ? `<button
                      type="button"
                      hx-post="/hx/workbench/${p.id}/facts/confirm-all"
                      hx-target="#main-view"
                      hx-swap="innerHTML show:none"
                      class="btn zb-btn-glow whitespace-nowrap"
                      data-variant="primary"
                      data-size="xs"
                    >
                      ${icon("check", "size-3")}
                      <span>一键全部确认</span>
                    </button>`
                  : `<span class="zb-chip zb-tone-ok">${icon("check", "size-3")}已全部确认</span>`
              }
            </div>
          </div>

${devErrorHtml}

          <div class="surface-card divide-y divide-border/70 rounded-2xl overflow-hidden">
            ${p.facts
              .map((f) => {
                const isOk = f.status === "confirmed";
                return `
                <div class="p-4 space-y-2.5 transition-colors hover:bg-muted/20" data-fact-row="${f.id}" ${isOk ? "" : 'data-fact-pending="1"'}>
                  <div id="fact-view-${f.id}" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div class="space-y-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-sm font-bold text-foreground">${escapeHtml(f.label)}</span>
                        <span class="zb-chip ${f.source.includes("AI") ? "zb-tone-info" : "zb-tone-neutral"}">${escapeHtml(f.source)}</span>
                      </div>
                      <p class="text-[13px] leading-relaxed text-muted-foreground break-words">${escapeHtml(f.value)}</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                      <button
                        type="button"
                        onclick="document.getElementById('fact-view-${f.id}')?.classList.add('hidden'); document.getElementById('fact-edit-${f.id}')?.classList.remove('hidden');"
                        class="btn whitespace-nowrap"
                        data-variant="ghost"
                        data-size="xs"
                        title="矫正这条核心事实"
                      >编辑</button>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${p.id}/facts/${f.id}/toggle"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn whitespace-nowrap"
                        data-variant="${isOk ? "secondary" : "outline"}"
                        data-size="xs"
                      >
                        ${isOk ? `${icon("check", "size-3.5")}<span>已确认</span>` : `<span class="text-primary">确认</span>`}
                      </button>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${p.id}/facts/${f.id}/delete"
                        hx-confirm="确认删除核心设定「${escapeHtml(f.label)}」吗？删除后将不再作为翻译与改编依据。"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn text-muted-foreground hover:text-destructive"
                        data-variant="ghost"
                        data-size="icon-xs"
                        title="删除"
                        aria-label="删除事实"
                      >${icon("trash", "size-3.5")}</button>
                    </div>
                  </div>

                  <!-- Inline Fact Correction Form -->
                  <form
                    id="fact-edit-${f.id}"
                    hx-post="/hx/workbench/${p.id}/facts/${f.id}/update"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="hidden space-y-2.5 rounded-xl border border-primary/35 bg-[var(--info-soft)]/45 p-3.5"
                  >
                    <div class="space-y-2">
                      <label class="block space-y-1">
                        <span class="text-[11px] font-medium text-muted-foreground">设定项名称</span>
                        <input
                          name="label"
                          type="text"
                          required
                          value="${escapeHtml(f.label)}"
                          placeholder="项名称"
                          class="input h-8 w-full text-sm font-semibold"
                        />
                      </label>
                      <label class="block space-y-1">
                        <span class="text-[11px] font-medium text-muted-foreground">事实与设定正文（完整多行编辑）</span>
                        <textarea
                          name="value"
                          rows="3"
                          required
                          placeholder="矫正后的事实或设定内容"
                          class="textarea min-h-[4.5rem] w-full resize-y text-[13px] leading-relaxed"
                        >${escapeHtml(f.value)}</textarea>
                      </label>
                    </div>
                    <div class="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onclick="document.getElementById('fact-edit-${f.id}')?.classList.add('hidden'); document.getElementById('fact-view-${f.id}')?.classList.remove('hidden');"
                        class="btn whitespace-nowrap"
                        data-variant="ghost"
                        data-size="xs"
                      >取消</button>
                      <button type="submit" class="btn zb-btn-glow whitespace-nowrap" data-variant="primary" data-size="xs">保存矫正并确认</button>
                    </div>
                  </form>
                </div>`;
              })
              .join("")}
          </div>

          <!-- Add New Fact Form -->
          <form
            hx-post="/hx/workbench/${p.id}/facts/add"
            hx-target="#main-view"
            hx-swap="innerHTML show:none"
            class="surface-card rounded-2xl border-dashed p-3.5 grid gap-2.5 sm:grid-cols-12 sm:items-center"
          >
            <input name="label" type="text" required placeholder="新增设定项（如：主角人设 / 称谓）" class="input h-8 sm:col-span-3 text-xs" />
            <input name="value" type="text" required placeholder="输入可核验的剧情设定或固定译名规则" class="input h-8 sm:col-span-7 text-xs" />
            <button type="submit" class="btn h-8 sm:col-span-2 justify-center whitespace-nowrap" data-variant="outline" data-size="sm">
              ${icon("plus", "size-3.5")}
              <span>添加设定</span>
            </button>
          </form>
        </section>
      </div>

      ${renderCharacterStudioCard(p, "materials")}
    </div>
  `;
}

function renderTimelineVisualizer(
  hasMultiEpReset: boolean,
  hasShortCue: boolean,
  sampleA: { label: string; text: string },
  sampleB: { label: string; text: string },
  sampleShort: { label: string; text: string },
  planACount: number,
  planBCount: number
): string {
  const modeCauseTitle = hasMultiEpReset ? "多集拼接时间码归零撞车" : "相邻两条字幕时间轴重叠";
  const initialCaption = hasMultiEpReset
    ? `为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。`
    : `为什么会冲突？上一条字幕（${sampleA.label}）尚未消失，下一条（${sampleB.label}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`;

  return `
    <div
      id="zb-tl-viz"
      data-tl-mode="conflict"
      data-multi-ep="${hasMultiEpReset ? "1" : "0"}"
      data-has-short="${hasShortCue ? "1" : "0"}"
      data-sample-a="${escapeHtml(sampleA.label)}"
      data-sample-b="${escapeHtml(sampleB.label)}"
      data-sample-short="${escapeHtml(sampleShort.label)}"
      class="rounded-xl border border-border bg-card overflow-hidden"
    >
      <!-- Visualizer Header + Mode Switcher -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-3.5 py-2.5">
        <div class="flex items-center gap-2">
          <span class="inline-flex size-2 rounded-full bg-primary"></span>
          <span class="text-xs font-semibold text-foreground">动态图解：${modeCauseTitle} &amp; 方案 A / B 对比演示</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <div class="inline-flex items-center rounded-lg bg-muted p-0.5 text-[11px]" role="tablist">
            <button
              type="button"
              data-tl-tab="conflict"
              onclick="window.zbTlVizSetMode?.('conflict')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer bg-card text-destructive shadow-xs"
            >① 冲突现状</button>
            <button
              type="button"
              data-tl-tab="planA"
              onclick="window.zbTlVizSetMode?.('planA')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
            >② 方案 A（${planACount}条）</button>
            <button
              type="button"
              data-tl-tab="planB"
              onclick="window.zbTlVizSetMode?.('planB')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
            >③ 方案 B（${planBCount}条）</button>
          </div>
          <button
            type="button"
            id="zb-tl-auto-btn"
            onclick="window.zbTlVizToggleAuto?.()"
            class="btn"
            data-variant="outline"
            data-size="xs"
          >▶ 自动演示</button>
        </div>
      </div>

      <!-- Visualizer Body: Left Animated Track Ruler + Right Synchronized Screen Preview -->
      <div class="grid gap-4 p-4 @3xl:grid-cols-12 items-center">
        <!-- Left 7 Cols: Animated Multi-Track Millisecond Timeline -->
        <div class="min-w-0 @3xl:col-span-7 space-y-2.5">
          <!-- Ruler ticks -->
          <div class="flex items-center justify-between font-mono text-[10px] text-muted-foreground px-1">
            <span>00:00.0</span>
            <span>00:02.0</span>
            <span>00:04.0</span>
            <span>00:06.0</span>
            <span>00:08.0</span>
          </div>

          <div class="relative rounded-lg border border-border bg-muted/25 p-3 space-y-2.5 overflow-hidden">
            <!-- Subtle vertical gridlines -->
            <div class="pointer-events-none absolute inset-0 grid grid-cols-4 divide-x divide-border/50">
              <div></div><div></div><div></div><div></div>
            </div>

            <!-- Pulsing Red Collision Highlight Zone (visible in conflict mode, collapses smoothly in planA / planB) -->
            <div
              id="zb-tl-collision-zone"
              class="zb-tl-collision-zone pointer-events-none absolute top-0 bottom-0 z-10 flex items-start justify-center border-x border-destructive/70"
              style="left: ${hasMultiEpReset ? "6%" : "36%"}; width: ${hasMultiEpReset ? "38%" : "18%"}; opacity: 1;"
            >
              <span class="mt-1 rounded bg-destructive px-1.5 py-0.5 text-[9px] font-semibold text-white shadow-xs whitespace-nowrap">
                ${hasMultiEpReset ? "时间码撞车区" : "重叠区 · 0.8s"}
              </span>
            </div>

            <!-- Safe Gap Indicator (hidden in conflict, appears cleanly in planA / planB) -->
            <div
              id="zb-tl-safe-gap"
              class="pointer-events-none absolute top-1 z-20 transition-opacity duration-300 opacity-0"
              style="left: ${hasMultiEpReset ? "48%" : "34%"};"
            >
              <span id="zb-tl-safe-badge" class="rounded bg-primary px-1.5 py-0.5 text-[9px] font-semibold text-white shadow-xs whitespace-nowrap">
                ${hasMultiEpReset ? "顺延拼接 ✓" : "40ms 安全间隙 ✓"}
              </span>
            </div>

            <!-- Track 1: Earlier Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-a"
                class="zb-tl-bar absolute h-7 rounded-md border border-primary/50 bg-primary/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: 6%; width: ${hasMultiEpReset ? "40%" : "48%"};"
              >
                <span class="font-mono text-[10px] font-bold text-primary shrink-0">${escapeHtml(sampleA.label)}</span>
                <span class="text-[11px] text-foreground truncate">${escapeHtml(sampleA.text)}</span>
              </div>
            </div>

            <!-- Track 2: Colliding Next Cue (or Ep02 Reset Cue) -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-b"
                class="zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: ${hasMultiEpReset ? "6%" : "36%"}; width: 38%;"
              >
                <span id="zb-tl-bar-b-tag" class="font-mono text-[10px] font-bold text-destructive shrink-0">${escapeHtml(sampleB.label)}</span>
                <span class="text-[11px] text-foreground truncate">${escapeHtml(sampleB.text)}</span>
              </div>
            </div>

            <!-- Track 3: Ultra-short <0.8s Flash Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-short"
                class="zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden"
                style="left: 80%; width: 9%;"
                title="${escapeHtml(sampleShort.label)}：${escapeHtml(sampleShort.text)}"
              >
                <span id="zb-tl-short-tag" class="font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0">${escapeHtml(sampleShort.label)}</span>
                <span id="zb-tl-short-dur" class="text-[10px] text-foreground/85 truncate">0.4s</span>
              </div>
              <span
                id="zb-tl-short-hint"
                class="absolute text-[10px] text-amber-600 dark:text-amber-400 font-medium transition-opacity duration-300"
                style="left: 56%;"
              >极短轴 &lt;0.8s →</span>
            </div>
          </div>
        </div>

        <!-- Right 5 Cols: Synchronized Mini Player Screen Showing Actual Viewer Effect -->
        <div class="min-w-0 @3xl:col-span-5">
          <div class="rounded-xl border border-border bg-[#0B1220] p-3 text-white space-y-2 relative overflow-hidden">
            <div class="flex items-center justify-between text-[10px] text-white/60">
              <span>画面实际播放效果模拟</span>
              <span id="zb-tl-screen-status" class="rounded-full bg-destructive/90 px-2 py-0.5 text-[9px] font-semibold text-white">⚠ 叠字撞车</span>
            </div>

            <div class="relative h-24 rounded-lg bg-gradient-to-b from-[#16233E] to-[#080D18] border border-white/10 flex flex-col items-center justify-end p-2.5 overflow-hidden">
              <!-- Subtitle A inside mini screen -->
              <div
                id="zb-tl-screen-sub-a"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-black/80 border border-primary/60 text-white truncate"
                style="transform: translate(-10px, 8px);"
              >${escapeHtml(sampleA.text)}</div>
              <!-- Subtitle B colliding on top of Subtitle A in conflict mode, cleanly separated/hidden in Plan A & B -->
              <div
                id="zb-tl-screen-sub-b"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-destructive/85 border border-red-300/70 text-white truncate"
                style="transform: translate(10px, -6px); opacity: 0.95;"
              >${escapeHtml(sampleB.text)}</div>
            </div>

            <div id="zb-tl-screen-note" class="text-[10px] text-white/75 leading-snug">
              同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。
            </div>
          </div>
        </div>
      </div>

      <!-- Plain-Language Explanation Footer -->
      <div class="border-t border-border bg-muted/20 px-4 py-2.5 text-[11px] text-muted-foreground leading-relaxed" id="zb-tl-caption">
        ${escapeHtml(initialCaption)}
      </div>
    </div>
  `;
}

export function renderInsightsStep(p: ProjectData): string {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const enabledCount = p.insights.filter((i) => i.enabled).length;
  const activeTerms = new Set(p.insights.map((i) => i.term));

  const isDrama = p.scenario === "drama";
  const dramaCues = p.dramaCues ?? [];
  const rawAuditIssues = isDrama ? auditDramaFileHealth(dramaCues) : [];
  const ignoredAuditSet = new Set(p.ignoredAuditIds ?? []);
  const auditIssues = rawAuditIssues.filter((iss) => !ignoredAuditSet.has(iss.id));
  const ignoredCount = rawAuditIssues.length - auditIssues.length;
  const fixPlanOverlaps = isDrama ? planTimelineFixes(dramaCues, "overlaps") : [];
  const fixPlanAll = isDrama ? planTimelineFixes(dramaCues, "all") : [];
  const appliedFixes = p.lastTimelineFixes ?? [];
  const rowHistory = p.timelineHistory ?? {};
  const characters = isDrama ? store.getCharacters(p) : [];

  // Union of all timeline-adjustable cues (current plans + already-edited cues so user can switch A <-> B or restore)
  const planAMap = new Map(fixPlanOverlaps.map((fx) => [fx.cueIndex, fx]));
  const planBMap = new Map(fixPlanAll.map((fx) => [fx.cueIndex, fx]));
  const affectedIndices = Array.from(
    new Set([
      ...fixPlanOverlaps.map((fx) => fx.cueIndex),
      ...fixPlanAll.map((fx) => fx.cueIndex),
      ...Object.keys(rowHistory).map(Number),
      ...auditIssues.flatMap((iss) => iss.cueIndexes),
    ])
  )
    .filter((idx) => dramaCues.some((c) => c.index === idx))
    .sort((a, b) => a - b);

  const hasMultiEpReset = auditIssues.some(
    (i) => i.summary.includes("归零") || i.summary.includes("多文件") || i.summary.includes("多集")
  );
  const hasShortCue = auditIssues.some(
    (i) => i.type === "时长异常" || i.summary.includes("< 0.8s") || i.summary.includes("过短") || i.summary.includes("短轴")
  );
  const cpsIssuesCount = auditIssues.filter((i) => i.type === "读速过快").length;
  const firstOverlapFix = fixPlanOverlaps[0];
  const firstShortFix = fixPlanAll.find((f) => f.actionLabel.includes("拉长") || f.actionLabel.includes("补齐"));
  const cueA = firstOverlapFix
    ? dramaCues.find((c) => c.index === Math.max(1, firstOverlapFix.cueIndex - (hasMultiEpReset ? 1 : 0))) ?? dramaCues[0]
    : dramaCues[0];
  const cueB = firstOverlapFix
    ? dramaCues.find((c) => c.index === firstOverlapFix.cueIndex + (hasMultiEpReset ? 0 : 1)) ?? dramaCues[1] ?? dramaCues[0]
    : dramaCues[1] ?? dramaCues[0];
  const cueShort = firstShortFix
    ? dramaCues.find((c) => c.index === firstShortFix.cueIndex)
    : dramaCues.find((c) => c.durationSec < 0.8);

  const sampleA = {
    label: cueA ? `#${String(cueA.index).padStart(2, "0")}` : "#01",
    text: cueA?.zh?.slice(0, 18) || "上一句台词尚未结束…",
  };
  const sampleB = {
    label: cueB ? `#${String(cueB.index).padStart(2, "0")}` : "#02",
    text: cueB?.zh?.slice(0, 18) || "下一句台词提前撞入！",
  };
  const sampleShort = {
    label: cueShort ? `#${String(cueShort.index).padStart(2, "0")}` : "短轴",
    text: cueShort?.zh?.slice(0, 12) || "嗯！",
  };

  const renderDiffRows = (list: typeof fixPlanOverlaps) =>
    list.length === 0
      ? `<div class="px-3 py-2.5 text-[11px] text-muted-foreground">本方案无需改动任何时间轴。</div>`
      : list
          .slice(0, 6)
          .map(
            (fx) => `
          <div class="px-3 py-2 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex items-center gap-1.5">
                <span class="text-primary font-semibold shrink-0">#${String(fx.cueIndex).padStart(2, "0")}</span>
                <span class="font-sans text-foreground truncate">${escapeHtml(fx.zh)}</span>
              </div>
              <span class="badge font-sans shrink-0" data-variant="outline">${fx.actionLabel}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span class="text-muted-foreground line-through">${escapeHtml(fx.beforeTimecode)} (${fx.beforeDurationSec}s)</span>
              <span class="text-primary">→</span>
              <span class="text-primary font-semibold">${escapeHtml(fx.afterTimecode)} (${fx.newDurationSec}s)</span>
            </div>
          </div>`
          )
          .join("") +
        (list.length > 6
          ? `<div class="px-3 py-1.5 text-[10px] font-sans text-muted-foreground bg-muted/20">其余 ${list.length - 6} 条按相同规则一并校准…</div>`
          : "");

  const zhihuBackedCount = new Set(p.insights.map((i) => postUrl(i.zhihuUrl)).filter(Boolean)).size;
  const funnelSteps: [string, string, string][] = [
    [String(dramaCues.length), "句中文台词", "已解析"],
    [String(p.insights.length), "条转译建议", "整理"],
    [String(zhihuBackedCount), "篇知乎原帖", zhihuBackedCount ? "相关线索" : "待检索"],
    [String(enabledCount), "条生效规则", "已启用"],
  ];

  return `
    <div class="space-y-4">
      <div class="zb-banner px-5 py-4 sm:px-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 flex-1 basis-72 space-y-1.5">
            <span class="zb-kicker zb-banner-muted inline-flex items-center gap-1.5"><span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu · ${escapeHtml(MARKET_META[p.market].short)} · ${escapeHtml(langMeta.short)}</span>
            <p class="text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">哪些知乎经验适用于这段戏？</p>
            <p class="zb-banner-muted max-w-2xl text-[12.5px] leading-relaxed">先从台词里找出容易误读的动作和称谓。原帖标题只作线索，进入场景改编后可以核对摘录，记录支持或反对的理由。</p>
          </div>
          <span class="zb-chip shrink-0 border-white/20 bg-white/12 text-white">已启用 <span class="zb-num">${enabledCount}/${p.insights.length}</span> 条</span>
        </div>
        <ol class="mt-3.5 grid grid-cols-2 gap-2 @2xl:grid-cols-4" aria-label="短剧转译工作量">
          ${funnelSteps.map(([num, unit, caption], i) => `<li class="relative rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/12">
            <span class="block text-[10.5px] font-semibold text-[#9cc6ff] whitespace-nowrap">${i + 1} · ${caption}</span>
            <span class="mt-0.5 flex items-baseline gap-1 text-white"><span class="zb-num text-xl">${num}</span><span class="text-xs font-semibold whitespace-nowrap">${unit}</span></span>
            ${i < 3 ? `<span aria-hidden="true" class="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[#9cc6ff] @2xl:block">${icon("arrowRight", "size-3.5")}</span>` : ""}
          </li>`).join("")}
        </ol>
      </div>

      ${
        isDrama
          ? `
        <!-- Collapsible Module 1: Strict Timestamp-Verified File Audit + Animated Visual Explainer + Mixed Solution A/B/Ignore/Delete -->
        <details data-drawer-id="timeline-audit" class="surface-card rounded-xl overflow-hidden group" ${auditIssues.length > 0 || p.lastTimelineFixNote || Object.keys(rowHistory).length > 0 || ignoredCount > 0 ? "open" : ""}>
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold text-foreground">文件与时间戳前置体检</span>
              <span class="badge" data-variant="${auditIssues.length === 0 ? "secondary" : "destructive"}">
                ${auditIssues.length === 0 ? `已实测 ${dramaCues.length} 条时间戳 · 0 处待处理` : `实测检出 ${auditIssues.length} 处异常${cpsIssuesCount > 0 ? `（含 ${cpsIssuesCount} 处读速 > 22 CPS）` : ""}`}
              </span>
              ${ignoredCount > 0 ? `<span class="badge" data-variant="outline">已忽略 ${ignoredCount} 处</span>` : ""}
              ${Object.keys(rowHistory).length > 0 ? `<span class="badge" data-variant="outline">已校准 ${Object.keys(rowHistory).length} 条</span>` : ""}
            </div>
            <span class="text-[11px] text-muted-foreground">点击展开 / 收起明细</span>
          </summary>
          <div class="border-t border-border px-4 py-3.5 space-y-3.5">
            ${
              ignoredCount > 0
                ? `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                    <span class="text-muted-foreground">已手动忽略 <strong>${ignoredCount}</strong> 处时长或时间轴提示，不再阻断下一步流程。</span>
                    <button
                      type="button"
                      hx-post="/hx/workbench/${p.id}/timeline/ignore-restore"
                      hx-target="#main-view"
                      hx-swap="innerHTML show:none"
                      class="btn shrink-0"
                      data-variant="outline"
                      data-size="xs"
                    >恢复已忽略提示</button>
                  </div>`
                : ""
            }
            ${
              p.lastTimelineFixNote || Object.keys(rowHistory).length > 0
                ? `<div class="rounded-lg border border-primary/30 bg-secondary/40 p-3 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-2 text-foreground font-medium">
                        <span class="text-primary">${icon("check", "size-3.5")}</span>
                        <span>${escapeHtml(p.lastTimelineFixNote || `已逐条调整 ${Object.keys(rowHistory).length} 条时间轴，右侧放映厅与字幕总表已同步更新`)}</span>
                      </div>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${p.id}/timeline/undo"
                        hx-confirm="确认撤销全部时间轴校准，恢复到原始时间码吗？"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn shrink-0"
                        data-variant="outline"
                        data-size="xs"
                      >撤销全部修改</button>
                    </div>
                    ${
                      appliedFixes.length > 0
                        ? `<details data-drawer-id="applied-timeline-diff" class="rounded-md border border-border bg-card overflow-hidden">
                            <summary class="px-3 py-1.5 text-[11px] font-medium text-primary cursor-pointer select-none list-none hover:bg-muted/30">
                              查看本次已执行的 ${appliedFixes.length} 条时间轴改动明细（改前 → 改后）
                            </summary>
                            <div class="border-t border-border divide-y divide-border font-mono max-h-48 overflow-y-auto">
                              ${renderDiffRows(appliedFixes)}
                            </div>
                          </details>`
                        : ""
                    }
                  </div>`
                : ""
            }
            ${
              auditIssues.length === 0 && affectedIndices.length === 0
                ? `<p class="text-xs text-muted-foreground">已逐条核对全部 ${dramaCues.length} 条字幕的起止时间戳：当前无待处理异常，可进入下一步。</p>`
                : `
                  ${auditIssues.length > 0 ? renderTimelineVisualizer(
                    hasMultiEpReset,
                    hasShortCue,
                    sampleA,
                    sampleB,
                    sampleShort,
                    fixPlanOverlaps.length,
                    fixPlanAll.length
                  ) : ""}

                  ${auditIssues.length > 0 ? `<div class="space-y-2">
                    ${auditIssues
                      .slice(0, 8)
                      .map((iss) => {
                        const targetIdx = iss.cueIndexes[0];
                        const targetCue = dramaCues.find((c) => c.index === targetIdx);
                        const isCps = iss.type === "读速过快";
                        const fixAction = iss.type === "时长异常" ? "planB" : "planA";
                        const fixLabel = iss.type === "时长异常" ? "补足时长（方案 B）" : "修复冲突（方案 A）";
                        return `
                      <div class="rounded-lg border ${iss.severity === "error" ? "border-destructive/35 bg-destructive/5" : "border-amber-500/40 bg-amber-500/5"} px-3 py-2.5 text-xs flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div class="min-w-0 space-y-0.5">
                          <div class="flex flex-wrap items-center gap-2">
                            <span class="badge" data-variant="${iss.severity === "error" ? "destructive" : "outline"}">${iss.type}</span>
                            <span class="font-medium text-foreground">${escapeHtml(iss.summary)}</span>
                          </div>
                          <span class="block text-[11px] text-muted-foreground">${escapeHtml(iss.detail)}</span>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                          ${targetCue && !isCps ? `<button
                            type="button"
                            hx-post="/hx/workbench/${p.id}/timeline/cue/${targetCue.index}?action=${fixAction}"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap"
                            data-variant="primary"
                            data-size="xs"
                          >${fixLabel}</button>` : ""}
                          <button
                            type="button"
                            hx-post="/hx/workbench/${p.id}/timeline/ignore?id=${encodeURIComponent(iss.id)}"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap"
                            data-variant="outline"
                            data-size="xs"
                          >忽略此条</button>
                          ${targetCue && !isCps ? `<button
                            type="button"
                            hx-post="/hx/workbench/${p.id}/drama/${targetCue.id}/delete?step=insights"
                            hx-confirm="确认永久删除第 #${String(targetCue.index).padStart(2, "0")} 条字幕「${escapeHtml(targetCue.zh.slice(0, 18))}」吗？删除后将同步重排全集编号与放映厅预览。"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap text-destructive hover:bg-destructive/10"
                            data-variant="ghost"
                            data-size="xs"
                          >${icon("trash", "size-3")}删除条目</button>` : ""}
                        </div>
                      </div>`;
                      })
                      .join("")}
                  </div>` : ""}

                  <!-- Batch Quick-Apply Plan A / Plan B Cards -->
                  ${(fixPlanOverlaps.length > 0 || fixPlanAll.length > 0) ? `
                  <div class="grid gap-3 @2xl:grid-cols-2">
                    <div class="rounded-lg border ${fixPlanOverlaps.length > 0 ? "border-primary/40 bg-secondary/15" : "border-border bg-muted/15 opacity-75"} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 A：保守去重叠 / 多集顺延拼接</span>
                          <span class="badge" data-variant="${fixPlanOverlaps.length > 0 ? "secondary" : "outline"}">涉及 ${fixPlanOverlaps.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          只修复真实重叠与多集归零问题，严格保留原单句时长，不改动短轴。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-40 overflow-y-auto bg-card/40">
                          ${renderDiffRows(fixPlanOverlaps)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${fixPlanOverlaps.length === 0 ? "disabled" : ""}
                          hx-post="/hx/workbench/${p.id}/timeline/fix?mode=overlaps"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${fixPlanOverlaps.length > 0 ? "primary" : "outline"}"
                          data-size="xs"
                        >${fixPlanOverlaps.length > 0 ? `整批应用方案 A（${fixPlanOverlaps.length} 条）` : "当前无重叠冲突"}</button>
                      </div>
                    </div>

                    <div class="rounded-lg border ${fixPlanAll.length > 0 ? "border-border bg-card/60" : "border-border bg-muted/15 opacity-75"} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 B：去重叠 + 拉长 &lt;0.8s 短轴</span>
                          <span class="badge" data-variant="${fixPlanAll.length > 0 ? "secondary" : "outline"}">涉及 ${fixPlanAll.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          在方案 A 基础上，额外将 &lt;0.8s 极短字幕补齐至 ≥0.9s，提升竖屏外语阅读舒适度。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-40 overflow-y-auto bg-card/40">
                          ${renderDiffRows(fixPlanAll)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${fixPlanAll.length === 0 ? "disabled" : ""}
                          hx-post="/hx/workbench/${p.id}/timeline/fix?mode=all"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${fixPlanOverlaps.length === 0 && fixPlanAll.length > 0 ? "primary" : "outline"}"
                          data-size="xs"
                        >${fixPlanAll.length > 0 ? `整批应用方案 B（${fixPlanAll.length} 条）` : "当前无需调整"}</button>
                      </div>
                    </div>
                  </div>` : ""}

                  <!-- Per-Cue Mixed Selector (Pick A for some, B for others, Ignore, or Delete with Confirmation) -->
                  ${affectedIndices.length > 0 ? `
                  <div class="rounded-xl border border-border bg-card overflow-hidden">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-3.5 py-2">
                      <span class="text-xs font-semibold text-foreground">逐条混选处理（支持部分选方案 A、部分选方案 B、忽略或删除条目）</span>
                      <span class="text-[11px] text-muted-foreground">共 ${affectedIndices.length} 条可调 · 改动实时同步放映厅</span>
                    </div>
                    <div class="divide-y divide-border max-h-72 overflow-y-auto">
                      ${affectedIndices
                        .map((idx) => {
                          const cue = dramaCues.find((c) => c.index === idx);
                          if (!cue) return "";
                          const fxA = planAMap.get(idx);
                          const fxB = planBMap.get(idx);
                          const edited = rowHistory[idx];
                          const relatedIssue = auditIssues.find((iss) => iss.cueIndexes.includes(idx));
                          return `
                          <div data-tl-cue-row="${idx}" class="px-3.5 py-2.5 flex flex-col gap-2 @2xl:flex-row @2xl:items-center @2xl:justify-between text-xs">
                            <div class="min-w-0 space-y-0.5">
                              <div class="flex flex-wrap items-center gap-1.5">
                                <span class="font-mono font-bold text-primary">#${String(idx).padStart(2, "0")}</span>
                                <span class="font-medium text-foreground truncate">${escapeHtml(cue.zh)}</span>
                                <span class="font-mono text-[10px] text-muted-foreground">${escapeHtml(cue.timecode)} (${cue.durationSec}s)</span>
                                ${edited ? `<span class="zb-chip zb-tone-ok text-[10px]">已选${edited.plan === "planA" ? "方案 A" : "方案 B"}</span>` : ""}
                              </div>
                              <div class="flex flex-wrap items-center gap-2 text-[10.5px] text-muted-foreground font-mono">
                                ${fxA ? `<span>A: ${escapeHtml(fxA.afterTimecode)} (${fxA.newDurationSec}s)</span>` : ""}
                                ${fxB ? `<span>B: ${escapeHtml(fxB.afterTimecode)} (${fxB.newDurationSec}s)</span>` : ""}
                                ${edited && !fxA && !fxB ? `<span>原轴: ${escapeHtml(edited.beforeTimecode)} (${edited.beforeDurationSec}s)</span>` : ""}
                              </div>
                            </div>
                            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                              ${fxA || edited?.plan === "planB" ? `<button
                                type="button"
                                hx-post="/hx/workbench/${p.id}/timeline/cue/${idx}?action=planA"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="${edited?.plan === "planA" ? "primary" : "outline"}"
                                data-size="xs"
                              >方案 A</button>` : ""}
                              ${fxB || edited?.plan === "planA" ? `<button
                                type="button"
                                hx-post="/hx/workbench/${p.id}/timeline/cue/${idx}?action=planB"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="${edited?.plan === "planB" ? "primary" : "outline"}"
                                data-size="xs"
                              >方案 B</button>` : ""}
                              ${edited ? `<button
                                type="button"
                                hx-post="/hx/workbench/${p.id}/timeline/cue/${idx}?action=restore"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="ghost"
                                data-size="xs"
                              >撤回原轴</button>` : ""}
                              ${relatedIssue ? `<button
                                type="button"
                                hx-post="/hx/workbench/${p.id}/timeline/ignore?id=${encodeURIComponent(relatedIssue.id)}"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="outline"
                                data-size="xs"
                              >忽略</button>` : ""}
                              <button
                                type="button"
                                hx-post="/hx/workbench/${p.id}/drama/${cue.id}/delete?step=insights"
                                hx-confirm="确认永久删除第 #${String(idx).padStart(2, "0")} 条字幕「${escapeHtml(cue.zh.slice(0, 18))}」吗？删除后将从全集字幕与放映厅同步移除。"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn text-muted-foreground hover:text-destructive"
                                data-variant="ghost"
                                data-size="xs"
                              >${icon("trash", "size-3")}删除</button>
                            </div>
                          </div>`;
                        })
                        .join("")}
                    </div>
                  </div>` : ""}
                `
            }
          </div>
        </details>

        <!-- Collapsible Module 2: Character Consistency Lock (Synced with Step 01 Character Studio) -->
        <details data-drawer-id="char-bible" class="surface-card rounded-xl overflow-hidden group">
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-foreground">人物设定、性格形象与全集称谓一致性</span>
              <span class="badge" data-variant="outline">共 ${characters.length} 位角色（与第 1 步同步）</span>
            </div>
            <span class="text-[11px] text-muted-foreground">展开编辑角色 ${langMeta.short} 译名、性格、形象与口吻</span>
          </summary>
          <div class="border-t border-border p-4 space-y-2.5">
            <p class="text-[11px] text-muted-foreground">此处与第 01 步角色设定双向同步；修改性格、形象或固定译名后，工作台各步骤将保持完全一致。</p>
            <div class="divide-y divide-border rounded-xl border border-border overflow-hidden">
              ${characters
                .map(
                  (ch) => `
                <form
                  hx-post="/hx/workbench/${p.id}/characters/save?step=insights"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="p-3.5 space-y-2.5 bg-card text-xs"
                >
                  <input type="hidden" name="speaker" value="${escapeHtml(ch.speaker)}" />
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      ${
                        ch.avatarUrl
                          ? `<img src="${escapeHtml(ch.avatarUrl)}" alt="${escapeHtml(ch.speaker)}" class="h-10 w-8 shrink-0 rounded-md border border-border object-cover object-top" />`
                          : ""
                      }
                      ${
                        ch.avatarUrlUs
                          ? `<img src="${escapeHtml(ch.avatarUrlUs)}" alt="${escapeHtml(ch.targetName)}" class="h-10 w-8 shrink-0 rounded-md border border-primary/35 object-cover object-top" />`
                          : ""
                      }
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                          <span class="text-[13px] font-bold text-foreground">${escapeHtml(ch.speaker)}</span>
                          <span class="text-[10.5px] text-muted-foreground">${ch.lineCount} 句</span>
                        </div>
                        <p class="text-[11px] text-muted-foreground truncate max-w-[26rem]">${escapeHtml(ch.roleIdentity || "核心剧情角色")}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-2">
                      <label class="flex items-center gap-1.5">
                        <span class="text-[10.5px] text-muted-foreground whitespace-nowrap">${langMeta.short}译名</span>
                        <input name="targetName" type="text" value="${escapeHtml(ch.targetName)}" placeholder="${langMeta.short}固定译名" class="input h-7 w-32 text-xs font-mono" />
                      </label>
                      <button type="submit" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs">保存同步</button>
                    </div>
                  </div>
                  <div class="grid gap-2.5 sm:grid-cols-2">
                    <label class="block space-y-1">
                      <span class="text-[10.5px] font-medium text-muted-foreground">性格设定</span>
                      <textarea name="personality" rows="2" placeholder="性格设定" class="textarea min-h-[2.9rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.personality ?? "")}</textarea>
                    </label>
                    <label class="block space-y-1">
                      <span class="text-[10.5px] font-medium text-muted-foreground">形象与造型</span>
                      <textarea name="appearance" rows="2" placeholder="形象造型" class="textarea min-h-[2.9rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.appearance ?? "")}</textarea>
                    </label>
                  </div>
                  <label class="block space-y-1">
                    <span class="text-[10.5px] font-medium text-muted-foreground">台词口吻</span>
                    <textarea name="voiceStyle" rows="2" placeholder="角色口吻" class="textarea min-h-[2.6rem] w-full resize-y text-xs leading-relaxed">${escapeHtml(ch.voiceStyle)}</textarea>
                  </label>
                  ${
                    ch.enAppearance || ch.enPersonality
                      ? `<div class="rounded-lg border border-border/70 bg-muted/25 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
                          <span class="font-semibold text-foreground/85">英文翻拍版同步设定（${escapeHtml(ch.targetName)}）：</span>
                          ${escapeHtml([ch.enPersonality, ch.enAppearance].filter(Boolean).join("｜"))}
                        </div>`
                      : ""
                  }
                </form>`
                )
                .join("")}
            </div>
          </div>
        </details>
      `
          : ""
      }

      ${renderRiskScanBar(p)}

      ${(() => {
        if (!isDrama) return "";
        const leadChecks = p.zhihuLeadChecks ?? {};
        const leads =
          p.id === GATE
            ? gateLeads.map((lead, idx) => ({
                key: `gate-lead-${idx + 1}`,
                title: lead.title,
                url: lead.url,
                cues: [...lead.lines],
                ask: lead.ask,
                defaultExcerpt:
                  idx === 0
                    ? "欧美平台短剧（如 ReelShort）中，物理空间排斥与取景框位置（谁拿相机、谁被赶出正门）比抽象客套更具戏剧冲击，动作与台词必须同步成对呼应。"
                    : idx === 1
                      ? "短剧「爽感」的核心是前文屈辱原词在反转高潮的精确复述（如 back door → front door），若压缩字数时删去核心锚点词会导致后文反转断链。"
                      : "面向美国都市受众时，中式家族姓氏门槛（如「姓林资格」）压迫感偏弱，可按翻拍深度在保留姓氏或转为清晰二选一/阶层对照之间权衡。",
              }))
            : Array.from(
                new Map(
                  p.insights
                    .filter((ins) => Boolean(postUrl(ins.zhihuUrl)))
                    .map((ins, idx) => [
                      postUrl(ins.zhihuUrl),
                      {
                        key: `lead-${idx + 1}`,
                        title: ins.zhihuTitle || ins.zhihuCite || `知乎讨论：${ins.term}`,
                        url: postUrl(ins.zhihuUrl),
                        cues: dramaCues
                          .filter((c) => (ins.sourceQuote ? c.zh === ins.sourceQuote : c.zh.includes(ins.term)))
                          .map((c) => c.index),
                        ask: `核对该原帖观点是否适用于本剧「${ins.term}」语境，并记录采纳或反对理由。`,
                        defaultExcerpt: ins.zhihuExcerpt || ins.reason || "",
                      },
                    ])
                ).values()
              );
        if (!leads.length) return "";
        const uniqueCueSet = new Set(leads.flatMap((l) => l.cues));
        const checkedCount = leads.filter((l) => Boolean(leadChecks[l.key])).length;
        const stanceMeta: Record<"support" | "against" | "conditional", { label: string; tone: string }> = {
          support: { label: "支持采纳", tone: "zb-tone-ok" },
          conditional: { label: "附条件采纳", tone: "zb-tone-info" },
          against: { label: "反对 / 不采纳", tone: "zb-tone-warn" },
        };
        return `
        <!-- Step 02 Interactive Zhihu Source-Post Lead Verification (3 posts -> 8 cues) -->
        <section class="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5" data-zhihu-leads-section>
          <div class="flex flex-wrap items-start justify-between gap-2.5">
            <div class="space-y-0.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-sm font-bold text-foreground">知乎原帖线索核对（${leads.length} 篇原帖 → ${uniqueCueSet.size} 句台词）</h2>
                <span class="zb-chip ${checkedCount > 0 ? "zb-tone-ok" : "zb-tone-info"}">已核对 <span class="zb-num">${checkedCount}/${leads.length}</span> 篇</span>
              </div>
              <p class="text-[11px] text-muted-foreground">展开原帖线索摘录，判断其对本剧台词的适用立场（支持 / 反对 / 附条件采纳）并写明结论；保存后实时同步顶栏「已核对」计数与第 04 步依据。</p>
            </div>
          </div>

          <div class="space-y-2.5">
            ${leads
              .map((lead, idx) => {
                const saved = leadChecks[lead.key];
                const curStance = saved?.stance ?? "support";
                const cueSnippets = lead.cues
                  .map((num) => {
                    const hit = dramaCues.find((c) => c.index === num);
                    return hit ? `#${String(num).padStart(2, "0")} ${hit.zh.slice(0, 14)}` : `#${String(num).padStart(2, "0")}`;
                  })
                  .join(" ｜ ");
                return `
              <details data-drawer-id="zhihu-lead-${idx + 1}" class="rounded-xl border ${saved ? "border-emerald-500/40 bg-emerald-500/5" : "border-border bg-card"} overflow-hidden" ${idx === 0 && !saved ? "open" : ""}>
                <summary class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 cursor-pointer select-none hover:bg-muted/25 list-none">
                  <div class="min-w-0 flex-1 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
                      <span class="text-xs font-bold text-foreground">${escapeHtml(lead.title)}</span>
                      ${
                        saved
                          ? `<span class="zb-chip ${stanceMeta[saved.stance].tone} text-[10px]">${icon("check", "size-3")}已核对 · ${stanceMeta[saved.stance].label}</span>`
                          : `<span class="zb-chip zb-tone-neutral text-[10px]">待核对</span>`
                      }
                    </div>
                    <div class="flex flex-wrap items-center gap-1 text-[10.5px] text-muted-foreground">
                      <span class="font-medium text-foreground/80">关联台词：</span>
                      ${lead.cues.map((n) => `<span class="rounded bg-primary/10 px-1.5 py-0.5 font-mono font-semibold text-primary">#${String(n).padStart(2, "0")}</span>`).join("")}
                      <span class="truncate max-w-full opacity-80">${escapeHtml(cueSnippets)}</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <a href="${escapeHtml(lead.url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="text-[11px] font-semibold text-primary hover:underline whitespace-nowrap">查看原帖 ↗</a>
                    <span class="text-[11px] text-muted-foreground">展开核对</span>
                  </div>
                </summary>

                <form
                  hx-post="/hx/workbench/${p.id}/zhihu-leads/save"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="border-t border-border/80 bg-muted/15 p-3.5 space-y-3 text-xs"
                >
                  <input type="hidden" name="leadKey" value="${escapeHtml(lead.key)}" />
                  <input type="hidden" name="url" value="${escapeHtml(lead.url)}" />
                  <input type="hidden" name="title" value="${escapeHtml(lead.title)}" />
                  <input type="hidden" name="cues" value="${lead.cues.join(",")}" />

                  <div class="rounded-lg border border-primary/20 bg-card px-3 py-2 space-y-1">
                    <div class="text-[11px] font-semibold text-primary">核对要点</div>
                    <p class="text-[11.5px] text-foreground/90 leading-relaxed">${escapeHtml(lead.ask)}</p>
                  </div>

                  <label class="block space-y-1">
                    <span class="text-[11px] font-medium text-muted-foreground">原帖线索摘录（可按实际阅读补充或修订）</span>
                    <textarea name="excerpt" rows="2" required class="textarea w-full bg-card text-xs leading-relaxed">${escapeHtml(saved?.excerpt || lead.defaultExcerpt)}</textarea>
                  </label>

                  <div class="space-y-1.5">
                    <span class="block text-[11px] font-medium text-muted-foreground">编辑立场判断</span>
                    <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="原帖核对立场">
                      ${([
                        ["support", "支持采纳"],
                        ["conditional", "附条件采纳"],
                        ["against", "反对 / 不采纳"],
                      ] as const)
                        .map(
                          ([val, label]) => `
                        <label class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                          curStance === val ? "border-primary bg-primary/10 font-semibold text-primary" : "border-border bg-card text-foreground hover:bg-muted/40"
                        }">
                          <input type="radio" name="stance" value="${val}" ${curStance === val ? "checked" : ""} class="accent-primary" />
                          <span>${label}</span>
                        </label>`
                        )
                        .join("")}
                    </div>
                  </div>

                  <label class="block space-y-1">
                    <span class="text-[11px] font-medium text-muted-foreground">核对结论与改稿指引</span>
                    <input
                      type="text"
                      name="note"
                      value="${escapeHtml(saved?.note || "")}"
                      placeholder="例如：采纳动作呼应思路，#23 必须保留 back door 以衔接 #37/#38 反击"
                      class="input w-full bg-card text-xs"
                    />
                  </label>

                  <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span class="text-[10.5px] text-muted-foreground">${saved ? `上次核对：${escapeHtml(saved.checkedAt)}` : "提交后将计入顶栏知乎核对闭环"}</span>
                    <div class="flex items-center gap-1.5">
                      ${
                        saved
                          ? `<button
                              type="button"
                              hx-post="/hx/workbench/${p.id}/zhihu-leads/remove?leadKey=${encodeURIComponent(lead.key)}"
                              hx-target="#main-view"
                              hx-swap="innerHTML show:none"
                              class="btn"
                              data-variant="ghost"
                              data-size="xs"
                            >撤回核对</button>`
                          : ""
                      }
                      <button type="submit" class="btn" data-variant="primary" data-size="xs">
                        ${icon("check", "size-3")}
                        <span>${saved ? "更新核对结论" : "记录核对结论"}</span>
                      </button>
                    </div>
                  </div>
                </form>
              </details>`;
              })
              .join("")}
          </div>
        </section>`;
      })()}

      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-bold tracking-[-0.01em] whitespace-nowrap">知乎语境转译规则</h2>
          <span class="zb-chip ${enabledCount === p.insights.length ? "zb-tone-ok" : "zb-tone-info"}">已启用 <span class="zb-num">${enabledCount}/${p.insights.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">统一四段证据：原句 → 问题/误读 → 知乎依据 → 本地化改法</p>
      </header>

      <!-- Active Translation & Idiom Rules (Unified 4-Part Evidence Card) -->
      <div class="grid gap-3.5">
        ${p.insights
          .map((ins) => {
            const corpusMatch =
              ins.origin !== "ai" && ins.origin !== "manual"
                ? IDIOM_PROVERB_CORPUS.find((e) => e.term === ins.term || e.pattern.test(ins.term))
                : undefined;
            const displayLiteral = corpusMatch ? corpusMatch.literalByLang[lang] || ins.literal : ins.literal;
            const displayLocalized = corpusMatch ? corpusMatch.localizedByLang[lang] || ins.localized : ins.localized;

            const matchedCue = ins.sourceQuote
              ? dramaCues.find((c) => c.zh === ins.sourceQuote)
              : dramaCues.find((c) => c.zh.includes(ins.term));
            const sourceQuote = ins.sourceQuote || matchedCue?.zh || "";
            const sourceMeta = matchedCue
              ? `字幕 #${String(matchedCue.index).padStart(2, "0")} · ${matchedCue.speaker}`
              : ins.sourceFile || "剧集台词";

            const originChip =
              ins.origin === "ai"
                ? `<span class="zb-chip zb-tone-info">AI 检索生成</span>`
                : ins.origin === "corpus"
                  ? `<span class="zb-chip zb-tone-neutral">语料库选用</span>`
                  : ins.origin === "manual"
                    ? `<span class="zb-chip zb-tone-neutral">手动添加</span>`
                    : `<span class="zb-chip zb-tone-ok">知乎实检</span>`;
            const staleLangBadge =
              ins.origin === "ai" && ins.lang && ins.lang !== lang
                ? `<span class="zb-chip zb-tone-warn">原语种：${LANG_META[ins.lang].short}</span>`
                : "";
            const zhihuHref = zhihuLinkHref(ins.zhihuUrl, `${ins.term} ${langMeta.short} 本地化 翻译`);
            const zhihuTitle = ins.zhihuTitle || ins.zhihuCite.split("·")[0].trim() || `在知乎检索「${ins.term}」`;
            const grounded = isRealZhihuPost(ins.zhihuUrl);
            const isRtl = lang === "ar";

            return `
          <article class="zb-ev-card ${ins.enabled ? "zb-tone-info" : "zb-tone-neutral opacity-65"}">
            <div class="zb-ev-card-head">
              <div class="flex min-w-0 flex-wrap items-center gap-2">
                <h3 class="text-base font-bold text-foreground">${escapeHtml(ins.term)}</h3>
                <span class="zb-chip ${ins.enabled ? "zb-tone-ok" : "zb-tone-neutral"}">${ins.enabled ? icon("check", "size-3") : ""}${ins.enabled ? "已启用" : "已停用"}</span>
                ${originChip}
                ${staleLangBadge}
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  hx-post="/hx/workbench/${p.id}/insights/${ins.id}/toggle"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap"
                  data-variant="outline"
                  data-size="xs"
                >${ins.enabled ? "停用" : "启用"}</button>
                <button
                  type="button"
                  hx-post="/hx/workbench/${p.id}/insights/${ins.id}/delete"
                  hx-confirm="确认删除转译规则「${escapeHtml(ins.term)}」吗？删除后将不再应用到后续字幕转译。"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn text-muted-foreground hover:text-destructive"
                  data-variant="ghost"
                  data-size="icon-xs"
                  aria-label="删除规则"
                >${icon("trash", "size-3.5")}</button>
              </div>
            </div>

            <div class="zb-ev-flow">
              ${sourceQuote ? `
                <div class="zb-ev-step is-source">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文台词</span></span>
                    <span class="text-[11px] font-mono text-muted-foreground">${escapeHtml(sourceMeta)}</span>
                  </div>
                  <p class="text-[13.5px] font-medium leading-relaxed text-foreground">${highlightTerm(sourceQuote, ins.term)}</p>
                </div>` : ""}

              <div class="zb-ev-step is-issue">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 常见直译（${langMeta.short}易失真）</span></div>
                <p class="zb-ev-literal-strike">${escapeHtml(displayLiteral || "—")}</p>
                ${ins.misread ? `<p class="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--warn-ink)]">海外观众会误读成：${escapeHtml(ins.misread)}</p>` : ""}
                ${ins.reason ? `<p class="mt-1 text-xs leading-relaxed text-muted-foreground">${escapeHtml(ins.reason)}</p>` : ""}
              </div>

              <div class="zb-ev-step is-evidence">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${grounded ? "原帖线索 · 待核对" : "知乎检索入口"}</span></div>
                <a
                  href="${escapeHtml(zhihuHref)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="zb-ev-cite-row"
                  title="${escapeHtml(ins.zhihuCite)}"
                >
                  <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
                  <span class="min-w-0 flex-1 truncate">${escapeHtml(zhihuTitle)}</span>
                  ${icon("external", "size-3.5 shrink-0 opacity-75")}
                </a>
              </div>

              <div class="zb-ev-step is-fix">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 推荐本地化表达（${langMeta.short}）</span></div>
                <p class="text-sm font-bold leading-snug text-foreground" ${isRtl ? 'dir="rtl"' : ""}>${escapeHtml(displayLocalized)}</p>
              </div>
            </div>
          </article>`;
          })
          .join("")}
      </div>

      <!-- Collapsible Module 3: Optional Semantic Corpus Drawer (Idioms & Drama Tropes ONLY, synced to active Target Language!) -->
      <details data-drawer-id="semantic-corpus" class="surface-card rounded-xl overflow-hidden">
        <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-foreground">参考语料抽屉：民族谚语与短剧黑话（已切换为 ${langMeta.label}）</span>
            <span class="badge" data-variant="outline">${IDIOM_PROVERB_CORPUS.length} 条可选</span>
          </div>
          <span class="text-[11px] text-primary font-medium">展开按需勾选 / 收起</span>
        </summary>
        <div class="border-t border-border p-4 space-y-3">
          <p class="text-[11px] text-muted-foreground">
            所有预置词条均已按当前目标语种（<strong>${langMeta.label}</strong>）适配；点击单项「选用」仅追加该条，<strong>不会覆盖或清除</strong>你之前由 AI 检索生成的规则，且抽屉将保持展开方便连续勾选。
          </p>
          <div class="grid gap-2.5 sm:grid-cols-2">
            ${IDIOM_PROVERB_CORPUS.map((entry) => {
              const picked = activeTerms.has(entry.term);
              const targetExpr = entry.localizedByLang[lang] || entry.localized;
              return `
                <div class="rounded-lg border ${picked ? "border-primary/40 bg-secondary/35" : "border-border bg-muted/20"} p-3 flex items-start justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-xs font-semibold text-foreground">${escapeHtml(entry.term)}</span>
                      <span class="text-[10px] text-muted-foreground">· ${entry.packLabel}</span>
                    </div>
                    <div class="text-xs text-primary font-medium break-words">${escapeHtml(targetExpr)}</div>
                  </div>
                  <button
                    type="button"
                    hx-post="/hx/workbench/${p.id}/insights/entry?entry=${entry.id}"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="btn shrink-0"
                    data-variant="${picked ? "secondary" : "outline"}"
                    data-size="xs"
                  >${picked ? "已选用" : "+ 选用"}</button>
                </div>`;
            }).join("")}
          </div>
        </div>
      </details>

      <!-- Add Custom Term Rule -->
      <form
        hx-post="/hx/workbench/${p.id}/insights/add"
        hx-target="#main-view"
        hx-swap="innerHTML show:none"
        class="surface-card rounded-xl p-4 space-y-3"
      >
        <div class="text-xs font-medium text-foreground">新增自定义转译规则</div>
        <div class="grid gap-2.5 sm:grid-cols-3">
          <input name="term" type="text" required placeholder="中文原词（如：国潮设计）" class="input text-sm" />
          <input name="literal" type="text" placeholder="易踩坑直译（选填）" class="input text-sm" />
          <input name="localized" type="text" required placeholder="推荐${langMeta.short}表达" class="input text-sm" />
        </div>
        <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input name="reason" type="text" placeholder="改写原因说明（选填）" class="input flex-1 text-sm" />
          <button type="submit" class="btn shrink-0" data-variant="outline" data-size="sm">
            ${icon("plus", "size-3.5")}
            <span>添加规则</span>
          </button>
        </div>
      </form>
    </div>
  `;
}

// Scenario 1: Product Ad Copy + Live Editable SVG/PNG Poster Studio
export function renderDramaContent(p: ProjectData): string {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const isRtl = lang === "ar";
  const limitCpl = p.dramaMaxCpl ?? langMeta.maxCpl;
  const limitCps = p.dramaMaxCps ?? langMeta.maxCps;
  const budgetPresets =
    lang === "ja"
      ? { min: 12, max: 56, compact: 20, standard: 32, relaxed: 42 }
      : lang === "ar"
        ? { min: 20, max: 90, compact: 34, standard: 58, relaxed: 72 }
        : { min: 20, max: 96, compact: 36, standard: 64, relaxed: 78 };

  const cues = p.dramaCues ?? [];
  let prevEnd: number | undefined;
  const analyzed = cues.map((c) => {
    const m = analyzeDramaCue(c, prevEnd, lang, { maxCpl: limitCpl, maxCps: limitCps });
    prevEnd = m.endSec;
    return { cue: c, metrics: m };
  });

  const okCount = analyzed.filter((x) => !x.metrics.needsFix).length;
  const issueCount = analyzed.length - okCount;
  const overLimitCount = analyzed.filter((x) => !x.metrics.cplOk || !x.metrics.cpsOk).length;
  const enabledGlossaryCount = p.insights.filter((i) => i.enabled).length;

  return `
    <div class="space-y-3.5">
      ${renderDramaTheater(p)}
      <!-- Top Studio Header: Diagnostics + AI Glossary Translate + Multi-Format Export + Character Budget -->
      <div class="surface-card rounded-2xl px-4 py-3 space-y-3">
        <div class="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div class="space-y-0.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-sm font-bold text-foreground whitespace-nowrap">双语字幕（中文 + ${langMeta.label}）</h2>
              <span class="zb-chip zb-tone-info">已关联 <span class="zb-num">${enabledGlossaryCount}</span> 条术语</span>
              <span class="zb-chip ${issueCount === 0 ? "zb-tone-ok" : "zb-tone-danger"}">
                ${issueCount === 0 ? `${cues.length} 句节奏达标` : `${issueCount} 条偏长或过短`}
              </span>
            </div>
            <p class="text-xs text-muted-foreground">
              每秒不超过 ${limitCps} 字，单行不超过 ${limitCpl} 字。批量处理会保留双语文件中的原译文和已确认的改编。
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onclick="window.zbAiTranslateDrama?.('${p.id}')"
              class="btn zb-btn-glow whitespace-nowrap"
              data-variant="primary"
              data-size="sm"
            >
              ${icon("sparkles", "size-3.5")}
              <span>AI 分批精译为${langMeta.short}</span>
            </button>

            <div class="zb-seg-group text-xs">
              <button
                type="button"
                onclick="window.zbExportDrama?.('${p.id}', 'srt-bi')"
                class="px-2.5 py-1 rounded-md font-semibold text-foreground hover:bg-card transition-colors cursor-pointer whitespace-nowrap"
                title="下载双语 SRT"
              >双语 SRT</button>
              <button
                type="button"
                onclick="window.zbExportDrama?.('${p.id}', 'srt-en')"
                class="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer whitespace-nowrap"
                title="下载纯${langMeta.short}上架 SRT"
              >纯${langMeta.short} SRT</button>
              <button
                type="button"
                onclick="window.zbExportDrama?.('${p.id}', 'vtt')"
                class="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer whitespace-nowrap"
                title="下载 WebVTT 字幕"
              >VTT</button>
              <button
                type="button"
                onclick="window.zbExportDrama?.('${p.id}', 'ass')"
                class="px-2.5 py-1 rounded-md font-semibold text-primary hover:bg-card transition-colors cursor-pointer whitespace-nowrap"
                title="下载 9:16 竖屏 ASS（可直接进剪映/FFmpeg 压制）"
              >9:16 ASS</button>
            </div>
          </div>
        </div>

        <!-- Character Budget & AI Compression Toolbar -->
        <div class="border-t border-border/70 pt-2.5 flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="font-semibold text-foreground shrink-0">字数上限调整</span>
            <div class="inline-flex items-center rounded-lg bg-muted p-0.5 text-[11px]">
              <button
                type="button"
                onclick="window.zbSetDramaBudget?.('${p.id}', ${budgetPresets.compact})"
                class="px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  limitCpl === budgetPresets.compact ? "bg-card text-primary shadow-xs" : "text-muted-foreground hover:text-foreground"
                }"
              >紧凑 ≤${budgetPresets.compact}</button>
              <button
                type="button"
                onclick="window.zbSetDramaBudget?.('${p.id}', ${budgetPresets.standard})"
                class="px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  limitCpl === budgetPresets.standard ? "bg-card text-primary shadow-xs" : "text-muted-foreground hover:text-foreground"
                }"
              >标准 ≤${budgetPresets.standard}</button>
              <button
                type="button"
                onclick="window.zbSetDramaBudget?.('${p.id}', ${budgetPresets.relaxed})"
                class="px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  limitCpl === budgetPresets.relaxed ? "bg-card text-primary shadow-xs" : "text-muted-foreground hover:text-foreground"
                }"
              >宽松 ≤${budgetPresets.relaxed}</button>
            </div>

            <div class="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/25 px-2.5 py-1">
              <input
                id="drama-budget-cpl"
                type="range"
                min="${budgetPresets.min}"
                max="${budgetPresets.max}"
                step="2"
                value="${limitCpl}"
                oninput="const v = document.getElementById('drama-budget-cpl-val'); if (v) v.textContent = this.value + ' 字符';"
                onchange="window.zbSetDramaBudget?.('${p.id}', Number(this.value))"
                class="w-24 sm:w-28 accent-primary cursor-pointer"
                aria-label="自定义单条字幕字符上限"
              />
              <span id="drama-budget-cpl-val" class="font-mono text-[11px] font-semibold text-primary w-14 text-right">${limitCpl} 字符</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            ${
              overLimitCount > 0
                ? `<button
                    type="button"
                    onclick="window.zbBatchCondenseDrama?.('${p.id}', 'overlimit')"
                    class="btn"
                    data-variant="secondary"
                    data-size="xs"
                    title="使用 AI 将全部超出上限的字幕自动压缩至 ≤ ${limitCpl} 字符"
                  >
                    ${icon("sparkles", "size-3")}
                    <span>AI 压缩超长字幕 (${overLimitCount})</span>
                  </button>`
                : ""
            }
            <button
              type="button"
              onclick="window.zbBatchCondenseDrama?.('${p.id}', 'all')"
              class="btn"
              data-variant="${overLimitCount > 0 ? "outline" : "secondary"}"
              data-size="xs"
              title="使用 AI 按当前单条上限（≤ ${limitCpl} 字符）精简全集字幕字数"
            >
              ${icon("sparkles", "size-3")}
              <span>AI 全集压缩字数</span>
            </button>
          </div>
        </div>
      </div>


      <!-- Editable Bilingual Subtitle Cues (Live-Synced with Theater) -->
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-semibold text-foreground">逐句双语字幕精修</h3>
            <span class="text-xs text-muted-foreground">共 ${cues.length} 句 · 选中可定位放映厅，保存后更新交付稿</span>
          </div>
        </div>

        <div class="surface-card rounded-xl divide-y divide-border overflow-hidden">
          ${analyzed
            .map(({ cue: c, metrics: m }, idx) => {
              return `
              <form
                id="drama-cue-card-${c.id}"
                data-cue-index="${idx}"
                hx-post="/hx/workbench/${p.id}/drama/${c.id}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                onclick="window.zbDramaSelectCue?.(${idx})"
                class="p-4 space-y-3 transition-colors hover:bg-muted/20 ${idx === 0 ? "bg-secondary/20" : ""}"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono font-semibold text-primary">#${String(c.index).padStart(2, "0")}</span>
                    <button type="button" class="zb-th-pill-btn" onclick="event.stopPropagation();window.zbEditScene?.(${idx})">改编这句</button>
                    <input aria-label="第 ${c.index} 句时间码" name="timecode" type="text" value="${escapeHtml(c.timecode)}" class="input h-7 w-56 max-w-full font-mono text-[11px]" />
                    <input aria-label="第 ${c.index} 句角色" name="speaker" type="text" value="${escapeHtml(c.speaker)}" class="input h-7 w-28 text-xs" />
                    <span class="text-[11px] font-mono text-muted-foreground">${m.durationSec}s</span>
                  </div>

                  <div class="flex flex-wrap items-center gap-1.5">
                    <span id="cue-cps-${idx}" data-max-cps="${limitCps}" class="text-xs font-medium ${m.cpsOk ? "text-primary" : "text-destructive"}">
                      ${m.cps} CPS
                    </span>
                    <span id="cue-cpl-${idx}" data-max-cpl="${limitCpl}" class="text-[11px] ${m.cplOk ? "text-muted-foreground" : "text-destructive font-medium"}">
                      · ${m.cpl} 字符
                    </span>
                    ${m.overlap ? `<span class="badge" data-variant="destructive">时间轴重叠</span>` : ""}
                    ${m.tooShort ? `<span class="badge" data-variant="outline">时长 &lt; 0.8s</span>` : ""}
                    ${c.complianceTag ? `<span class="badge" data-variant="secondary">${escapeHtml(c.complianceTag)}</span>` : ""}
                    <div class="inline-flex items-center rounded-md border ${!m.cpsOk || !m.cplOk ? "border-primary/50" : "border-border"} bg-muted/30 overflow-hidden" onclick="event.stopPropagation()">
                      <span class="px-1.5 text-[10px] text-muted-foreground select-none">目标≤</span>
                      <input
                        id="cue-max-${c.id}"
                        type="number"
                        min="8"
                        max="96"
                        value="${m.maxChars}"
                        class="w-11 bg-transparent py-0.5 pr-1 text-center font-mono text-[11px] text-foreground focus:outline-none"
                        title="自定义本条字幕目标字符上限，再点右侧 AI 压字"
                      />
                      <button
                        type="button"
                        onclick="event.stopPropagation(); window.zbCondenseDramaCue?.('${p.id}', '${c.id}', Number(document.getElementById('cue-max-${c.id}')?.value || ${m.maxChars}))"
                        class="px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                          !m.cpsOk || !m.cplOk
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "bg-secondary/75 text-primary hover:bg-secondary"
                        }"
                        title="按设定目标字数调用 AI 压缩本条字幕"
                      >AI 压字</button>
                    </div>
                    <button type="submit" class="btn" data-variant="outline" data-size="xs">保存</button>
                    <button
                      type="button"
                      hx-post="/hx/workbench/${p.id}/drama/${c.id}/delete?step=content"
                      hx-confirm="确认永久删除第 #${String(c.index).padStart(2, "0")} 条字幕吗？删除后将同步重排编号。"
                      hx-target="#main-view"
                      hx-swap="innerHTML"
                      onclick="event.stopPropagation()"
                      class="btn text-muted-foreground hover:text-destructive"
                      data-variant="ghost"
                      data-size="icon-xs"
                      aria-label="删除字幕"
                    >${icon("trash", "size-3.5")}</button>
                  </div>
                </div>

                <div class="grid gap-2.5 sm:grid-cols-2">
                  <div class="rounded-lg bg-muted/60 px-3 py-2">
                    <div class="text-[11px] text-muted-foreground mb-1">中文原台词</div>
                    <textarea
                      name="zh" aria-label="第 ${c.index} 句中文原台词"
                      rows="2"
                      oninput="window.zbDramaLiveEdit?.(${idx}, 'zh', this.value)"
                      class="w-full bg-transparent text-sm leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    >${escapeHtml(c.zh)}</textarea>
                  </div>
                  <div class="rounded-lg border ${m.cpsOk && m.cplOk ? "border-primary/25 bg-secondary/40" : "border-destructive/40 bg-destructive/5"} px-3 py-2">
                    <div class="flex items-center justify-between text-[11px] mb-1">
                      <span class="font-medium ${m.cpsOk && m.cplOk ? "text-primary" : "text-destructive"}">目标语字幕（${langMeta.short}）</span>
                      <span class="font-mono text-muted-foreground">参考 ≤ ${m.maxChars} 字符</span>
                    </div>
                    <textarea
                      name="en" aria-label="第 ${c.index} 句目标语字幕"
                      rows="2"
                      ${isRtl ? 'dir="rtl"' : ""}
                      oninput="window.zbDramaLiveEdit?.(${idx}, 'en', this.value)"
                      class="w-full bg-transparent text-sm leading-relaxed font-medium text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    >${escapeHtml(c.en)}</textarea>
                  </div>
                </div>
                ${c.note ? `<div class="text-[11px] text-muted-foreground">${escapeHtml(c.note)}</div>` : ""}
              </form>`;
            })
            .join("")}
        </div>

        <!-- Add New Subtitle Cue -->
        <form
          hx-post="/hx/workbench/${p.id}/drama/add"
          hx-target="#main-view"
          hx-swap="innerHTML"
          class="surface-card rounded-xl p-4 grid gap-2.5 sm:grid-cols-12 sm:items-center"
        >
          <input name="speaker" type="text" placeholder="角色名" class="input sm:col-span-2 text-sm" />
          <input name="zh" type="text" required placeholder="新增中文台词" class="input sm:col-span-4 text-sm" />
          <input name="en" type="text" placeholder="${langMeta.short}字幕（留空自动生成）" class="input sm:col-span-4 text-sm" />
          <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="sm">
            ${icon("plus", "size-3.5")}
            <span>新增字幕</span>
          </button>
        </form>
      </div>
    </div>
  `;
}

// Step 3: Dual-Engine Screening (Unified 4-Part Evidence Card + Nebula Risk Radar + 4-Lang Native Compliance)
export function renderReviewStep(p: ProjectData, reviewTab: ReviewTab = "adlaw"): string {
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const isRtl = lang === "ar";
  const lawList = store.getAdLawFindings(p);
  const culList = store.getCulturalFindings(p);
  const all = [...lawList, ...culList];
  const openLaw = lawList.filter((f) => !f.selectedOption).length;
  const openCul = culList.filter((f) => !f.selectedOption).length;
  const blockers = all.filter((f) => f.severity === "blocker" && !f.selectedOption).length;
  const openAll = openLaw + openCul;
  const pending = Math.max(0, openAll - blockers);
  const resolved = all.length - openAll;
  const total = all.length;
  const width = (n: number) => (total ? ((n / total) * 100).toFixed(2) + "%" : "0%");
  const marketInfo = MARKET_META[p.market];
  const platInfo = PLATFORM_META[p.platform ?? "general"];

  let guide = `<div class="zb-guide zb-tone-ok">${icon("check", "mt-0.5 size-4 shrink-0")}<span><strong>已处理当前排查项</strong>：点击底部「下一步」，进入场景改编，复核上下文与镜头。</span></div>`;
  if (blockers) {
    guide = `<div class="zb-guide zb-tone-danger">${icon("alert", "mt-0.5 size-4 shrink-0")}<span><strong>先复核 ${blockers} 项重点提示</strong>：先核对上下文和原始资料，再选择改写方案。</span></div>`;
  } else if (pending) {
    guide = `<div class="zb-guide zb-tone-warn">${icon("arrowRight", "mt-0.5 size-4 shrink-0")}<span><strong>还有 ${pending} 项建议处理</strong>：请检查改稿是否保留原意。${reviewTab === "adlaw" ? "可同时切到「当地礼节习俗排查」复核" : "可切回「法规与平台限流」复核"}。</span></div>`;
  }

  const radarTiles = [
    statTile(blockers ? "zb-tone-danger" : "zb-tone-ok", "待优先复核", String(blockers), blockers ? "必须先处理" : "暂无待处理项"),
    statTile(openLaw ? "zb-tone-warn" : "zb-tone-ok", "投放待处理", `${openLaw}/${lawList.length}`, "条款与限流词"),
    statTile(openCul ? "zb-tone-warn" : "zb-tone-ok", "礼节风俗待处理", `${openCul}/${culList.length}`, "五维礼节"),
    statTile("zb-tone-ok", "已处理", `${resolved}/${total}`, "已选定方案"),
  ];

  const renderFindingCard = (f: (typeof all)[number], kind: "adlaw" | "customs") => {
    const resolvedItem = Boolean(f.selectedOption);
    const isBlocker = f.severity === "blocker" && !resolvedItem;
    const tone = isBlocker ? "zb-tone-danger" : resolvedItem ? "zb-tone-ok" : "zb-tone-warn";
    const example = f.options.some(o=>o.id.startsWith("opt-"));
    const statusLabel = isBlocker ? "优先复核" : resolvedItem
      ? example ? "已记录方向" : "已选方案"
      : kind === "adlaw" ? "投放提醒" : "习俗建议";
    const context = "clause" in f ? f.clause : f.dimension;
    const zhihuHref = zhihuLinkHref(f.zhihuUrl, `${marketInfo.short} ${context} ${f.excerpt}`);
    const zhihuTitle = f.zhihuCite ? f.zhihuCite.trim() : kind === "adlaw" ? "查看知乎合规讨论" : "查看知乎礼节踩坑回答";
    const grounded = isRealZhihuPost(f.zhihuUrl);

    return `
      <article class="zb-ev-card ${tone}" ${resolvedItem ? "" : 'data-finding-open="1"'}>
        <div class="zb-ev-card-head">
          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <span class="zb-chip"${isBlocker ? ' style="background:var(--danger);color:#fff"' : ""}>${icon(isBlocker ? "alert" : resolvedItem ? "check" : "shield", "size-3")}<span>${statusLabel}</span></span>
            <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${escapeHtml(context)}"><span>${escapeHtml(context)}</span></span>
            <span class="min-w-0 truncate text-xs text-muted-foreground">${escapeHtml(f.location)}</span>
          </div>
        </div>

        <div class="zb-ev-flow">
          <div class="zb-ev-step is-source">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 命中台词</span></div>
            <p class="text-[13.5px] leading-relaxed text-foreground"><mark class="zb-hit ${resolvedItem ? "zb-tone-ok" : tone}">${escapeHtml(f.excerpt)}</mark></p>
          </div>

          <div class="zb-ev-step is-issue ${isBlocker ? "" : "is-warn"}">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
            <h3 class="text-sm font-bold text-foreground">${escapeHtml(f.title)}</h3>
            <p class="mt-1 text-xs leading-relaxed text-muted-foreground">${escapeHtml(f.reason)}</p>
          </div>

          <div class="zb-ev-step is-evidence">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${grounded ? "原帖线索 · 待核对" : "知乎检索入口"}</span></div>
            <a
              href="${escapeHtml(zhihuHref)}"
              target="_blank"
              rel="noopener noreferrer"
              class="zb-ev-cite-row"
              title="${escapeHtml(zhihuTitle)}"
            >
              <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
              <span class="min-w-0 flex-1 truncate">${escapeHtml(zhihuTitle)}</span>
              ${icon("external", "size-3.5 shrink-0 opacity-75")}
            </a>
          </div>

          ${(() => {
            const isPassCard = /^(law|cul)-pass/.test(f.id);
            const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "").trim();
            const localizedOpts = f.options.map((opt) => ({
              opt,
              preview: opt.preview ? localizeCompliancePreview(opt.id, opt.preview, lang) : "",
            }));
            const distinctPreviews = new Set(localizedOpts.map((x) => norm(x.preview || x.opt.label)));
            const hasDistinctChoices = !isPassCard && localizedOpts.length >= 2 && distinctPreviews.size >= 2;

            if (!hasDistinctChoices) {
              const activeOpt = localizedOpts.find((x) => x.opt.id === f.selectedOption) ?? localizedOpts[0];
              return `
          <div class="zb-ev-step is-fix">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>排查结论</span></div>
            <p class="mt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--ok-ink)]">
              ${icon("check", "size-3.5 shrink-0")}
              <span>${isPassCard ? "未检出需处理的违规或限流问题，无需选择改写方案，可直接进入下一步。" : `当前方案已就绪，无需重复选择${activeOpt?.preview ? `（${escapeHtml(activeOpt.preview)}）` : ""}。`}</span>
            </p>
          </div>`;
            }

            const literalHint = (idx: number, label: string) => {
              if (label.includes("直译") || label.includes("保留")) return `<span class="zb-chip zb-tone-warn text-[10px]">直译 / 原版</span>`;
              if (label.includes("推荐") || idx === 1) return `<span class="zb-chip zb-tone-ok text-[10px]">改写推荐</span>`;
              return `<span class="zb-chip zb-tone-info text-[10px]">可选改写</span>`;
            };

            return `
          <div class="zb-ev-step is-fix">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>${example ? "词库示例 · 仅记录处理方向，不替换整句" : "直译 vs 改写对照（点击切换，右侧放映厅字幕与第 04 步实时联动）"}（${escapeHtml(langMeta.short)}）</span></div>
            <div class="mt-1.5 grid gap-2.5" role="group" aria-label="处理方案">
              ${localizedOpts
                .map(({ opt, preview: localizedPreview }, optIdx) => {
                  const on = f.selectedOption === opt.id;
                  return `
                  <button
                    type="button"
                    aria-pressed="${on}"
                    hx-post="/hx/workbench/${p.id}/review/${kind}/${f.id}?option=${encodeURIComponent(opt.id)}"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="zb-option"
                  >
                    <span aria-hidden="true" class="zb-radio"></span>
                    <span class="min-w-0 flex-1 break-words space-y-1">
                      <span class="flex flex-wrap items-center gap-1.5">
                        ${literalHint(optIdx, opt.label)}
                        <span class="text-sm font-semibold text-foreground">${escapeHtml(opt.label)}</span>
                      </span>
                      ${localizedPreview ? `<span ${isRtl ? 'dir="rtl"' : ""} class="block rounded-md border border-border/60 bg-muted/30 px-2.5 py-1.5 font-mono text-xs leading-relaxed text-foreground ${isRtl ? "text-right" : ""}">${escapeHtml(localizedPreview)}</span>` : ""}
                    </span>
                  </button>`;
                })
                .join("")}
            </div>
          </div>`;
          })()}
        </div>
      </article>`;
  };

  return `
    <section class="space-y-4">
      <div class="space-y-3">
        <div class="grid grid-cols-2 gap-2.5 @2xl:grid-cols-4">${radarTiles.join("")}</div>
        <div class="zb-meter" role="img" aria-label="风险雷达：阻断 ${blockers}，待处理 ${pending}，已处理 ${resolved}">
          <span style="width:${width(blockers)};background:var(--danger)"></span>
          <span style="width:${width(pending)};background:var(--warn)"></span>
          <span style="width:${width(resolved)};background:var(--ok)"></span>
        </div>
        ${guide}
        ${renderRiskScanBar(p)}
      </div>

      <!-- Active Platform Anti-Shadowban Lexicon Banner + Collapsible Reference Drawer -->
      <details data-drawer-id="platform-lexicon" class="surface-card rounded-2xl overflow-hidden">
        <summary class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs cursor-pointer select-none list-none hover:bg-muted/25 transition-colors">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="zb-chip zb-tone-info">${escapeHtml(platInfo.label)}</span>
            <span class="zb-chip zb-tone-neutral">目标语种：${escapeHtml(langMeta.label)}</span>
            <span class="text-foreground/90">${escapeHtml(platInfo.policyHint)}</span>
          </div>
          <span class="text-[11px] font-semibold text-primary shrink-0 whitespace-nowrap">展开平台防限流词库 / 收起</span>
        </summary>
        <div class="border-t border-border/70 px-4 py-3 space-y-2">
          ${PLATFORM_ALGORITHMIC_RULES.filter(
            (r) => (p.platform ?? "general") === "general" || r.platforms.includes(p.platform ?? "general")
          )
            .slice(0, 6)
            .map((r) => {
              const firstOpt = r.options[0];
              const localizedSample = firstOpt ? localizeCompliancePreview(firstOpt.id, firstOpt.preview, lang) : "";
              return `
            <div class="rounded-xl border border-border/80 bg-muted/25 px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="space-y-0.5">
                <div class="flex items-center gap-1.5">
                  <span class="zb-chip zb-tone-neutral">${escapeHtml(r.badge)}</span>
                  <span class="font-semibold text-foreground">${escapeHtml(r.title)}</span>
                </div>
                <div class="text-[11px] text-muted-foreground">
                  推荐安全热词（${escapeHtml(langMeta.short)}）：<span ${isRtl ? 'dir="rtl" class="inline-block font-medium text-foreground/90"' : 'class="font-medium text-foreground/90"'}>${escapeHtml(localizedSample)}</span>
                </div>
              </div>
              <a
                href="${escapeHtml(zhihuLinkHref(undefined, r.zhihuQuery))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline whitespace-nowrap"
              >知乎讨论 ${icon("external", "size-3")}</a>
            </div>`;
            })
            .join("")}
        </div>
      </details>

      <div id="review-tabs-anchor" class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="zb-seg-group @4xl:hidden">
          <button
            type="button"
            hx-get="/hx/workbench/${p.id}/review?tab=adlaw"
            hx-target="#main-view"
            hx-swap="innerHTML"
            aria-pressed="${reviewTab === "adlaw"}"
            class="zb-seg-tab"
          >法规与平台限流 (${lawList.length})${openLaw ? `<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>` : ""}</button>
          <button
            type="button"
            hx-get="/hx/workbench/${p.id}/review?tab=customs"
            hx-target="#main-view"
            hx-swap="innerHTML"
            aria-pressed="${reviewTab === "customs"}"
            class="zb-seg-tab"
          >文化误读与礼节 (${culList.length})${openCul ? `<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>` : ""}</button>
        </div>

        <div class="hidden @4xl:flex items-center gap-2 text-xs text-muted-foreground">
          <span class="zb-chip zb-tone-info">双栏同屏对照</span>
          <span>左栏目标市场法规与平台红线 · 右栏文化误读排查（直译 vs 改写实时联动放映厅）</span>
        </div>

        <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
          <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${escapeHtml(marketInfo.lawFramework)}"><span>适用 · ${escapeHtml(marketInfo.lawFramework)}</span></span>
          ${
            openAll > 0
              ? `<button
                  type="button"
                  hx-post="/hx/workbench/${p.id}/review/apply-best?tab=${reviewTab}"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap"
                  data-variant="primary"
                  data-size="sm"
                >
                  ${icon("sparkles", "size-3.5")}
                  <span>批量记录推荐方案 (${openAll})</span>
                </button>`
              : `<span class="zb-chip zb-tone-ok">${icon("check", "size-3")}已全部选定方案</span>`
          }
          <button
            type="button"
            onclick="window.zbRescanWithAi?.('${p.id}', '${reviewTab}')"
            class="btn whitespace-nowrap"
            data-variant="outline"
            data-size="sm"
          >
            ${icon("refresh", "size-3.5")}
            <span>重新扫描当前内容</span>
          </button>
        </div>
      </div>

      <!-- Dual-Column Split Layout on Desktop (Left: Ad Law & Platform Redlines | Right: Cultural Misreading Literal vs Rewrite) -->
      <div class="grid gap-4 @4xl:grid-cols-2 items-start" data-review-dual-columns>
        <div class="space-y-3 ${reviewTab === "adlaw" ? "" : "max-@4xl:hidden"}" data-review-col="adlaw">
          <header class="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/35 px-3.5 py-2.5">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-primary">${icon("shield", "size-4")}</span>
              <h2 class="text-xs font-bold text-foreground truncate">目标市场法规与平台红线扫描</h2>
            </div>
            <span class="zb-chip ${openLaw ? "zb-tone-warn" : "zb-tone-ok"} text-[11px] shrink-0">${openLaw ? `${openLaw} 待处理` : `${lawList.length} 项已通过`}</span>
          </header>
          <div class="space-y-3.5">
            ${lawList.map((f) => renderFindingCard(f, "adlaw")).join("") ||
              `<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${icon("check", "size-4 text-[var(--ok)]")}当前剧集内容未命中目标市场法规或平台红线。</p>`}
          </div>
        </div>

        <div class="space-y-3 ${reviewTab === "customs" ? "" : "max-@4xl:hidden"}" data-review-col="customs">
          <header class="flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-secondary/35 px-3.5 py-2.5">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-primary">${icon("globe", "size-4")}</span>
              <h2 class="text-xs font-bold text-foreground truncate">文化误读排查（直译 vs 改写对照）</h2>
            </div>
            <span class="zb-chip ${openCul ? "zb-tone-warn" : "zb-tone-ok"} text-[11px] shrink-0">${openCul ? `${openCul} 待处理` : `${culList.length} 项已选定`}</span>
          </header>
          <div class="space-y-3.5">
            ${culList.map((f) => renderFindingCard(f, "customs")).join("") ||
              `<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${icon("check", "size-4 text-[var(--ok)]")}当前剧集内容未检出待处理的文化误读项。</p>`}
          </div>
        </div>
      </div>

      <ul aria-label="五维礼节状态" class="zb-header bottom-3 z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-border p-1.5 text-xs @2xl:grid-cols-5 lg:sticky">
        ${CULTURAL_DIMS.map((dimension) => {
          const findings = culList.filter((finding) => finding.dimension === dimension);
          const left = findings.filter((f) => !f.selectedOption).length;
          const tone = left ? "zb-tone-warn" : findings.length ? "zb-tone-ok" : "zb-tone-neutral";
          return `<li class="${tone} flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--tone-soft)] px-2 py-1.5 text-center font-medium text-foreground"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="min-w-0 truncate">${dimension}<span class="text-[var(--tone-ink)]">${left ? " · " + left + " 待处理" : findings.length ? " · 已处理" : ""}</span></span></li>`;
        }).join("")}
      </ul>
    </section>
  `;
}
