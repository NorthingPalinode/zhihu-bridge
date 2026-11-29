import { useState } from "react";
import { api } from "../api";
import { LAYER_CLASS, hasStage, plainText } from "../copy";
import { useWb } from "../context";
import { Icon } from "../icons";
import { factIcon } from "./Materials";

const CATEGORY: Record<string, [string, string, string]> = {
  "转化为具体工程价值": ["术语语境", "layers", ""],
  "补充边界条件": ["潜在误解", "alert", "red"],
  "保留并解释": ["社区关注点", "chart", "violet"],
  "删除夸张说法": ["本地化建议", "globe", "teal"],
};

export function Insights() {
  const { ws, run, goStep } = useWb();
  const [running, setRunning] = useState(false);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const insightsDone = hasStage(ws, "insights");
  const factsDone = hasStage(ws, "facts");
  const facts = Object.fromEntries(ws.facts.map((f) => [f.id, f]));
  const audience = ws.settings_options.audience.find((o) => o[0] === ws.settings.audience)?.[1];
  const tone = ws.settings_options.tone.find((o) => o[0] === ws.settings.tone)?.[1];
  const headline = ws.assets.find((a) => a.id === "headline")?.items.find((i) => i.kind === "tagline");

  const toggleDetail = (id: string) => setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const trigger = async () => {
    setRunning(true);
    try {
      await run(() => api.runStage(ws.id, "insights"));
    } finally {
      setRunning(false);
    }
  };

  if (!insightsDone) {
    return (
      <section className="glass stage-gate">
        <span className="itile lg zhi">知</span>
        <h3>启动知乎语境转译</h3>
        <p>
          {factsDone
            ? `已提取 ${ws.facts.length} 条产品事实。点击下方按钮，自动识别直译会被误读的中文工程词并生成本地化写法。`
            : "请先完成第 1 步「产品资料」的事实提取。"}
        </p>
        {factsDone ? (
          <button type="button" className="btn btn-primary btn-lg" disabled={running} onClick={trigger}>
            {running ? <><span className="spin" />正在分析知乎语境…</> : <><Icon name="layers" />开始知乎转译 <Icon name="right" /></>}
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-lg" onClick={() => goStep("materials")}>
            <Icon name="left" />先去第 1 步：提取事实
          </button>
        )}
      </section>
    );
  }

  if (!ws.insights.length) {
    return (
      <section className="glass stage-gate">
        <h3>未发现容易误读的中文黑话</h3>
        <p>英文页将直接依据产品事实撰写。</p>
        <button type="button" className="btn btn-primary" onClick={() => goStep("content")}>下一步：生成英文页 <Icon name="right" small /></button>
      </section>
    );
  }

  return (
    <div className="cols cols-ins main-first">
      <div className="stack main">
        <div className="key-h">
          <Icon name="sparkle" />
          <span>术语转译方案（{ws.insights.filter((i) => i.enabled).length}/{ws.insights.length} 条启用中）</span>
          <small className="muted" style={{ fontSize: 13, fontWeight: 500, marginLeft: "auto" }}>切换开关会同步更新英文页</small>
        </div>

        <div className="ins-grid-wide">
          {ws.insights.map((i) => {
            const [cat, catIcon, tone2] = CATEGORY[i.strategy] ?? ["跨文化洞察", "layers", ""];
            const expanded = Boolean(openIds[i.id]);
            return (
              <article key={i.id} className={`glass icard icard-wide${i.enabled ? "" : " off"}`}>
                <div className="icard-top">
                  <span className={`itile sm${tone2 ? " " + tone2 : ""}`}><Icon name={factIcon(`${i.concept} ${facts[i.fact]?.text ?? ""}`)} /></span>
                  <div className="icard-title-wrap">
                    <div className="icard-title-row">
                      <h3>{i.concept}</h3>
                      <span className="tag t-muted"><Icon name={catIcon} small />{cat}</span>
                    </div>
                  </div>
                  <label className="switch">
                    <input type="checkbox" role="switch" checked={i.enabled} aria-label={`${i.concept} 这条建议`}
                      onChange={(e) => run(() => api.toggleInsight(ws.id, i.id, e.target.checked), ["features", "story", "faq"])} />
                    <span>{i.enabled ? "启用" : "停用"}</span>
                  </label>
                </div>

                {/* 核心一目了然：避免直译 vs 推荐英文 */}
                <div className="loc-bar loc-bar-hero">
                  <div className="loc-rec">
                    <span className="loc-k"><Icon name="globe" small />推荐英文写法</span>
                    <b className="en">{i.localized}</b>
                    <small>{i.action}</small>
                  </div>
                  <div className="loc-avoid">
                    <span className="loc-k avoid">避免直译</span>
                    <del className="en">{i.literal}</del>
                  </div>
                </div>

                {/* 渐进展开：默认不堆砌大段文字，点一下丝滑看知乎依据与风险 */}
                <div className="icard-expand-bar">
                  <button type="button" className="btn btn-ghost btn-sm expand-btn" aria-expanded={expanded} onClick={() => toggleDetail(i.id)}>
                    <Icon name={expanded ? "down" : "chev"} small />
                    {expanded ? "收起知乎讨论与风险分析" : "展开知乎讨论依据与误读风险"}
                  </button>
                  <span className={`ly ${LAYER_CLASS[i.english.layer]}`}>{i.english.label}</span>
                </div>

                {expanded && (
                  <div className="icard-drawer-body">
                    <div className="icard-reading">
                      <div className="icard-col">
                        <div className="lbl"><Icon name="chat" small />知乎讨论摘要</div>
                        <p className="sum">{i.zhihu}</p>
                      </div>
                      <div className="callout">
                        <b><Icon name="target" small />海外误读风险</b>
                        <p>{i.risk}</p>
                      </div>
                    </div>
                    <div className="icard-foot">
                      <span><Icon name="chat" small /> {i.zhihu_url ? <a href={i.zhihu_url} target="_blank" rel="noopener noreferrer">{i.zhihu_cite}</a> : i.zhihu_cite}</span>
                      <span>{i.english.url ? <a href={i.english.url} target="_blank" rel="noopener noreferrer">{i.english.cite}</a> : <span>{i.english.mode}</span>}</span>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      <aside className="glass brief links-sticky" aria-label="写作策略">
        <div className="ph-head"><span className="itile sm"><Icon name="doc" /></span><h2>写作策略</h2></div>
        <div className="ph-body">
          <div className="bsec"><h4>受众与语气</h4><p>{audience} · {tone}</p></div>
          {headline && (
            <div className="bsec">
              <h4>核心传达句</h4>
              <div className="quote-card en">“{plainText(headline.parts)}”</div>
            </div>
          )}
          {ws.brief.faq.length > 0 && <div className="bsec"><h4>必答 FAQ</h4><ol>{ws.brief.faq.map((q) => <li key={q} className="en">{q}</li>)}</ol></div>}
          {ws.brief.forbidden.length > 0 && <div className="bsec"><h4>禁用词</h4><div className="forbid">{ws.brief.forbidden.map((p) => <span key={p}>{p}</span>)}</div></div>}
          <button type="button" className="btn btn-primary" style={{ width: "100%", marginTop: 14 }} onClick={() => goStep("content")}>
            {hasStage(ws, "content") ? "查看生成的英文页" : "下一步：生成英文页"} <Icon name="right" small />
          </button>
        </div>
      </aside>
    </div>
  );
}
