import { activeEngineLabel, getBackendCapabilities, hasLiveLlm, loadLlmConfig } from "../engine/llm";
import { MARKET_META, SCENARIO_META, store, type MarketKey, type ScenarioKey } from "../mock/store";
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

export function renderNewProjectModal(defaultScenario: ScenarioKey = "product"): string {
  const markets: MarketKey[] = ["US", "GCC", "JP", "EU"];
  const isProduct = defaultScenario === "product";

  return wrapDialog(
    "新建出海项目",
    isProduct
      ? "原始产品素材与宣传推广文案分开上传：有推广文案时审核修改，无文案时根据原始素材直接生成。"
      : "上传真实文档/SRT 字幕或粘贴中文内容，系统将立即解析并生成可编辑成品。",
    `
      <form
        hx-post="/hx/projects/create"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="space-y-4"
      >
        <div class="space-y-1.5">
          <label for="proj-name" class="text-xs font-medium text-foreground">项目名称</label>
          <input id="proj-name" name="name" type="text" required placeholder="${defaultScenario === "drama" ? "例如：《逆袭千金》第 2 集" : "例如：DJI Osmo Action 5 Pro 北美投放"}" class="input w-full" />
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="proj-scenario" class="text-xs font-medium text-foreground">项目类型</label>
            <select
              id="proj-scenario"
              name="scenario"
              class="select w-full"
              onchange="var t=document.getElementById('proj-text'),d=document.getElementById('proj-draft-section'),p=document.getElementById('proj-evidence-picks'); if(t) t.placeholder = this.value==='drama' ? '可直接粘贴标准 SRT 时间轴，或按行输入：\\n管家：三年之期已到，恭迎大小姐回府！\\n继母：还不快跪下磕头认错！' : '可补充粘贴原始产品参数、研发说明或知乎评测长文（留空亦可仅靠上方上传的文件）'; if(d) d.classList.toggle('hidden', this.value==='drama'); if(p) p.classList.toggle('hidden', this.value==='drama'); window.zbChangeUploadScenario?.(this);"
            >
              <option value="product" ${isProduct ? "selected" : ""}>${SCENARIO_META.product.label}</option>
              <option value="drama" ${!isProduct ? "selected" : ""}>${SCENARIO_META.drama.label}</option>
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-market" class="text-xs font-medium text-foreground">目标市场（法规与风俗基准）</label>
            <select id="proj-market" name="market" class="select w-full">
              ${markets.map((m) => `<option value="${m}">${MARKET_META[m].label}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-foreground">${isProduct ? "① 原始产品素材（事实底座 · 自己选择文件上传）" : "上传素材文件（支持一次多选或连续追加）"}</span>
            <span class="zb-chip zb-tone-info text-[10px]">作为核验依据</span>
          </div>
          <div id="proj-evidence-picks" class="${isProduct ? "flex" : "hidden"} flex-wrap gap-1.5">
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','.pdf','产品说明书/白皮书')">📄 说明书/白皮书 (.pdf)</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','.csv','硬件规格表')">📊 规格表 (.csv)</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','.md,.txt,.docx','研发说明/文档')">📝 工程文档 (.md/.txt/.docx)</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','.pdf','认证/检测报告')">🛡️ 合规认证 (.pdf)</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','.srt,.md,.txt,.csv,.docx,.pdf','原始产品素材')">📁 全部格式多选</button>
          </div>
          <label
            for="proj-file-input"
            class="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border bg-card/80 px-4 py-3 text-center cursor-pointer hover:border-primary/50 hover:bg-secondary/30 transition-colors"
          >
            <span class="text-primary">${icon("upload", "size-4")}</span>
            <span id="proj-file-label" class="text-xs font-medium text-foreground">点击选择一份或多份 ${!isProduct ? ".srt / .md / .txt / .csv" : ".pdf / .csv / .md / .txt / .docx"} 原始素材</span>
            <span class="text-[11px] text-muted-foreground">可按上方类型快捷筛选，也可直接点击此区域批量多选</span>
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
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','.docx','待审宣传文案')">📝 上传 Word 初稿 (.docx)</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','.md,.txt','待审宣传文案')">📄 上传文本稿 (.md/.txt)</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','.docx,.md,.txt,.pdf','待审宣传文案')">📁 其他文档格式</button>
            <input
              id="proj-draft-file-input"
              type="file"
              multiple
              accept=".docx,.md,.txt,.pdf"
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

export function renderApiSettingsModal(): string {
  const cfg = loadLlmConfig();
  const caps = getBackendCapabilities();
  const live = hasLiveLlm();

  return wrapDialog(
    "AI 引擎与知乎开放平台配置",
    "推荐使用硅基流动（单 Key 同时驱动 DeepSeek 文本推理与 Kolors/Z-Image 产品主视觉生图）。服务端环境变量 Key 会自动生效，也可在此覆盖。",
    `
      <form
        id="api-settings-form"
        hx-post="/hx/settings/llm"
        hx-target="#modal-root"
        hx-swap="innerHTML"
        class="space-y-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/35 px-3.5 py-2.5 text-xs">
          <span class="text-muted-foreground">当前驱动引擎</span>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="badge" data-variant="${live ? "secondary" : "outline"}">${escapeHtml(activeEngineLabel())}</span>
            ${caps.siliconflowConfigured ? '<span class="badge" data-variant="secondary">服务端硅基流动已就绪</span>' : ""}
            ${caps.zhihuLive ? '<span class="badge" data-variant="secondary">知乎实检已就绪</span>' : ""}
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="llm-provider" class="text-xs font-medium text-foreground">AI 引擎来源</label>
          <select
            id="llm-provider"
            name="provider"
            class="select w-full"
            onchange="var ext=document.getElementById('llm-external-fields'),urlRow=document.getElementById('llm-url-row'),imgRow=document.getElementById('llm-image-row'),u=document.getElementById('llm-url'),m=document.getElementById('llm-model'); if(this.value==='codex-cli'){if(ext)ext.classList.add('hidden');}else{if(ext)ext.classList.remove('hidden');if(urlRow)urlRow.classList.toggle('hidden', this.value==='siliconflow');if(imgRow)imgRow.classList.toggle('hidden', this.value!=='siliconflow');if(this.value==='siliconflow'){if(u)u.value='https://api.siliconflow.cn/v1';if(m)m.value='deepseek-ai/DeepSeek-V3';}else if(this.value==='gemini'){if(u)u.value='https://generativelanguage.googleapis.com/v1beta';if(m)m.value='gemini-2.5-flash';}else{if(u)u.value='https://api.siliconflow.cn/v1';if(m)m.value='deepseek-ai/DeepSeek-V3';}}"
          >
            <option value="siliconflow" ${cfg.provider === "siliconflow" ? "selected" : ""}>硅基流动 SiliconFlow（推荐 · 文本推理 + 产品图生图双模态）</option>
            <option value="openai" ${cfg.provider === "openai" ? "selected" : ""}>OpenAI 兼容 API（自定义 Base URL）</option>
            <option value="gemini" ${cfg.provider === "gemini" ? "selected" : ""}>Google Gemini 原生 API</option>
            <option value="codex-cli" ${cfg.provider === "codex-cli" ? "selected" : ""}>本机 Codex Agent（本地开发 CLI）</option>
          </select>
        </div>

        <div id="llm-external-fields" class="space-y-3 ${cfg.provider === "codex-cli" ? "hidden" : ""}">
          <div id="llm-url-row" class="space-y-1.5 ${cfg.provider === "siliconflow" ? "hidden" : ""}">
            <label for="llm-url" class="text-xs font-medium text-foreground">API Base URL</label>
            <input id="llm-url" name="baseUrl" type="url" value="${escapeHtml(cfg.baseUrl)}" class="input w-full text-sm font-mono" />
          </div>
          <div class="space-y-1.5">
            <label for="llm-key" class="text-xs font-medium text-foreground">硅基流动 / 模型 API Key${caps.siliconflowConfigured ? "（服务端已配置，留空则沿用服务端 Key）" : "（仅保存在本机浏览器）"}</label>
            <input id="llm-key" name="apiKey" type="password" value="${escapeHtml(cfg.apiKey)}" placeholder="${caps.siliconflowConfigured ? "已由服务端环境变量注入，留空即可直接调用" : "sk-..."}" class="input w-full text-sm font-mono" />
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="space-y-1.5">
              <label for="llm-model" class="text-xs font-medium text-foreground">文本推理模型</label>
              <input id="llm-model" name="model" type="text" value="${escapeHtml(cfg.model)}" class="input w-full text-sm font-mono" />
            </div>
            <div id="llm-image-row" class="space-y-1.5 ${cfg.provider !== "siliconflow" ? "hidden" : ""}">
              <label for="llm-image-model" class="text-xs font-medium text-foreground">产品图生图模型</label>
              <select id="llm-image-model" name="imageModel" class="select w-full text-xs">
                ${caps.supportedImageModels.map((m) => `<option value="${escapeHtml(m.id)}" ${cfg.imageModel === m.id ? "selected" : ""}>${escapeHtml(m.label)}</option>`).join("")}
              </select>
            </div>
          </div>
        </div>

        <div class="space-y-1.5 border-t border-border pt-3">
          <label for="zhihu-secret" class="text-xs font-medium text-foreground">知乎开放平台 Access Secret（可选 · 启用实时知乎检索与问题推荐）</label>
          <input id="zhihu-secret" name="zhihuSecret" type="password" value="${escapeHtml(cfg.zhihuSecret)}" placeholder="${caps.zhihuSecretConfigured ? "服务端已配置，留空则沿用共享密钥" : "输入个人知乎 Access Secret"}" class="input w-full text-sm font-mono" />
        </div>

        <div id="ai-config-test-result" class="hidden rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs"></div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            id="ai-config-test-btn"
            onclick="window.zbTestAiConfig?.()"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >测试连通性</button>
          <div class="flex items-center gap-2">
            <button
              type="button"
              hx-get="/hx/modal/close"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn"
              data-variant="outline"
              data-size="sm"
            >取消</button>
            <button type="submit" class="btn" data-variant="primary" data-size="sm">保存引擎配置</button>
          </div>
        </div>
      </form>
    `
  );
}

export function renderExportModal(projectId: string, tab: ExportTab = "primary"): string {
  const p = store.get(projectId);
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

        <pre id="export-preview" class="max-h-64 overflow-auto rounded-lg border border-border bg-muted/50 p-3.5 text-xs font-mono text-foreground whitespace-pre-wrap">${escapeHtml(content)}</pre>

        <div class="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onclick="window.zbDownloadText?.('${filename}', document.getElementById('export-preview')?.textContent || '');"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >
            ${icon("download", "size-3.5")}
            <span>下载 .${ext}</span>
          </button>
          <button
            type="button"
            onclick="navigator.clipboard?.writeText(document.getElementById('export-preview')?.textContent || ''); window.zbToast?.('已复制导出内容');"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >
            ${icon("copy", "size-3.5")}
            <span>复制内容</span>
          </button>
        </div>
      </div>
    `,
    "max-w-xl"
  );
}

export function renderArchitectureModal(): string {
  const layers = [
    ["两大核心业务载体", "聚焦「产品广告与海报出海」（生成英文文案 + 实时可下载 SVG/PNG/PDF 海报）与「AI 短剧字幕出海」（SRT 时间轴解析、CPS 语速校验与双语字幕导出）。"],
    ["真实文件解析与本地持久化", "支持上传真实 .srt / .md / .txt / .csv 文件自动拆句，所有修改自动保存至浏览器 localStorage，随时刷新不丢失。"],
    ["双引擎法规与礼节排查", "按目标市场（北美 US / 中东 GCC / 日本 JP / 欧盟 EU）实时扫描当地广告法条款与 5 维礼节习俗，点击拍板直接改写正文。"],
    ["可选接入实时大模型 API", "点击顶栏「API 配置」填入任意 OpenAI 兼容 Key 即可启用实时 LLM 转译，未配置时默认使用本地智能规则引擎。"],
  ];
  return wrapDialog(
    "Zhihu Bridge 产品架构",
    "可真实使用的跨文化出海文案、海报与短剧字幕工作台。",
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
