import { icon } from "../ui/icons";

function renderCurvedSteppedArcSvg(): string {
  // Exact tars.pro-inspired curved panoramic arc + symmetric stepped staircase silhouette (pure Zhihu Blue)
  return `
    <svg
      class="pointer-events-none absolute inset-x-0 top-0 mx-auto w-full max-w-[1240px] h-[470px] sm:h-[520px] select-none"
      viewBox="0 0 1200 500"
      fill="none"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="zbArcGrad" x1="600" y1="40" x2="600" y2="465" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#056DE8" stop-opacity="0.03" />
          <stop offset="52%" stop-color="#056DE8" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#056DE8" stop-opacity="0.28" />
        </linearGradient>
        <clipPath id="zbSteppedClip">
          <!-- Symmetric stepped V-staircase silhouette matching tars.pro -->
          <path d="M 40 0 H 1160 V 145 H 1040 V 218 H 920 V 292 H 800 V 366 H 660 V 448 H 540 V 366 H 400 V 292 H 280 V 218 H 160 V 145 H 40 Z" />
        </clipPath>
      </defs>

      <!-- Soft Zhihu-Blue stepped light-field inside the staircase -->
      <rect x="40" y="0" width="1120" height="450" fill="url(#zbArcGrad)" clip-path="url(#zbSteppedClip)" />

      <!-- Crisp Curved Horizontal Panoramic Arc Lines -->
      <g stroke="currentColor" class="text-border" stroke-width="1" clip-path="url(#zbSteppedClip)">
        <path d="M 40 62 Q 600 112 1160 62" />
        <path d="M 40 138 Q 600 188 1160 138" />
        <path d="M 160 214 Q 600 260 1040 214" />
        <path d="M 280 290 Q 600 330 920 290" />
        <path d="M 400 364 Q 600 394 800 364" />
        <path d="M 540 444 Q 600 452 660 444" />

        <!-- Vertical Perspective Column Lines -->
        <line x1="40" y1="0" x2="40" y2="145" />
        <line x1="160" y1="0" x2="160" y2="218" />
        <line x1="280" y1="0" x2="280" y2="292" />
        <line x1="400" y1="0" x2="400" y2="366" />
        <line x1="540" y1="0" x2="540" y2="448" />
        <line x1="660" y1="0" x2="660" y2="448" />
        <line x1="800" y1="0" x2="800" y2="366" />
        <line x1="920" y1="0" x2="920" y2="292" />
        <line x1="1040" y1="0" x2="1040" y2="218" />
        <line x1="1160" y1="0" x2="1160" y2="145" />
      </g>

      <!-- Subtle Outer Stepped Contour -->
      <path
        d="M 40 0 V 145 H 160 V 218 H 280 V 292 H 400 V 366 H 540 V 448 H 660 V 366 H 800 V 292 H 920 V 218 H 1040 V 145 H 1160 V 0"
        stroke="currentColor"
        class="text-border/80"
        stroke-width="1"
        fill="none"
      />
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
    <div class="w-full overflow-hidden">
      <!-- 1. Tars.pro-Inspired Curved Architectural Arc Hero + Mouse-Following Liu Kanshan -->
      <section id="hero-interactive-zone" class="relative border-b border-border overflow-hidden">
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
        <section class="border-b border-border px-6 py-16 sm:px-10 sm:py-20 text-center space-y-3">
          <div class="text-xs font-mono font-medium uppercase tracking-widest text-primary">Core Capabilities</div>
          <h2 class="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground">
            为两大出海核心载体而生
          </h2>
          <p class="mx-auto max-w-xl text-sm text-muted-foreground leading-relaxed">
            将功能概览与正式工作台彻底分离——选定业务场景，按标准四步流水线交付可直接上线的海外物料。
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
        <section>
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
    </div>
  `;
}
