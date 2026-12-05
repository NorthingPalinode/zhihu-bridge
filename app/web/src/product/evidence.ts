import type { ProjectData, SourceFile } from "../mock/store";
import { isSpecification } from "./facts";

const DRAFT_NAME_CUE = /初稿|营销|推广|文案|投放|ad_draft/i;

export function isDraftSource(source: Pick<SourceFile, "name" | "role">): boolean {
  if (source.role === "draft") return true;
  if (source.role === "evidence") return false;
  return DRAFT_NAME_CUE.test(source.name);
}

export function getProductWorkflowMode(p: ProjectData): "audit" | "generate" {
  const hasDraft = p.sources.some(
    (s) => isDraftSource(s) && (!s.status || s.status === "parsed") && Boolean(s.content?.trim())
  );
  return hasDraft ? "audit" : "generate";
}

export function getDraftSourcesText(p: ProjectData): string {
  return p.sources
    .filter((s) => isDraftSource(s) && (!s.status || s.status === "parsed") && Boolean(s.content?.trim()))
    .map((s) => `【${s.name}】\n${s.content!.trim()}`)
    .join("\n\n");
}

export function confirmedProductFacts(p: ProjectData) {
  return p.facts.filter((fact) => fact.source !== "项目配置" && fact.status === "confirmed" && fact.value &&
    (isSpecification(fact) || (fact.kind === "conflict" && fact.selectedOption)));
}

export function isDraftEvidence(p: ProjectData, fact: ProjectData["facts"][number]): boolean {
  if (!fact.quote || fact.kind === "conflict" || fact.source === "人工补充") return false;
  const source = p.sources.find((item) => item.name === fact.source && item.content?.includes(fact.quote!));
  if (!source?.content) return false;
  if (source.role === "draft") return true;
  let isDraft = isDraftSource(source);
  for (const line of source.content.split(/\r?\n/)) {
    if (/^\s*#{1,6}\s/.test(line)) {
      if (/初稿|营销|推广|脚本|文案|draft|campaign/i.test(line)) isDraft = true;
      else if (/规格|基础信息|工程|实测|参数|specifications?/i.test(line)) isDraft = false;
    }
    if (line.trim() === fact.quote.trim()) return isDraft;
  }
  return false;
}

export function zhihuSearchUrl(query: string) {
  return "https://www.zhihu.com/search?type=content&q=" + encodeURIComponent(query);
}
