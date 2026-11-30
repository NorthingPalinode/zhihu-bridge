import { saveLlmConfig } from "../engine/llm";
import { localTranslateLine } from "../engine/parser";
import type { PosterRatio, PosterTheme } from "../engine/poster";
import { store, type MarketKey, type ReviewTab, type ScenarioKey, type StepKey } from "./store";
import { renderHome, renderProjectList, renderSampleBox } from "../views/home";
import {
  renderApiSettingsModal,
  renderArchitectureModal,
  renderExportModal,
  renderNewProjectModal,
  type ExportTab,
} from "../views/modals";
import { renderWorkbench } from "../views/workbench";

export interface HxResponse {
  html: string;
  toast?: string;
  closeModal?: boolean;
  navigateTo?: string;
}

const VALID_STEPS: StepKey[] = ["materials", "insights", "content", "review"];

export function dispatchHx(method: string, rawUrl: string, bodyParams: URLSearchParams): HxResponse {
  const url = new URL(rawUrl, "http://localhost");
  const path = url.pathname;
  const q = url.searchParams;

  // Home & fragments
  if (method === "GET" && path === "/hx/home") {
    return { html: renderHome() };
  }
  if (method === "GET" && path === "/hx/home/projects") {
    const f = q.get("filter");
    const filter: "all" | ScenarioKey = f === "product" || f === "drama" ? f : "all";
    return { html: renderProjectList(filter) };
  }
  const sampleMatch = path.match(/^\/hx\/home\/sample\/(\d+)$/);
  if (method === "GET" && sampleMatch) {
    return { html: renderSampleBox(Number(sampleMatch[1])) };
  }

  // Modals
  if (method === "GET" && path === "/hx/modal/close") {
    return { html: "" };
  }
  if (method === "GET" && path === "/hx/modal/new-project") {
    const sc = q.get("scenario") === "drama" ? "drama" : "product";
    return { html: renderNewProjectModal(sc) };
  }
  if (method === "GET" && path === "/hx/modal/api-settings") {
    return { html: renderApiSettingsModal() };
  }
  if (method === "GET" && path === "/hx/modal/architecture") {
    return { html: renderArchitectureModal() };
  }
  const exportMatch = path.match(/^\/hx\/modal\/export\/([^/]+)$/);
  if (method === "GET" && exportMatch) {
    const tabRaw = q.get("tab");
    const tab: ExportTab = tabRaw === "compliance" || tabRaw === "glossary" ? tabRaw : "primary";
    return { html: renderExportModal(exportMatch[1], tab) };
  }

  // Save LLM API Settings
  if (method === "POST" && path === "/hx/settings/llm") {
    const pRaw = bodyParams.get("provider");
    const provider = pRaw === "gemini" || pRaw === "openai" ? pRaw : "codex-cli";
    saveLlmConfig({
      provider,
      baseUrl: bodyParams.get("baseUrl") ?? "",
      apiKey: bodyParams.get("apiKey") ?? "",
      model: bodyParams.get("model") ?? "",
    });
    return { html: "", toast: "已保存 AI 引擎配置", closeModal: true };
  }

  // Project CRUD
  if (method === "POST" && path === "/hx/projects/reset") {
    store.resetDefaults();
    return { html: renderHome(), toast: "已重置为默认示例项目" };
  }
  if (method === "POST" && path === "/hx/projects/create") {
    const scenario: ScenarioKey = bodyParams.get("scenario") === "drama" ? "drama" : "product";
    const mkRaw = bodyParams.get("market");
    const market: MarketKey = mkRaw === "GCC" || mkRaw === "JP" || mkRaw === "EU" ? mkRaw : "US";
    let uploadedFiles = [];
    try {
      uploadedFiles = JSON.parse(bodyParams.get("filesJson") ?? "[]");
    } catch {
      uploadedFiles = [];
    }
    const proj = store.createProject(
      bodyParams.get("name") ?? "",
      scenario,
      market,
      bodyParams.get("rawText") ?? "",
      Array.isArray(uploadedFiles) ? uploadedFiles : []
    );
    return {
      html: renderWorkbench(proj.id, "materials"),
      toast: `已创建项目「${proj.name}」（共 ${proj.sources.length} 份素材，请先核验事实）`,
      closeModal: true,
      navigateTo: `/hx/workbench/${proj.id}/materials`,
    };
  }
  const delProjMatch = path.match(/^\/hx\/projects\/([^/]+)\/delete$/);
  if (method === "POST" && delProjMatch) {
    store.deleteProject(delProjMatch[1]);
    return { html: renderHome(), toast: "已删除项目" };
  }

  // Workbench View (guards locked steps so user must advance via AI)
  const wbMatch = path.match(/^\/hx\/workbench\/([^/]+)\/([^/]+)$/);
  if (method === "GET" && wbMatch) {
    const [, projectId, stepRaw] = wbMatch;
    const requested = VALID_STEPS.includes(stepRaw as StepKey) ? (stepRaw as StepKey) : "materials";
    const p = store.get(projectId);
    const step = store.isStepUnlocked(p, requested) ? requested : "materials";
    const reviewTab: ReviewTab = q.get("tab") === "customs" ? "customs" : "adlaw";
    return {
      html: renderWorkbench(projectId, step, { reviewTab }),
      ...(step !== requested ? { toast: "请先点击右上角「下一步」由 AI 生成本步骤内容" } : {}),
    };
  }

  // Fact CRUD
  const factConfirmAllMatch = path.match(/^\/hx\/workbench\/([^/]+)\/facts\/confirm-all$/);
  if (method === "POST" && factConfirmAllMatch) {
    store.confirmAllFacts(factConfirmAllMatch[1]);
    return { html: renderWorkbench(factConfirmAllMatch[1], "materials"), toast: "已一键确认全部事实与设定" };
  }
  const factAddMatch = path.match(/^\/hx\/workbench\/([^/]+)\/facts\/add$/);
  if (method === "POST" && factAddMatch) {
    store.addFact(factAddMatch[1], bodyParams.get("label") ?? "", bodyParams.get("value") ?? "");
    return { html: renderWorkbench(factAddMatch[1], "materials"), toast: "已新增核验项" };
  }
  const factToggleMatch = path.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/toggle$/);
  if (method === "POST" && factToggleMatch) {
    store.toggleFact(factToggleMatch[1], factToggleMatch[2]);
    return { html: renderWorkbench(factToggleMatch[1], "materials"), toast: "已更新核验状态" };
  }
  const factDelMatch = path.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/delete$/);
  if (method === "POST" && factDelMatch) {
    store.deleteFact(factDelMatch[1], factDelMatch[2]);
    return { html: renderWorkbench(factDelMatch[1], "materials"), toast: "已删除该项" };
  }

  // Insight CRUD
  const insAddMatch = path.match(/^\/hx\/workbench\/([^/]+)\/insights\/add$/);
  if (method === "POST" && insAddMatch) {
    store.addInsight(
      insAddMatch[1],
      bodyParams.get("term") ?? "",
      bodyParams.get("literal") ?? "",
      bodyParams.get("localized") ?? "",
      bodyParams.get("reason") ?? ""
    );
    return { html: renderWorkbench(insAddMatch[1], "insights"), toast: "已添加自定义转译规则" };
  }
  const insToggleMatch = path.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/toggle$/);
  if (method === "POST" && insToggleMatch) {
    store.toggleInsight(insToggleMatch[1], insToggleMatch[2]);
    return { html: renderWorkbench(insToggleMatch[1], "insights"), toast: "已更新规则状态" };
  }
  const insDelMatch = path.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/delete$/);
  if (method === "POST" && insDelMatch) {
    store.deleteInsight(insDelMatch[1], insDelMatch[2]);
    return { html: renderWorkbench(insDelMatch[1], "insights"), toast: "已删除规则" };
  }

  // Product Copy & Poster
  const prodSaveMatch = path.match(/^\/hx\/workbench\/([^/]+)\/product\/save$/);
  if (method === "POST" && prodSaveMatch) {
    const bullets = [
      bodyParams.get("bullet0") ?? "",
      bodyParams.get("bullet1") ?? "",
      bodyParams.get("bullet2") ?? "",
    ].filter((b) => b.trim().length > 0);
    store.updateProductCopy(prodSaveMatch[1], {
      brand: bodyParams.get("brand") ?? "",
      eyebrow: bodyParams.get("eyebrow") ?? "",
      headline: bodyParams.get("headline") ?? "",
      subheadline: bodyParams.get("subheadline") ?? "",
      bullets,
      cta: bodyParams.get("cta") ?? "",
    });
    return { html: renderWorkbench(prodSaveMatch[1], "content"), toast: "已保存文案并重绘海报" };
  }
  const posterStyleMatch = path.match(/^\/hx\/workbench\/([^/]+)\/product\/poster$/);
  if (method === "POST" && posterStyleMatch) {
    const ratio = q.get("ratio") as PosterRatio | null;
    const theme = q.get("theme") as PosterTheme | null;
    store.updateProductCopy(posterStyleMatch[1], {
      ...(ratio ? { posterRatio: ratio } : {}),
      ...(theme ? { posterTheme: theme } : {}),
    });
    return { html: renderWorkbench(posterStyleMatch[1], "content"), toast: "已更新海报样式" };
  }

  // Drama Subtitle CRUD
  const dramaAddMatch = path.match(/^\/hx\/workbench\/([^/]+)\/drama\/add$/);
  if (method === "POST" && dramaAddMatch) {
    const zh = bodyParams.get("zh") ?? "";
    const en = (bodyParams.get("en") ?? "").trim() || localTranslateLine(zh);
    store.addDramaCue(dramaAddMatch[1], bodyParams.get("speaker") ?? "", zh, en);
    return { html: renderWorkbench(dramaAddMatch[1], "content"), toast: "已新增字幕条" };
  }
  const dramaDelMatch = path.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)\/delete$/);
  if (method === "POST" && dramaDelMatch) {
    store.deleteDramaCue(dramaDelMatch[1], dramaDelMatch[2]);
    return { html: renderWorkbench(dramaDelMatch[1], "content"), toast: "已删除字幕条" };
  }
  const dramaUpdateMatch = path.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)$/);
  if (method === "POST" && dramaUpdateMatch) {
    store.updateDramaCue(dramaUpdateMatch[1], dramaUpdateMatch[2], {
      timecode: bodyParams.get("timecode") ?? undefined,
      speaker: bodyParams.get("speaker") ?? undefined,
      zh: bodyParams.get("zh") ?? undefined,
      en: bodyParams.get("en") ?? undefined,
    });
    return { html: renderWorkbench(dramaUpdateMatch[1], "content"), toast: "已保存字幕并重算语速" };
  }

  // Review Rescan & Apply
  const rescanMatch = path.match(/^\/hx\/workbench\/([^/]+)\/review\/rescan$/);
  if (method === "POST" && rescanMatch) {
    const reviewTab: ReviewTab = q.get("tab") === "customs" ? "customs" : "adlaw";
    store.rescanProject(rescanMatch[1]);
    return { html: renderWorkbench(rescanMatch[1], "review", { reviewTab }), toast: "已基于最新内容重新扫描合规与礼节" };
  }
  const adLawMatch = path.match(/^\/hx\/workbench\/([^/]+)\/review\/adlaw\/([^/]+)$/);
  if (method === "POST" && adLawMatch) {
    store.resolveAdLaw(adLawMatch[1], adLawMatch[2], q.get("option") ?? "");
    return { html: renderWorkbench(adLawMatch[1], "review", { reviewTab: "adlaw" }), toast: "已应用合规方案并同步更新正文" };
  }
  const customsMatch = path.match(/^\/hx\/workbench\/([^/]+)\/review\/customs\/([^/]+)$/);
  if (method === "POST" && customsMatch) {
    store.resolveCultural(customsMatch[1], customsMatch[2], q.get("option") ?? "");
    return { html: renderWorkbench(customsMatch[1], "review", { reviewTab: "customs" }), toast: "已应用礼节改写并同步更新正文" };
  }

  // Settings
  const settingsMatch = path.match(/^\/hx\/workbench\/([^/]+)\/settings$/);
  if (method === "POST" && settingsMatch) {
    const stepRaw = q.get("step") ?? "materials";
    const step = VALID_STEPS.includes(stepRaw as StepKey) ? (stepRaw as StepKey) : "materials";
    const reviewTab: ReviewTab = q.get("reviewTab") === "customs" ? "customs" : "adlaw";
    const mkRaw = bodyParams.get("market");
    const market = mkRaw === "US" || mkRaw === "GCC" || mkRaw === "JP" || mkRaw === "EU" ? mkRaw : undefined;
    store.updateSettings(settingsMatch[1], market, bodyParams.get("tone") ?? undefined);
    return {
      html: renderWorkbench(settingsMatch[1], step, { reviewTab }),
      toast: market ? `已切换目标市场为 ${market}，规则已同步` : "已更新语气配置",
    };
  }

  return { html: renderHome() };
}
