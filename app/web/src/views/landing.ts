import { icon, themeIcon } from "../ui/icons";
import { renderDramaPhone } from "./landingDrama";
import { renderZhihuAuthChip } from "../zhihu/auth";

function renderCurvedSteppedArcSvg(): string {
  // Authentic tars.pro-inspired panoramic barrel-curved grid (viewBox 1350x560)
  // with 27 individually animated curved tiles + drifting Zhihu-Blue atmospheric field underneath.
  const cols = [1, 121, 243, 365, 489, 613, 737, 861, 985, 1107, 1229, 1349];
  const rows: { cy: number; bend: number; colStart: number; colEnd: number }[] = [
    { cy: 96, bend: -76, colStart: 1, colEnd: 10 }, // Row 0 (top concave sweep)
    { cy: 184, bend: -38, colStart: 2, colEnd: 9 }, // Row 1
    { cy: 270, bend: -8, colStart: 3, colEnd: 8 },  // Row 2 (equator)
    { cy: 356, bend: 7, colStart: 4, colEnd: 7 },   // Row 3 (subtle upward arch)
    { cy: 440, bend: 12, colStart: 5, colEnd: 6 },  // Row 4 (center foot)
    { cy: 524, bend: 6, colStart: 5, colEnd: 6 },   // Bottom edge of center foot
  ];

  const yAt = (rowIdx: number, x: number): number => {
    const u = (x - 675) / 674;
    return +(rows[rowIdx].cy + rows[rowIdx].bend * u * u).toFixed(1);
  };

  // Build curved SVG path for a single grid cell between row r and r+1, col c and c+1
  const cellPath = (r: number, c: number): { d: string; cx: number; cy: number } => {
    const x0 = cols[c];
    const x1 = cols[c + 1];
    const xm = (x0 + x1) / 2;
    const yt0 = yAt(r, x0);
    const ytm = yAt(r, xm);
    const yt1 = yAt(r, x1);
    const yb0 = yAt(r + 1, x0);
    const ybm = yAt(r + 1, xm);
    const yb1 = yAt(r + 1, x1);
    // Quadratic control point so curve passes through midpoint (xm, ytm)
    const cty = +(2 * ytm - 0.5 * (yt0 + yt1)).toFixed(1);
    const cby = +(2 * ybm - 0.5 * (yb0 + yb1)).toFixed(1);
    const d = `M${x0} ${yt0} Q${xm} ${cty} ${x1} ${yt1} L${x1} ${yb1} Q${xm} ${cby} ${x0} ${yb0} Z`;
    return { d, cx: Math.round(xm), cy: Math.round((ytm + ybm) / 2) };
  };

  // Build each curved tile <path>
  const tiles: string[] = [];
  const rowRanges: [number, number][] = [
    [1, 10], // 9 tiles
    [2, 9],  // 7 tiles
    [3, 8],  // 5 tiles
    [4, 7],  // 3 tiles
    [5, 6],  // 1 tile
  ];
  let tileIdx = 0;
  rowRanges.forEach(([cStart, cEnd], r) => {
    for (let c = cStart; c < cEnd; c++) {
      const { d, cx, cy } = cellPath(r, c);
      const isOuter = c === cStart || c === cEnd - 1 || r === 0;
      const delay = ((tileIdx * 137) % 900);
      tiles.push(
        `<path d="${d}" data-tile-idx="${tileIdx}" data-cx="${cx}" data-cy="${cy}" data-outer="${isOuter ? "1" : "0"}" class="zb-grid-tile${isOuter ? " zb-grid-tile-outer" : ""}" style="transition-delay:${delay % 180}ms" />`
      );
      tileIdx++;
    }
  });

  // Build sweeping panoramic horizontal arc lines
  const hLines: string[] = [];
  const lineSpans: [number, number][] = [
    [0, 11],
    [1, 10],
    [2, 9],
    [3, 8],
    [4, 7],
    [5, 6],
  ];
  lineSpans.forEach(([cStart, cEnd], r) => {
    const x0 = cols[cStart];
    const x1 = cols[cEnd];
    const xm = (x0 + x1) / 2;
    const y0 = yAt(r, x0);
    const ym = yAt(r, xm);
    const y1 = yAt(r, x1);
    const cyCtrl = +(2 * ym - 0.5 * (y0 + y1)).toFixed(1);
    hLines.push(`<path d="M${x0} ${y0} Q${xm} ${cyCtrl} ${x1} ${y1}" />`);
  });

  // Build vertical perspective column dividers aligned to stepped rows
  const vLines: string[] = [];
  const colMaxRow = [0, 1, 2, 3, 4, 5, 5, 4, 3, 2, 1, 0];
  for (let c = 1; c <= 10; c++) {
    const x = cols[c];
    const yTop = yAt(0, x);
    const yBot = yAt(colMaxRow[c], x);
    vLines.push(`<line x1="${x}" y1="${yTop}" x2="${x}" y2="${yBot}" />`);
  }

  // Exact curved stepped silhouette path for clipping the drifting Zhihu-Blue light field
  const topArc = `M${cols[1]} ${yAt(0, cols[1])} Q675 ${+(2 * yAt(0, 675) - 0.5 * (yAt(0, cols[1]) + yAt(0, cols[10]))).toFixed(1)} ${cols[10]} ${yAt(0, cols[10])}`;
  const silhouettePath = [
    topArc,
    `L${cols[10]} ${yAt(1, cols[10])}`,
    `L${cols[9]} ${yAt(1, cols[9])}`,
    `L${cols[9]} ${yAt(2, cols[9])}`,
    `L${cols[8]} ${yAt(2, cols[8])}`,
    `L${cols[8]} ${yAt(3, cols[8])}`,
    `L${cols[7]} ${yAt(3, cols[7])}`,
    `L${cols[7]} ${yAt(4, cols[7])}`,
    `L${cols[6]} ${yAt(4, cols[6])}`,
    `L${cols[6]} ${yAt(5, cols[6])}`,
    `L${cols[5]} ${yAt(5, cols[5])}`,
    `L${cols[5]} ${yAt(4, cols[5])}`,
    `L${cols[4]} ${yAt(4, cols[4])}`,
    `L${cols[4]} ${yAt(3, cols[4])}`,
    `L${cols[3]} ${yAt(3, cols[3])}`,
    `L${cols[3]} ${yAt(2, cols[3])}`,
    `L${cols[2]} ${yAt(2, cols[2])}`,
    `L${cols[2]} ${yAt(1, cols[2])}`,
    `L${cols[1]} ${yAt(1, cols[1])}`,
    "Z",
  ].join(" ");

  return `
    <svg
      id="hero-curved-grid"
      class="pointer-events-none absolute inset-x-0 top-0 mx-auto w-full max-w-[1350px] h-[490px] sm:h-[550px] select-none"
      viewBox="0 0 1350 560"
      fill="none"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="zbArcGrad" x1="675" y1="60" x2="675" y2="525" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#056DE8" stop-opacity="0.06" />
          <stop offset="50%" stop-color="#056DE8" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#056DE8" stop-opacity="0.34" />
        </linearGradient>
        <radialGradient id="zbFlowOrb1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#056DE8" stop-opacity="0.38" />
          <stop offset="65%" stop-color="#3B8BFF" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#056DE8" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="zbFlowOrb2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#3B8BFF" stop-opacity="0.30" />
          <stop offset="70%" stop-color="#056DE8" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#056DE8" stop-opacity="0" />
        </radialGradient>
        <clipPath id="zbSteppedClip">
          <path d="${silhouettePath}" />
        </clipPath>
      </defs>

      <!-- Live Drifting Zhihu-Blue Atmospheric Field clipped to the curved V-staircase -->
      <g clip-path="url(#zbSteppedClip)">
        <rect x="0" y="0" width="1350" height="560" fill="url(#zbArcGrad)" />
        <ellipse id="hero-flow-orb-1" class="zb-flow-orb-1" cx="460" cy="240" rx="340" ry="180" fill="url(#zbFlowOrb1)" />
        <ellipse id="hero-flow-orb-2" class="zb-flow-orb-2" cx="890" cy="310" rx="320" ry="190" fill="url(#zbFlowOrb2)" />
      </g>

      <!-- 25 Interactive Curved Grid Tiles (staggered shutter reveal + hover wave, matching tars.pro) -->
      <g id="hero-grid-tiles">
        ${tiles.join("\n        ")}
      </g>

      <!-- Crisp Curved Panoramic Grid Lines -->
      <g stroke="currentColor" class="text-white/10" stroke-width="1">
        ${hLines.join("\n        ")}
        ${vLines.join("\n        ")}
      </g>
    </svg>
  `;
}

export function renderLanding(): string {
  const frameworkSteps = [
    { num: "01", title: "资料与设定核验", desc: "上传剧本或产品资料，先确认人物关系和不可改的事实，或从原件中提取产品参数。" },
    { num: "02", title: "知乎语境转译", desc: "查找知乎讨论，对照原帖记录支持、反对和适用情境。" },
    { num: "03", title: "当地法规与礼节排查", desc: "把表达疑点标到具体句子，检查片尾承诺和发行条件是否一致。" },
    { num: "04", title: "英文海报与双语 SRT 交付", desc: "回看台词和镜头，核对每秒字符数，导出字幕、改编单或不同画幅的英文海报。" },
  ];

  const markets = [
    {
      code: "US · 北美市场",
      title: "FTC / FDA / Meta 合规引擎",
      desc: "标出健康功效承诺、个人属性和可能引起误读的表达，供发行团队复核。",
    },
    {
      code: "GCC · 中东市场",
      title: "UAE 媒体准则与宗教风俗体检",
      desc: "结合投放渠道与具体场景，核对庆祝方式、着装和承诺性表达。",
    },
    {
      code: "JP / EU · 日欧市场",
      title: "景品表示法与 Omnibus 指令",
      desc: "对照资料核实排名、促销范围和计量单位，标注可能需要解释的文化细节。",
    },
  ];

  const valuePillars = [
    {
      tag: "确定性守门",
      title: "数字、法规与伏笔由代码硬核对",
      desc: "不把合规与一致性全交给模型猜。参数口径、海外法条关键词、字幕读速（CPS）与跨句伏笔均由确定性引擎核查，结果可复现、冲突即拦截。",
    },
    {
      tag: "知乎真声证据",
      title: "用一线出海踩坑经验指导改稿",
      desc: "直连知乎开放平台搜索、知乎直答与全网监管原文，按域名可信度自动分级（.gov / 律所 / 知乎实战讨论），拒绝营销软文充数。",
    },
    {
      tag: "交付件即验收",
      title: "所改即所得，直接交给剪辑与投放",
      desc: "修改实时写回 4:5 / 16:9 高清海报、Campaign ZIP 或带精确时码的审片 SRT 与分镜改编单，并沉淀脱敏复盘回馈知乎社区。",
    },
  ];

  return `
    <div data-view-route="landing" class="w-full overflow-x-clip">
      <header data-landing-header class="zb-header sticky top-0 z-40">
        <div class="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-1 px-3 sm:gap-x-3 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view"
             class="col-start-1 row-start-1 flex min-h-14 items-center gap-2 whitespace-nowrap text-sm font-extrabold tracking-tight hover:text-primary md:min-h-16">
            <img src="/assets/zhihu-bridge-mark.png" alt="" width="28" height="28" class="zb-brand-mark size-7" />
            <span>ZHIHU BRIDGE</span>
          </a>
          <nav class="col-span-2 col-start-1 row-start-2 mb-2 flex w-fit items-center gap-0.5 rounded-xl border border-border bg-muted/75 p-1 md:col-span-1 md:col-start-2 md:row-start-1 md:mb-0" aria-label="产品导航">
            <button type="button" data-landing-section="hero-interactive-zone" class="pill-nav-link cursor-pointer">产品概览</button>
            <button type="button" data-landing-section="landing-pillars" class="pill-nav-link cursor-pointer">核心壁垒</button>
            <button type="button" data-landing-section="landing-scenarios" class="pill-nav-link cursor-pointer">双线业务</button>
            <button type="button" data-landing-section="landing-compliance" class="pill-nav-link cursor-pointer">市场核验</button>
          </nav>
          <div class="zb-home-controls col-start-2 row-start-1 flex items-center justify-end gap-1 sm:gap-2 md:col-start-3">
            ${renderZhihuAuthChip("header")}
            <button type="button" class="btn" data-assistant-trigger data-variant="ghost" data-size="icon-sm"
              aria-controls="zb-assistant-panel" aria-expanded="false" aria-label="AI 小助手" title="AI 小助手">${icon("sparkles","size-4")}</button>
            <button type="button" data-theme-toggle class="btn" data-variant="ghost" data-size="icon-sm"
              aria-label="切换深浅色模式" title="切换深浅色模式">${themeIcon()}</button>
            <button type="button" hx-get="/hx/projects" hx-target="#main-view" class="btn zb-btn-glow" data-variant="primary" data-size="sm">
              <span><span class="max-[370px]:sr-only">进入</span>工作台</span>${icon("arrowRight", "size-3.5")}
            </button>
          </div>
        </div>
      </header>

      <section id="hero-interactive-zone" class="scroll-mt-28 px-3 pt-3 sm:px-5 sm:pt-5">
        <div class="zb-hero cut-hero">
          ${renderCurvedSteppedArcSvg()}
          <div class="cut-lead">
            <div class="cut-copy">
              <div class="cut-eyebrow"><i></i> ZhihuBridge · 出海交付安检舱</div>
              <h1>让故事动人，<br><span>让卖点可信。</span></h1>
              <p>通用大模型能把中文翻顺，却拦不住跨文化翻车与海外法规红线。ZhihuBridge 以<strong>知乎一线出海经验 + 确定性规则核验</strong>，为 AI 短剧与硬件品牌把好出海交付的最后一关。</p>
              <div class="cut-switch" role="group" aria-label="选择出海业务">
                <button type="button" aria-pressed="true" data-branch="drama">AI 短剧出海</button>
                <button type="button" aria-pressed="false" data-branch="product">科技产品出海</button>
              </div>
              ${(["drama","product"] as const).map(mode=>{
                const drama=mode==="drama"
                const steps=drama?[["输入","中文剧本 / SRT"],["核验","伏笔 · 读速 · 镜头"],["交付","审片 SRT / 分镜单"]]:[["输入","规格书 / 推广初稿"],["核验","参数对账 · 法规红线"],["交付","合规广告 / 海报"]]
                return `<div data-branch-pane="${mode}" ${drama?"":"hidden"}>
                  <div class="cut-actions">
                    ${drama?`<button type="button" class="cut-start" data-direct="25">体验剧本改编 ${icon("arrowRight","size-5")}</button>`:
                    `<button type="button" class="cut-start" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view">体验合规对账 ${icon("arrowRight","size-5")}</button>`}
                    <button type="button" class="zb-secondary-open" hx-get="/hx/modal/new-project?scenario=${mode}" hx-target="#modal-root" hx-swap="innerHTML">
                      ${icon("upload","size-4")} ${drama?"上传我的剧本":"上传产品资料"}</button>
                  </div>
                  <dl>${steps.map(([k,v])=>`<div><dt>${k}</dt><dd><span>${v}</span></dd></div>`).join("")}</dl>
                </div>`
              }).join("")}
            </div>
            <div data-branch-pane="drama">${renderDramaPhone()}</div>
            <div data-branch-pane="product" hidden>
              <button type="button" class="cut-product" data-release="product">
                <img src="/assets/landing-poster-dingtalk.webp" width="880" height="1100" alt="钉钉 AI 录音卡海外合规海报示例">
                <span class="cut-watch">核对广告承诺 ${icon("arrowRight","size-4")}</span>
              </button>
            </div>
          </div>
          <div class="cut-choices" data-branch-pane="drama" aria-label="选一场戏试改">
            ${[[25,4,"人物动机","换到北美语境，父亲拿什么逼女儿选边？"],[22,3,"伏笔与反转","压短一句台词，结尾反转还接得上吗？"],[43,8,"台词与镜头","镜头动作变了，台词要不要跟着改？"]].map(([cue,art,title,question])=>`
              <button type="button" data-direct="${cue}">
                <img alt="" src="/assets/drama/remake/films/us-${art}.webp">
                <span><small>#${Number(cue)+1}</small> <b>${title}</b><em>${question}</em></span>
                ${icon("arrowRight","size-4")}
              </button>`).join("")}
          </div>
          <div class="cut-choices cut-product-steps" data-branch-pane="product" aria-label="产品出海示例" hidden>
            ${[["materials","逐句参数对账","初稿 100 小时 vs 官方参数 45 小时，实时拦截"],["insights","海外法规与知乎经验","「无感记录」触碰加州刑法典 §632 录音同意法"],["content","合规海报直出","三处口径一致才解锁 PNG / SVG / PDF 交付"]].map(([page,title,question],i)=>`
              <button type="button" ${page==="content"?'data-release="product"':page==="insights"?'data-release="context"':'hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view"'}>
                <span><small>0${i+1}</small> <b>${title}</b><em>${question}</em></span>
                ${icon("arrowRight","size-4")}
              </button>`).join("")}
          </div>
        </div>
      </section>

      <section id="landing-pillars" class="scroll-mt-28 mx-auto mt-10 max-w-5xl px-3 sm:px-0" aria-label="为什么选择 ZhihuBridge">
        <div class="grid gap-4 md:grid-cols-3">
          ${valuePillars.map((item) => `
            <div class="surface-card zb-lift space-y-2.5 rounded-2xl p-6">
              <span class="zb-chip zb-chip-mono zb-tone-info">${item.tag}</span>
              <h2 class="text-base font-extrabold tracking-tight text-foreground">${item.title}</h2>
              <p class="text-xs leading-relaxed text-muted-foreground">${item.desc}</p>
            </div>`).join("")}
        </div>
      </section>

      <!-- Framed Main Architectural Column -->
      <div class="mx-auto mt-10 max-w-5xl border-x border-border">
        <!-- 2. Centered Section Headline -->
        <section id="landing-scenarios" class="scroll-mt-28 space-y-3 border-y border-border px-6 py-14 text-center sm:px-10 sm:py-16">
          <div class="zb-kicker text-primary">Two Independent Workflows · One Verification Engine</div>
          <h2 class="text-3xl font-extrabold tracking-[-0.03em] text-foreground sm:text-4xl">
            一套核验引擎，独立服务两条出海业务
          </h2>
          <p class="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground">
            科技产品出海与 AI 短剧出海共享同一套「事实核验 → 知乎语境 → 法规排查 → 交付导出」底座，各自独立运行，互不干扰。
          </p>
        </section>

        <!-- Short drama -->
        <section class="grid border-b border-border md:grid-cols-2">
          <div class="zb-stage order-2 flex items-center justify-center border-t border-border p-8 sm:p-10 md:order-1 md:border-t-0 md:border-r">
            <figure class="relative w-56 overflow-hidden rounded-2xl shadow-[0_24px_48px_-18px_rgba(3,17,42,0.55)] ring-1 ring-black/5 sm:w-64">
              <img src="/assets/drama/remake/films/us.webp" width="720" height="1280" loading="lazy" decoding="async"
                alt="《正门》美式翻拍版剧照"
                class="aspect-[9/16] h-auto w-full object-cover" />
              <figcaption class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-4 pt-10 text-left">
                <span class="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9cc6ff]">EP08 · US · TikTok</span>
                <span class="mt-1 block text-lg font-extrabold leading-tight text-white">The Front Door</span>
                <span class="mt-0.5 block text-[11px] text-white/75">《正门》中美双片 46 句对照</span>
              </figcaption>
            </figure>
          </div>
          <div class="order-1 flex flex-col justify-center space-y-5 p-8 sm:p-12 md:order-2">
            <span class="zb-chip zb-tone-info zb-chip-mono w-fit">SCENARIO 01 · AI 短剧出海</span>
            <h3 class="text-2xl font-extrabold leading-snug tracking-[-0.02em] text-foreground sm:text-[28px]">
              交片前最后一次审片：<br />原片译制与海外翻拍
            </h3>
            <p class="text-sm leading-relaxed text-muted-foreground">
              上传任意双语或中文 SRT，自动识别跨句伏笔、中英核心词回调、数字承诺与每秒字符读速（CPS），直连知乎短剧出海实操讨论与知乎直答，一键导出剪辑可用的审片 SRT、分镜改编单与剧宣海报。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"
                class="btn zb-btn-glow" data-variant="primary" data-size="sm">
                <span>上传剧本 / SRT</span>${icon("arrowRight", "size-3.5")}
              </button>
              <button type="button" hx-get="/hx/workbench/heir-gate/remake" hx-target="#main-view" hx-swap="innerHTML"
                class="btn zb-remake-open" data-variant="ghost" data-size="sm">《正门》翻拍工作台</button>
              <button type="button" class="btn zb-demo-open" data-variant="ghost" data-size="sm" hx-get="/hx/workbench/heir-ep01/content" hx-target="#main-view">34 句译制示例</button>
            </div>
          </div>
        </section>

        <!-- Product materials and creative -->
        <section class="grid border-b border-border md:grid-cols-2">
          <div class="flex flex-col justify-center space-y-5 border-b border-border p-8 sm:p-12 md:border-r md:border-b-0">
            <span class="zb-chip zb-tone-info zb-chip-mono w-fit">SCENARIO 02 · 科技产品出海</span>
            <h3 class="text-2xl font-extrabold leading-snug tracking-[-0.02em] text-foreground sm:text-[28px]">
              从中文规格书<br />到海外合规广告与海报
            </h3>
            <p class="text-sm leading-relaxed text-muted-foreground">
              上传 PDF / Word 规格书与推广初稿，纯代码确定性引擎秒级抓出参数夸大、违背警示与欧美日法规雷区；实时检索知乎同行判例与 .gov / 律所原文，生成矢量与 Seedream AI 商业海报并一键打包 Campaign ZIP。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" hx-get="/hx/modal/new-project?scenario=product" hx-target="#modal-root" hx-swap="innerHTML"
                class="btn zb-btn-glow" data-variant="primary" data-size="sm">
                <span>上传产品资料</span>${icon("arrowRight", "size-3.5")}
              </button>
              <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML"
                class="btn" data-variant="ghost" data-size="sm">钉钉 A1 案例</button>
              <button type="button" hx-get="/hx/workbench/dji-osmo-action5/materials" hx-target="#main-view" hx-swap="innerHTML"
                class="btn" data-variant="ghost" data-size="sm">大疆 Action 5 案例</button>
            </div>
          </div>
          <div class="zb-stage flex items-center justify-center p-8 sm:p-10">
            <img src="/assets/landing-feature-poster.webp" width="720" height="900" loading="lazy" decoding="async"
              alt="基于已核验官方资料生成的钉钉 DingTalk A1 海外商业海报"
              class="studio-img aspect-[4/5] h-auto w-64 rounded-2xl object-cover shadow-[0_24px_48px_-18px_rgba(3,17,42,0.55)] ring-1 ring-black/5 sm:w-72" />
          </div>
        </section>

        <!-- 5. 4-Step Pipeline -->
        <section class="border-b border-border">
          <div class="space-y-2 border-b border-border px-6 py-14 text-center sm:px-10">
            <h2 class="text-2xl font-extrabold tracking-[-0.025em] text-foreground sm:text-3xl">完整工作流程</h2>
            <p class="text-sm text-muted-foreground">确认剧情和产品事实，核对来源，最后由你决定哪些改动可以交付。</p>
          </div>
          <div class="grid md:grid-cols-12">
            <div class="flex flex-col justify-between border-b border-border bg-[var(--navy)] p-8 text-white sm:p-10 md:col-span-5 md:border-r md:border-b-0">
              <div class="space-y-3">
                <div class="zb-kicker text-[#9cc6ff]">Workflow Protocol</div>
                <h3 class="text-xl font-bold leading-snug">
                  从原始中文素材到可复核的海外版本
                </h3>
                <p class="text-xs leading-relaxed text-[#bcd3f5]">
                  新建项目后自动落入第一步，确认事实后点击底部「下一步」依次解锁知乎转译、法规礼节排查与最终成品工作台。
                </p>
              </div>
              <div class="pt-6">
                <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="zb-banner-btn">
                  <span>进入项目看板</span>${icon("arrowRight", "size-3.5")}
                </button>
              </div>
            </div>

            <ol class="divide-y divide-border md:col-span-7">
              ${frameworkSteps.map((s) => `
                <li class="flex gap-4 px-7 py-6 transition-colors hover:bg-[var(--info-soft)]">
                  <span class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--info-soft)] font-mono text-xs font-bold text-[var(--info-ink)] ring-1 ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]">${s.num}</span>
                  <div class="min-w-0">
                    <h4 class="text-sm font-bold text-foreground">${s.title}</h4>
                    <p class="mt-1 text-xs leading-relaxed text-muted-foreground">${s.desc}</p>
                  </div>
                </li>`).join("")}
            </ol>
          </div>
        </section>

        <!-- 6. Regional Compliance Coverage -->
        <section id="landing-compliance" class="scroll-mt-28">
          <div class="space-y-2 border-b border-border px-6 py-14 text-center sm:px-10">
            <h2 class="text-2xl font-extrabold tracking-[-0.025em] text-foreground sm:text-3xl">四大目标市场双引擎排查</h2>
            <p class="text-sm text-muted-foreground">按目标地区切换规则与文化提醒。平台政策和实际发行要求请另外核实。</p>
          </div>
          <div class="grid gap-4 p-4 sm:p-6 md:grid-cols-3">
            ${markets.map((m) => `
              <div class="surface-card zb-lift space-y-3 rounded-2xl p-6">
                <span class="zb-chip zb-chip-mono zb-tone-info">${icon("shield", "size-3")}${m.code}</span>
                <h3 class="text-base font-bold text-foreground">${m.title}</h3>
                <p class="text-xs leading-relaxed text-muted-foreground">${m.desc}</p>
              </div>`).join("")}
          </div>

          <!-- Bottom Conversion Strip -->
          <div class="px-4 pb-6 sm:px-6">
            <div class="zb-banner space-y-5 px-6 py-12 text-center sm:px-10">
              <h3 class="text-2xl font-extrabold tracking-[-0.02em] text-white">准备好让你的下一份内容合规出海了吗？</h3>
              <div class="flex flex-wrap items-center justify-center gap-3">
                <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="zb-banner-btn" style="min-height:2.75rem;padding:0 1.5rem;font-size:0.875rem">
                  <span>进入项目看板</span>${icon("arrowRight", "size-4")}
                </button>
                <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"
                  class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[0.65rem] bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white/18">
                  ${icon("plus", "size-4")}<span>直接新建项目</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
      <footer class="mt-12 border-t border-white/10 bg-[#050f22] text-[#94a3b8]">
        <div class="mx-auto grid max-w-5xl gap-8 px-6 py-12 sm:grid-cols-12">
          <div class="space-y-3 sm:col-span-6">
            <div class="flex items-center gap-2.5 font-semibold text-white">
              <img src="/assets/zhihu-bridge-mark.png" alt="" width="24" height="24" class="zb-brand-mark size-6" />
              <span class="text-sm tracking-wide">ZHIHU BRIDGE</span>
            </div>
            <p class="max-w-sm text-xs leading-relaxed text-[#8a97ac]">
              基于知乎社区真实语境的跨文化出海认知转译工作台。从AI短剧的原片译制与海外翻拍，到产品广告与海报的事实核验。
            </p>
            <p class="pt-2 text-[11px] text-[#64748b]">Zhihu Bridge © 2026 · 仅供投放与审片前自查，最终合规意见请以目标市场法律顾问为准</p>
          </div>

          <div class="space-y-2.5 text-xs sm:col-span-3">
            <div class="font-medium text-white">产品模块</div>
            <div class="flex flex-col gap-2">
              <button type="button" data-landing-section="hero-interactive-zone" class="cursor-pointer text-left transition-colors hover:text-white">产品功能概览</button>
              <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">项目进度看板</button>
              <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">产品海报示例</button>
              <button type="button" hx-get="/hx/workbench/heir-gate/materials" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">AI短剧示例</button>
            </div>
          </div>

          <div class="space-y-2.5 text-xs sm:col-span-3">
            <div class="font-medium text-white">能力引擎</div>
            <div class="flex flex-col gap-2">
              <button type="button" hx-get="/hx/modal/architecture" hx-target="#modal-root" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">双引擎合规架构</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `;
}
