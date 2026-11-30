// 与 server/bridge/workbench/api.py::workspace() 一一对应（ADR-002）。
export type Layer = "company" | "zhihu" | "global" | "rule" | "ai";
export type Basis = [Layer, string, string, string]; // 层, 标签, 获取方式/定位, 内容
export type Stage = "materials" | "facts" | "insights" | "content" | "review";
export type Scenario = "product" | "drama";

export interface Source {
  filename: string; kind: string; status: "parsed" | "unsupported" | "failed";
  size: string; note: string; preview?: string;
}
export interface SourcePassage { file: string; locator: string; alignment: string; before: string; quote: string; after: string; page_url?: string | null }

export interface Fact {
  id: string; short: string; text: string;
  evidence_status: "supported" | "needs_confirmation" | "conflicting" | "unsupported";
  source: { file: string; locator: string; quote: string; alignment?: string };
  user_decision: "pending" | "confirmed" | "edited" | "rejected";
  decided_via: string | null; user_text: string | null;
  group?: string; value?: string; render?: string;
}

export interface DecisionOption { value: string; label: string; render?: string; source?: string; preview?: string; note?: string; recommended: boolean; fact?: string }
export interface Decision {
  id: string; kind: "confirm_facts" | "conflict" | "roadmap_wording"; subject?: string;
  value: string | null; custom?: string | null; title?: string; why?: string; used_in?: string;
  fact_ids?: string[]; options?: DecisionOption[]; allow_custom?: boolean;
}

export interface Evidence { id: string; title: string; url: string; excerpt: string; mode: string }
export interface CopyFinding { span: string; severity: "major" | "minor"; category: string; why: string; fix: string }
export interface ReaderTest { label: string; readers: { persona: string; version: string; text: string | null; points: { title: string; verdict: "hit" | "missing" | "contradicted" }[] }[] }
export interface Insight {
  id: string; concept: string; fact: string | null; strategy: string; used_in: string; enabled: boolean;
  zhihu: string; zhihu_cite: string; zhihu_mode?: string; zhihu_url?: string | null;
  zhihu_evidence?: Evidence | null;
  english: { layer: Layer; label: string; mode: string; text: string; cite: string; url?: string | null; evidence?: Evidence | null };
  risk: string; action: string; literal: string; localized: string;
  assessment?: Partial<Record<"literal" | "localized", CopyFinding[]>>;
}

export type Part =
  | { type: "text"; text: string }
  | { type: "fix" | "kept" | "risk"; issue: string; text: string; blocked?: boolean }
  | { type: "ph"; decision: string; text: string };

export interface Item { id: string; kind: "title" | "tagline" | "li" | "p" | "row" | "qa" | "cue"; label: string | null; note: string | null; facts: string[]; insights: string[]; user_edited: boolean; parts: Part[]; comparisons?: Record<string, { ordinary: string; recommended: string }>; model_review?: { before: string; reason: string } | null; concern?: Evidence | null }
export interface Asset { id: string; title: string; items: Item[]; need: number; stale: boolean }

export interface Issue {
  id: string; asset: string; item: string; type: string; severity: "high" | "medium" | "low";
  fix_kind: string; status: "auto_applied" | "kept" | "open" | "resolved";
  title: string; loc: string; why: string; keep_reason?: string | null;
  original?: string; applied?: string; basis?: Basis[];
  term?: string; suggestion?: string; requires_evidence?: boolean;
}

export interface Blocked { id: string; title: string; short: string; why: string; quote: { file: string; locator: string; quote: string }; basis: Basis[] }

export interface Summary {
  open_decisions: string[]; facts_total: number; facts_need: number; insights_total: number; insights_on: number;
  sections_need: string[]; auto_fixed: number; kept: number; blocked: number; ready: boolean;
}

export interface Workspace {
  id: string; name: string; is_demo: boolean; scenario?: Scenario; llm_mode: string; retrieval_mode: string;
  completed_stages: Stage[];
  settings: { channel: string; audience: string; tone: string; source: Record<string, string> };
  settings_options: Record<"channel" | "audience" | "tone", [string, string][]>;
  sources: Source[]; facts: Fact[]; decisions: Decision[]; insights: Insight[];
  brief: { priorities: string[]; faq: string[]; forbidden: string[]; glossary: [string, string, string][] };
  assets: Asset[]; issues: Issue[]; blocked: Blocked[]; gaps: { id: string; title: string; why: string }[];
  run: { steps: [string, string][] }; summary: Summary;
}

export interface Mutation { workspace: Workspace; toast: string; undoable: boolean }
export interface ProjectRow {
  id: string; name: string; is_demo: boolean; scenario?: Scenario; channel: string; open: number;
  staged?: boolean; completed_stages?: Stage[]; updated_at: number;
}
export interface ExportPack {
  markdown: string; report: string; glossary: string;
  bilingual_srt?: string | null;
  draft: { title: string; meta: string; outline: string[]; checks: [string, "system" | "user"][]; url?: string } | null;
  open: string[]; reviewed?: boolean; ready?: boolean; is_demo: boolean;
}
export interface Trace {
  steps: { step: string; llm_mode: string; data: string; quota: number }[];
  actions: { id: number; label: string; undone: boolean; type: string }[];
  timings?: { first_fact_ms: number | null; retrieval_ms: number; first_page_ms: number | null; total_ms: number } | null;
}
