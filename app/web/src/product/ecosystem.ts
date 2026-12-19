import htmx from "htmx.org";
import { fetchZhihuConsensus, generateZhihuFeedback, isOfflineMode, runProductRedTeam } from "../engine/llm";
import { MARKET_META, store, type ProjectData, type RedTeamReviewItem } from "../mock/store";
import { runWithAiTransition } from "../ui/aiLoader";
import { zhihuSearchUrl } from "./evidence";
import { normalizeProductInsights, stripVotes } from "./insights";
import { editProductFields, readProductField, scanProductCopyGuard } from "./relapseGuard";
import { chosenTreatment, factDecision, readProductExportReview } from "./report";

function isInsightsActive(projectId: string): boolean {
  const el = document.querySelector<HTMLElement>("[data-insights-step]");
  if (el) return el.dataset.insightsStep === projectId;
  const btn = document.getElementById("zhihu-consensus-btn");
  if (!btn?.isConnected) return false;
  return location.hash.includes(projectId) || location.hash.includes(encodeURIComponent(projectId));
}

function isStudioActive(projectId: string): boolean {
  return document.querySelector<HTMLElement>("[data-product-studio]")?.dataset.productStudio === projectId;
}

function isExportModalActive(projectId: string): boolean {
  return document.querySelector<HTMLElement>("[data-product-export]")?.dataset.productExport === projectId;
}

function buildOfflineRedTeam(p: ProjectData): { overallScore: number; summary: string; reviews: RedTeamReviewItem[] } {
  const copy = p.productCopy!;
  const warnings = scanProductCopyGuard(p);
  const firstWarn = warnings[0];
  const hasDisclaimer = Boolean(copy.disclaimer?.trim());
  const needsUsUnits = p.market === "US" && /\b\d+(?:\.\d+)?\s*(?:m|g|kg|°C)\b/i.test([copy.subheadline, ...copy.bullets].join(" ")) &&
    !/\b\d+(?:\.\d+)?\s*(?:ft|oz|lbs?|°F)\b/i.test([copy.subheadline, ...copy.bullets].join(" "));

  const toTargetField = (key?: string): RedTeamReviewItem["targetField"] => {
    if (key === "headline" || key === "subheadline" || key === "bullet:0" || key === "bullet:1" || key === "bullet:2" || key === "cta" || key === "disclaimer") {
      return key;
    }
    return "bullet:0";
  };
  const geekTarget: RedTeamReviewItem["targetField"] = toTargetField(firstWarn?.fieldKey);
  const geekReview: RedTeamReviewItem = firstWarn
    ? {
      id: "offline-rt-geek",
      persona: "Kickstarter 极客评测人",
      roleTag: "硬件规格核查",
      riskLevel: "high",
      misreading: `检测到「${firstWarn.excerpt}」与 Step 1 规格书或合规口径冲突：${firstWarn.reason}`,
      targetField: geekTarget,
      excerpt: readProductField(copy, geekTarget),
      suggestedFix: firstWarn.replacementValue,
      zhihuTopic: `${p.name} 参数核验与海外硬件众筹避坑`,
    }
    : {
      id: "offline-rt-geek",
      persona: "Kickstarter 极客评测人",
      roleTag: "硬件规格核查",
      riskLevel: "low",
      misreading: needsUsUnits
        ? "核心参数已对齐 Step 1 事实，但北美买家习惯同时看到英制换算（ft / oz / °F），建议补齐双单位减少理解成本。"
        : "核心规格与 Step 1 已确认事实一致，未见虚标参数；可保持精炼的工程化表达并突出测试边界。",
      targetField: "bullet:0",
      excerpt: copy.bullets[0] || "",
      suggestedFix: copy.bullets[0] || "",
      zhihuTopic: `${p.name} 海外规格表述与单位习惯`,
    };

  const lawReview: RedTeamReviewItem = !hasDisclaimer
    ? {
      id: "offline-rt-law",
      persona: `${MARKET_META[p.market].short} 广告法审核员`,
      roleTag: "合规与免责把关",
      riskLevel: "medium",
      misreading: "当前缺少底部免责与使用条件脚注（Disclaimer），投放前建议补齐测试条件与当地法规边界说明。",
      targetField: "disclaimer",
      excerpt: copy.disclaimer || "（空）",
      suggestedFix: "Specifications based on controlled lab testing; actual performance varies by usage conditions. See product documentation for details.",
      zhihuTopic: `${MARKET_META[p.market].short} 出海广告免责声明怎么写`,
    }
    : {
      id: "offline-rt-law",
      persona: `${MARKET_META[p.market].short} 广告法审核员`,
      roleTag: "合规与免责把关",
      riskLevel: warnings.length ? "high" : "low",
      misreading: warnings.length
        ? `当前成稿仍有 ${warnings.length} 项风控告警，建议先通过实时守门「一键换回」清零后再投放。`
        : "已包含明确免责脚注且实时风控守门 0 告警，符合目标市场基础合规基线。",
      targetField: "disclaimer",
      excerpt: copy.disclaimer || "",
      suggestedFix: copy.disclaimer || "",
      zhihuTopic: `${MARKET_META[p.market].short} 广告合规红线与实操案例`,
    };

  const consumerReview: RedTeamReviewItem = {
    id: "offline-rt-consumer",
    persona: "目标市场原生消费者",
    roleTag: "转化与语感体验",
    riskLevel: copy.headline.length > 72 ? "medium" : "low",
    misreading: copy.headline.length > 72
      ? "主标题偏长，在信息流海报首屏容易折行过多，建议压缩到 8–10 个英文单词以内。"
      : "主标题与行动按钮语气克制自然，贴近当地消费电子品牌语感，适合直接用于海外社媒与落地页测试。",
    targetField: "cta",
    excerpt: copy.cta || "",
    suggestedFix: copy.cta || "Explore product details",
    zhihuTopic: `中国科技品牌出海 ${MARKET_META[p.market].short} 文案转化复盘`,
  };

  const overallScore = Math.max(52, Math.min(94, 89 - warnings.length * 14 - (hasDisclaimer ? 0 : 7) - (needsUsUnits ? 4 : 0)));
  return {
    overallScore,
    summary: warnings.length
      ? `三角色预检完成：检出 ${warnings.length} 处风控/口径告警，建议先采纳改写后再导出投放。`
      : "三角色预检完成：参数与合规基线整体稳健。",
    reviews: [geekReview, lawReview, consumerReview],
  };
}

export async function runZhihuConsensusForProject(projectId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || p.scenario !== "product") return;
  const items = normalizeProductInsights(p.insights);
  if (!items.length) {
    toast("请先在 01 资料与设定中提取或添加术语");
    return;
  }

  if (isOfflineMode()) {
    const enabled = items.filter((it) => it.enabled);
    const termSample = enabled.slice(0, 4).map((it) => `「${it.term}」→ ${it.localized}`).join("；");
    p.zhihuConsensusSummary = p.zhihuConsensusSummary?.trim()
      || `知乎语境共识（${MARKET_META[p.market].label}）：已校准 ${enabled.length} 条转译规则${termSample ? `（${termSample}）` : ""}，避免中式直译引发海外误解与合规风险。`;
    p.insights = items.map((orig) => ({
      ...orig,
      zhihuCite: orig.zhihuCite || "知乎站内语境线索",
      zhihuUrl: orig.zhihuUrl || zhihuSearchUrl(`${orig.term} 出海 英文`),
      sourceMode: orig.sourceMode ?? "seed",
    }));
    store.save(projectId);
    if (isInsightsActive(projectId)) {
      htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/insights`, { target: "#main-view", swap: "innerHTML" });
    }
    toast("已基于知乎语境规则完成校准");
    return;
  }

  let msg = "知乎社区共识深析失败，已保留当前规则";
  await runWithAiTransition(
    "正在结合知乎讨论提炼跨文化共识…",
    ["检索知乎相关工程与出海讨论", "提炼目标市场语境共识", "校准每条术语的本地化表达"],
    async () => {
      try {
        const res = await fetchZhihuConsensus({
          projectId: p.id,
          productName: p.name,
          market: p.market,
          terms: items.slice(0, 12).map((it) => ({
            id: it.id,
            term: it.term,
            literal: it.literal,
            localized: it.localized,
            reason: it.reason,
          })),
        });
        if (res.ok && Array.isArray(res.items)) {
          p.zhihuConsensusSummary = res.consensusSummary || p.zhihuConsensusSummary;
          const byId = new Map(res.items.map((it) => [it.id, it]));
          p.insights = items.map((orig) => {
            const hit = byId.get(orig.id);
            if (!hit) return orig;
            return {
              ...orig,
              localized: hit.localized || orig.localized,
              reason: hit.reason || orig.reason,
              zhihuCite: hit.zhihuCite || orig.zhihuCite,
              zhihuUrl: hit.zhihuUrl || orig.zhihuUrl,
              sourceMode: hit.sourceMode || orig.sourceMode,
              zhihuTitle: stripVotes(hit.zhihuTitle) || orig.zhihuTitle,
              zhihuExcerpt: stripVotes(hit.zhihuExcerpt) || orig.zhihuExcerpt,
            };
          });
          store.save(projectId);
          msg = res.mode === "live"
            ? "已完成知乎语境深析并更新转译口径"
            : res.mode === "cache"
              ? "已命中知乎语境共识缓存并更新口径"
              : "已刷新知乎社区检索线索";
        } else if (res.detail) {
          msg = res.detail;
        }
      } catch (error) {
        msg = error instanceof Error && error.message ? `知乎语境深析失败：${error.message}` : msg;
      }
    }
  );
  if (isInsightsActive(projectId)) {
    htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/insights`, { target: "#main-view", swap: "innerHTML" });
  }
  toast(msg);
}

export async function runRedTeamForProject(projectId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || p.scenario !== "product" || !p.productCopy) return;

  if (isOfflineMode()) {
    const offlineReport = buildOfflineRedTeam(p);
    p.redteamReport = { mode: "offline", ...offlineReport };
    store.save(projectId);
    if (isStudioActive(projectId)) {
      htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/content`, { target: "#main-view", swap: "innerHTML" });
    }
    toast(`三角色压力测试完成 · 可信度 ${offlineReport.overallScore}/100`);
    return;
  }

  const facts = p.facts
    .filter((f) => f.kind !== "unverified_claim" && f.value)
    .map((f) => `${f.label}: ${factDecision(f)}`)
    .slice(0, 20);
  let msg = "海外受众压力测试未完成";
  await runWithAiTransition(
    "正在启动海外受众 Red-Team 压力测试…",
    ["召集 Kickstarter 极客 / 当地广告法审核员 / 原生消费者", "比对已核验工程事实与英文成稿", "定位隐性误解并生成合规改写建议"],
    async () => {
      try {
        const res = await runProductRedTeam({
          projectId: p.id,
          productName: p.name,
          market: p.market,
          tone: p.tone,
          copy: p.productCopy as unknown as Record<string, unknown>,
          facts,
        });
        if (res.ok && Array.isArray(res.reviews) && res.reviews.length) {
          p.redteamReport = {
            mode: res.mode || "live",
            overallScore: res.overallScore ?? 84,
            summary: res.summary || "已完成三角色海外受众挑刺评审。",
            reviews: res.reviews,
          };
          store.save(projectId);
          msg = res.mode === "heuristic"
            ? "已完成规则预检（后端配置模型 Key 后启用三角色深度挑刺）"
            : `海外受众压力测试完成 · 综合可信度 ${p.redteamReport.overallScore}/100`;
        } else if (res.detail) {
          msg = res.detail;
        }
      } catch (error) {
        msg = error instanceof Error && error.message ? `海外受众压力测试失败：${error.message}` : msg;
      }
    }
  );
  if (isStudioActive(projectId)) {
    htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/content`, { target: "#main-view", swap: "innerHTML" });
  }
  toast(msg);
}

export function applyRedTeamFixForProject(projectId: string, reviewId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || !p.productCopy || !p.redteamReport) return;
  const item = p.redteamReport.reviews.find((r) => r.id === reviewId);
  if (!item || !item.suggestedFix.trim()) return;
  const candidate = editProductFields(p.productCopy, { [item.targetField]: item.suggestedFix.trim() });
  const guardHit = scanProductCopyGuard({ ...p, productCopy: candidate }).find((w) => w.fieldKey === item.targetField);
  if (guardHit) {
    store.recordProductGuard(p, [{ field: item.targetField, excerpt: guardHit.excerpt }]);
    toast("实时守门拦截了该候选建议（含高风险词或参数不一致）");
    if (isStudioActive(projectId)) {
      htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/content`, { target: "#main-view", swap: "innerHTML" });
    }
    return;
  }
  store.updateProductCopy(projectId, { ...candidate, aiPosterText: undefined });
  item.applied = true;
  store.save(projectId);
  if (isStudioActive(projectId)) {
    htmx.ajax("get", `/hx/workbench/${encodeURIComponent(projectId)}/content`, { target: "#main-view", swap: "innerHTML" });
  }
  toast(`已采纳「${item.persona}」的改写建议并实时刷新海报`);
}

export function queueZhihuTopicForProject(projectId: string, reviewId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || !p.redteamReport) return;
  const item = p.redteamReport.reviews.find((r) => r.id === reviewId);
  if (!item?.zhihuTopic) return;
  const existing = new Set(p.zhihuFeedbackTopics ?? []);
  existing.add(`${item.persona} 指出：${item.misreading}（话题：${item.zhihuTopic}）`);
  p.zhihuFeedbackTopics = Array.from(existing);
  store.save(projectId);
  toast("已将该海外误解点加入「回流知乎复盘素材」");
}

export async function generateZhihuFeedbackForProject(projectId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || p.scenario !== "product") return;
  const review = readProductExportReview(p);
  const decisions = p.facts
    .filter((f) => f.kind === "conflict" && f.selectedOption)
    .map((f) => `${f.label}：拍板为「${factDecision(f)}」（来源：${f.source}）`)
    .slice(0, 12);
  const insights = normalizeProductInsights(p.insights)
    .filter((i) => i.enabled)
    .map((i) => `「${i.term}」直译 "${i.literal}" → 改写 "${i.localized}"（${i.reason}）`)
    .slice(0, 12);
  const complianceFixes = [...review.adLaw, ...review.cultural]
    .flatMap((f) => {
      const choice = chosenTreatment(f);
      return choice ? [`${f.title}：采用「${choice.label}」${choice.preview ? `（${choice.preview}）` : ""}`] : [];
    })
    .slice(0, 12);
  const redteamFindings = [
    ...(p.zhihuFeedbackTopics ?? []),
    ...(p.redteamReport?.reviews ?? []).map((r) => `${r.persona}：${r.misreading}`),
  ].slice(0, 12);

  if (isOfflineMode()) {
    const marketLabel = MARKET_META[p.market].label;
    const questions = [
      { title: `${p.name} 出海 ${marketLabel} 硬件宣传如何避免参数夸大与合规红线？`, url: zhihuSearchUrl(`${p.name} 出海 合规 英文 文案`), source: "offline_seed" },
      { title: `中国硬件品牌出海 ${marketLabel}，中文卖点直译踩过哪些坑？`, url: zhihuSearchUrl(`硬件出海 ${MARKET_META[p.market].short} 英文文案 避坑`), source: "offline_seed" },
      { title: `${MARKET_META[p.market].lawFramework} 下，产品广告和免责脚注怎么写更稳妥？`, url: zhihuSearchUrl(`${MARKET_META[p.market].short} 广告法 合规 免责声明`), source: "offline_seed" },
    ];
    const draft = [
      `# 实战复盘｜${p.name} 出海 ${marketLabel} 文案核验与合规避坑记录`,
      "",
      `本次面向 **${marketLabel}**（投放渠道：${p.channel}）整理海外广告与海报文案，全程对照官方原始资料核对每一条参数与法规边界。`,
      "",
      "## 一、先拍板事实冲突，拒绝把未证实参数写进海外文案",
      ...(decisions.length ? decisions.map((d) => `- ${d}`) : ["- 本次核对所有规格均已对齐官方原始资料，无未决冲突。"]),
      "",
      "## 二、用知乎出海语境替代中式直译",
      ...(insights.length ? insights.map((i) => `- ${i}`) : ["- 保持平实、可核验的英文工程表达，避免中式营销黑话直译。"]),
      "",
      "## 三、拦下当地广告法与文化红线",
      ...(complianceFixes.length ? complianceFixes.map((c) => `- ${c}`) : ["- 已通过目标市场基础广告法与五维礼节排查。"]),
      ...(redteamFindings.length ? ["", "## 四、海外受众压力测试反馈", ...redteamFindings.map((r) => `- ${r}`)] : []),
      "",
      "> 提示：公开发布前请自行确认企业敏感信息脱敏与授权。",
    ].join("\n");
    p.zhihuFeedback = { mode: "offline", questions, draft };
    store.save(projectId);
    if (isExportModalActive(projectId)) {
      htmx.ajax("get", `/hx/modal/export/${encodeURIComponent(projectId)}?tab=knowledge`, { target: "#modal-root", swap: "innerHTML" });
    }
    toast("已生成知乎实战复盘草稿");
    return;
  }

  let msg = "生成知乎复盘失败";
  await runWithAiTransition(
    "正在匹配知乎相关热议问题并生成实战复盘…",
    ["检索知乎最匹配出海讨论问题", "汇总本次事实拍板与海外受众挑刺记录", "生成可直接发布的知乎高赞体复盘草稿"],
    async () => {
      try {
        const res = await generateZhihuFeedback({
          projectId: p.id,
          productName: p.name,
          market: p.market,
          decisions,
          insights,
          complianceFixes,
          redteamFindings,
        });
        if (res.ok && res.draft) {
          p.zhihuFeedback = {
            mode: res.mode || "live",
            questions: res.questions || [],
            draft: res.draft,
          };
          store.save(projectId);
          msg = res.mode === "live"
            ? "已匹配知乎相关问题并生成 AI 深度复盘草稿"
            : "已生成知乎实战复盘草稿并匹配知乎讨论入口";
        } else if (res.detail) {
          msg = res.detail;
        }
      } catch (error) {
        msg = error instanceof Error && error.message ? `生成知乎复盘失败：${error.message}` : msg;
      }
    }
  );
  if (isExportModalActive(projectId)) {
    htmx.ajax("get", `/hx/modal/export/${encodeURIComponent(projectId)}?tab=knowledge`, { target: "#modal-root", swap: "innerHTML" });
  }
  toast(msg);
}
