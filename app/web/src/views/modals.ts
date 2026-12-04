import { hasLiveLlm, loadLlmConfig } from "../engine/llm";
import { buildPosterSvg } from "../engine/poster";
import {
  DEFAULT_TONE,
  LANG_META,
  MARKET_META,
  PLATFORM_META,
  SCENARIO_META,
  store,
  TONE_OPTIONS,
  type LangKey,
  type MarketKey,
  type PlatformKey,
  type ScenarioKey,
} from "../mock/store";
import { icon } from "../ui/icons";
import { escapeHtml } from "./home";

export type ExportTab = "primary" | "compliance" | "glossary";

function wrapDialog(title: string, subtitle: string, bodyHtml: string, maxWidth = "max-w-lg"): string {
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
  const langs: LangKey[] = ["en", "ja", "ar", "es"];
  const platforms: PlatformKey[] = ["general", "tiktok", "youtube", "bilibili", "meta"];

  return wrapDialog(
    "新建出海项目",
    "上传真实文档/SRT 字幕或粘贴中文内容，先选目标地区（筛选禁忌与民俗）再选目标语种与发布平台。",
    `
      <form
        hx-post="/hx/projects/create"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="space-y-4"
      >
        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="proj-name" class="text-xs font-medium text-foreground">项目名称</label>
            <input id="proj-name" name="name" type="text" required placeholder="${defaultScenario === "drama" ? "例如：《逆袭千金》第 2 集" : "例如：AeroBuds 降噪耳机海外海报"}" class="input w-full" />
          </div>
          <div class="space-y-1.5">
            <label for="proj-scenario" class="text-xs font-medium text-foreground">项目类型</label>
            <select
              id="proj-scenario"
              name="scenario"
              class="select w-full"
              onchange="var t=document.getElementById('proj-text'); if(t) t.placeholder = this.value==='drama' ? '可直接粘贴标准 SRT 时间轴，或按行输入：\\n管家：三年之期已到，恭迎大小姐回府！\\n继母：还不快跪下磕头认错！' : '输入中文产品卖点或广告初稿（例如：核心成分：2%植物胜肽；防水等级：5ATM）';"
            >
              <option value="product" ${defaultScenario === "product" ? "selected" : ""}>${SCENARIO_META.product.label}</option>
              <option value="drama" ${defaultScenario === "drama" ? "selected" : ""}>${SCENARIO_META.drama.label}</option>
            </select>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="proj-market" class="text-xs font-medium text-foreground">目标地区（民俗与法规）</label>
            <select
              id="proj-market"
              name="market"
              class="select w-full"
              onchange="var lg=document.getElementById('proj-lang'); if(lg){ lg.value = this.value==='JP' ? 'ja' : this.value==='GCC' ? 'ar' : 'en'; }"
            >
              ${markets.map((m) => `<option value="${m}">${MARKET_META[m].label}</option>`).join("")}
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-lang" class="text-xs font-medium text-foreground">目标语种（转译输出）</label>
            <select id="proj-lang" name="targetLang" class="select w-full">
              ${langs.map((lg) => `<option value="${lg}">${LANG_META[lg].label}</option>`).join("")}
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-platform" class="text-xs font-medium text-foreground">发布平台（防限流词库）</label>
            <select id="proj-platform" name="platform" class="select w-full">
              ${platforms.map((pl) => `<option value="${pl}" ${(defaultScenario === "drama" && pl === "tiktok") || (defaultScenario === "product" && pl === "general") ? "selected" : ""}>${PLATFORM_META[pl].label}</option>`).join("")}
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-tone" class="text-xs font-medium text-foreground">表达语气（默认自然生活化）</label>
            <select id="proj-tone" name="tone" class="select w-full">
              ${TONE_OPTIONS.map((t) => `<option value="${t}" ${t === DEFAULT_TONE ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="space-y-1.5">
          <span class="text-xs font-medium text-foreground block">上传多份素材文件（支持一次多选或连续追加）</span>
          <label
            for="proj-file-input"
            class="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-4 text-center cursor-pointer hover:border-primary/50 hover:bg-secondary/30 transition-colors"
          >
            <span class="text-primary">${icon("upload", "size-5")}</span>
            <span id="proj-file-label" class="text-xs font-medium text-foreground">点击选择一份或多份 .srt / .md / .txt / .csv 文件</span>
            <span class="text-[11px] text-muted-foreground">创建后将自动进入「01 资料与设定」核验所有素材与提取事实</span>
            <input
              id="proj-file-input"
              type="file"
              multiple
              accept=".srt,.md,.txt,.csv"
              class="sr-only"
              onchange="window.zbReadUploadFiles?.(this)"
            />
            <input id="proj-files-json" type="hidden" name="filesJson" value="[]" />
          </label>
          <div id="proj-file-list" class="flex flex-wrap gap-1.5 empty:hidden pt-1"></div>
        </div>

        <div class="space-y-1.5">
          <label for="proj-text" class="text-xs font-medium text-foreground">中文产品资料 / 短剧字幕内容</label>
          <textarea
            id="proj-text"
            name="rawText"
            rows="4"
            placeholder="${
              defaultScenario === "drama"
                ? "可直接粘贴标准 SRT 时间轴，或按行输入：\n管家：三年之期已到，恭迎大小姐回府！\n继母：还不快跪下磕头认错！"
                : "输入中文产品卖点或广告初稿（例如：定制6层主板，5ATM防水，全天候医疗级监测）"
            }"
            class="textarea w-full text-sm"
          ></textarea>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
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
    `
  );
}

export function renderApiSettingsModal(): string {
  const cfg = loadLlmConfig();
  const live = hasLiveLlm();

  return wrapDialog(
    "后台 AI 引擎与 API 配置",
    "默认已直连你本机安装的 Codex Agent（只读无痕模式，免填 Key）；也可随时切换为 Gemini 或 OpenAI 兼容 API。",
    `
      <form
        hx-post="/hx/settings/llm"
        hx-target="#modal-root"
        hx-swap="innerHTML"
        class="space-y-4"
      >
        <div class="flex items-center justify-between rounded-lg border border-border bg-muted/35 px-3.5 py-2.5 text-xs">
          <span class="text-muted-foreground">当前驱动引擎</span>
          <span class="badge" data-variant="${live ? "secondary" : "outline"}">${
            cfg.provider === "codex-cli"
              ? "Codex Agent（本机后台直连）"
              : live
                ? `已连接 · ${escapeHtml(cfg.model)}`
                : "本地智能规则引擎（免 Key）"
          }</span>
        </div>

        <div class="space-y-1.5">
          <label for="llm-provider" class="text-xs font-medium text-foreground">AI 引擎来源</label>
          <select
            id="llm-provider"
            name="provider"
            class="select w-full"
            onchange="var ext=document.getElementById('llm-external-fields'),u=document.getElementById('llm-url'),m=document.getElementById('llm-model'); if(this.value==='codex-cli'){if(ext)ext.classList.add('hidden');if(m)m.value='codex-cli (本地后台)';}else{if(ext)ext.classList.remove('hidden');if(this.value==='gemini'){if(u)u.value='https://generativelanguage.googleapis.com/v1beta';if(m)m.value='gemini-4-neon-medium';}else{if(u)u.value='https://api.siliconflow.cn/v1';if(m)m.value='deepseek-ai/DeepSeek-V3';}}"
          >
            <option value="codex-cli" ${cfg.provider === "codex-cli" ? "selected" : ""}>本机 Codex Agent（免 Key · 自动调用后台 CLI）</option>
            <option value="gemini" ${cfg.provider === "gemini" ? "selected" : ""}>Google Gemini 原生 API</option>
            <option value="openai" ${cfg.provider === "openai" ? "selected" : ""}>OpenAI 兼容 API（硅基流动 / DeepSeek）</option>
          </select>
        </div>

        <div id="llm-external-fields" class="space-y-3 ${cfg.provider === "codex-cli" ? "hidden" : ""}">
          <div class="space-y-1.5">
            <label for="llm-url" class="text-xs font-medium text-foreground">API Base URL</label>
            <input id="llm-url" name="baseUrl" type="url" value="${escapeHtml(cfg.baseUrl)}" class="input w-full text-sm font-mono" />
          </div>
          <div class="space-y-1.5">
            <label for="llm-key" class="text-xs font-medium text-foreground">API Key（仅保存在本地浏览器）</label>
            <input id="llm-key" name="apiKey" type="password" value="${escapeHtml(cfg.apiKey)}" placeholder="AIza... 或 sk-..." class="input w-full text-sm font-mono" />
          </div>
          <div class="space-y-1.5">
            <label for="llm-model" class="text-xs font-medium text-foreground">模型名称</label>
            <input id="llm-model" name="model" type="text" value="${escapeHtml(cfg.model)}" class="input w-full text-sm font-mono" />
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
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

  const posterSvg =
    p.scenario === "product" && p.productCopy
      ? buildPosterSvg({
          ...p.productCopy,
          marketLabel: MARKET_META[p.market].short,
          ratio: p.productCopy.posterRatio,
          theme: p.productCopy.posterTheme,
        })
      : "";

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

        ${posterSvg ? `<div id="export-poster-svg" class="hidden">${posterSvg}</div>` : ""}

        <div class="flex flex-wrap items-center justify-end gap-2">
          ${
            posterSvg
              ? `<button
                  type="button"
                  onclick="window.zbDownloadPosterPng?.('${p.id}-poster.png', document.getElementById('export-poster-svg')?.innerHTML || '');"
                  class="btn"
                  data-variant="outline"
                  data-size="sm"
                >
                  ${icon("download", "size-3.5")}
                  <span>下载海报 PNG</span>
                </button>`
              : ""
          }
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
    ["两大核心业务载体", "聚焦「产品广告与海报出海」（生成英文文案 + 实时可下载 SVG/PNG 海报）与「AI 短剧字幕出海」（SRT 时间轴解析、CPS 语速校验与双语字幕导出）。"],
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
