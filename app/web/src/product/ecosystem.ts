import htmx from "htmx.org";
import { fetchZhihuConsensus, generateZhihuFeedback, runProductRedTeam } from "../engine/llm";
import { store } from "../mock/store";
import { runWithAiTransition } from "../ui/aiLoader";
import { normalizeProductInsights, stripVotes } from "./insights";
import { editProductFields, scanProductCopyGuard } from "./relapseGuard";
import { chosenTreatment, factDecision, readProductExportReview } from "./report";

export async function runZhihuConsensusForProject(projectId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || p.scenario !== "product") return;
  const items = normalizeProductInsights(p.insights);
  if (!items.length) {
    toast("请先在 01 资料与设定中提取或添加术语");
    return;
  }
  let msg = "知乎社区共识深析失败，已保留当前规则";
  await runWithAiTransition(
    "正在结合知乎讨论提炼跨文化共识…",
    ["检索知乎相关工程与出海讨论", "提炼目标市场语境共识", "校准每条术语的本地化表达"],
    async () => {
      const res = await fetchZhihuConsensus({
        projectId: p.id,
        productName: p.name,
        market: p.market,
        terms: items.map((it) => ({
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
    }
  );
  htmx.ajax("get", `/hx/workbench/${projectId}/insights`, { target: "#main-view", swap: "innerHTML" });
  toast(msg);
}

export async function runRedTeamForProject(projectId: string, toast: (msg: string) => void) {
  const p = store.get(projectId);
  if (p.id !== projectId || p.scenario !== "product" || !p.productCopy) return;
  const facts = p.facts
    .filter((f) => f.kind !== "unverified_claim" && f.value)
    .map((f) => `${f.label}: ${factDecision(f)}`);
  let msg = "海外受众压力测试未完成";
  await runWithAiTransition(
    "正在启动海外受众 Red-Team 压力测试…",
    ["召集 Kickstarter 极客 / 当地广告法审核员 / 原生消费者", "比对已核验工程事实与英文成稿", "定位隐性误解并生成合规改写建议"],
    async () => {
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
    }
  );
  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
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
    htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
    return;
  }
  store.updateProductCopy(projectId, candidate);
  item.applied = true;
  store.save(projectId);
  htmx.ajax("get", `/hx/workbench/${projectId}/content`, { target: "#main-view", swap: "innerHTML" });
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
    .map((f) => `${f.label}：拍板为「${factDecision(f)}」（来源：${f.source}）`);
  const insights = normalizeProductInsights(p.insights)
    .filter((i) => i.enabled)
    .map((i) => `「${i.term}」直译 "${i.literal}" → 改写 "${i.localized}"（${i.reason}）`);
  const complianceFixes = [...review.adLaw, ...review.cultural]
    .flatMap((f) => {
      const choice = chosenTreatment(f);
      return choice ? [`${f.title}：采用「${choice.label}」${choice.preview ? `（${choice.preview}）` : ""}`] : [];
    })
    .slice(0, 8);
  const redteamFindings = [
    ...(p.zhihuFeedbackTopics ?? []),
    ...(p.redteamReport?.reviews ?? []).map((r) => `${r.persona}：${r.misreading}`),
  ].slice(0, 6);

  let msg = "生成知乎复盘失败";
  await runWithAiTransition(
    "正在匹配知乎相关热议问题并生成实战复盘…",
    ["检索知乎最匹配出海讨论问题", "汇总本次事实拍板与海外受众挑刺记录", "生成可直接发布的知乎高赞体复盘草稿"],
    async () => {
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
    }
  );
  htmx.ajax("get", `/hx/modal/export/${projectId}?tab=knowledge`, { target: "#modal-root", swap: "innerHTML" });
  toast(msg);
}
