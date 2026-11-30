import { useEffect, useRef, useState } from "react";
import { api, fileToBase64 } from "../api";
import { hasStage } from "../copy";
import { useWb } from "../context";
import { DecisionCard } from "../Decision";
import { Icon } from "../icons";
import type { Fact } from "../types";

const ACCEPT = ".txt,.md,.csv,.docx,.pdf,.srt";

/** 事实的图标按内容推断（只是视觉提示，不改变任何判定）。 */
export function factIcon(text: string): string {
  if (/续航|电池|battery/i.test(text)) return "battery";
  if (/功耗|低功耗|power/i.test(text)) return "bolt";
  if (/防水|ATM|water/i.test(text)) return "drop";
  if (/PCB|主板|芯片|元器件|chip/i.test(text)) return "chip";
  if (/调试|协议|固件|UART|BLE|蓝牙|FCC/i.test(text)) return "gear";
  if (/重量|克|\bg\b|尺寸/i.test(text)) return "scale";
  if (/健康|心率|睡眠|医疗|FDA/i.test(text)) return "heart";
  if (/同步|Apple|App/i.test(text)) return "reflow";
  return "box";
}

const ftype = (name: string) => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return ["pdf", "docx", "csv", "md", "txt", "srt"].includes(ext) ? ext : "other";
};

export function Materials() {
  const { ws, run, goStep, toast, passage } = useWb();
  const [openFile, setOpenFile] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const highlightRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (passage && highlightRef.current) {
      highlightRef.current.scrollIntoView({ block: "center" });
      highlightRef.current.focus({ preventScroll: true });
    }
  }, [passage]);

  const parsed = ws.sources.filter((s) => s.status === "parsed").length;
  const factsDone = hasStage(ws, "facts");
  const conflicts = ws.decisions.filter((d) => d.kind === "conflict");
  const openConflicts = conflicts.filter((d) => d.value === null).length;

  const uploadExtra = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    try {
      const payload = await Promise.all(files.map(async (f) => ({ name: f.name, content_b64: await fileToBase64(f) })));
      await run(() => api.addSources(ws.id, payload));
    } catch (e) {
      toast(e instanceof Error ? e.message : "上传资料失败");
    } finally {
      setUploading(false);
    }
  };

  const runExtract = async () => {
    setExtracting(true);
    try {
      await run(() => api.runStage(ws.id, "facts"));
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="cols cols-mat main-first">
      <div className="stack">
        <section className="glass">
          <div className="ph-head">
            <span className="itile"><Icon name="file" /></span>
            <h2>产品资料 <small>/ Product Materials</small></h2>
            <span className="grow" />
            {ws.is_demo && (
              <>
                <input ref={fileRef} type="file" multiple hidden accept={ACCEPT} onChange={(e) => { const fs = [...(e.target.files ?? [])]; e.target.value = ""; void uploadExtra(fs); }} />
                <button type="button" className="btn btn-outline-glow btn-sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
                  {uploading ? <span className="spin" /> : <Icon name="upload" small />}补充资料 (.pdf/.docx/...)
                </button>
              </>
            )}
          </div>
          <div className="ph-body">
            <ul className="files">
              {ws.sources.map((s) => {
                const expanded = openFile === s.filename;
                return (
                  <li key={s.filename} className="glass-inner file-item">
                    <div className="file">
                      <span className={`ftype ${ftype(s.filename)}`}>{ftype(s.filename) === "other" ? "FILE" : ftype(s.filename).toUpperCase()}</span>
                      <div>
                        <b>{s.filename}</b>
                        <small>{s.status === "parsed" ? s.size : s.note}</small>
                        {s.status === "parsed" && s.preview && (
                          <div className="acts">
                            <button type="button" className="link" onClick={() => setOpenFile(expanded ? null : s.filename)}>
                              {expanded ? "收起原文" : "查看原文"}
                            </button>
                          </div>
                        )}
                      </div>
                      <span className="st">{s.status === "parsed" ? <><Icon name="checkCircle" className="ok-ic" />已解析</> : <><Icon name="info" className="need-ic" />未使用</>}</span>
                    </div>
                    {passage?.file === s.filename && <div className="file-preview">
                      <b>{passage.locator}{passage.alignment === "approximate" ? " · 近似匹配" : ""}</b>
                      <p>{passage.before}<mark ref={highlightRef} tabIndex={-1}>{passage.quote}</mark>{passage.after}</p>
                      {passage.page_url && <details><summary>展开 PDF 原页</summary>
                        <img src={passage.page_url} alt={"PDF 原页 · " + passage.locator} loading="lazy" className="source-page" />
                      </details>}
                    </div>}
                    {expanded && s.preview && <pre className="file-preview">{s.preview}</pre>}
                  </li>
                );
              })}
            </ul>
            <p className="muted" style={{ margin: "12px 2px 0", fontSize: 12.5 }}>
              已支持 .txt · .md · .csv · .docx · .pdf ｜ {parsed} 份已解析{ws.sources.length > parsed ? ` · ${ws.sources.length - parsed} 份读不出文字，没有用作依据` : ""}
            </p>
          </div>
        </section>

        {factsDone && (
          <section className="glass conflict-row">
            <span className={`itile sm${openConflicts ? " amber" : " teal"}`}><Icon name="shield" /></span>
            <b>冲突检查</b><span className="muted" style={{ fontSize: 13 }}>Conflict Check</span><span className="grow" />
            {conflicts.length === 0 ? <span className="tag t-ok"><Icon name="check" />未发现明显冲突</span>
              : openConflicts ? <span className="tag t-need"><Icon name="hand" />{openConflicts} 处资料互相矛盾，等你定</span>
                : <span className="tag t-ok"><Icon name="check" />冲突都已拍板</span>}
          </section>
        )}

        {factsDone && (ws.blocked.length > 0 || ws.gaps.length > 0) && (
          <section className="glass">
            <div className="ph-head"><span className="itile sm teal"><Icon name="shield" /></span><h3>系统已替你处理 <small>/ Handled</small></h3></div>
            <div className="ph-body facts-list">
              {ws.blocked.map((b) => (
                <div key={b.id} className="glass-inner fact">
                  <span className="itile sm red"><Icon name="x" /></span>
                  <div><b>已挡下“{b.short}”</b><div className="txt">资料里没有任何证明，英文页不会出现这类说法。</div><div className="src">{b.quote.file} · {b.quote.locator}</div></div>
                  {ws.is_demo && <button type="button" className="link" onClick={() => fileRef.current?.click()}>上传证书</button>}
                </div>
              ))}
              {ws.gaps.map((g) => (
                <div key={g.id} className="glass-inner fact">
                  <span className="itile sm amber"><Icon name="clock" /></span>
                  <div><b>不写：{g.title}</b><div className="txt">{g.why}</div></div>
                  {ws.is_demo && <button type="button" className="link" onClick={() => fileRef.current?.click()}>补实测报告</button>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="stack main">
        {!factsDone ? (
          <section className="glass stage-gate">
            <span className="itile lg"><Icon name="sparkle" /></span>
            <h3>产品资料已就绪，开始提取产品事实档案</h3>
            <p>
              已为你预载 <b>{parsed} 份</b>基于中国真实智能硬件（RingConn Gen 2 / StarV Ring 2）公开规格改编的产品资料，涵盖 Markdown、CSV、TXT、Word 与 PDF 认证清单。可先在左侧点击「查看原文」审阅或补充上传你自己的文件，确认无误后点击下方按钮开始提取事实。
            </p>
            <div className="meta-row">
              <span className="tag t-info">自动核对原文定位</span>
              <span className="tag t-need">识别跨文档参数冲突</span>
              <span className="tag t-risk">自动拦截无依据医疗/认证声称</span>
            </div>
            <button type="button" className="btn btn-primary btn-lg" disabled={extracting} onClick={runExtract}>
              {extracting ? <><span className="spin" />正在提取产品事实…</> : <><Icon name="sparkle" />开始提取产品事实档案 <Icon name="right" /></>}
            </button>
          </section>
        ) : (
          <>
            <FactPanel />
            <div className="bottom-actions" style={{ marginTop: 0 }}>
              <span className="muted" style={{ fontSize: 13 }}>可现在拍板冲突或直接进入下一步，未决定项会在后续审校中集中提示。</span>
              <span className="grow" />
              <button type="button" className="btn btn-lg btn-primary" onClick={() => goStep("insights")}>
                下一步：知乎认知洞察 <Icon name="right" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function FactPanel() {
  const { ws } = useWb();
  const pending = ws.decisions.filter((d) => d.kind !== "confirm_facts");
  const need = pending.filter((d) => d.value === null).length;
  const confirm = ws.decisions.find((d) => d.kind === "confirm_facts");
  const byId = Object.fromEntries(ws.facts.map((f) => [f.id, f]));
  const okFacts = (confirm?.fact_ids ?? []).map((id) => byId[id]).filter(Boolean);
  const notUsed = ws.facts.filter((f) => f.evidence_status === "unsupported" || f.user_decision === "rejected");
  const usable = ws.facts.filter((f) => f.evidence_status !== "unsupported");
  const settled = usable.filter((f) => f.user_decision !== "pending").length;
  return (
    <section className="glass">
      <div className="ph-head">
        <span className="itile"><Icon name="box" /></span>
        <h2>产品事实档案 <small>/ Product Facts</small></h2>
        <span className="grow" />
        <span className="tag t-info"><Icon name="sparkle" />AI 提取生成 · 原文已核对</span>
      </div>
      <div className="ph-body stack" style={{ gap: 16 }}>
        {pending.length > 0 && (
          <div>
            <div className={`group-h${need ? " need" : ""}`}><Icon name="hand" small />{need ? "需要你决定" : "你的决定"}{need > 0 && <span className="count">{need}</span>}<small>系统给推荐，但不替你选</small></div>
            <div className={`dgrid${pending.length === 1 ? " one" : ""}`}>
              {pending.map((d) => (
                <div key={d.id} className={`glass-inner dcell${d.value === null ? "" : " done"}`}>
                  <DecisionCard dkey={d.id} />
                  {d.value === null && d.used_in && <div className="used-in">英文页里在等它：{d.used_in}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
        {confirm && (
          <div>
            <div className={`group-h${confirm.value ? "" : " need"}`}><Icon name="checkCircle" small />资料写得明确的 {okFacts.length} 条{confirm.value ? " · 已确认" : ""}
              <small>{confirm.value ? <UndoConfirm /> : "英文页会直接引用，等你确认"}</small></div>
            <div className="facts-list">{okFacts.map((f) => <FactRow key={f.id} fact={f} confirmed={!!confirm.value} />)}</div>
            {!confirm.value && <div style={{ marginTop: 12, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <ConfirmButton n={okFacts.length} /><span className="muted" style={{ fontSize: 12.5 }}>哪条不对就点“不对？”就地改，改完再确认</span></div>}
          </div>
        )}
        {notUsed.length > 0 && (
          <div>
            <div className="group-h"><Icon name="shield" small />系统不会使用的<small>不需要你处理</small></div>
            <div className="facts-list">
              {notUsed.map((f) => (
                <div key={f.id} className="glass-inner fact struck">
                  <span className="itile sm red"><Icon name={factIcon(f.text)} /></span>
                  <div><b>{f.short}</b><div className="txt">{f.text}</div><div className="src">{f.source.file} · {f.source.locator}</div></div>
                  <span className={`tag ${f.evidence_status === "unsupported" ? "t-risk" : "t-muted"}`}>{f.evidence_status === "unsupported" ? "资料里没有依据" : "没有选用"}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="glass-inner bar-wrap">
          <Icon name="layers" /><b style={{ fontSize: 14 }}>资料完整度</b>
          <div className="bar"><i style={{ width: `${usable.length ? Math.round((settled / usable.length) * 100) : 0}%` }} /></div>
          <b style={{ fontSize: 14 }}>{usable.length ? Math.round((settled / usable.length) * 100) : 0}%</b>
          <span className="tag t-ok"><Icon name="check" />已确认 {settled} 项</span>
          {usable.length - settled > 0 && <span className="tag t-need"><Icon name="clock" />待确认 {usable.length - settled} 项</span>}
        </div>
      </div>
    </section>
  );
}

function ConfirmButton({ n }: { n: number }) {
  const { ws, run } = useWb();
  return <button type="button" className="btn btn-primary" onClick={() => run(() => api.decide(ws.id, "facts", "confirmed"))}><Icon name="check" small />都对，确认这 {n} 条</button>;
}

function UndoConfirm() {
  const { ws, run } = useWb();
  return <button type="button" className="link" onClick={() => run(() => api.decide(ws.id, "facts", null))}>撤销确认</button>;
}

function FactRow({ fact, confirmed }: { fact: Fact; confirmed: boolean }) {
  const { ws, run } = useWb();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(fact.user_text ?? fact.text);
  const edited = fact.user_decision === "edited";
  const save = async () => {
    if (!text.trim() || text.trim() === (fact.user_text ?? fact.text)) { setEditing(false); return; }
    if (await run(() => api.editFact(ws.id, fact.id, text.trim()))) setEditing(false);
  };
  return (
    <div className={`glass-inner fact${edited ? " edited" : ""}`}>
      <span className="itile sm"><Icon name={factIcon(fact.text)} /></span>
      <div><b>{fact.short}</b><div className="txt">{fact.user_text ?? fact.text}</div><div className="src">{edited ? "你改过 · " : ""}来源：{fact.source.file} · {fact.source.locator}</div></div>
      <div className="side">
        {confirmed ? <span className="tag t-ok"><Icon name="check" />{edited ? "已修改" : "已确认"}</span> : <span className="tag t-need"><Icon name="clock" />待确认</span>}
        <button type="button" className="link" onClick={() => setEditing(true)}>{edited ? "再改" : "不对？"}</button>
      </div>
      {editing && (
        <div className="inline-edit">
          <textarea rows={2} autoFocus aria-label="改写这条事实" value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") setEditing(false); if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void save(); }} />
          <div className="row">
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => { setText(fact.user_text ?? fact.text); setEditing(false); }}>取消</button>
            <button type="button" className="btn btn-sm btn-primary" onClick={save}>保存</button>
          </div>
        </div>
      )}
    </div>
  );
}
