import { useEffect, useRef, useState } from "react";
import { ApiError, api, fileToBase64 } from "./api";
import type { Step } from "./context";
import { Icon, ProductTile } from "./icons";
import { TopNav } from "./TopNav";
import type { ProjectRow, Stage } from "./types";
import kanshanWave from "./assets/kanshan-wave.gif";
import kanshanStill from "./assets/kanshan-still.png";

const ACCEPT = ".txt,.md,.csv,.docx,.pdf";
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const LIVE_SAMPLES = [
  {
    key: "stack",
    term: "高密度堆料主板",
    bad: "high-density stacking motherboard",
    good: "Custom 6-layer PCB with high-grade component selection",
    why: "直译 stacking 英文读者看不懂，改成具体 6 层板与元器件选型。",
  },
  {
    key: "power",
    term: "极限压榨功耗",
    bad: "extreme power squeezing (all-day battery)",
    good: "Power-optimized firmware (runtime testing in progress)",
    why: "避开“压榨”的负面听感，同时拦截无实测依据的续航承诺。",
  },
  {
    key: "debug",
    term: "支持底层协议调试",
    bad: "supports low-level protocol debugging",
    good: "UART/BLE protocol access via dock (firmware not open source)",
    why: "提前写清“不开源固件”，避免海外极客误以为可刷机。",
  },
];

const PIPELINE: { stage: Stage; step: Step; label: string }[] = [
  { stage: "materials", step: "materials", label: "资料" },
  { stage: "facts", step: "materials", label: "事实" },
  { stage: "insights", step: "insights", label: "知乎转译" },
  { stage: "content", step: "content", label: "英文页" },
  { stage: "review", step: "review", label: "审校交付" },
];

function projectProgress(p: ProjectRow): { doneStages: Set<Stage>; nextStep: Step; nextLabel: string; pct: number } {
  const doneStages = new Set<Stage>(p.completed_stages ?? (p.staged ? ["materials"] : ["materials", "facts", "insights", "content", "review"]));
  if (!doneStages.has("facts")) return { doneStages, nextStep: "materials", nextLabel: "继续：提取事实", pct: 20 };
  if (!doneStages.has("insights")) return { doneStages, nextStep: "insights", nextLabel: "继续：知乎转译", pct: 40 };
  if (!doneStages.has("content")) return { doneStages, nextStep: "content", nextLabel: "继续：生成英文页", pct: 60 };
  if (!doneStages.has("review")) return { doneStages, nextStep: "review", nextLabel: "继续：发布前审校", pct: 80 };
  if (p.open > 0) return { doneStages, nextStep: "review", nextLabel: `去拍板 ${p.open} 件事`, pct: 90 };
  return { doneStages, nextStep: "review", nextLabel: "查看并导出", pct: 100 };
}

export function Home({ onOpen, onRun }: { onOpen: (id: string, toastMsg?: string, step?: Step) => void; onRun: (id: string, names: string[]) => void }) {
  const [projects, setProjects] = useState<ProjectRow[] | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "ready">("all");
  const [sampleIdx, setSampleIdx] = useState(0);
  const [pasting, setPasting] = useState(false);
  const [text, setText] = useState("");
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const boardRef = useRef<HTMLElement>(null);

  useEffect(() => { api.list().then((r) => setProjects(r.projects), () => setProjects([])); }, []);

  const start = async (files: File[], pasted?: string) => {
    setError(null);
    setWorking(true);
    try {
      const payload = await Promise.all(files.map(async (f) => ({ name: f.name, content_b64: await fileToBase64(f) })));
      const { id } = await api.create(payload, pasted);
      onRun(id, [...files.map((f) => f.name), ...(pasted ? ["粘贴的文字"] : [])]);
    } catch (e) {
      setError(e instanceof ApiError || e instanceof Error ? e.message : "创建项目失败，请重试");
    } finally {
      setWorking(false);
    }
  };

  const openDemo = async () => {
    setError(null);
    setWorking(true);
    try {
      const { id } = await api.createDemo();
      onOpen(id, "已创建 PulseRing X1 示例项目，可按顶部 5 阶段逐步体验", "materials");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "示例项目创建失败");
    } finally {
      setWorking(false);
    }
  };

  const pick = () => input.current?.click();
  const sample = LIVE_SAMPLES[sampleIdx];
  const filtered = (projects ?? []).filter((p) => {
    const ready = !p.staged && p.open === 0 && (p.completed_stages?.includes("review") ?? true);
    if (filter === "ready") return ready;
    if (filter === "active") return !ready;
    return true;
  });

  return (
    <div>
      <TopNav
        onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        onNew={pick}
        onDemo={openDemo}
        onRecent={() => boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        current="home"
      />
      <main className="page home-v2">
        {/* 1. 核心开工区：极简说明 + 真正可交互的上传/试玩 + 右侧实时转译交互器 */}
        <section className="hero-v2">
          <div className="hero-v2-left">
            <h1>中文产品资料 <span className="hl">→ 英文上市页</span></h1>
            <p className="lead-v2">上传说明书或规格表，自动提取事实、借知乎语境改写黑话、逐句合规审校，导出海报与落地页。</p>

            <div
              className={`dropzone${over ? " dropping" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); const fs = [...e.dataTransfer.files]; if (fs.length) void start(fs); }}
            >
              <input ref={input} type="file" multiple hidden accept={ACCEPT} onChange={(e) => { const fs = [...(e.target.files ?? [])]; e.target.value = ""; if (fs.length) void start(fs); }} />
              <div className="dz-main">
                <button type="button" className="btn btn-primary btn-lg" disabled={working} onClick={pick}>
                  {working ? <span className="spin" /> : <Icon name="upload" small />}
                  上传资料，新建项目
                </button>
                <button type="button" className="btn btn-lg btn-demo-v2" disabled={working} onClick={openDemo}>
                  <Icon name="play" small />用示例包直接体验
                </button>
              </div>
              <div className="dz-foot">
                <span>拖拽 .pdf / .docx / .md / .csv / .txt 到此，或</span>
                <button type="button" className="link" onClick={() => setPasting((v) => !v)}>
                  {pasting ? "收起粘贴框" : "直接粘贴一段中文介绍"}
                </button>
              </div>
              {pasting && (
                <div className="paste paste-v2">
                  <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="粘贴你的产品参数、工程笔记或现有中文卖点…" maxLength={20000} />
                  <div className="row">
                    <span className="muted" style={{ fontSize: 12 }}>{text.trim().length} 字</span>
                    <button type="button" className="btn btn-primary btn-sm" disabled={!text.trim() || working} onClick={() => start([], text)}>开始生成英文页 →</button>
                  </div>
                </div>
              )}
              {error && <div className="state need" role="alert" style={{ marginTop: 12 }}><Icon name="alert" /><span className="grow">{error}</span></div>}
            </div>
          </div>

          {/* 右侧：可点击交互的 3 秒看懂演示器 */}
          <div className="glass live-demo-card">
            <div className="ld-head">
              <div className="ld-title">
                <span className="itile sm zhi">知</span>
                <div>
                  <b>点一下，看它怎么改写</b>
                  <small>知乎语境转译 · 真实硬件案例</small>
                </div>
              </div>
              <img className="ld-mascot" src={reducedMotion() ? kanshanStill : kanshanWave} alt="" />
            </div>

            <div className="ld-tabs" role="tablist" aria-label="示例术语">
              {LIVE_SAMPLES.map((s, idx) => (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  aria-selected={sampleIdx === idx}
                  className={`ld-chip${sampleIdx === idx ? " on" : ""}`}
                  onClick={() => setSampleIdx(idx)}
                >
                  {s.term}
                </button>
              ))}
            </div>

            <div key={sample.key} className="ld-body ld-swap-anim">
              <div className="ld-row bad">
                <span className="ld-k">普通直译</span>
                <del className="en">{sample.bad}</del>
              </div>
              <div className="ld-row good">
                <span className="ld-k">Zhihu Bridge</span>
                <b className="en">{sample.good}</b>
              </div>
              <p className="ld-why"><Icon name="sparkle" small />{sample.why}</p>
            </div>
          </div>
        </section>

        {/* 2. 核心项目落地看板：清楚展示每个项目从新建到落地的 5 个阶段，且每个阶段可直接点击进入 */}
        <section className="board-v2" ref={boardRef}>
          <div className="board-head">
            <div className="board-title">
              <h2>最近项目与落地进度</h2>
              <span className="tag t-muted">{projects?.length ?? 0} 个项目</span>
            </div>
            <div className="seg-group" role="tablist" aria-label="筛选项目">
              <button type="button" className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")}>全部</button>
              <button type="button" className={filter === "active" ? "on" : ""} onClick={() => setFilter("active")}>进行中</button>
              <button type="button" className={filter === "ready" ? "on" : ""} onClick={() => setFilter("ready")}>可导出</button>
            </div>
          </div>

          <div className="proj-board-list">
            {projects === null && <div className="glass empty-card">正在读取项目…</div>}
            {projects !== null && filtered.length === 0 && (
              <div className="glass empty-card empty-cta">
                <p>{projects.length === 0 ? "还没有项目。上传你的产品资料，或先跑一个示例项目看看 5 步落地全流程。" : "当前筛选下没有项目。"}</p>
                <div className="empty-actions">
                  <button type="button" className="btn btn-primary btn-sm" disabled={working} onClick={openDemo}><Icon name="play" small />创建 PulseRing X1 示例项目</button>
                  <button type="button" className="btn btn-sm" disabled={working} onClick={pick}><Icon name="upload" small />上传我的资料</button>
                </div>
              </div>
            )}

            {filtered.map((p) => {
              const prog = projectProgress(p);
              const isReady = prog.pct === 100;
              return (
                <article key={p.id} className="glass proj-row-card">
                  <div className="prc-top">
                    <button type="button" className="prc-identity" onClick={() => onOpen(p.id, undefined, prog.nextStep)}>
                      <ProductTile size="sm" />
                      <div>
                        <div className="prc-name">
                          <b>{p.name}</b>
                          <span className={`tag ${isReady ? "t-ok" : p.open > 0 ? "t-need" : "t-info"}`}>
                            {isReady ? "可以导出" : p.staged ? `进行中 · ${prog.doneStages.size}/5 阶段` : `待拍板 ${p.open} 件`}
                          </span>
                          {p.is_demo && <span className="tag t-demo">示例</span>}
                        </div>
                        <div className="prc-meta">
                          <span>美国市场 · 英文</span>
                          <span className="sep" />
                          <span>{p.channel === "ks" ? "Kickstarter 众筹页" : "独立站落地页"}</span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className={`btn ${isReady ? "btn-outline-glow" : "btn-primary"}`}
                      onClick={() => onOpen(p.id, undefined, prog.nextStep)}
                    >
                      {prog.nextLabel} <Icon name="right" small />
                    </button>
                  </div>

                  {/* 5 阶段落地进度轨：每一站都可直接点击进入 */}
                  <div className="prc-rail" aria-label="项目落地阶段">
                    {PIPELINE.map((node, idx) => {
                      const done = prog.doneStages.has(node.stage);
                      const isCurrent = !done && (idx === 0 || prog.doneStages.has(PIPELINE[idx - 1].stage));
                      return (
                        <div key={node.stage} className="prc-node-wrap">
                          {idx > 0 && <span className={`prc-line${prog.doneStages.has(PIPELINE[idx - 1].stage) ? " done" : ""}`} />}
                          <button
                            type="button"
                            className={`prc-node${done ? " done" : isCurrent ? " current" : ""}`}
                            onClick={() => onOpen(p.id, undefined, node.step)}
                            title={`进入「${node.label}」阶段`}
                          >
                            <span className="prc-dot">{done ? <Icon name="check" small /> : idx + 1}</span>
                            <span className="prc-lbl">{node.label}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
