import { stageOptions } from "../drama/conflict";
import { inspectDelivery } from "../drama/adaptation/delivery";
import { hasLiveLlm } from "../engine/llm";
import { cueNo } from "../drama/adaptation/model";
import { DRAMA_SAMPLE_PRESETS } from "../drama/sampleLibrary";
import { DEFAULT_TONE, LANG_META, MARKET_META, PLATFORM_META, TONE_OPTIONS, SCENARIO_META, store, type MarketKey, type ScenarioKey } from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml } from "./home";

export type ExportTab = "primary" | "compliance" | "glossary";

export function wrapDialog(title: string, subtitle: string, bodyHtml: string, maxWidth = "max-w-lg"): string {
  return `
    <div data-modal-backdrop class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div class="w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-xl border border-border bg-card shadow-lg overflow-hidden">
        <div class="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-foreground truncate">${escapeHtml(title)}</h2>
            <p class="text-xs text-muted-foreground mt-0.5">${escapeHtml(subtitle)}</p>
          </div>
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn shrink-0"
            data-variant="ghost"
            data-size="icon-sm"
            aria-label="关闭弹窗"
          >${icon("x", "size-4")}</button>
        </div>
        <div class="p-5 overflow-y-auto">${bodyHtml}</div>
      </div>
    </div>
  `;
}

export function renderNewProjectModal(defaultScenario: ScenarioKey = "drama"): string {
  const markets: MarketKey[] = ["US", "GCC", "JP", "EU"];
  const isProduct = defaultScenario === "product";

  return wrapDialog(
    "新建出海项目",
    "选择项目类型，上传文件或直接粘贴内容。",
    `
      <form
        onsubmit="window.zbCreateProject?.(event, this); return false;"
        class="space-y-4"
      >
        <input id="proj-mock-preset" type="hidden" name="mockPreset" value="" />
        <div class="space-y-1.5">
          <label for="proj-name" class="text-xs font-medium text-foreground">项目名称</label>
          <input id="proj-name" name="name" type="text" required placeholder="${defaultScenario === "drama" ? "例如：《豪门认亲：别动我保洁养母》" : "例如：钉钉 DingTalk A1 · AI 录音卡首次出海北美"}" class="input w-full" />
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="proj-scenario" class="text-xs font-medium text-foreground">项目类型</label>
            <select
              id="proj-scenario"
              name="scenario"
              class="select w-full"
              onchange="var t=document.getElementById('proj-text'),d=document.getElementById('proj-draft-section'),p=document.getElementById('proj-evidence-picks'),s=document.getElementById('proj-drama-samples'),df=document.getElementById('proj-drama-featured'),pf=document.getElementById('proj-product-samples'),mp=document.getElementById('proj-mock-preset'); if(mp) mp.value=''; if(t) t.placeholder = this.value==='drama' ? '可直接粘贴标准 SRT 时间轴，或按行输入：\\n管家：三年之期已到，恭迎大小姐回府！\\n继母：还不快跪下磕头认错！' : '可补充粘贴原始产品参数、研发说明或知乎评测长文（留空亦可仅靠上方上传的文件）'; if(d) d.classList.toggle('hidden', this.value==='drama'); if(p) p.classList.toggle('hidden', this.value==='drama'); if(s) s.classList.toggle('hidden', this.value!=='drama'); if(df) df.classList.toggle('hidden', this.value!=='drama'); if(pf) pf.classList.toggle('hidden', this.value==='drama'); window.zbChangeUploadScenario?.(this);"
            >
              <option value="drama" ${!isProduct ? "selected" : ""}>${SCENARIO_META.drama.label}</option>
              <option value="product" ${isProduct ? "selected" : ""}>${SCENARIO_META.product.label}</option>
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-market" class="text-xs font-medium text-foreground">目标市场（法规与风俗基准）</label>
            <select id="proj-market" name="market" class="select w-full">
              ${markets.map((m) => `<option value="${m}">${MARKET_META[m].label}</option>`).join("")}
            </select>
          </div>
        </div>


        <fieldset id="proj-drama-settings" class="grid gap-3 sm:grid-cols-3 ${isProduct ? "hidden" : ""}" ${isProduct ? "disabled" : ""}>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>目标语种</span>
            <select id="proj-lang" name="targetLang" class="select w-full">
              <option value="">按地区推荐</option>
              ${Object.entries(LANG_META).map(([key, meta]) => `<option value="${key}">${meta.label}</option>`).join("")}
            </select>
          </label>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>发布平台</span>
            <select id="proj-platform" name="platform" class="select w-full">
              ${Object.entries(PLATFORM_META).map(([key, meta]) => `<option value="${key}" ${key === "tiktok" ? "selected" : ""}>${meta.label}</option>`).join("")}
            </select>
          </label>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>语气</span>
            <select id="proj-tone" name="tone" class="select w-full">
              ${TONE_OPTIONS.map((tone) => `<option value="${tone}" ${tone === DEFAULT_TONE ? "selected" : ""}>${tone}</option>`).join("")}
            </select>
          </label>
          <div class="sm:col-span-3 grid gap-2 text-xs leading-relaxed text-muted-foreground">
            <label>制作阶段<select id="proj-stage" name="productionStage" class="select w-full">${stageOptions()}</select></label>
            <label class="flex items-start gap-2"><input class="mt-0.5" name="dramaSync" type="checkbox" value="yes">
              <span>同步到当前工作台后端。默认仅存此浏览器，清理浏览器数据会丢失本地项目。</span></label>
            ${hasLiveLlm() ? `<label class="flex items-start gap-2"><input class="mt-0.5" name="automaticDrama" type="checkbox" value="yes">
              <span>本次允许自动分析。剧本、设置会发送到已配置的模型，并可按关键词检索知乎。刷新后关闭。</span></label>` : ""}
          </div>
        </fieldset>

        <!-- Featured Live Demo Pack: Drama (《豪门认亲：别动我保洁养母》 with mock bilingual video tracks) -->
        <div id="proj-drama-featured" class="${isProduct ? "hidden" : ""} rounded-xl border border-primary/35 bg-[var(--info-soft)]/55 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">${icon("sparkles", "size-3.5 text-primary")}<span>主推演示素材 · 含中美双版成片视频（Mock 素材）</span></span>
            <span class="zb-chip zb-tone-info text-[10px]">北美 US · 46 句 + 双片视频</span>
          </div>
          <button
            type="button"
            data-featured-preset="gate"
            onclick="window.zbApplyGateDramaPreset?.()"
            class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-primary/30 bg-card px-3 py-2.5 text-left transition-all hover:border-primary hover:bg-secondary/35"
          >
            <div class="min-w-0 space-y-0.5">
              <div class="text-xs font-bold text-foreground">《豪门认亲：别动我保洁养母》EP08 · 正门揭牌</div>
              <div class="text-[11px] text-muted-foreground leading-snug">一键载入 46 句原片 SRT、跨集大纲与中式原片视频轨（01:59），一步步动画演示四步工作流与中美成片交付。</div>
            </div>
            <span class="btn shrink-0" data-variant="primary" data-size="xs">一键载入</span>
          </button>
        </div>

        <!-- Featured Live Demo Pack: Product (钉钉 DingTalk A1 original materials) -->
        <div id="proj-product-samples" class="${isProduct ? "" : "hidden"} rounded-xl border border-primary/35 bg-[var(--info-soft)]/55 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">${icon("sparkles", "size-3.5 text-primary")}<span>主推演示素材 · 原始官方文件 + 待审北美初稿</span></span>
            <span class="zb-chip zb-tone-info text-[10px]">北美 US · 3 份原始文件</span>
          </div>
          <button
            type="button"
            data-featured-preset="dingtalk-a1"
            onclick="window.zbApplyDingtalkPreset?.()"
            class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-primary/30 bg-card px-3 py-2.5 text-left transition-all hover:border-primary hover:bg-secondary/35"
          >
            <div class="min-w-0 space-y-0.5">
              <div class="text-xs font-bold text-foreground">钉钉 DingTalk A1 · AI 录音卡首次出海北美</div>
              <div class="text-[11px] text-muted-foreground leading-snug">一键载入官方硬件参数表、快速了解与待审北美推广初稿（对应 product_materials/DingTalk_A1/），动画演示从新建到海报交付全流程。</div>
            </div>
            <span class="btn shrink-0" data-variant="primary" data-size="xs">一键载入</span>
          </button>
        </div>

        <!-- Built-in Real SRT Sample Packs for Judges (Drama only) -->
        <details id="proj-drama-samples" class="${isProduct ? "hidden" : ""} space-y-2 rounded-xl border border-primary/25 bg-secondary/25 p-3">
          <summary class="cursor-pointer text-sm font-medium">更多剧本样例：从 ${DRAMA_SAMPLE_PRESETS.length} 组 SRT 示例中选择</summary>
          <div class="grid gap-1.5 sm:grid-cols-2">
            ${DRAMA_SAMPLE_PRESETS.map(
              (preset) => `
              <button
                type="button"
                data-drama-sample="${preset.id}"
                onclick="window.zbApplyDramaSample?.('${preset.id}')"
                class="flex flex-col items-start gap-1 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-all cursor-pointer hover:border-primary/50 hover:bg-secondary/30"
              >
                <div class="flex w-full items-center justify-between gap-1.5">
                  <span class="text-xs font-semibold text-foreground truncate">${escapeHtml(preset.title)}</span>
                  <span class="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">${escapeHtml(preset.badge)}</span>
                </div>
                <span class="text-[10.5px] text-muted-foreground leading-snug line-clamp-1">${escapeHtml(preset.highlight)}</span>
              </button>`
            ).join("")}
          </div>
        </details>

        <div class="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span id="proj-source-heading" class="text-xs font-semibold text-foreground">${isProduct ? "① 原始产品素材" : "上传剧本或字幕（可多选或追加）"}</span>
            <span class="zb-chip zb-tone-info text-[10px]">作为核验依据</span>
          </div>
          <div id="proj-evidence-picks" class="flex ${isProduct ? "" : "hidden"} flex-wrap gap-1.5">
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','产品说明书/白皮书')">📄 说明书 / 白皮书</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','硬件规格表')">📊 硬件规格 / 参数表</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','研发说明/文档')">📝 研发说明 / 工程文档</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','认证/检测报告')">🛡️ 合规认证 / 检测报告</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','原始产品素材')">📁 其他 / 批量上传</button>
          </div>
          <label
            for="proj-file-input"
            class="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border bg-card/80 px-4 py-3 text-center cursor-pointer hover:border-primary/50 hover:bg-secondary/30 transition-colors"
          >
            <span class="text-primary">${icon("upload", "size-4")}</span>
            <span id="proj-file-label" class="text-xs font-medium text-foreground">点击选择一份或多份 ${!isProduct ? ".srt / .md / .txt / .csv" : "原始素材文件（不限类别对应格式）"}</span>
            <span id="proj-format-note" class="text-[11px] text-muted-foreground">${isProduct ? "支持 .pdf / .docx / .md / .txt / .csv" : "支持中文或双语字幕，已有译文会保留"}</span>
            <input
              id="proj-file-input"
              type="file"
              multiple
              accept="${!isProduct ? ".srt,.md,.txt,.csv" : ".srt,.md,.txt,.csv,.docx,.pdf"}"
              class="sr-only"
              onchange="window.zbReadUploadFiles?.(this)"
            />
            <input id="proj-files-json" type="hidden" name="filesJson" value="[]" />
          </label>
          <div id="proj-file-list" class="flex flex-wrap gap-1.5 empty:hidden pt-0.5"></div>
          <div class="space-y-1 pt-1">
            <label for="proj-text" class="text-[11px] font-medium text-muted-foreground">${!isProduct ? "短剧字幕 / 剧本内容" : "或直接粘贴原始产品资料（可选）"}</label>
            <textarea
              id="proj-text"
              name="rawText"
              rows="2"
              placeholder="${
                !isProduct
                  ? "可直接粘贴标准 SRT 时间轴，或按行输入：\n管家：三年之期已到，恭迎大小姐回府！\n继母：还不快跪下磕头认错！"
                  : "可补充粘贴产品规格参数、工程笔记或知乎评测长文（已上传文件时可留空）"
              }"
              class="textarea w-full text-xs"
            ></textarea>
          </div>
        </div>

        <div id="proj-draft-section" class="${isProduct ? "space-y-2" : "hidden space-y-2"} rounded-xl border border-dashed border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/45 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-foreground">② 宣传推广文案（可选 · 分开上传或粘贴）</span>
            <span id="proj-mode-badge" class="zb-chip zb-tone-ok text-[10px]">留空 = 根据原始素材生成文案</span>
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">
            <strong>有推广文案</strong>：系统将对照上方原始素材审核并合规修改；<strong>留空不传</strong>：系统将直接根据上方原始素材为您生成海外推广文案。
          </p>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','','广告/详情页文案')">📣 广告 / 详情页文案</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','','社媒推广文案')">🎬 社媒 / 短视频推广稿</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','','待审宣传文案')">📄 其他待审文案</button>
            <span class="text-[10px] text-muted-foreground">（均支持 .pdf/.docx/.md/.txt/.csv）</span>
            <input
              id="proj-draft-file-input"
              type="file"
              multiple
              accept=".srt,.md,.txt,.csv,.docx,.pdf"
              class="sr-only"
              onchange="window.zbReadDraftFiles?.(this)"
            />
            <input id="proj-draft-files-json" type="hidden" name="draftFilesJson" value="[]" />
          </div>
          <div id="proj-draft-file-list" class="flex flex-wrap gap-1.5 empty:hidden"></div>
          <textarea
            id="proj-draft-text"
            name="draftText"
            rows="2"
            oninput="window.zbSyncModalModeBadge?.()"
            placeholder="如有现成宣传推广文案，可粘贴在此（系统将逐条审核修改）；留空则自动根据原始素材从零生成推广文案"
            class="textarea w-full bg-card text-xs"
          ></textarea>
        </div>

        <p class="text-xs leading-relaxed text-muted-foreground">请使用有权处理的素材。手动调用 AI 或检索时会发送所需内容。产品广告项目会尝试同步到工作台后端。</p>
        <div class="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >取消</button>
          <button type="submit" class="btn" data-variant="primary" data-size="sm">创建并进入工作台</button>
        </div>
      </form>
    `,
    "max-w-2xl"
  );
}

export function renderExportModal(projectId: string, tab: ExportTab = "primary"): string {
  const p = store.get(projectId);
  const drama = p.scenario === "drama" && tab === "primary";
  const blocks = drama ? inspectDelivery(p).filter(i => i.severity === "stop") : [];
  const primary = store.buildPrimaryExport(p);
  const glossary = p.insights
    .filter((i) => i.enabled)
    .map((i) => `${i.term}  →  ${i.localized}\n依据：${i.reason}`)
    .join("\n\n");

  const content =
    tab === "compliance"
      ? store.buildComplianceReport(p)
      : tab === "glossary"
        ? glossary || "暂无启用中的术语策略。"
        : primary.content;

  const ext = tab === "primary" ? primary.ext : tab === "compliance" ? "md" : "txt";
  const filename = `${p.id}-${tab}.${ext}`;

  const tabs: [ExportTab, string][] = [
    ["primary", primary.label],
    ["compliance", "合规与礼节排查单"],
    ["glossary", "知乎语境术语表"],
  ];

  return wrapDialog(
    `导出交付包 · ${p.name}`,
    `${SCENARIO_META[p.scenario].label} · ${MARKET_META[p.market].label}`,
    `
      <div class="space-y-4">
        <div class="inline-flex items-center rounded-md bg-muted p-0.5">
          ${tabs
            .map(
              ([key, label]) => `
            <button
              type="button"
              hx-get="/hx/modal/export/${p.id}?tab=${key}"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                tab === key ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }"
            >${label}</button>`
            )
            .join("")}
        </div>

        ${blocks.length ? `<div role="alert" class="zb-ad-alert"><b>暂停正式交付 · ${blocks.length} 项冲突</b><br>${blocks.slice(0,3).map(i => cueNo(i.index)+" "+escapeHtml(i.message)).join("<br>")}</div>
        <button type="button" class="btn" data-variant="outline" onclick="window.zbDownloadReview?.('${p.id}')">下载审阅稿 .srt</button>` : ""}
        ${drama ? '<p class="text-xs text-muted-foreground">双语 SRT 保留原始中文，仅供内部校对。投放时请下载纯目标语，并核对画面中的文字。</p>' : ""}
        <pre id="export-preview" class="max-h-64 overflow-auto rounded-lg border border-border bg-muted/50 p-3.5 text-xs font-mono text-foreground whitespace-pre-wrap">${escapeHtml(content)}</pre>

        <div class="flex flex-wrap items-center justify-end gap-2">
          ${drama && !blocks.length ? `<button class="btn" data-size="sm" data-variant="outline" type="button" onclick="window.zbExportDrama?.('${p.id}','srt-en')">纯目标语 SRT</button>` : ""}
          <button
            type="button"
            ${blocks.length ? "disabled" : ""}
            onclick="${drama ? `window.zbExportDrama?.('${p.id}','srt-bi',true)` : `window.zbDownloadText?.('${filename}', document.getElementById('export-preview')?.textContent || '');`}"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >
            ${icon("download", "size-3.5")}
            <span>${blocks.length ? "请先修正冲突" : "下载 ."+ext}</span>
          </button>
          <button
            type="button"
            onclick="window.zbCopyPreview(${Boolean(blocks.length)})"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >
            ${icon("copy", "size-3.5")}
            <span>${blocks.length ? "复制审阅稿" : "复制内容"}</span>
          </button>
        </div>
      </div>
    `,
    "max-w-xl"
  );
}

export function renderArchitectureModal(): string {
  const layers = [
    ["短剧改编与交付", "连看上下句，在保真译制、文化适配和本土翻拍之间做选择。确认后导出字幕和分镜。"],
    ["延伸到产品广告", "短剧片尾按发行简报核对免费范围，产品海报按规格表核对卖点。两个场景都保留原始依据，由人确认最终表达。"],
    ["真实文件解析与本地持久化", "支持上传真实 .srt / .md / .txt / .csv 文件自动拆句，新建短剧默认保存在浏览器，可选择同步到工作台后端。试读记录仅保存在本机。"],
    ["双引擎法规与礼节排查", "结合目标市场和平台标记待核对的表达。编辑可以选用、保留或手改，发行前仍需人工复核。"],
    ["可选接入实时大模型 API", "由工作台后端提供模型和检索能力。模型离线时可使用内置示例、规则检查和手动编辑。"],
  ];
  return wrapDialog(
    "Zhihu Bridge 产品架构",
    "以短剧出海为主的跨文化改编工作台。",
    `
      <div class="space-y-3">
        ${layers
          .map(
            ([t, d]) => `
          <div class="rounded-lg border border-border bg-muted/30 p-3.5">
            <div class="text-sm font-medium text-primary">${t}</div>
            <p class="text-xs text-muted-foreground mt-1 leading-relaxed">${d}</p>
          </div>`
          )
          .join("")}
        <div class="flex justify-end pt-2">
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >知道了</button>
        </div>
      </div>
    `
  );
}
