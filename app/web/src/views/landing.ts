import { icon, themeIcon } from "../ui/icons";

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
      <g stroke="currentColor" class="text-border/90" stroke-width="1">
        ${hLines.join("\n        ")}
        ${vLines.join("\n        ")}
      </g>
    </svg>
  `;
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

  return `
    <div data-view-route="landing" class="w-full overflow-x-clip">
      <header data-landing-header class="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div class="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-3 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view"
             class="col-start-1 row-start-1 flex min-h-14 items-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight hover:text-primary md:min-h-16">
            <span class="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">知</span>
            <span>ZHIHU BRIDGE</span>
          </a>
          <nav class="col-span-2 col-start-1 row-start-2 mb-2 flex w-fit items-center gap-0.5 rounded-xl border border-border bg-muted/75 p-1 md:col-span-1 md:col-start-2 md:row-start-1 md:mb-0" aria-label="产品导航">
            <button type="button" data-landing-section="hero-interactive-zone" class="pill-nav-link cursor-pointer">产品概览</button>
            <button type="button" data-landing-section="landing-scenarios" class="pill-nav-link cursor-pointer">两大载体</button>
            <button type="button" data-landing-section="landing-compliance" class="pill-nav-link cursor-pointer">合规引擎</button>
          </nav>
          <div class="col-start-2 row-start-1 flex items-center justify-end gap-1 sm:gap-2 md:col-start-3">
            <button type="button" data-theme-toggle class="btn" data-variant="ghost" data-size="icon-sm"
              aria-label="切换深浅色模式" title="切换深浅色模式">${themeIcon()}</button>
            <button type="button" hx-get="/hx/projects" hx-target="#main-view" class="btn" data-size="sm">
              <span>进入工作台</span>${icon("arrowRight", "size-3.5")}
            </button>
          </div>
        </div>
      </header>

      <!-- 1. Tars.pro-Inspired Curved Architectural Arc Hero + Mouse-Following Liu Kanshan -->
      <section id="hero-interactive-zone" class="scroll-mt-28 relative border-b border-border overflow-hidden">
        ${renderCurvedSteppedArcSvg()}

        <div class="relative z-10 mx-auto max-w-5xl px-6 pt-8 pb-12 sm:px-10 sm:pt-10 sm:pb-14">
          <!-- Top Eyebrow -->
          <div class="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <span>基于知乎社区语境</span>
            <span class="size-1 rounded-full bg-primary"></span>
            <span class="font-medium text-foreground">跨文化出海认知转译协议</span>
          </div>

          <!-- Centerpiece Mouse-Following 3D Stage (Arm-Reach Textless Micro-Props) -->
          <div
            id="hero-story-stage"
            data-hero-act="left"
            class="relative mx-auto my-5 sm:my-7 py-5 sm:py-7 flex items-center justify-center"
            style="perspective: 900px;"
          >
            <div id="hero-3d-rig" class="zb-hero-3d-stage relative h-52 w-[276px] sm:h-60 sm:w-[312px] flex items-center justify-center">
              <!-- LEFT: Tiny Handheld Phone Silhouette right at Liu Kanshan's left paw -->
              <div id="hero-prop-left" class="zb-hero-prop-left absolute left-3 sm:left-4 top-[42%] -translate-y-1/2 z-10">
                <div class="zb-left-screen relative w-[44px] h-[68px] sm:w-[48px] sm:h-[74px] overflow-hidden rounded-lg border border-border bg-card/95 backdrop-blur-sm transition-all duration-300 flex flex-col justify-between p-1.5 shadow-xs">
                  <div class="mx-auto h-0.5 w-3 rounded-full bg-border"></div>
                  <div class="space-y-1 my-auto">
                    <div class="zb-sub-line zb-sub-line-1 h-1 w-full rounded-full bg-primary/80"></div>
                    <div class="zb-sub-line zb-sub-line-2 h-1 w-4/5 rounded-full bg-primary/60"></div>
                    <div class="zb-sub-line zb-sub-line-3 h-1 w-3/5 rounded-full bg-primary"></div>
                  </div>
                  <div class="mx-auto h-0.5 w-2.5 rounded-full bg-border"></div>
                </div>
              </div>

              <!-- Tap ripple right where left paw touches the tiny phone -->
              <span id="hero-tap-ripple" class="pointer-events-none absolute left-[52px] sm:left-[58px] top-[44%] -translate-y-1/2 z-20 size-5 rounded-full border-2 border-primary/60 animate-ping"></span>

              <!-- CENTER: 3-Keyframe Mouse-Tracking Liu Kanshan -->
              <div class="relative h-52 w-48 sm:h-60 sm:w-56 flex items-center justify-center">
                <img
                  id="kanshan-f-left"
                  src="/assets/kanshan-frame-left.png"
                  alt="刘看山点击左侧悬浮屏"
                  class="zb-kanshan-left absolute inset-0 m-auto h-52 w-48 sm:h-60 sm:w-56 object-contain select-none transition-opacity duration-200 opacity-100 drop-shadow-[0_14px_24px_rgba(5,109,232,0.16)]"
                />
                <img
                  id="kanshan-f-center"
                  src="/assets/kanshan-frame-center.png"
                  alt="刘看山居中正视"
                  class="absolute inset-0 m-auto h-52 w-48 sm:h-60 sm:w-56 object-contain select-none transition-opacity duration-200 opacity-0 drop-shadow-[0_14px_24px_rgba(5,109,232,0.16)]"
                />
                <img
                  id="kanshan-f-right"
                  src="/assets/kanshan-frame-right.png"
                  alt="刘看山给右侧产品盒贴新标签"
                  class="zb-kanshan-right absolute inset-0 m-auto h-52 w-48 sm:h-60 sm:w-56 object-contain select-none transition-opacity duration-200 opacity-0 drop-shadow-[0_14px_24px_rgba(5,109,232,0.16)]"
                />
              </div>

              <!-- RIGHT: Tiny Handheld Cuboid Product Box right at Liu Kanshan's right paws -->
              <div id="hero-prop-right" class="zb-hero-prop-right absolute right-2 sm:right-3 top-[50%] -translate-y-1/2 z-10">
                <div class="w-[48px] sm:w-[52px]">
                  <div class="mx-1 h-1.5 rounded-t-[3px] border-x border-t border-border bg-muted/90"></div>
                  <div class="zb-right-box relative overflow-hidden rounded-[6px] border border-border bg-card h-[52px] sm:h-[58px] p-1.5 flex flex-col justify-between transition-all duration-300 shadow-xs">
                    <div class="h-0.5 w-4 rounded-full bg-border"></div>
                    <div class="zb-magic-label relative overflow-hidden rounded-[3px] bg-primary h-4 w-full flex items-center justify-center gap-0.5 px-1 shadow-xs">
                      <div class="zb-label-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-white/40"></div>
                      <span class="h-0.5 w-3 rounded-full bg-white/90"></span>
                      <span class="size-1 rounded-full bg-white"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Asymmetric Flanking Editorial Copy + Centered Primary CTA (Tars.pro Signature Layout) -->
          <div class="grid gap-8 md:grid-cols-12 md:items-end pt-4">
            <div class="md:col-span-4 space-y-2.5">
              <h1 class="text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-foreground leading-tight">
                中文内容出海的<br />认知转译工作台
              </h1>
              <p class="text-[13px] text-muted-foreground leading-relaxed">
                不止于字面翻译，把中文产品资料与短剧剧本转化为能过审、能转化的海外成品。
              </p>
            </div>

            <div class="md:col-span-4 flex flex-col items-start md:items-center justify-center gap-3">
              <button
                type="button"
                hx-get="/hx/projects"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground px-6"
                data-size="lg"
              >
                <span>开始使用</span>
                ${icon("arrowRight", "size-4")}
              </button>
              <span class="text-[11px] text-muted-foreground">已直连本机 Codex Agent · 免 Key 体验</span>
            </div>

            <div class="md:col-span-4 space-y-2.5 md:text-left">
              <h2 class="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                双引擎合规交付
              </h2>
              <p class="text-[13px] text-muted-foreground leading-relaxed">
                内置产品广告海报与 AI 短剧字幕两条惯用流程，逐项附带可跳转的知乎高赞回答依据。
              </p>
              <button
                type="button"
                hx-get="/hx/projects"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline cursor-pointer pt-0.5"
              >
                <span>查看所有项目进度</span>
                ${icon("arrowRight", "size-3.5")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Framed Main Architectural Column -->
      <div class="mx-auto max-w-5xl border-x border-border">
        <!-- 2. Centered Section Headline -->
        <section id="landing-scenarios" class="scroll-mt-28 border-b border-border px-6 py-16 sm:px-10 sm:py-20 text-center space-y-3">
          <div class="text-xs font-mono font-medium uppercase tracking-widest text-primary">Core Capabilities</div>
          <h2 class="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground">
            为两大出海核心载体而生
          </h2>
          <p class="mx-auto max-w-xl text-sm text-muted-foreground leading-relaxed">
            从产品资料或短剧剧本出发，完成事实核验、语境转译和合规排查，交付英文海报或双语字幕。
          </p>
        </section>

        <!-- 3. Feature Split Row 1: Functional Product Poster Illustration -->
        <section class="grid md:grid-cols-2 border-b border-border">
          <div class="p-8 sm:p-12 flex flex-col justify-center space-y-5 border-b md:border-b-0 md:border-r border-border">
            <span class="text-xs font-mono font-semibold text-primary">SCENARIO 01 · 产品广告与海报</span>
            <h3 class="text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              中文产品资料<br />一键生成英文海报
            </h3>
            <p class="text-sm text-muted-foreground leading-relaxed">
              多选上传产品说明书或投放初稿，自动核验参数事实、排查北美/中东/日欧广告法红线，并在工作台内实时重绘 4:5、1:1、16:9 高清英文海报（支持 PNG / SVG 下载）。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=product"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground"
                data-size="sm"
              >
                <span>新建广告与海报项目</span>
                ${icon("arrowRight", "size-3.5")}
              </button>
              <button
                type="button"
                hx-get="/hx/workbench/pulsering-x1/materials"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="btn"
                data-variant="ghost"
                data-size="sm"
              >体验示例</button>
            </div>
          </div>
          <div class="p-8 sm:p-10 flex items-center justify-center bg-muted/25">
            <img
              src="/assets/feature-poster-func.png"
              alt="中文规格表转化为英文智能戒指海报与合规核验功能示意"
              class="w-72 sm:w-80 h-auto object-contain drop-shadow-[0_14px_28px_rgba(5,109,232,0.14)]"
            />
          </div>
        </section>

        <!-- 4. Feature Split Row 2: Functional AI Short Drama Subtitle Illustration -->
        <section class="grid md:grid-cols-2 border-b border-border">
          <div class="order-2 md:order-1 p-8 sm:p-10 flex items-center justify-center bg-muted/25 border-t md:border-t-0 md:border-r border-border">
            <img
              src="/assets/feature-drama-func.png"
              alt="竖屏 AI 短剧画面、双语 SRT 字幕时间轴与礼节合规盾牌功能示意"
              class="w-72 sm:w-80 h-auto object-contain drop-shadow-[0_14px_28px_rgba(5,109,232,0.14)]"
            />
          </div>
          <div class="order-1 md:order-2 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <span class="text-xs font-mono font-semibold text-primary">SCENARIO 02 · AI 短剧字幕</span>
            <h3 class="text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              短剧剧本与 SRT 字幕<br />文化爽点重构与礼节排雷
            </h3>
            <p class="text-sm text-muted-foreground leading-relaxed">
              上传标准 .srt 字幕或中文剧本，自动拆句并实时校验英文阅读速率（CPS ≤ 17 字符/秒），规避欧美下跪羞辱与中东宗教饮食禁忌，直接导出双语 SRT 文件。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=drama"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground"
                data-size="sm"
              >
                <span>新建 AI 短剧项目</span>
                ${icon("arrowRight", "size-3.5")}
              </button>
              <button
                type="button"
                hx-get="/hx/workbench/heir-ep01/materials"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="btn"
                data-variant="ghost"
                data-size="sm"
              >体验示例</button>
            </div>
          </div>
        </section>

        <!-- 5. Tars-Style "Frameworks" 2-Col Editorial List: 4-Step Pipeline -->
        <section class="border-b border-border">
          <div class="px-6 py-14 sm:px-10 text-center space-y-2 border-b border-border">
            <h2 class="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">标准四步惯用流程</h2>
            <p class="text-sm text-muted-foreground">每一步均由 AI 引擎与知乎站内检索驱动，未生成阶段严格锁定，确保交付可追溯。</p>
          </div>
          <div class="grid md:grid-cols-12">
            <div class="md:col-span-5 p-8 sm:p-10 border-b md:border-b-0 md:border-r border-border flex flex-col justify-between bg-muted/20">
              <div class="space-y-3">
                <div class="text-xs font-mono text-primary">WORKFLOW PROTOCOL</div>
                <h3 class="text-xl font-semibold text-foreground leading-snug">
                  从原始中文素材到合规海外成品的确定性流水线
                </h3>
                <p class="text-xs text-muted-foreground leading-relaxed">
                  新建项目后自动落入第一步，确认事实后点击右上角「下一步」依次解锁知乎转译、法规礼节排查与最终成品工作台。
                </p>
              </div>
              <div class="pt-6">
                <button
                  type="button"
                  hx-get="/hx/projects"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="btn"
                  data-variant="outline"
                  data-size="sm"
                >
                  <span>进入项目看板</span>
                  ${icon("arrowRight", "size-3.5")}
                </button>
              </div>
            </div>

            <div class="md:col-span-7 divide-y divide-border">
              ${frameworkSteps
                .map(
                  (s) => `
                <div class="px-7 py-6 hover:bg-muted/30 transition-colors">
                  <div class="flex items-baseline gap-3">
                    <span class="font-mono text-xs font-semibold text-primary">${s.num}</span>
                    <h4 class="text-sm font-semibold text-foreground">${s.title}</h4>
                  </div>
                  <p class="mt-1.5 pl-7 text-xs text-muted-foreground leading-relaxed">${s.desc}</p>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </section>

        <!-- 6. Tars-Style 3-Column Grid: Regional Compliance Coverage -->
        <section id="landing-compliance" class="scroll-mt-28">
          <div class="px-6 py-14 sm:px-10 text-center space-y-2 border-b border-border">
            <h2 class="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">四大目标市场双引擎排查</h2>
            <p class="text-sm text-muted-foreground">按目标地区动态切换广告法条款与 5 维文化礼节清单，并关联知乎原回答链接。</p>
          </div>
          <div class="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
            ${markets
              .map(
                (m) => `
              <div class="p-8 space-y-3">
                <div class="text-xs font-mono font-medium text-primary">${m.code}</div>
                <h3 class="text-base font-semibold text-foreground">${m.title}</h3>
                <p class="text-xs text-muted-foreground leading-relaxed">${m.desc}</p>
              </div>`
              )
              .join("")}
          </div>

          <!-- Bottom Conversion Strip -->
          <div class="border-t border-border px-6 py-14 sm:px-10 text-center space-y-5 bg-muted/20">
            <h3 class="text-2xl font-semibold tracking-[-0.02em] text-foreground">准备好让你的下一份内容合规出海了吗？</h3>
            <div class="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                hx-get="/hx/projects"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground px-6"
                data-size="lg"
              >
                <span>进入项目看板</span>
                ${icon("arrowRight", "size-4")}
              </button>
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=product"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn"
                data-variant="outline"
                data-size="lg"
              >
                ${icon("plus", "size-4")}
                <span>直接新建项目</span>
              </button>
            </div>
          </div>
        </section>
      </div>
      <footer class="bg-[#0B0F17] text-[#94A3B8] border-t border-border/40">
        <div class="mx-auto max-w-5xl px-6 py-12 grid gap-8 sm:grid-cols-12">
          <div class="sm:col-span-6 space-y-3">
            <div class="flex items-center gap-2.5 text-white font-semibold">
              <span class="flex size-6 items-center justify-center rounded bg-[#056DE8] text-white text-xs font-bold">知</span>
              <span class="text-sm tracking-wide">ZHIHU BRIDGE</span>
            </div>
            <p class="text-xs leading-relaxed max-w-sm text-[#8A97AC]">
              基于知乎社区真实语境的跨文化出海认知转译工作台。专注产品广告海报、AI 短剧双语字幕与目标市场法规礼节排查。
            </p>
            <p class="text-[11px] text-[#64748B] pt-2">Zhihu Bridge © 2026 · Vite + HTMX + Basecoat (shadcn/ui)</p>
          </div>

          <div class="sm:col-span-3 space-y-2.5 text-xs">
            <div class="font-medium text-white">产品模块</div>
            <div class="flex flex-col gap-2">
              <button type="button" data-landing-section="hero-interactive-zone" class="text-left hover:text-white transition-colors cursor-pointer">产品功能概览</button>
              <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">项目进度看板</button>
              <button type="button" hx-get="/hx/workbench/pulsering-x1/materials" hx-target="#main-view" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">产品海报示例</button>
              <button type="button" hx-get="/hx/workbench/heir-ep01/materials" hx-target="#main-view" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">AI 短剧示例</button>
            </div>
          </div>

          <div class="sm:col-span-3 space-y-2.5 text-xs">
            <div class="font-medium text-white">能力引擎</div>
            <div class="flex flex-col gap-2">
              <button type="button" hx-get="/hx/modal/api-settings" hx-target="#modal-root" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">Codex / Gemini 引擎</button>
              <button type="button" hx-get="/hx/modal/architecture" hx-target="#modal-root" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">双引擎合规架构</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `;
}
