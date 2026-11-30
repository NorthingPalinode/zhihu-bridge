import { useEffect, useState } from "react";
import { api } from "./api";
import { Icon } from "./icons";
import { TopNav } from "./TopNav";
import type { Evidence, Fact } from "./types";
import kanshanIdle from "./assets/kanshan-idle.gif";
import kanshanStill from "./assets/kanshan-still.png";

interface StepState { title: string; status: "wait" | "running" | "done"; result?: string }
interface SearchCard { key: string; lane: string; concept: string; query: string; error?: string; results?: (Evidence & { kept: boolean; reason?: string })[] }
interface PageCard { key: string; title: string; count: number; preview?: string }
type RunEvent = ["fact.added", { key: string; fact: Fact }] | ["search.started" | "search.result", SearchCard] | ["page.snapshot", PageCard];
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** 运行进度：按真实步骤推送；完成后自动进入工作台第 1 步（不需要用户再点）。 */
export function Run({ id, names, onHome, onDemo, onDone }: { id: string; names: string[]; onHome: () => void; onDemo: () => void; onDone: (open: number) => void }) {
  const [steps, setSteps] = useState<StepState[]>([]);
  const [failed, setFailed] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [facts, setFacts] = useState<Record<string, Fact>>({});
  const [searches, setSearches] = useState<Record<string, SearchCard>>({});
  const [pages, setPages] = useState<Record<string, PageCard>>({});
  const [expanded, setExpanded] = useState<boolean | null>(null);
  useEffect(() => {
    const es = new EventSource(api.runEventsUrl(id));
    let doneTimer: ReturnType<typeof setTimeout> | undefined;
    const apply = (event: RunEvent) => {
      const [kind, data] = event;
      if (kind === "fact.added") setFacts((prev) => ({ ...prev, [data.key]: data.fact }));
      else if (kind === "page.snapshot") setPages((prev) => ({ ...prev, [data.key]: data }));
      else setSearches((prev) => ({ ...prev, [data.key]: data }));
    };
    const kinds = ["fact.added", "search.started", "search.result", "page.snapshot"] as const;
    for (const kind of kinds) {
      es.addEventListener(kind, (e) => apply([kind, JSON.parse((e as MessageEvent).data)] as RunEvent));
    }
    es.addEventListener("snapshot", (e) => {
      const data = JSON.parse((e as MessageEvent).data) as { steps: [string, string][]; events: RunEvent[] };
      setSteps(data.steps.map(([title, result]) => ({ title, status: "done", result })));
      data.events.forEach(apply);
    });
    es.addEventListener("step", (e) => {
      const d = JSON.parse((e as MessageEvent).data) as { index: number; title: string; status: "running" | "done"; result?: string };
      setSteps((prev) => { const n = [...prev]; n[d.index] = { title: d.title, status: d.status, result: d.result }; return n; });
    });
    es.addEventListener("done", (e) => {
      es.close();
      const d = JSON.parse((e as MessageEvent).data) as { open: number };
      doneTimer = setTimeout(() => onDone(d.open), 450);
    });
    es.addEventListener("failed", () => { es.close(); setFailed(true); });
    es.onopen = () => setReconnecting(false);
    es.onerror = () => {
      if (es.readyState === EventSource.CLOSED) setFailed(true);
      else setReconnecting(true);
    };
    return () => { es.close(); clearTimeout(doneTimer); };
  }, [id, onDone]);
  const titles = ["读取资料", "找出产品事实", "查知乎上的行业说法", "写英文页", "发布前检查"];
  return (
    <div>
      <TopNav onHome={onHome} onNew={onHome} onRecent={onHome} onDemo={onDemo} />
      <main className="run" aria-live="polite">
        <img className="mascot-run" src={reducedMotion() ? kanshanStill : kanshanIdle} alt="" />
        <h1>正在写英文页</h1>
        <p className="sub">收到：{names.join("、")}。你可以先去做别的，写好后会停在结果页。</p>
        <ol className="glass runlist">
          {Array.from({ length: Math.max(titles.length, steps.length) }, (_, i) => titles[i] ?? "").map((t, i) => {
            const s = steps[i];
            return (
              <li key={i} className={s?.status === "done" ? "ok" : s?.status === "running" ? "on" : ""}>
                <span className="rdot" /><div><b>{s?.title || t}</b><small>{s?.status === "done" ? s.result : s?.status === "running" ? "进行中…" : " "}</small></div>
              </li>
            );
          })}
        </ol>
        {reconnecting && <p role="status">正在重新连接运行进度…</p>}
        {(Object.keys(facts).length > 0 || Object.keys(searches).length > 0) && (
          <section className="glass run-artifacts">
            <button type="button" className="btn btn-sm" aria-expanded={expanded ?? !Object.keys(pages).length}
              onClick={() => setExpanded(!(expanded ?? !Object.keys(pages).length))}>查看资料与检索过程</button>
            {(expanded ?? !Object.keys(pages).length) && <>
              {Object.values(facts).map((fact) => <article key={fact.id}>
                <b>{fact.short}</b><p>{fact.source.file} · {fact.source.locator}</p><q>{fact.source.quote}</q>
              </article>)}
              {Object.values(searches).map((card) => <article key={card.key}>
                <b>{card.lane === "zhihu" ? "知乎" : "英文搜索"} · {card.query}</b>
                {!card.results ? <p>检索中…</p> : card.error ? <p>{card.error}</p> : <ul>
                  {card.results.filter((item) => item.kept).map((item) => <li key={item.id}>{item.title} · {item.mode}</li>)}
                </ul>}
                {card.results?.some((item) => !item.kept) && <details>
                  <summary>查看已过滤的结果</summary>
                  <ul>{card.results.filter((item) => !item.kept).map((item) => <li key={item.id}>{item.title} · {item.reason}</li>)}</ul>
                </details>}
              </article>)}
            </>}
          </section>
        )}
        {Object.keys(pages).length > 0 && <section className="glass run-artifacts">
          <h2>英文页已生成的片段</h2>
          {Object.values(pages).map((page) => <article key={page.key}><b>{page.title}</b><p>{page.preview || (page.count + " 项")}</p></article>)}
        </section>}
        {failed && <div className="state need" role="alert" style={{ marginTop: 16, textAlign: "left" }}><Icon name="alert" /><span className="grow">进度连接断开了。写完后结果会自动保存，可以稍后打开项目查看。</span><button type="button" className="btn btn-sm" onClick={() => onDone(-1)}>打开项目</button></div>}
      </main>
    </div>
  );
}
