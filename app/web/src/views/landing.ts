import { icon, themeIcon } from "../ui/icons";
import { renderDramaShowcase } from "./landingDrama";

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

/**
 * Two AI commercial posters the workbench produced with Seedream (科技透视 template, 4:5) from each case's
 * verified copy and official product photo. Stored as static files so the landing page costs no generation.
 */
function renderPosterWall(): string {
  const posters = [
    { src: "/assets/landing-poster-dji.webp", alt: "大疆 Osmo Action 5 Pro AI 商业海报：Dive to 65 ft. Dual Wireless Audio Built In.", cls: "-rotate-2" },
    { src: "/assets/landing-poster-dingtalk.webp", alt: "钉钉 DingTalk A1 AI 商业海报：Every Meeting, Captured. With Everyone's Consent.", cls: "mt-10 rotate-2" },
  ];
  return posters.map((p) => `
      <figure class="${p.cls} overflow-hidden rounded-2xl shadow-[0_24px_48px_-16px_rgba(0,0,0,0.6)] ring-1 ring-white/15 transition-transform duration-500 hover:rotate-0 hover:-translate-y-1">
        <img src="${p.src}" alt="${p.alt}" width="880" height="1100" loading="eager" decoding="async" class="block aspect-[4/5] h-auto w-full object-cover" />
      </figure>`).join("");
}

function renderKanshanStage(): string {
  return `
    <div
      id="hero-story-stage"
      data-hero-act="left"
      class="relative flex items-center justify-center py-3"
      style="perspective: 900px;"
    >
      <div id="hero-3d-rig" class="zb-hero-3d-stage relative flex h-52 w-[276px] items-center justify-center sm:h-56 sm:w-[300px]">
        <div id="hero-prop-left" class="zb-hero-prop-left absolute left-3 top-[42%] z-10 -translate-y-1/2 sm:left-4">
          <div class="zb-left-screen relative flex h-[68px] w-[44px] flex-col justify-between overflow-hidden rounded-lg border border-white/25 bg-white/95 p-1.5 shadow-xs transition-all duration-300 sm:h-[74px] sm:w-[48px]">
            <div class="mx-auto h-0.5 w-3 rounded-full bg-[#c9d6e8]"></div>
            <div class="my-auto space-y-1">
              <div class="zb-sub-line zb-sub-line-1 h-1 w-full rounded-full bg-[#056de8]/80"></div>
              <div class="zb-sub-line zb-sub-line-2 h-1 w-4/5 rounded-full bg-[#056de8]/60"></div>
              <div class="zb-sub-line zb-sub-line-3 h-1 w-3/5 rounded-full bg-[#056de8]"></div>
            </div>
            <div class="mx-auto h-0.5 w-2.5 rounded-full bg-[#c9d6e8]"></div>
          </div>
        </div>
        <span id="hero-tap-ripple" class="pointer-events-none absolute left-[52px] top-[44%] z-20 size-5 -translate-y-1/2 animate-ping rounded-full border-2 border-[#9cc6ff] sm:left-[58px]"></span>
        <div class="relative flex h-52 w-48 items-center justify-center sm:h-56 sm:w-52">
          <img id="kanshan-f-left" src="/assets/kanshan-frame-left.png" alt="刘看山点击左侧悬浮屏"
            class="zb-kanshan-left absolute inset-0 m-auto h-52 w-48 select-none object-contain opacity-100 drop-shadow-[0_18px_28px_rgba(0,0,0,0.35)] transition-opacity duration-200 sm:h-56 sm:w-52" />
          <img id="kanshan-f-center" src="/assets/kanshan-frame-center.png" alt="刘看山居中正视"
            class="absolute inset-0 m-auto h-52 w-48 select-none object-contain opacity-0 drop-shadow-[0_18px_28px_rgba(0,0,0,0.35)] transition-opacity duration-200 sm:h-56 sm:w-52" />
          <img id="kanshan-f-right" src="/assets/kanshan-frame-right.png" alt="刘看山给右侧产品盒贴新标签"
            class="zb-kanshan-right absolute inset-0 m-auto h-52 w-48 select-none object-contain opacity-0 drop-shadow-[0_18px_28px_rgba(0,0,0,0.35)] transition-opacity duration-200 sm:h-56 sm:w-52" />
        </div>
        <div id="hero-prop-right" class="zb-hero-prop-right absolute right-2 top-[50%] z-10 -translate-y-1/2 sm:right-3">
          <div class="w-[48px] sm:w-[52px]">
            <div class="mx-1 h-1.5 rounded-t-[3px] border-x border-t border-white/25 bg-white/70"></div>
            <div class="zb-right-box relative flex h-[52px] flex-col justify-between overflow-hidden rounded-[6px] border border-white/25 bg-white p-1.5 shadow-xs transition-all duration-300 sm:h-[58px]">
              <div class="h-0.5 w-4 rounded-full bg-[#c9d6e8]"></div>
              <div class="zb-magic-label relative flex h-4 w-full items-center justify-center gap-0.5 overflow-hidden rounded-[3px] bg-[#056de8] px-1 shadow-xs">
                <div class="zb-label-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-white/40"></div>
                <span class="h-0.5 w-3 rounded-full bg-white/90"></span>
                <span class="size-1 rounded-full bg-white"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

export function renderLanding(): string {
  const frameworkSteps = [
    { num: "01", title: "资料与设定核验", desc: "支持多份产品文档与 SRT 字幕一键上传，自动提取核心规格并支持一键全部确认。" },
    { num: "02", title: "知乎语境转译", desc: "结合知乎高赞海外实操回答，将中式黑话与文化梗重构为当地受众有共鸣的表达。" },
    { num: "03", title: "当地法规与礼节排查", desc: "调用知乎站内检索与四国合规规则，在成品生成前拦截广告法违禁词与风俗红线。" },
    { num: "04", title: "英文海报与双语 SRT 交付", desc: "实时渲染多比例高清英文海报（PNG/SVG）或校验 CPS 语速的双语 SRT 字幕包。" },
  ];

  const markets = [
    {
      code: "US · 北美市场",
      title: "FTC / FDA / Meta 合规引擎",
      desc: "自动拦截医疗级越界宣称、Personal Attributes 封户红线与欧美 DEI 文化冲突。",
    },
    {
      code: "GCC · 中东市场",
      title: "UAE 媒体准则与宗教风俗体检",
      desc: "排查饮酒庆祝、暴露着装、绝对化承诺与当地社交礼节禁忌，一键替换得体表达。",
    },
    {
      code: "JP / EU · 日欧市场",
      title: "景品表示法与 Omnibus 指令",
      desc: "规避日本“行业第一”优良误认与数字 4 忌讳，自动对齐欧盟促销合规与公制单位。",
    },
  ];

  const stats = [
    ["4", "步确定性流程"],
    ["4", "大目标市场"],
    ["8", "套科技海报配色"],
  ];


  return `
    <div data-view-route="landing" class="w-full overflow-x-clip">
      <header data-landing-header class="zb-header sticky top-0 z-40">
        <div class="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-3 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view"
             class="col-start-1 row-start-1 flex min-h-14 items-center gap-2 whitespace-nowrap text-sm font-extrabold tracking-tight hover:text-primary md:min-h-16">
            <span class="zb-brand-mark flex size-7 shrink-0 items-center justify-center rounded-lg text-white">知</span>
            <span>ZHIHU BRIDGE</span>
          </a>
          <nav class="col-span-2 col-start-1 row-start-2 mb-2 flex w-fit items-center gap-0.5 rounded-xl border border-border bg-muted/75 p-1 md:col-span-1 md:col-start-2 md:row-start-1 md:mb-0" aria-label="产品导航">
            <button type="button" data-landing-section="hero-interactive-zone" class="pill-nav-link cursor-pointer">产品概览</button>
            <button type="button" data-landing-section="drama-showcase" class="pill-nav-link cursor-pointer">短剧放映厅</button>
            <button type="button" data-landing-section="landing-scenarios" class="pill-nav-link cursor-pointer">两大载体</button>
            <button type="button" data-landing-section="landing-compliance" class="pill-nav-link cursor-pointer">合规引擎</button>
          </nav>
          <div class="col-start-2 row-start-1 flex items-center justify-end gap-1 sm:gap-2 md:col-start-3">
            <button type="button" data-theme-toggle class="btn" data-variant="ghost" data-size="icon-sm"
              aria-label="切换深浅色模式" title="切换深浅色模式">${themeIcon()}</button>
            <button type="button" hx-get="/hx/projects" hx-target="#main-view" class="btn zb-btn-glow" data-variant="primary" data-size="sm">
              <span>进入工作台</span>${icon("arrowRight", "size-3.5")}
            </button>
          </div>
        </div>
      </header>

      <!-- 1. Deep Zhihu Navy flagship hero: real Mondo posters + mouse-following Liu Kanshan -->
      <section id="hero-interactive-zone" class="relative scroll-mt-28 px-3 pt-3 sm:px-5 sm:pt-5">
        <div class="zb-hero relative mx-auto max-w-6xl rounded-[1.75rem]">
          ${renderCurvedSteppedArcSvg()}

          <div class="relative z-10 grid gap-10 px-6 pb-8 pt-9 sm:px-10 sm:pt-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-8">
            <div class="min-w-0 space-y-6">
              <span class="zb-kicker inline-flex items-center gap-2 rounded-full bg-white/14 px-3 py-1.5 text-[#e6f0ff] ring-1 ring-white/15">
                <span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu Bridge · V2.0 Flagship
              </span>
              <h1 class="text-[2rem] font-extrabold leading-[1.12] tracking-[-0.035em] text-white sm:text-[2.75rem]">
                中文内容出海的<br />认知转译工作台
              </h1>
              <p class="max-w-xl text-[15px] leading-relaxed text-[#dbe8ff]">
                不止于字面翻译：把中文工程实据、知乎社区避坑共识与科技感产品海报引擎合为一体，把产品资料与短剧剧本变成能过审、能转化的海外成品。
              </p>
              <div class="flex flex-wrap items-center gap-3">
                <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML"
                  class="zb-banner-btn" style="min-height:2.75rem;padding:0 1.5rem;font-size:0.875rem">
                  <span>开始使用</span>${icon("arrowRight", "size-4")}
                </button>
                <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML"
                  class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[0.65rem] bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white/18">
                  体验案例：钉钉 AI 录音卡首次出海北美
                </button>
              </div>
              <p class="inline-flex max-w-full items-center gap-2 rounded-xl bg-[#03112a]/55 px-3 py-2 text-[12px] font-semibold text-[#cfe1ff] ring-1 ring-white/10">
                ${icon("sparkles", "size-3.5 text-[#9cc6ff]")}<span class="min-w-0">从知乎来，回知乎去 · 知乎社区生态闭环</span>
              </p>
              <dl class="grid max-w-md grid-cols-3 gap-2">
                ${stats.map(([n, label]) => `<div class="rounded-xl bg-white/[0.07] px-3 py-2.5 ring-1 ring-white/10">
                  <dt class="sr-only">${label}</dt>
                  <dd><span class="zb-num block text-2xl text-white">${n}</span><span class="mt-1 block text-[11px] text-[#bcd3f5]">${label}</span></dd>
                </div>`).join("")}
              </dl>
            </div>

            <div class="relative min-w-0">
              <div class="zb-hero-wall mx-auto grid max-w-[30rem] grid-cols-2 gap-4 sm:gap-5">${renderPosterWall()}</div>
              <span class="zb-kicker absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#03112a]/80 px-3 py-1 text-[10px] text-[#9cc6ff] ring-1 ring-white/15 backdrop-blur-sm">Seedream AI poster · DJI × DingTalk · 4:5</span>
            </div>
          </div>

          <div class="relative z-10 mx-4 mb-4 grid items-center gap-2 rounded-2xl bg-[#03112a]/45 px-4 py-2 ring-1 ring-white/10 sm:mx-6 md:grid-cols-[auto_minmax(0,1fr)] md:gap-6 md:px-6">
            ${renderKanshanStage()}
            <ol class="grid gap-3 pb-4 text-[13px] md:grid-cols-2 md:pb-0">
              <li class="rounded-xl bg-white/[0.06] p-3.5 ring-1 ring-white/10">
                <span class="zb-kicker text-[10px] text-[#9cc6ff]">Act 1 · 字幕</span>
                <p class="mt-1 font-semibold text-white">刘看山点亮左侧小屏</p>
                <p class="mt-0.5 text-[12px] leading-relaxed text-[#bcd3f5]">短剧台词按 CPS 语速拆句，英文字幕一行行流入。</p>
              </li>
              <li class="rounded-xl bg-white/[0.06] p-3.5 ring-1 ring-white/10">
                <span class="zb-kicker text-[10px] text-[#9cc6ff]">Act 2 · 海报</span>
                <p class="mt-1 font-semibold text-white">转身给产品盒贴上英文标签</p>
                <p class="mt-0.5 text-[12px] leading-relaxed text-[#bcd3f5]">中文卖点经知乎共识校准，换成海外买账的表达。</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      ${renderDramaShowcase()}

      <!-- Framed Main Architectural Column -->
      <div class="mx-auto mt-10 max-w-5xl border-x border-border">
        <!-- 2. Centered Section Headline -->
        <section id="landing-scenarios" class="scroll-mt-28 space-y-3 border-y border-border px-6 py-16 text-center sm:px-10 sm:py-20">
          <div class="zb-kicker text-primary">Core Capabilities</div>
          <h2 class="text-3xl font-extrabold tracking-[-0.03em] text-foreground sm:text-4xl">
            为两大出海核心载体而生
          </h2>
          <p class="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground">
            从产品资料或短剧剧本出发，完成事实核验、语境转译和合规排查，交付英文海报或双语字幕。
          </p>
        </section>

        <!-- 3. Feature Split Row 1: Product Poster -->
        <section class="grid border-b border-border md:grid-cols-2">
          <div class="flex flex-col justify-center space-y-5 border-b border-border p-8 sm:p-12 md:border-r md:border-b-0">
            <span class="zb-chip zb-tone-info zb-chip-mono w-fit">SCENARIO 01 · 产品广告与海报</span>
            <h3 class="text-2xl font-extrabold leading-snug tracking-[-0.02em] text-foreground sm:text-[28px]">
              中文产品资料<br />一键生成英文海报
            </h3>
            <p class="text-sm leading-relaxed text-muted-foreground">
              多选上传产品说明书或投放初稿，自动核验参数事实、排查北美/中东/日欧广告法红线，并在工作台内生成 4:5、1:1、16:9 高清英文海报：矢量版式即点即改，也可调用 Seedream 生成 AI 商业海报（支持 PNG / SVG / PDF 下载）。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" hx-get="/hx/modal/new-project?scenario=product" hx-target="#modal-root" hx-swap="innerHTML"
                class="btn zb-btn-glow" data-variant="primary" data-size="sm">
                <span>新建广告与海报项目</span>${icon("arrowRight", "size-3.5")}
              </button>
              <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML"
                class="btn" data-variant="ghost" data-size="sm">体验示例</button>
            </div>
          </div>
          <div class="zb-stage flex items-center justify-center p-8 sm:p-10">
            <img src="/assets/landing-feature-poster.webp" width="720" height="900" loading="lazy" decoding="async"
              alt="工作台用 Seedream 生成的钉钉 DingTalk A1 暗场聚光商业海报，文案来自已核验的官方资料"
              class="studio-img aspect-[4/5] h-auto w-64 rounded-2xl object-cover shadow-[0_24px_48px_-18px_rgba(3,17,42,0.55)] ring-1 ring-black/5 sm:w-72" />
          </div>
        </section>

        <!-- 4. Feature Split Row 2: AI Short Drama Subtitles -->
        <section class="grid border-b border-border md:grid-cols-2">
          <div class="zb-stage order-2 flex items-center justify-center border-t border-border p-8 sm:p-10 md:order-1 md:border-t-0 md:border-r">
            <figure class="relative w-56 overflow-hidden rounded-2xl shadow-[0_24px_48px_-18px_rgba(3,17,42,0.55)] ring-1 ring-black/5 sm:w-64">
              <img src="/assets/drama/heir-ep01/cover.webp" width="720" height="1280" loading="lazy" decoding="async"
                alt="示例短剧《豪门真千金归来》竖版剧照：女主居中，男主在侧后方，夜色中的豪宅"
                class="aspect-[9/16] h-auto w-full object-cover" />
              <figcaption class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-4 pt-10 text-left">
                <span class="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9cc6ff]">EP01 · US · TikTok</span>
                <span class="mt-1 block text-lg font-extrabold leading-tight text-white">The Heiress Returns</span>
                <span class="mt-0.5 block text-[11px] text-white/75">《豪门真千金归来》· 34 句 · 4 种语言</span>
              </figcaption>
            </figure>
          </div>
          <div class="order-1 flex flex-col justify-center space-y-5 p-8 sm:p-12 md:order-2">
            <span class="zb-chip zb-tone-info zb-chip-mono w-fit">SCENARIO 02 · AI 短剧字幕</span>
            <h3 class="text-2xl font-extrabold leading-snug tracking-[-0.02em] text-foreground sm:text-[28px]">
              短剧剧本与 SRT 字幕<br />文化爽点重构与礼节排雷
            </h3>
            <p class="text-sm leading-relaxed text-muted-foreground">
              上传标准 .srt 字幕或中文剧本，AI 通读全剧找出直译会翻车的成语、网络黑话与文化禁忌，每处附知乎依据；在竖屏放映厅里按真实时间轴预览四个市场的字幕，导出双语 SRT、VTT 与 9:16 ASS。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"
                class="btn zb-btn-glow" data-variant="primary" data-size="sm">
                <span>新建 AI 短剧项目</span>${icon("arrowRight", "size-3.5")}
              </button>
              <button type="button" hx-get="/hx/workbench/heir-ep01/content" hx-target="#main-view" hx-swap="innerHTML"
                class="btn" data-variant="ghost" data-size="sm">体验示例</button>
            </div>
          </div>
        </section>

        <!-- 5. 4-Step Pipeline -->
        <section class="border-b border-border">
          <div class="space-y-2 border-b border-border px-6 py-14 text-center sm:px-10">
            <h2 class="text-2xl font-extrabold tracking-[-0.025em] text-foreground sm:text-3xl">标准四步惯用流程</h2>
            <p class="text-sm text-muted-foreground">每一步均由 AI 引擎与知乎站内检索驱动，未生成阶段严格锁定，确保交付可追溯。</p>
          </div>
          <div class="grid md:grid-cols-12">
            <div class="flex flex-col justify-between border-b border-border bg-[var(--navy)] p-8 text-white sm:p-10 md:col-span-5 md:border-r md:border-b-0">
              <div class="space-y-3">
                <div class="zb-kicker text-[#9cc6ff]">Workflow Protocol</div>
                <h3 class="text-xl font-bold leading-snug">
                  从原始中文素材到合规海外成品的确定性流水线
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
            <p class="text-sm text-muted-foreground">按目标地区动态切换广告法条款与 5 维文化礼节清单，并关联知乎原回答链接。</p>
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
                <button type="button" hx-get="/hx/modal/new-project?scenario=product" hx-target="#modal-root" hx-swap="innerHTML"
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
              <span class="zb-brand-mark flex size-6 items-center justify-center rounded text-xs font-bold text-white">知</span>
              <span class="text-sm tracking-wide">ZHIHU BRIDGE</span>
            </div>
            <p class="max-w-sm text-xs leading-relaxed text-[#8a97ac]">
              基于知乎社区真实语境的跨文化出海认知转译工作台。专注产品广告海报、AI 短剧双语字幕与目标市场法规礼节排查。
            </p>
            <p class="pt-2 text-[11px] text-[#64748b]">Zhihu Bridge © 2026 · Vite + HTMX + Basecoat (shadcn/ui)</p>
          </div>

          <div class="space-y-2.5 text-xs sm:col-span-3">
            <div class="font-medium text-white">产品模块</div>
            <div class="flex flex-col gap-2">
              <button type="button" data-landing-section="hero-interactive-zone" class="cursor-pointer text-left transition-colors hover:text-white">产品功能概览</button>
              <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">项目进度看板</button>
              <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">产品海报示例</button>
              <button type="button" hx-get="/hx/workbench/heir-ep01/materials" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">AI 短剧示例</button>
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
