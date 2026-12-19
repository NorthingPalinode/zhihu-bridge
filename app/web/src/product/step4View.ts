import { getBackendCapabilities, isOfflineMode } from "../engine/llm";
import type { ProductBulletTrace, ProjectData, RedTeamReport } from "../mock/store";
import { escapeHtml } from "../ui/html";
import { icon } from "../ui/icons";
import { getDraftSourcesText, getProductWorkflowMode } from "./evidence";
import { computeProductUpstreamFingerprint } from "./generator";
import { normalizeProductInsights } from "./insights";
import { productFieldLabel, productFieldLabels as fieldLabels, scanProductCopyGuard } from "./relapseGuard";

const button = 'class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"';
const hx = 'hx-target="#main-view" hx-swap="innerHTML"';
const badge = (value: string, tracer = false) => `<span ${tracer ? "data-trace-badge" : ""} class="zb-chip zb-chip-mono zb-tone-ok shrink-0" title="${escapeHtml(value)}"><span>${escapeHtml(value)}</span></span>`;

function traceBody(trace: ProductBulletTrace, edited = false) {
  const source = trace.zhihuUrl && /^https:\/\/(?:[a-z-]+\.)*zhihu\.com\//i.test(trace.zhihuUrl) ? trace.zhihuUrl : "";
  return `<dl class="mt-2.5 grid gap-2 break-words @xl:grid-cols-3">
    <div class="zb-tone-neutral rounded-lg border border-border bg-card px-2.5 py-2"><dt class="zb-kicker text-[10px] text-muted-foreground">事实出处</dt><dd class="mt-1 text-foreground">${escapeHtml([trace.factLabel, trace.factSource, trace.factQuote].filter(Boolean).join(" · ") || "未关联 Step 1 已确认事实")}</dd></div>
    <div class="rounded-lg border border-[color-mix(in_srgb,var(--primary)_28%,transparent)] bg-[var(--info-soft)] px-2.5 py-2"><dt class="zb-kicker text-[10px] text-[var(--info-ink)]">知乎转译</dt><dd class="mt-1 text-foreground">${trace.insightTerm ? `
      ${escapeHtml(trace.insightTerm)} · 直译「${escapeHtml(trace.insightLiteral ?? "")}」 → 本地化「${escapeHtml(trace.insightLocalized ?? "")}」
      ${source ? `<a href="${escapeHtml(source)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-primary underline">查看知乎来源</a>` : ""}
      ` : "常规英文表达"}</dd></div>
    <div class="rounded-lg border border-[color-mix(in_srgb,var(--ok)_28%,transparent)] bg-[var(--ok-soft)] px-2.5 py-2"><dt class="zb-kicker text-[10px] text-[var(--ok-ink)]">合规守门状态</dt><dd class="mt-1 text-foreground" data-trace-status>${escapeHtml(edited ? "卖点已手改，请查阅实时守门结果" : trace.complianceTag ?? "实时核验词语与 Step 1 数值")}</dd></div>
  </dl>`;
}

export function renderProductGuard(p: ProjectData) {
  const warnings = scanProductCopyGuard(p);
  if (!warnings.length) return `<div class="zb-guide zb-tone-ok font-semibold">${icon("shield", "mt-0.5 size-4")}<span>✓ 实时风控守门：0 违禁词 · 参数与 Step 1 事实一致</span></div>`;
  const pid = encodeURIComponent(p.id);
  return `<div class="zb-tone-danger space-y-2 rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[var(--danger-soft)] px-3 py-2.5 text-xs" data-product-guard-alert>
    <p class="flex items-center gap-1.5 font-bold text-[var(--danger-ink)]">${icon("alert", "size-3.5")}实时风控守门 · ${warnings.length} 项告警</p>
    <ul class="space-y-2">${warnings.map((item) => {
      const label = productFieldLabel(item.fieldKey);
      return `<li class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card px-2.5 py-2">
        <div class="min-w-0 break-words"><p class="font-semibold text-[var(--danger-ink)]">${label} · <mark class="zb-hit">${escapeHtml(item.excerpt)}</mark></p><p class="mt-0.5 text-muted-foreground">${escapeHtml(item.reason)}</p></div>
        <button type="button" ${button} hx-post="/hx/workbench/${pid}/product/guard/fix?id=${encodeURIComponent(item.id)}" ${hx}>${escapeHtml(item.fixLabel || "一键换回安全表达")}</button></li>`;
    }).join("")}</ul>
    <button type="button" ${button} hx-get="/hx/workbench/${pid}/review" ${hx}>返回 03 复查</button>
  </div>`;
}

function renderTelemetry(p: ProjectData) {
  const warnings = scanProductCopyGuard(p).length;
  const insights = normalizeProductInsights(p.insights).filter((item) => item.enabled);
  const consensus = insights.filter((item) => item.sourceMode !== "custom" && item.sourceMode !== "ai_inferred").length;
  const score = p.redteamReport?.overallScore;
  const scoreTone = score === undefined ? "#9db5d8" : score >= 80 ? "#4ade80" : score >= 60 ? "#fbbf24" : "#f87171";
  const cell = (label: string, body: string) => `<div class="min-w-0 rounded-xl bg-white/[0.07] px-3 py-2.5 ring-1 ring-white/10">
    <div class="zb-kicker zb-banner-muted text-[10px]">${label}</div>
    <div class="mt-1 flex min-w-0 items-baseline gap-1.5 text-white">${body}</div>
  </div>`;
  return `<div class="zb-banner px-4 py-3.5 sm:px-5" aria-label="生态遥测">
    <div class="grid grid-cols-1 gap-2 @lg:grid-cols-3">
      ${cell("守门状态", `<span data-telemetry="ok" class="flex min-w-0 items-baseline gap-1.5"><span class="zb-live-dot self-center" style="--dot:#4ade80" aria-hidden="true"></span><span class="zb-num text-xl">0</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">违禁词 · 参数一致</span></span>
        <span data-telemetry="alert" class="flex min-w-0 items-baseline gap-1.5"><span class="zb-live-dot self-center" style="--dot:#f87171" aria-hidden="true"></span><span class="zb-num text-xl text-[#fca5a5]" data-telemetry-count>${warnings}</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">处告警 · 见下方一键换回</span></span>`)}
      ${cell("Red-Team 评分", score === undefined
        ? `<span class="zb-num text-xl text-[#9db5d8]">—</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">尚未压力测试</span>`
        : `<span class="zb-num text-xl" style="color:${scoreTone}">${score}</span><span class="text-[11px] font-semibold text-[#cfe1ff]">/100 可信度</span>`)}
      ${cell("知乎共识", `<span class="zb-num text-xl">${consensus}</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">条转译已注入文案</span>`)}
    </div>
  </div>`;
}

function renderRedTeam(p: ProjectData, report: RedTeamReport) {
  const score = report.overallScore;
  const tone = score >= 80 ? "zb-tone-ok" : score >= 60 ? "zb-tone-warn" : "zb-tone-danger";
  const caps = getBackendCapabilities();
  const dynamicModel = !isOfflineMode() && caps.siliconflowConfigured && caps.siliconflowModel
    ? caps.siliconflowModel.split("/").pop()
    : "";
  const modeLabel = report.mode === "offline"
    ? "AI 三角色预检"
    : report.mode === "heuristic"
      ? "规则预检"
      : dynamicModel ? `${dynamicModel} 三角色模拟` : "AI 三角色模拟";
  const idAttr = escapeHtml(p.id);
  return `
    <section id="product-redteam-panel" class="surface-card space-y-4 rounded-2xl p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 flex-1 basis-72 items-center gap-3.5">
          <div class="${tone} grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--tone-soft)] ring-1 ring-[color-mix(in_srgb,var(--tone)_30%,transparent)]">
            <span class="zb-num text-[1.4rem] text-[var(--tone-ink)]">${score}</span>
          </div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-foreground">海外受众 Red-Team 压力测试 · 可信度 ${score}/100</h3>
            <p class="mt-0.5 break-words text-xs text-muted-foreground">${escapeHtml(report.summary)}</p>
          </div>
        </div>
        <span class="zb-chip ${report.mode === "heuristic" || report.mode === "offline" ? "zb-tone-neutral" : "zb-tone-info"}">${icon("sparkles", "size-3")}${escapeHtml(modeLabel)}</span>
      </div>
      <div class="zb-meter ${tone}" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, score))}%;background:var(--tone)"></span></div>
      <div class="grid gap-3 @3xl:grid-cols-3">
        ${report.reviews.map((r) => {
          const riskTone = r.riskLevel === "high" ? "zb-tone-danger" : r.riskLevel === "medium" ? "zb-tone-warn" : "zb-tone-ok";
          const riskLabel = r.riskLevel === "high" ? "高风险" : r.riskLevel === "medium" ? "待打磨" : "低风险";
          return `<article class="${riskTone} relative flex min-w-0 flex-col gap-2.5 overflow-hidden rounded-xl border border-border bg-card p-3.5 text-xs shadow-xs">
            <span aria-hidden="true" class="absolute inset-x-0 top-0 h-1 bg-[var(--tone)]"></span>
            <div class="flex items-start justify-between gap-2 pt-0.5">
              <div class="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--navy)] text-[11px] font-bold text-white dark:bg-secondary dark:text-secondary-foreground">${escapeHtml(r.persona.slice(0, 1))}</span>
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-bold text-foreground" title="${escapeHtml(r.persona)}">${escapeHtml(r.persona)}</p>
                  <p class="truncate text-[11px] text-muted-foreground">${escapeHtml(r.roleTag)}</p>
                </div>
              </div>
              <span class="zb-chip shrink-0">${riskLabel}</span>
            </div>
            <span class="zb-chip zb-chip-mono zb-tone-info w-fit">${escapeHtml(productFieldLabel(r.targetField))}</span>
            <p class="flex-1 break-words leading-relaxed text-muted-foreground"><span class="font-semibold text-foreground">挑刺：</span>${escapeHtml(r.misreading)}</p>
            ${r.suggestedFix ? `<div class="zb-diff-add break-words px-2.5 py-2 font-mono text-[11px] text-foreground">建议改写：${escapeHtml(r.suggestedFix)}</div>` : ""}
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              ${r.applied
                ? `<span class="zb-chip zb-tone-ok">${icon("check", "size-3")}已采纳并刷新海报</span>`
                : `<button type="button" ${button} onclick="window.zbApplyRedTeamFix?.('${idAttr}', '${escapeHtml(r.id)}')">一键采纳改写</button>`}
              ${r.zhihuTopic ? `<button type="button" class="btn h-8 whitespace-nowrap" data-variant="ghost" data-size="sm"
                onclick="window.zbQueueZhihuTopic?.('${idAttr}', '${escapeHtml(r.id)}')">带回知乎提问</button>` : ""}
            </div>
          </article>`;
        }).join("")}
      </div>
    </section>`;
}

export function renderProductContentStep(p: ProjectData): string {
  const c = p.productCopy;
  if (!c) return `<p class="text-muted-foreground">请先生成英文广告文案</p>`;
  const base = "/hx/workbench/" + encodeURIComponent(p.id) + "/product";
  const idAttr = escapeHtml(p.id);
  const outdated = c.syncedFingerprint !== computeProductUpstreamFingerprint(p);
  const edited = new Set(c.userEditedFields);
  const disclaimerSource = p.adLawFindings.find((item) => item.market === p.market && item.injectDisclaimer &&
    item.selectedOption === "rewrite" && c.disclaimer?.includes(item.injectDisclaimer));
  const regenerate = `<button type="button" ${button} hx-post="${base}/sync?regenerate=1" hx-confirm="按最新规则重生成会覆盖已手改的字段。继续？" ${hx}>同步上游并重生成</button>`;
  const input = (name: keyof typeof fieldLabels, title = fieldLabels[name], note = "") => {
    const field = `name="${name}" data-product-field="${name}"`;
    const value = escapeHtml(c[name] ?? "");
    return `<label class="block min-w-0 space-y-1.5 text-sm font-semibold">
      <span class="flex flex-wrap items-center justify-between gap-1">${title}${note ? badge(note) : ""}</span>
      ${name === "subheadline"
        ? `<textarea class="textarea w-full resize-y text-sm" ${field} rows="3" maxlength="4800">${value}</textarea>`
        : `<input class="input h-9 w-full text-sm ${name === "headline" ? "font-semibold" : ""}" ${field} value="${value}" maxlength="${name === "disclaimer" ? 1500 : 400}">`}</label>`;
  };
  const mode = getProductWorkflowMode(p);
  const draftText = mode === "audit" ? getDraftSourcesText(p) : "";
  const modeBanner = mode === "audit"
    ? `<div class="rounded-xl border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] bg-[var(--info-soft)]/50 p-3 text-xs space-y-2" data-studio-mode="audit">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 font-semibold text-foreground">
            ${icon("shield", "size-3.5 text-primary")}
            <span>文案审核与修改模式</span>
            <span class="zb-chip zb-tone-info">已上传宣传推广文案</span>
          </div>
          <button type="button" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs"
            onclick="window.zbAiGenerateOrAuditProduct?.('${idAttr}')">${icon("sparkles", "size-3")}AI 审核并修改原推广文案</button>
        </div>
        <details class="rounded-lg border border-border bg-card/90 px-2.5 py-1.5 text-muted-foreground">
          <summary class="cursor-pointer font-medium text-foreground">展开对照：您上传的原始宣传推广文案</summary>
          <pre class="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap break-words font-sans text-[11px] leading-relaxed">${escapeHtml(draftText.slice(0, 2500))}</pre>
        </details>
      </div>`
    : `<div class="rounded-xl border border-[color-mix(in_srgb,var(--ok)_35%,transparent)] bg-[var(--ok-soft)]/60 p-3 text-xs flex flex-wrap items-center justify-between gap-2" data-studio-mode="generate">
        <div class="min-w-0 flex-1">
          <p class="flex items-center gap-1.5 font-semibold text-foreground">${icon("sparkles", "size-3.5 text-[var(--ok)]")}<span>从零生成模式 · 未上传推广文案</span></p>
          <p class="mt-0.5 text-muted-foreground">系统将完全基于已核验的原始产品素材与知乎转译策略，为您从零撰写合规的海外宣传推广文案。</p>
        </div>
        <button type="button" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs"
          onclick="window.zbAiGenerateOrAuditProduct?.('${idAttr}')">${icon("sparkles", "size-3")}AI 根据原始素材生成推广文案</button>
      </div>`;
  return `
    <section data-product-studio="${idAttr}" class="min-w-0 space-y-4">
      ${renderTelemetry(p)}
      <div class="surface-card min-w-0 space-y-4 rounded-2xl p-4 sm:p-5">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-lg font-bold tracking-[-0.01em]">英文广告与海报文案</h2>
          <div class="flex flex-wrap gap-2">
            <button type="button" ${button} data-right-panel-toggle data-right-panel-open-only aria-controls="workspace-right-panel"
              aria-expanded="false">展开实时海报预览</button>
            <button type="button" id="product-redteam-btn" ${button}
              onclick="window.zbRunProductRedTeam?.('${idAttr}')">${icon("shield", "size-3.5")}海外受众压力测试</button>
            <button type="button" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
              onclick="window.zbAiRewriteProduct?.('${idAttr}')">${icon("sparkles", "size-3.5")}AI 一键润色</button>
          </div>
        </header>
        ${modeBanner}
        ${outdated ? `<div class="zb-guide zb-tone-warn flex-wrap items-center justify-between">
          <span class="flex items-center gap-1.5 font-semibold">${icon("refresh", "size-3.5")}上游事实/转译/排查已更新</span>
          <div class="flex flex-wrap gap-2">
            <button type="button" ${button} hx-post="${base}/sync" ${hx}>同步最新规则</button>
            ${edited.size ? regenerate : ""}
          </div></div>` : edited.size ? `<div class="flex justify-end">${regenerate}</div>` : ""}
        <form hx-post="${base}/save" ${hx} class="space-y-4">
          <div class="grid gap-3 sm:grid-cols-2">${input("brand")}${input("eyebrow")}</div>
          ${input("headline")}${input("subheadline")}
          ${c.supplementalTraces?.length ? `<details class="rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <summary class="cursor-pointer font-semibold text-foreground">副标题溯源</summary>
            ${c.supplementalTraces.map((trace) => traceBody(trace, edited.has("subheadline"))).join("")}</details>` : ""}
          <fieldset class="space-y-3">
            <legend class="mb-2 flex items-center gap-2 text-sm font-semibold">卖点（Selling Points）<span class="zb-chip zb-tone-info">事实 → 知乎 → 合规 全链溯源</span></legend>
            ${Array.from({ length: 3 }, (_, i) => {
              const trace = c.bulletTraces?.[i] ?? {};
              const wasEdited = edited.has("bullet:" + i);
              const tag = trace.unitTag || trace.conflictDecision;
              return `<div data-trace-group class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 text-xs">
                <span aria-hidden="true" class="mt-1 grid size-7 place-items-center rounded-lg bg-primary font-mono text-[12px] font-bold text-primary-foreground shadow-[0_4px_10px_rgba(5,109,232,0.28)]">${String(i + 1).padStart(2, "0")}</span>
                <div class="flex min-w-0 items-center gap-1.5">
                  <input class="input h-9 min-w-0 flex-1 text-sm" aria-label="卖点 ${i + 1}" name="bullet${i}" data-product-field="bullet:${i}" value="${escapeHtml(c.bullets[i] ?? "")}" maxlength="600">
                  ${tag && !wasEdited ? badge(tag.length > 22 ? tag.slice(0, 21) + "…" : tag, true) : ""}
                </div>
                <details class="col-start-2 rounded-xl border border-border bg-muted/50 px-2.5 py-2 text-muted-foreground">
                  <summary class="flex cursor-pointer flex-wrap items-center gap-1.5 font-medium text-foreground">
                    <span class="zb-chip zb-tone-neutral max-w-full"><span>事实：${escapeHtml(trace.factLabel || "待补充")}</span></span>
                    <span aria-hidden="true" class="text-muted-foreground">→</span>
                    <span class="zb-chip ${trace.insightTerm ? "zb-tone-info" : "zb-tone-neutral"} max-w-full"><span>知乎：${escapeHtml(trace.insightTerm || "常规表达")}</span></span>
                    <span aria-hidden="true" class="text-muted-foreground">→</span>
                    <span class="zb-chip zb-tone-ok">合规：实时核验</span>
                  </summary>
                  ${traceBody(trace, wasEdited)}
                </details>
              </div>`;
            }).join("")}
          </fieldset>
          <div class="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            ${input("disclaimer", "免责脚注（Disclaimer）", disclaimerSource ? "FDA 排雷注入" : "")}
            ${input("cta", "行动按钮（CTA）")}
          </div>
          <div class="flex flex-wrap items-start justify-end gap-2">
            <div class="min-w-0 flex-1 basis-52" data-product-guard aria-live="polite">${renderProductGuard(p)}</div>
            <button type="submit" class="btn h-9 self-end" data-variant="outline" data-size="sm">保存并重绘海报</button>
          </div>
        </form>
      </div>
      ${p.redteamReport ? renderRedTeam(p, p.redteamReport) : ""}
    </section>`;
}
