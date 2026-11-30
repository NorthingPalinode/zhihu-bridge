import { useEffect, useRef, useState } from "react";
import { ApiError, api, fileToBase64 } from "./api";
import { DEMO_TAG } from "./copy";
import { HeroShowcase } from "./HeroShowcase";
import { Icon } from "./icons";
import { TopNav } from "./TopNav";
import type { ProjectRow, Scenario } from "./types";
import featurePosterImg from "./assets/feature-poster-func.png";
import featureDramaImg from "./assets/feature-drama-func.png";

const PRODUCT_ACCEPT = ".txt,.md,.csv,.docx,.pdf";
const DRAMA_ACCEPT = ".srt,.txt,.md,.csv";
const ALL_ACCEPT = ".txt,.md,.csv,.docx,.pdf,.srt";

export function Home({ onOpen, onRun }: { onOpen: (id: string, toastMsg?: string, step?: "materials" | "content") => void; onRun: (id: string, names: string[]) => void }) {
  const [projects, setProjects] = useState<ProjectRow[] | null>(null);
  const [filter, setFilter] = useState<"all" | Scenario>("all");
  const [pasting, setPasting] = useState(false);
  const [pasteScenario, setPasteScenario] = useState<Scenario>("product");
  const [text, setText] = useState("");
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  const productInput = useRef<HTMLInputElement>(null);
  const dramaInput = useRef<HTMLInputElement>(null);
  const recent = useRef<HTMLElement>(null);
  const heroZone = useRef<HTMLElement>(null);

  useEffect(() => { api.list().then((r) => setProjects(r.projects), () => setProjects([])); }, []);

  const start = async (files: File[], pasted?: string, scenario: Scenario = "product") => {
    setError(null);
    setWorking(true);
    try {
      const detected: Scenario =
        scenario === "drama" || files.some((f) => f.name.toLowerCase().endsWith(".srt")) ? "drama" : "product";
      const payload = await Promise.all(files.map(async (f) => ({ name: f.name, content_b64: await fileToBase64(f) })));
      const { id } = await api.create(payload, pasted, detected);
      onRun(id, [...files.map((f) => f.name), ...(pasted ? ["粘贴的文字"] : [])]);
    } catch (e) {
      setError(e instanceof ApiError || e instanceof Error ? e.message : "没有开始成功，请再试一次");
    } finally {
      setWorking(false);
    }
  };

  const openDemo = async (staged = true, scenario: Scenario = "product") => {
    setError(null);
    setWorking(true);
    try {
      const { id } = await api.createDemo(staged, scenario);
      const toastMsg = scenario === "drama"
        ? (staged ? "已预载《豪门真千金归来》SRT 字幕素材包，可按步骤体验" : undefined)
        : (staged ? "已预载 PulseRing X1 产品资料包，可按步骤体验" : undefined);
      onOpen(id, toastMsg, staged ? "materials" : "content");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "示例项目没有打开成功");
    } finally {
      setWorking(false);
    }
  };

  const pickProduct = () => productInput.current?.click();
  const pickDrama = () => dramaInput.current?.click();

  const frameworkSteps: { num: string; title: string; desc: string }[] = [
    { num: "01", title: "资料与设定核验", desc: "支持多份产品文档（.pdf/.docx/.csv/.md/.txt）与标准 .srt 字幕一键上传，服务端真实解析提取带原文定位的核心设定与冲突。" },
    { num: "02", title: "知乎语境转译", desc: "结合知乎高赞海外实操回答与同类英文表达，将中式工程黑话与短剧文化梗重构为当地受众有共鸣的表达。" },
    { num: "03", title: "英文内容与字幕协同生成", desc: "同步产出英文产品页/卖点/FAQ 或双语 SRT 时间轴字幕（实时校验 CPS ≤ 17 字符/秒），支持就地编辑与留痕撤销。" },
    { num: "04", title: "法规礼节审校与成品交付", desc: "确定性核验数值、广告法红线与文化礼节禁忌，一键导出 Satori 高清英文海报（PNG/SVG）、独立站 HTML 或双语 SRT 字幕包。" },
  ];

  const markets: { code: string; title: string; desc: string }[] = [
    {
      code: "US · 北美市场",
      title: "FTC / FDA / Meta 合规引擎",
      desc: "自动拦截医疗级越界宣称、无依据续航承诺、付费短剧「免费看全集」误导与欧美 DEI 文化冲突。",
    },
    {
      code: "GCC · 中东市场",
      title: "UAE 媒体准则与宗教风俗体检",
      desc: "排查饮酒庆祝、暴露着装、绝对化承诺与当地社交礼节禁忌，按目标市场替换为得体表达。",
    },
    {
      code: "JP / EU · 日欧市场",
      title: "景品表示法与 Omnibus 指令",
      desc: "规避日本「行业第一」优良误认与禁忌表达，自动对齐欧盟促销合规与美英/公制双单位规范。",
    },
  ];

  const filteredProjects = projects?.filter((p) => filter === "all" || (p.scenario ?? "product") === filter) ?? null;

  return (
    <div className="home-shell">
      <TopNav
        onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        onNew={pickProduct}
        onDemo={() => openDemo(true, "product")}
        onRecent={() => recent.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        current="home"
      />

      {/* Hidden real file inputs for both carriers */}
      <input
        ref={productInput}
        type="file"
        multiple
        hidden
        accept={ALL_ACCEPT}
        onChange={(e) => {
          const fs = [...(e.target.files ?? [])];
          e.target.value = "";
          if (fs.length) void start(fs, undefined, "product");
        }}
      />
      <input
        ref={dramaInput}
        type="file"
        multiple
        hidden
        accept={DRAMA_ACCEPT}
        onChange={(e) => {
          const fs = [...(e.target.files ?? [])];
          e.target.value = "";
          if (fs.length) void start(fs, undefined, "drama");
        }}
      />

      {/* 1. Tars.pro-Inspired Panoramic Barrel-Curved Arc Hero + 60fps 3D Liu Kanshan */}
      <section
        ref={heroZone}
        className={`zb-landing-hero${over ? " dropping" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const fs = [...e.dataTransfer.files]; if (fs.length) void start(fs); }}
      >
        <div className="zb-hero-inner">
          <div className="zb-eyebrow">
            <span>基于知乎社区语境</span>
            <span className="zb-eyebrow-dot" />
            <b>跨文化出海认知转译协议</b>
          </div>

          <HeroShowcase zoneRef={heroZone} />

          {/* Asymmetric Flanking Editorial Copy + Centered Primary CTA */}
          <div className="zb-hero-footer-grid">
            <div className="zb-hero-col-left">
              <h1>
                中文内容出海的<br />认知转译工作台
              </h1>
              <p className="zb-hero-sub">
                不止于字面翻译，把中文产品资料与短剧剧本转化为能过审、可溯源、能转化的海外成品。
              </p>
            </div>

            <div className="zb-hero-col-center">
              <button type="button" className="btn btn-ink btn-lg zb-hero-cta" disabled={working} onClick={pickProduct}>
                {working ? <span className="spin" /> : null}
                <span>开始使用 · 上传资料</span>
                <Icon name="right" small />
              </button>
              <div className="zb-hero-actions-row">
                <button type="button" className="btn btn-sm" disabled={working} onClick={() => openDemo(false, "product")}>
                  看看一句卖点怎么改 <Icon name="right" small />
                </button>
                <button type="button" className="btn btn-ghost btn-sm" disabled={working} onClick={() => setPasting((v) => !v)}>
                  <Icon name="paste" small />
                  <span>{pasting ? "收起粘贴" : "粘贴文字"}</span>
                </button>
              </div>
              <p className="zb-hero-hint">支持 {PRODUCT_ACCEPT.replace(/,/g, " · ")} 及 .srt 字幕，可直接拖入</p>
            </div>

            <div className="zb-hero-col-right">
              <h2>双载体合规交付</h2>
              <p className="zb-hero-sub">
                内置产品广告海报与 AI 短剧字幕两条完整工作流，逐项附带知乎高赞回答依据与确定性审校。
              </p>
              <button
                type="button"
                className="link zb-hero-inline-link"
                onClick={() => recent.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                <span>查看所有项目进度</span>
                <Icon name="right" small />
              </button>
            </div>
          </div>

          {pasting && (
            <div className="paste zb-hero-paste">
              <div className="zb-paste-tabs">
                <button
                  type="button"
                  className={pasteScenario === "product" ? "on" : undefined}
                  onClick={() => setPasteScenario("product")}
                >产品资料 / 文案</button>
                <button
                  type="button"
                  className={pasteScenario === "drama" ? "on" : undefined}
                  onClick={() => setPasteScenario("drama")}
                >AI 短剧剧本 / SRT</button>
              </div>
              <textarea
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  pasteScenario === "drama"
                    ? "粘贴标准 .srt 时间轴或中文分集台词（例如：管家：三年之期已到，恭迎大小姐回府！）"
                    : "把产品介绍、参数规格或现有中文文案直接粘贴进来"
                }
                maxLength={20000}
              />
              <div className="row">
                <span className="muted" style={{ fontSize: 12 }}>{text.trim().length} 字</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!text.trim() || working}
                  onClick={() => start([], text, pasteScenario)}
                >开始分析</button>
              </div>
            </div>
          )}
          {error && <div className="state need zb-hero-error" role="alert"><Icon name="alert" /><span className="grow">{error}</span></div>}
        </div>
      </section>

      {/* Framed Architectural Main Column (Tars.pro border-x layout) */}
      <main className="zb-arch-frame">
        {/* 2. Centered Section Headline: 为两大出海核心载体而生 */}
        <section className="zb-arch-section-head">
          <span className="zb-mono-kicker">CORE CAPABILITIES</span>
          <h2>为两大出海核心载体而生</h2>
          <p>
            将产品宣传海报与 AI 短剧双语字幕沉淀为两条真实前后端流水线——上传原始资料，按标准四步交付可直接上线的海外物料。
          </p>
        </section>

        {/* 3. Feature Split Row 1: SCENARIO 01 · 产品广告与海报 */}
        <section className="zb-arch-split">
          <div className="zb-arch-split-copy">
            <span className="zb-mono-kicker">SCENARIO 01 · 产品广告与海报</span>
            <h3>中文产品资料<br />一键生成英文海报</h3>
            <p>
              多选上传产品说明书、硬件规格表、工程笔记与 PDF 认证清单，自动核验参数事实、排查北美/中东/日欧广告法红线，并在工作台内通过 Satori 实时渲染 4:5、1:1、16:9 高清英文海报（支持 PNG / SVG 与落地页 HTML 下载）。
            </p>
            <div className="zb-arch-actions">
              <button type="button" className="btn btn-ink btn-sm" disabled={working} onClick={pickProduct}>
                <span>新建广告与海报项目</span>
                <Icon name="right" small />
              </button>
              <button type="button" className="btn btn-ghost btn-sm" disabled={working} onClick={() => openDemo(true, "product")}>
                <span>体验 PulseRing X1 示例</span>
              </button>
            </div>
          </div>
          <div className="zb-arch-split-media">
            <img
              src={featurePosterImg}
              alt="中文规格表转化为英文智能戒指海报与合规核验功能示意"
              className="zb-feature-img"
            />
          </div>
        </section>

        {/* 4. Feature Split Row 2: SCENARIO 02 · AI 短剧字幕 */}
        <section className="zb-arch-split zb-arch-split-rev">
          <div className="zb-arch-split-media zb-arch-media-left">
            <img
              src={featureDramaImg}
              alt="竖屏 AI 短剧画面、双语 SRT 字幕时间轴与礼节合规盾牌功能示意"
              className="zb-feature-img"
            />
          </div>
          <div className="zb-arch-split-copy zb-arch-copy-right">
            <span className="zb-mono-kicker">SCENARIO 02 · AI 短剧字幕</span>
            <h3>短剧剧本与 SRT 字幕<br />文化爽点重构与礼节排雷</h3>
            <p>
              上传标准 .srt 字幕或中文剧本，服务端自动解析时间轴并实时校验英文阅读速率（CPS ≤ 17 字符/秒），规避欧美下跪羞辱、中东宗教禁忌与投流「免费看全集」封户红线，直接导出双语 SRT 文件。
            </p>
            <div className="zb-arch-actions">
              <button type="button" className="btn btn-ink btn-sm" disabled={working} onClick={pickDrama}>
                <span>新建 AI 短剧项目</span>
                <Icon name="right" small />
              </button>
              <button type="button" className="btn btn-ghost btn-sm" disabled={working} onClick={() => openDemo(true, "drama")}>
                <span>体验短剧字幕示例</span>
              </button>
            </div>
          </div>
        </section>

        {/* 5. Tars-Style 2-Col Editorial List: 4-Step Pipeline */}
        <section className="zb-arch-section" aria-label="标准四步惯用流程">
          <div className="zb-arch-section-head">
            <span className="zb-mono-kicker">WORKFLOW PROTOCOL</span>
            <h2>标准四步惯用流程</h2>
            <p>每一步均由服务端文档解析、知乎语境检索与确定性规则护航，确保交付结果可追溯、可撤销。</p>
          </div>
          <div className="zb-protocol-grid">
            <div className="zb-protocol-aside">
              <div>
                <div className="zb-mono-kicker">DETERMINISTIC PIPELINE</div>
                <h3>从原始中文素材到合规海外成品的确定性流水线</h3>
                <p>
                  不论是智能硬件众筹资料包还是竖屏 AI 短剧时间轴，新建项目后均可按「核验事实 → 知乎转译 → 协同生成 → 审校导出」四步闭环推进。
                </p>
              </div>
              <div className="zb-protocol-cta">
                <button type="button" className="btn btn-sm" disabled={working} onClick={() => recent.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
                  <span>进入项目看板</span>
                  <Icon name="right" small />
                </button>
              </div>
            </div>
            <ol className="zb-protocol-list">
              {frameworkSteps.map((s) => (
                <li key={s.num}>
                  <div className="zb-protocol-title">
                    <span className="mono">{s.num}</span>
                    <h4>{s.title}</h4>
                  </div>
                  <p>{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6. Tars-Style 3-Column Grid: Four-Market Dual-Engine Compliance */}
        <section className="zb-arch-section" aria-label="四大目标市场双引擎排查">
          <div className="zb-arch-section-head">
            <h2>四大目标市场双引擎排查</h2>
            <p>按目标地区动态对齐广告法条款与文化礼节红线，并关联可点击的知乎原回答与检索依据。</p>
          </div>
          <div className="zb-cap-arch-grid">
            {markets.map((m) => (
              <div key={m.code} className="zb-cap-arch-cell">
                <div className="zb-mono-kicker">{m.code}</div>
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Architectural Project Progress Board with Dual-Carrier Filter */}
        <section className="zb-arch-section" ref={recent} aria-label="最近项目">
          <div className="zb-board-head">
            <div>
              <div className="zb-mono-kicker">WORKSPACE · PROJECTS</div>
              <h2>项目进度看板</h2>
              <p>选择任意项目继续四步工作台流程，或分别新建产品广告海报与 AI 短剧项目。</p>
            </div>
            <div className="zb-board-actions">
              <button type="button" className="btn btn-ink btn-sm" disabled={working} onClick={pickProduct}>
                <Icon name="plus" small />
                <span>新建广告与海报</span>
              </button>
              <button type="button" className="btn btn-sm" disabled={working} onClick={pickDrama}>
                <Icon name="plus" small />
                <span>新建 AI 短剧</span>
              </button>
            </div>
          </div>

          <div className="zb-board-filter">
            <div className="zb-filter-pills" role="tablist" aria-label="按载体筛选项目">
              {(
                [
                  ["all", "全部项目"],
                  ["product", "产品广告与海报"],
                  ["drama", "AI 短剧字幕"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={filter === key}
                  className={filter === key ? "on" : undefined}
                  onClick={() => setFilter(key)}
                >{label}</button>
              ))}
            </div>
            <span className="zb-filter-count">共 {filteredProjects?.length ?? 0} 个项目</span>
          </div>

          <div className="zb-board-list">
            {filteredProjects === null && <div className="zb-board-empty">正在读取项目列表…</div>}
            {filteredProjects?.length === 0 && (
              <div className="zb-board-empty">
                <p>当前分类下暂无项目。可以直接上传资料新建，或打开内置示例体验完整流程。</p>
                <div className="zb-arch-actions center">
                  <button type="button" className="btn btn-sm" onClick={() => openDemo(true, "product")}>
                    <Icon name="play" small />体验 PulseRing X1 产品示例
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => openDemo(true, "drama")}>
                    <Icon name="play" small />体验《豪门真千金归来》短剧示例
                  </button>
                </div>
              </div>
            )}
            {filteredProjects?.map((p) => {
              const isDrama = p.scenario === "drama";
              const chLabel = isDrama
                ? (p.channel === "youtube" ? "YouTube / TikTok" : "ReelShort 短剧")
                : (p.channel === "ks" ? "Kickstarter" : "独立站");
              return (
                <article key={p.id} className="zb-proj-row">
                  <div className="zb-proj-main">
                    <div className="zb-proj-title-line">
                      <button type="button" className="zb-proj-name" onClick={() => onOpen(p.id)}>
                        {p.name}
                      </button>
                      <span className={`tag ${isDrama ? "t-info" : "t-muted"}`}>
                        {isDrama ? "AI 短剧字幕" : "广告与海报"}
                      </span>
                      <span className="tag t-muted">{chLabel}</span>
                      {p.is_demo && <span className="tag t-demo">{DEMO_TAG}</span>}
                    </div>
                  </div>

                  <div className="zb-proj-right">
                    {p.staged ? (
                      <span className="tag t-info"><span className="dot-i" />分步体验进行中</span>
                    ) : p.open ? (
                      <span className="tag t-need"><span className="dot-i" />还需你决定 {p.open} 件</span>
                    ) : (
                      <span className="tag t-ok"><Icon name="check" />可以导出</span>
                    )}
                    <button type="button" className="btn btn-sm" onClick={() => onOpen(p.id)}>
                      <span>进入工作台</span>
                      <Icon name="right" small />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Bottom Conversion Strip */}
        <section className="zb-cta-strip">
          <h3>准备好让你的下一份内容合规出海了吗？</h3>
          <div className="zb-arch-actions center">
            <button type="button" className="btn btn-ink btn-lg" disabled={working} onClick={pickProduct}>
              <Icon name="upload" small />
              <span>新建广告与海报项目</span>
            </button>
            <button type="button" className="btn btn-lg" disabled={working} onClick={pickDrama}>
              <Icon name="file" small />
              <span>新建 AI 短剧字幕项目</span>
            </button>
          </div>
        </section>
      </main>

      {/* High-Contrast Architectural Footer */}
      <footer className="zb-dark-footer">
        <div className="zb-dark-footer-inner">
          <div className="zb-footer-brand">
            <div className="zb-footer-logo">
              <span className="logo-mark sm">知</span>
              <span>ZHIHU BRIDGE</span>
            </div>
            <p>
              基于知乎社区真实语境的跨文化出海认知转译工作台。专注产品广告海报、AI 短剧双语字幕与目标市场法规礼节排查。
            </p>
            <small>Zhihu Bridge © 2026 · React + FastAPI + Satori</small>
          </div>
          <div className="zb-footer-col">
            <b>两大核心载体</b>
            <button type="button" onClick={() => openDemo(true, "product")}>产品广告与海报（PulseRing X1）</button>
            <button type="button" onClick={() => openDemo(true, "drama")}>AI 短剧字幕（豪门真千金归来）</button>
            <button type="button" onClick={() => openDemo(false, "product")}>直达海外卖点改写示例</button>
          </div>
          <div className="zb-footer-col">
            <b>真实工程底座</b>
            <span>PDF / DOCX / SRT 服务端真实解析</span>
            <span>确定性数值与广告/礼节审校</span>
            <span>Satori 高清海报 & 双语 SRT 导出</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
