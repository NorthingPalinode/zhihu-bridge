import { useEffect, useState } from "react";
import { api } from "./api";
import { Icon } from "./icons";
import { TopNav } from "./TopNav";
import kanshanIdle from "./assets/kanshan-idle.gif";
import kanshanStill from "./assets/kanshan-still.png";

interface StepState { title: string; status: "wait" | "running" | "done"; result?: string }
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const DEFAULT_TITLES = [
  { title: "解析上传资料", desc: "读取文档结构与原文段落" },
  { title: "提取产品事实", desc: "核对参数并标记冲突与无依据声称" },
  { title: "检索知乎语境", desc: "找出直译踩坑黑话并匹配本地化表达" },
  { title: "撰写英文上市页", desc: "生成标题、卖点、介绍、参数与 FAQ" },
  { title: "发布前合规审校", desc: "自动弱化夸大说法，整理待拍板事项" },
];

/** 新建项目跳转页：可视化 5 阶段落地流水线，每完成一步实时推进进度条与阶段点亮。 */
export function Run({ id, names, onHome, onDemo, onDone }: { id: string; names: string[]; onHome: () => void; onDemo: () => void; onDone: (open: number) => void }) {
  const [steps, setSteps] = useState<StepState[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const es = new EventSource(api.runEventsUrl(id));
    es.addEventListener("step", (e) => {
      const d = JSON.parse((e as MessageEvent).data) as { index: number; title: string; status: "running" | "done"; result?: string };
      setSteps((prev) => { const n = [...prev]; n[d.index] = { title: d.title, status: d.status, result: d.result }; return n; });
    });
    es.addEventListener("done", (e) => {
      es.close();
      const d = JSON.parse((e as MessageEvent).data) as { open: number };
      setTimeout(() => onDone(d.open), 520);
    });
    es.addEventListener("failed", () => { es.close(); setFailed(true); });
    es.onerror = () => { es.close(); setFailed(true); };
    return () => es.close();
  }, [id, onDone]);

  const total = Math.max(DEFAULT_TITLES.length, steps.length);
  const doneCount = steps.filter((s) => s?.status === "done").length;
  const runningIdx = steps.findIndex((s) => s?.status === "running");
  const pct = Math.min(100, Math.round(((doneCount + (runningIdx >= 0 ? 0.45 : 0)) / total) * 100));

  return (
    <div>
      <TopNav onHome={onHome} onNew={onHome} onRecent={onHome} onDemo={onDemo} />
      <main className="run run-v2" aria-live="polite">
        <div className="glass run-card-v2">
          <div className="run-head-v2">
            <img className="mascot-run-sm" src={reducedMotion() ? kanshanStill : kanshanIdle} alt="" />
            <div className="run-head-txt">
              <span className="tag t-info"><span className="spin" style={{ width: 11, height: 11, borderWidth: 1.5 }} />项目落地流水线</span>
              <h1>正在为你准备英文上市页</h1>
              <p className="sub">已收到 {names.length} 份资料：{names.join("、")}</p>
            </div>
            <div className="run-pct">
              <b>{pct}%</b>
              <small>{doneCount}/{total} 阶段</small>
            </div>
          </div>

          <div className="run-bar-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="run-bar-fill" style={{ width: `${Math.max(8, pct)}%` }} />
          </div>

          <ol className="runlist runlist-v2">
            {Array.from({ length: total }, (_, i) => {
              const s = steps[i];
              const meta = DEFAULT_TITLES[i] ?? { title: `阶段 ${i + 1}`, desc: "" };
              const status = s?.status ?? "wait";
              return (
                <li key={i} className={`run-step-v2 ${status}`}>
                  <span className="rdot-v2">
                    {status === "done" ? <Icon name="check" small /> : status === "running" ? <span className="spin" /> : i + 1}
                  </span>
                  <div className="run-step-body">
                    <div className="run-step-row">
                      <b>{s?.title || meta.title}</b>
                      <span className={`tag ${status === "done" ? "t-ok" : status === "running" ? "t-info" : "t-muted"}`}>
                        {status === "done" ? "已完成" : status === "running" ? "处理中…" : "等待中"}
                      </span>
                    </div>
                    <small>{status === "done" && s?.result ? s.result : meta.desc}</small>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="run-foot-v2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onHome}><Icon name="left" small />返回项目看板</button>
            <span className="muted" style={{ fontSize: 12.5 }}>完成后将自动进入工作台</span>
          </div>

          {failed && (
            <div className="state need" role="alert" style={{ marginTop: 14, textAlign: "left" }}>
              <Icon name="alert" />
              <span className="grow">实时连接中断，后台结果会自动保存。</span>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => onDone(-1)}>直接打开项目</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
