import { GATE } from "../drama/remake/project";
import type { CorpusPackKey } from "../engine/knowledgeBase";
import { stages } from "../drama/conflict";
import { allowAutomaticDramaAnalysis, automaticDramaAnalysis } from "../drama/permissions";
import { hasLiveLlm } from "../engine/llm";
import { LANG_META, type LangKey, type PlatformKey, PLATFORM_META } from "./store";
import { assembleProductCopy } from "../product/generator";
import { renderProductExportModal } from "../product/export";
import { editProductFields, fixProductCopy, productTextFields, readProductField } from "../product/relapseGuard";
import { aiPosterTemplates, defaultAiPosterTemplate, productPosterLayouts, productPosterRatios, productPosterThemes } from "../product/posterPro";
import { store, type MarketKey, type ReviewTab, type ScenarioKey, type StepKey } from "./store";
import { renderProjectsPage } from "../views/home";
import { renderLanding } from "../views/landing";
import {
  renderArchitectureModal,
  renderExportModal,
  renderNewProjectModal,
  renderSettingsModal,
  type ExportTab,
} from "../views/modals";
import { renderDramaCoverModal } from "../drama/poster";
import { renderWorkbench } from "../views/workbench";

export interface HxResponse {
  html: string;
  toast?: string;
  closeModal?: boolean;
  openModalHtml?: string;
}

const VALID_STEPS: StepKey[] = ["materials", "insights", "content", "review"];

export function dispatchHx(method: string, rawUrl: string, bodyParams: URLSearchParams): HxResponse {
  const url = new URL(rawUrl, "http://localhost");
  const path = url.pathname;
  const q = url.searchParams;

  // Landing (Product Overview) & Projects Dashboard
  if (method === "GET" && (path === "/hx/landing" || path === "/hx/home")) {
    return { html: renderLanding() };
  }
  if (method === "GET" && (path === "/hx/projects" || path === "/hx/home/projects")) {
    const f = q.get("filter");
    const filter: "all" | ScenarioKey = f === "product" || f === "drama" ? f : "all";
    return { html: renderProjectsPage(filter) };
  }

  // Modals
  if (method === "GET" && path === "/hx/modal/close") {
    return { html: "" };
  }
  if (method === "GET" && path === "/hx/modal/new-project") {
    const sc = q.get("scenario") === "product" ? "product" : "drama";
    return { html: renderNewProjectModal(sc) };
  }
  if (method === "GET" && path === "/hx/modal/architecture") {
    return { html: renderArchitectureModal() };
  }
  if (method === "GET" && path === "/hx/modal/settings") {
    return { html: renderSettingsModal() };
  }
  const exportMatch = path.match(/^\/hx\/modal\/export\/([^/]+)$/);
  if (method === "GET" && exportMatch) {
    const tabRaw = q.get("tab");
    if (store.get(exportMatch[1]).scenario === "product") {
      return { html: renderProductExportModal(exportMatch[1], tabRaw) };
    }
    const tab: ExportTab = tabRaw === "compliance" || tabRaw === "glossary" ? tabRaw : "primary";
    return { html: renderExportModal(exportMatch[1], tab) };
  }
  const dramaCoverMatch = path.match(/^\/hx\/modal\/drama-cover\/([^/]+)$/);
  if (method === "GET" && dramaCoverMatch) {
    return { html: renderDramaCoverModal(dramaCoverMatch[1]) };
  }

  // Project CRUD
  if (method === "POST" && path === "/hx/projects/reset") {
    store.resetDefaults();
    return { html: renderProjectsPage("all"), toast: "已重置为默认示例项目" };
  }
  if (method === "POST" && path === "/hx/projects/create") {
    const scenario: ScenarioKey = bodyParams.get("scenario") === "drama" ? "drama" : "product";
    const mkRaw = bodyParams.get("market");
    const market: MarketKey = mkRaw === "GCC" || mkRaw === "JP" || mkRaw === "EU" ? mkRaw : "US";
    let uploadedFiles = [];
    let draftFiles = [];
    try {
      uploadedFiles = JSON.parse(bodyParams.get("filesJson") ?? "[]");
    } catch {
      uploadedFiles = [];
    }
    try {
      draftFiles = JSON.parse(bodyParams.get("draftFilesJson") ?? "[]");
    } catch {
      draftFiles = [];
    }
    const draftText = bodyParams.get("draftText") ?? "";
    const mockPreset = bodyParams.get("mockPreset") ?? undefined;
    const proj = store.createProject(
      bodyParams.get("name") ?? "",
      scenario,
      market,
      bodyParams.get("rawText") ?? "",
      Array.isArray(uploadedFiles) ? uploadedFiles : [],
      draftText,
      Array.isArray(draftFiles) ? draftFiles : [],
      scenario === "drama" ? {
        productionStage: stages.find(s=>s.id===bodyParams.get("productionStage"))?.id,
        sync: bodyParams.get("dramaSync") === "yes",
        lang: (Object.keys(LANG_META) as LangKey[]).find((key) => key === bodyParams.get("targetLang")),
        platform: (Object.keys(PLATFORM_META) as PlatformKey[]).find((key) => key === bodyParams.get("platform")),
        tone: bodyParams.get("tone") ?? undefined,
        mockPreset,
      } : { mockPreset }
    );
    if (scenario === "drama") allowAutomaticDramaAnalysis(proj.id, bodyParams.get("automaticDrama") === "yes");
    const hasDraft = (Array.isArray(draftFiles) && draftFiles.length > 0) || Boolean(draftText.trim());
    return {
      html: renderWorkbench(proj.id, "materials"),
      toast: scenario === "product"
        ? `已创建「${proj.name}」（${hasDraft ? "文案审核修改模式" : "从原始素材生成文案模式"} · 共 ${proj.sources.length} 份文件）`
        : `已创建项目「${proj.name}」（共 ${proj.sources.length} 份素材，请先核验事实）`,
      closeModal: true,
    };
  }
  const delProjMatch = path.match(/^\/hx\/projects\/([^/]+)\/delete$/);
  if (method === "POST" && delProjMatch) {
    store.deleteProject(delProjMatch[1]);
    return { html: renderProjectsPage("all"), toast: "已删除项目" };
  }

  // Workbench View (guards locked steps so user must advance via AI)
  const wbMatch = path.match(/^\/hx\/workbench\/([^/]+)\/([^/]+)$/);
  if (method === "GET" && wbMatch) {
    const [, projectId, stepRaw] = wbMatch;
    const requested = VALID_STEPS.includes(stepRaw as StepKey) ? (stepRaw as StepKey) : "materials";
    let p = store.list().find((project) => project.id === projectId);
    if (!p && (projectId === GATE || projectId === "dingtalk-a1")) {
      p = store.ensureDemoProject(projectId, true);
    }
    if (!p) return { html: renderProjectsPage(), toast: "找不到项目" };
    if (stepRaw === "films" && p.id === GATE) return {html:renderWorkbench(p.id,"content",{films:true})}
    if ((stepRaw === "remake" || stepRaw === "retell") && p.scenario === "drama") {
      // Old bookmarked links to the original standalone edition.
      const legacy=projectId==="heir-ep01" && stepRaw==="remake" && store.list().some(row=>row.id===GATE)
      return {html:renderWorkbench(legacy?GATE:projectId,"content",{remake:true})}
    }
    const step = store.isStepUnlocked(p, requested) ? requested : "materials";
    const explicitTab = q.get("tab");
    let reviewTab: ReviewTab = explicitTab === "customs" ? "customs" : "adlaw";
    if (!explicitTab && step === "review") {
      const openLaw = store.getAdLawFindings(p).filter((f) => !f.selectedOption).length;
      const openCul = store.getCulturalFindings(p).filter((f) => !f.selectedOption).length;
      if (openLaw === 0 && openCul > 0) reviewTab = "customs";
    }
    return {
      html: renderWorkbench(projectId, step, { reviewTab, cue:Number(q.get("cue")) || undefined }),
      ...(step !== requested ? { toast: "请先点击底部「下一步」由 AI 生成本步骤内容" } : {}),
    };
  }

  // Product material paste-new (evidence or draft)
  const pasteNewMatch = path.match(/^\/hx\/workbench\/([^/]+)\/sources\/paste-new$/);
  if (method === "POST" && pasteNewMatch) {
    const projectId = pasteNewMatch[1];
    const role = bodyParams.get("role") === "draft" ? "draft" : "evidence";
    const ok = store.addPastedProductSource(
      projectId,
      bodyParams.get("title") ?? "",
      bodyParams.get("text") ?? "",
      role,
      bodyParams.get("category") ?? undefined
    );
    return {
      html: renderWorkbench(projectId, "materials"),
      toast: ok
        ? role === "draft"
          ? "已添加宣传推广文案，已切换为「审核修改模式」并提取冲突"
          : "已添加原始产品素材并重新提取事实"
        : "请输入有效正文内容后再保存",
    };
  }

  // Product material recovery, role switch, delete, and decisions
  const productAction = path.match(/^\/hx\/workbench\/([^/]+)\/(sources|facts)\/([^/]+)\/(paste|decide|delete|role)$/);
  if (method === "POST" && productAction) {
    const [, projectId, group, itemId, action] = productAction;
    const project = store.list("product").find((item) => item.id === projectId);
    if (!project) return { html: renderProjectsPage("all"), toast: "找不到产品项目" };
    const success = group === "sources" && action === "paste"
      ? store.pasteProductSource(projectId, itemId, bodyParams.get("text") ?? "")
      : group === "sources" && action === "delete"
        ? store.deleteProductSource(projectId, itemId)
        : group === "sources" && action === "role"
          ? store.toggleProductSourceRole(projectId, itemId)
          : group === "facts" && action === "decide"
            ? store.decideProductFact(projectId, itemId, bodyParams.get("optionId") ?? "", bodyParams.get("customValue") ?? "")
            : false;
    const toastMsg = !success
      ? "提交未保存，请检查内容后重试"
      : action === "paste"
        ? "已补录正文并重新提取事实"
        : action === "delete"
          ? "已移除该文件并重新计算工作模式"
          : action === "role"
            ? "已切换文件归属（原始素材 ⇄ 宣传推广文案）"
            : bodyParams.get("optionId") === "restore-original" ? "已撤回，录音时长待核对" : "已保存拍板";
    return {
      html: renderWorkbench(projectId, "materials"),
      toast: toastMsg,
    };
  }

  // Fact CRUD
  const factConfirmAllMatch = path.match(/^\/hx\/workbench\/([^/]+)\/facts\/confirm-all$/);
  if (method === "POST" && factConfirmAllMatch) {
    store.confirmAllFacts(factConfirmAllMatch[1]);
    return { html: renderWorkbench(factConfirmAllMatch[1], "materials"), toast: store.get(factConfirmAllMatch[1]).scenario === "product" ? "已确认全部明确规格" : "已一键确认全部事实与设定" };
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
  const factUpdateMatch = path.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/update$/);
  if (method === "POST" && factUpdateMatch) {
    store.updateFact(
      factUpdateMatch[1],
      factUpdateMatch[2],
      bodyParams.get("label") ?? "",
      bodyParams.get("value") ?? ""
    );
    return { html: renderWorkbench(factUpdateMatch[1], "materials"), toast: "已保存核心事实矫正并确认" };
  }
  const factDelMatch = path.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/delete$/);
  if (method === "POST" && factDelMatch) {
    store.deleteFact(factDelMatch[1], factDelMatch[2]);
    return { html: renderWorkbench(factDelMatch[1], "materials"), toast: "已删除该项" };
  }

  // Step 02 Zhihu Source-Post Lead Verification
  const leadSaveMatch = path.match(/^\/hx\/workbench\/([^/]+)\/zhihu-leads\/save$/);
  if (method === "POST" && leadSaveMatch) {
    const projectId = leadSaveMatch[1];
    const leadKey = (bodyParams.get("leadKey") ?? "").trim();
    const url = (bodyParams.get("url") ?? "").trim();
    const title = (bodyParams.get("title") ?? "").trim();
    const cuesRaw = (bodyParams.get("cues") ?? "").trim();
    const cues = cuesRaw
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    const excerpt = bodyParams.get("excerpt") ?? "";
    const stanceRaw = bodyParams.get("stance");
    const stance: "support" | "against" | "conditional" =
      stanceRaw === "against" || stanceRaw === "conditional" ? stanceRaw : "support";
    const note = bodyParams.get("note") ?? "";
    if (leadKey && url) {
      store.saveZhihuLeadCheck(projectId, leadKey, { url, title, cues, excerpt, stance, note });
    }
    const stanceLabel = stance === "support" ? "支持采纳" : stance === "against" ? "反对/不采纳" : "附条件采纳";
    return {
      html: renderWorkbench(projectId, "insights"),
      toast: `已记录原帖核对结论（${stanceLabel}），已同步至顶栏闭环与第 04 步`,
    };
  }
  const leadRemoveMatch = path.match(/^\/hx\/workbench\/([^/]+)\/zhihu-leads\/remove$/);
  if (method === "POST" && leadRemoveMatch) {
    const projectId = leadRemoveMatch[1];
    const leadKey = q.get("leadKey") ?? bodyParams.get("leadKey") ?? "";
    if (leadKey) store.removeZhihuLeadCheck(projectId, leadKey);
    return {
      html: renderWorkbench(projectId, "insights"),
      toast: "已撤回该原帖核对记录",
    };
  }

  // Insight CRUD
  const insEntryMatch = path.match(/^\/hx\/workbench\/([^/]+)\/insights\/entry$/);
  if (method === "POST" && insEntryMatch) {
    const entryId = q.get("entry") ?? "";
    const res = store.toggleCorpusEntry(insEntryMatch[1], entryId);
    return {
      html: renderWorkbench(insEntryMatch[1], "insights"),
      toast: res.term ? (res.added ? `已选用语料「${res.term}」（不影响已有 AI 检索结果）` : `已取消选用「${res.term}」`) : "语料未变更",
    };
  }
  const charGenMatch = path.match(/^\/hx\/workbench\/([^/]+)\/characters\/generate$/);
  if (method === "POST" && charGenMatch) {
    const step = q.get("step") === "insights" ? "insights" : "materials";
    const p = store.generateOfflineCharacters(charGenMatch[1]);
    return {
      html: renderWorkbench(charGenMatch[1], step),
      toast: `已生成 ${p.characters?.length ?? 0} 位角色设定，可直接调整性格与形象`,
    };
  }
  const charSaveMatch = path.match(/^\/hx\/workbench\/([^/]+)\/characters\/save$/);
  if (method === "POST" && charSaveMatch) {
    const step = q.get("step") === "materials" ? "materials" : "insights";
    const updated = store.updateCharacter(
      charSaveMatch[1],
      bodyParams.get("speaker") ?? "",
      bodyParams.get("targetName") ?? "",
      bodyParams.get("voiceStyle") ?? "",
      {
        roleIdentity: bodyParams.get("roleIdentity") ?? undefined,
        personality: bodyParams.get("personality") ?? undefined,
        appearance: bodyParams.get("appearance") ?? undefined,
        enRoleIdentity: bodyParams.get("enRoleIdentity") ?? undefined,
        enPersonality: bodyParams.get("enPersonality") ?? undefined,
        enAppearance: bodyParams.get("enAppearance") ?? undefined,
        enVoiceStyle: bodyParams.get("enVoiceStyle") ?? undefined,
      }
    );
    return { html: renderWorkbench(charSaveMatch[1], step), toast: updated.updatedAt || "已保存角色设定并同步至全集工作台" };
  }
  const charAddMatch = path.match(/^\/hx\/workbench\/([^/]+)\/characters\/add$/);
  if (method === "POST" && charAddMatch) {
    const step = q.get("step") === "insights" ? "insights" : "materials";
    store.addCharacter(
      charAddMatch[1],
      bodyParams.get("speaker") ?? "",
      bodyParams.get("targetName") ?? "",
      bodyParams.get("roleIdentity") ?? "",
      bodyParams.get("personality") ?? "",
      bodyParams.get("appearance") ?? "",
      bodyParams.get("voiceStyle") ?? ""
    );
    return { html: renderWorkbench(charAddMatch[1], step), toast: "已新增角色并同步至人物表" };
  }
  const charDelMatch = path.match(/^\/hx\/workbench\/([^/]+)\/characters\/delete$/);
  if (method === "POST" && charDelMatch) {
    const step = q.get("step") === "insights" ? "insights" : "materials";
    const spk = bodyParams.get("speaker") ?? q.get("speaker") ?? "";
    store.deleteCharacter(charDelMatch[1], spk);
    return { html: renderWorkbench(charDelMatch[1], step), toast: `已移除角色「${spk}」` };
  }
  const tlCueMatch = path.match(/^\/hx\/workbench\/([^/]+)\/timeline\/cue\/(\d+)$/);
  if (method === "POST" && tlCueMatch) {
    const cueIndex = Number(tlCueMatch[2]);
    const action = q.get("action");
    if (action === "restore") {
      const ok = store.restoreSingleTimelineFix(tlCueMatch[1], cueIndex);
      return {
        html: renderWorkbench(tlCueMatch[1], "insights"),
        toast: ok ? `已恢复第 #${cueIndex} 条原始时间轴` : "该条目暂无可撤回修改",
      };
    }
    const plan = action === "planB" ? "planB" : "planA";
    const res = store.applySingleTimelineFix(tlCueMatch[1], cueIndex, plan);
    return { html: renderWorkbench(tlCueMatch[1], "insights"), toast: res.message };
  }
  const tlIgnoreMatch = path.match(/^\/hx\/workbench\/([^/]+)\/timeline\/ignore$/);
  if (method === "POST" && tlIgnoreMatch) {
    const issueId = q.get("id") ?? bodyParams.get("id") ?? "";
    store.ignoreAuditIssue(tlIgnoreMatch[1], issueId);
    return { html: renderWorkbench(tlIgnoreMatch[1], "insights"), toast: "已忽略该时间轴异常提示（可随时恢复）" };
  }
  const tlRestoreIgnoredMatch = path.match(/^\/hx\/workbench\/([^/]+)\/timeline\/ignore-restore$/);
  if (method === "POST" && tlRestoreIgnoredMatch) {
    store.restoreAllIgnoredAudits(tlRestoreIgnoredMatch[1]);
    return { html: renderWorkbench(tlRestoreIgnoredMatch[1], "insights"), toast: "已恢复全部被忽略的时间轴提示" };
  }
  const tlUndoMatch = path.match(/^\/hx\/workbench\/([^/]+)\/timeline\/undo$/);
  if (method === "POST" && tlUndoMatch) {
    const restored = store.undoTimelineFix(tlUndoMatch[1]);
    return {
      html: renderWorkbench(tlUndoMatch[1], "insights"),
      toast: restored > 0 ? `已撤销本次修改，恢复 ${restored} 条原始时间轴` : "暂无可撤销的时间轴记录",
    };
  }
  const tlFixMatch = path.match(/^\/hx\/workbench\/([^/]+)\/timeline\/fix$/);
  if (method === "POST" && tlFixMatch) {
    const mode = q.get("mode") === "all" ? "all" : "overlaps";
    const res = store.fixTimelineOverlaps(tlFixMatch[1], mode);
    return {
      html: renderWorkbench(tlFixMatch[1], "insights"),
      toast: res.count > 0 ? res.summary : "当前时间轴无需调整",
    };
  }
  const insPackMatch = path.match(/^\/hx\/workbench\/([^/]+)\/insights\/pack$/);
  if (method === "POST" && insPackMatch) {
    const packRaw = q.get("pack");
    const validPacks: CorpusPackKey[] = ["idioms", "drama_tropes", "platform_redlines", "pr_customs"];
    const pack: CorpusPackKey = validPacks.includes(packRaw as CorpusPackKey) ? (packRaw as CorpusPackKey) : "idioms";
    const added = store.applyCorpusPack(insPackMatch[1], pack);
    return {
      html: renderWorkbench(insPackMatch[1], "insights"),
      toast: added > 0 ? `已挂载 ${added} 条预置语料规则（可在下方自由停用或编辑）` : "该语料包中的规则已全部挂载",
    };
  }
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
    store.toggleInsight(insToggleMatch[1], decodeURIComponent(insToggleMatch[2]));
    return { html: renderWorkbench(insToggleMatch[1], "insights"), toast: "已更新规则状态" };
  }
  const insDelMatch = path.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/delete$/);
  if (method === "POST" && insDelMatch) {
    store.deleteInsight(insDelMatch[1], decodeURIComponent(insDelMatch[2]));
    return { html: renderWorkbench(insDelMatch[1], "insights"), toast: "已删除规则" };
  }

  const studioAction = path.match(/^\/hx\/workbench\/([^/]+)\/product\/(save|poster|sync|guard\/fix|image\/clear)$/);
  if (method === "POST" && studioAction) {
    const [, projectId, action] = studioAction;
    const p = store.list("product").find((project) => project.id === projectId);
    if (!p) return { html: renderProjectsPage(), toast: "找不到产品项目" };
    const visual = action === "poster" || action === "image/clear";
    const requested = (q.get("step") ?? "content") as StepKey;
    const step = VALID_STEPS.includes(requested) && store.isStepUnlocked(p, requested) ? requested : "materials";
    const reviewTab = q.get("tab") === "customs" ? "customs" : "adlaw";
    if (!p.productCopy || (!visual && !store.isStepUnlocked(p, "content"))) {
      return { html: renderWorkbench(projectId, step, { reviewTab }), toast: "请先进入产品成品工作台" };
    }
    let toast: string | undefined;
    if (action === "save") {
      const fields = Object.fromEntries(productTextFields.flatMap((field) => {
        const value = bodyParams.get(field.replace(":", ""));
        return value === null ? [] : [[field, value]];
      }));
      store.updateProductCopy(projectId, editProductFields(p.productCopy, fields));
      toast = "已保存文案并重绘海报";
    } else if (action === "poster") {
      const ratio = productPosterRatios.find(([key]) => key === q.get("ratio"))?.[0];
      const theme = productPosterThemes.find(([key]) => key === q.get("theme"))?.[0];
      const layout = productPosterLayouts.find(([key]) => key === q.get("layout"))?.[0];
      const template = aiPosterTemplates.find(([key]) => key === q.get("template"))?.[0];
      const source = q.get("source") === "ai" || q.get("source") === "vector" ? q.get("source") as "ai" | "vector" : undefined;
      store.updateProductCopy(projectId, {
        ...(ratio ? { posterRatio: ratio } : {}),
        ...(theme ? { posterTheme: theme } : {}),
        ...(layout ? { posterLayout: layout, posterSource: "vector" as const } : {}),
        ...(template ? { aiPosterTemplate: template } : {}),
        ...(source ? { posterSource: source } : {}),
      });
      // Switching source or template changes what the poster will be; say what the preview now shows.
      const copy = store.get(projectId)?.productCopy ?? p.productCopy;
      const ratioName = productPosterRatios.find(([key]) => key === copy.posterRatio)?.[1] ?? "当前画幅";
      const record = copy.aiPosters?.[copy.posterRatio];
      const nameOf = (key?: string) => aiPosterTemplates.find(([k]) => k === key)?.[1] ?? key ?? "";
      const chosen = copy.aiPosterTemplate ?? defaultAiPosterTemplate;
      if (source === "vector") toast = "已切换到矢量版式 · 文字与核验文案实时同步";
      else if (source === "ai") {
        toast = !record ? `已切换到 AI 商业海报 · ${ratioName}还没有生成，选好模板后点「生成商业海报」`
          : record.template === chosen ? `已切换到 AI 商业海报 · 显示已生成的「${nameOf(record.template)}」`
          : `已切换到 AI 商业海报 · 画面仍是「${nameOf(record.template)}」，「${nameOf(chosen)}」还没有生成`;
      } else if (template) {
        toast = !record ? `已选「${nameOf(template)}」· 点「生成商业海报」生成`
          : record.template === template ? `已切回「${nameOf(template)}」· 显示已生成的海报`
          : `已选「${nameOf(template)}」· 画面仍是「${nameOf(record.template)}」，点「生成商业海报」生成新风格`;
      }
    } else if (action === "sync") {
      store.updateProductCopy(projectId, assembleProductCopy(p, { preserveUserEdits: q.get("regenerate") !== "1" }));
      toast = "已按最新上游规则同步文案";
    } else if (action === "guard/fix") {
      const fix = fixProductCopy(p, q.get("id") ?? bodyParams.get("id") ?? "");
      if (fix) {
        const { copy, warning } = fix;
        store.updateProductCopy(projectId, copy);
        store.recordProductGuard(p, [{ field: warning.fieldKey, excerpt: warning.excerpt,
          replacement: readProductField(copy, warning.fieldKey) }]);
      }
      toast = fix ? "已换回安全表达" : "这条告警已更新";
    } else {
      toast = store.setProductImage(projectId) ? "已移除产品图" : "浏览器存储空间不足";
    }
    return { html: renderWorkbench(projectId, visual ? step : "content", { reviewTab }), toast };
  }

  // Drama Subtitle CRUD
  const dramaAddMatch = path.match(/^\/hx\/workbench\/([^/]+)\/drama\/add$/);
  if (method === "POST" && dramaAddMatch) {
    const zh = bodyParams.get("zh") ?? "";
    const en = (bodyParams.get("en") ?? "").trim();
    store.addDramaCue(dramaAddMatch[1], bodyParams.get("speaker") ?? "", zh, en);
    return { html: renderWorkbench(dramaAddMatch[1], "content"), toast: "已新增字幕条" };
  }
  const dramaDelMatch = path.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)\/delete$/);
  if (method === "POST" && dramaDelMatch) {
    const stepRaw = q.get("step");
    const step: StepKey = stepRaw === "insights" || stepRaw === "materials" || stepRaw === "review" ? stepRaw : "content";
    store.deleteDramaCue(dramaDelMatch[1], dramaDelMatch[2]);
    return { html: renderWorkbench(dramaDelMatch[1], step), toast: "已删除该字幕条并同步更新全集时间轴" };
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
  const applyBestMatch = path.match(/^\/hx\/workbench\/([^/]+)\/review\/apply-best$/);
  if (method === "POST" && applyBestMatch) {
    const reviewTab: ReviewTab = q.get("tab") === "customs" ? "customs" : "adlaw";
    const proj = store.get(applyBestMatch[1]);
    const { applied } = store.applyBestCompliance(applyBestMatch[1]);
    return {
      html: renderWorkbench(applyBestMatch[1], "review", { reviewTab }),
      toast:
        applied > 0
          ? proj.scenario === "product"
            ? `已一键采纳 ${applied} 项推荐方案，海外文案与海报已同步更新`
            : `已记录 ${applied} 项推荐方案，请在场景改编复核完整台词`
          : "当前所有排查项均已选定方案",
    };
  }
  const rescanMatch = path.match(/^\/hx\/workbench\/([^/]+)\/review\/rescan$/);
  if (method === "POST" && rescanMatch) {
    const reviewTab: ReviewTab = q.get("tab") === "customs" ? "customs" : "adlaw";
    store.rescanProject(rescanMatch[1]);
    return { html: renderWorkbench(rescanMatch[1], "review", { reviewTab }), toast: "已基于最新内容重新扫描合规与礼节" };
  }
  const adLawMatch = path.match(/^\/hx\/workbench\/([^/]+)\/review\/adlaw\/([^/]+)$/);
  if (method === "POST" && adLawMatch) {
    const p = store.resolveAdLaw(adLawMatch[1], adLawMatch[2], q.get("option") ?? "");
    return {
      html: renderWorkbench(adLawMatch[1], "review", { reviewTab: "adlaw" }),
      toast: p.scenario === "product" ? "已保存合规处理方案" : p.updatedAt,
    };
  }
  const customsMatch = path.match(/^\/hx\/workbench\/([^/]+)\/review\/customs\/([^/]+)$/);
  if (method === "POST" && customsMatch) {
    const p = store.resolveCultural(customsMatch[1], customsMatch[2], q.get("option") ?? "");
    return {
      html: renderWorkbench(customsMatch[1], "review", { reviewTab: "customs" }),
      toast: p.scenario === "product" ? "已保存礼节处理方案" : p.updatedAt,
    };
  }

  // Settings
  const settingsMatch = path.match(/^\/hx\/workbench\/([^/]+)\/settings$/);
  if (method === "POST" && settingsMatch) {
    const stepRaw = q.get("step") ?? "materials";
    const step = VALID_STEPS.includes(stepRaw as StepKey) ? (stepRaw as StepKey) : "materials";
    const reviewTab: ReviewTab = q.get("reviewTab") === "customs" ? "customs" : "adlaw";
    const prev = store.get(settingsMatch[1]);
    const prevMarket = prev.market;
    const prevPlatform = prev.platform ?? "general";
    const prevLang = store.getTargetLang(prev);

    const mkRaw = bodyParams.get("market");
    const market = mkRaw === "US" || mkRaw === "GCC" || mkRaw === "JP" || mkRaw === "EU" ? mkRaw : undefined;
    if (prev.scenario === "product") {
      store.updateSettings(settingsMatch[1], market, bodyParams.get("tone") ?? undefined);
      return {
        html: renderWorkbench(settingsMatch[1], step, { reviewTab }),
        toast: market ? `已切换目标市场为 ${market}，规则已同步` : "已更新语气配置",
      };
    }
    const plRaw = bodyParams.get("platform");
    const platform: PlatformKey | undefined =
      plRaw === "general" || plRaw === "tiktok" || plRaw === "youtube" || plRaw === "bilibili" || plRaw === "meta"
        ? plRaw
        : undefined;

    // 短剧场景当前严格锁定英语（EN），切换目标市场绝不调用 defaultLangForMarket 覆盖台词
    store.updateSettings(settingsMatch[1], market, bodyParams.get("tone") ?? undefined, platform, "en");

    const updatedLang = store.getTargetLang(store.get(settingsMatch[1]));
    const updatedProj = store.get(settingsMatch[1]);
    const shouldAutoTranslate =
      updatedLang !== prevLang && step === "content" && updatedProj.scenario === "drama" && automaticDramaAnalysis(updatedProj.id) && hasLiveLlm() &&
      Boolean(updatedProj.dramaCues?.some((cue) => cue.translations?.[updatedLang] === undefined));
    const toast =
      platform && platform !== prevPlatform
        ? `已切换发布平台为「${PLATFORM_META[platform].label}」，请按新渠道复核投放条件`
        : market && market !== prevMarket
          ? `已切换目标市场为 ${market}（英语 EN 字幕已锁定保留），请按新市场复核`
          : "已更新语气配置";

    return {
      html: renderWorkbench(settingsMatch[1], step, { reviewTab, autoTranslate: shouldAutoTranslate }),
      toast,
    };
  }

  return { html: renderLanding() };
}
