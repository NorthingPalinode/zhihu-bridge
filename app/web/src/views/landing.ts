import { icon } from "../ui/icons";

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
      <!-- 1. Tars.pro-Inspired Architectural Hero with Liu Kanshan + Swiping Bilingual Screen -->
      <section class="relative border-b border-border arch-grid">
        <div class="mx-auto max-w-5xl border-x border-border px-6 pt-10 pb-14 sm:px-10 sm:pt-12 sm:pb-16 relative">
          <!-- Top Eyebrow -->
          <div class="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <span>基于知乎社区语境</span>
            <span class="size-1 rounded-full bg-primary"></span>
            <span class="font-medium text-foreground">跨文化出海认知转译协议</span>
          </div>

          <!-- Centerpiece 2-Act Animated Stage:
               Left: Floating Rectangular Screen (AI English Subtitle Stream)
               Center: 3-Frame Animated Liu Kanshan (looks left to tap screen, looks right to stick label)
               Right: Rectangular Boxed Product with Materializing English Ad Label -->
          <div
            id="hero-story-stage"
            data-hero-act="left"
            class="relative mx-auto my-7 sm:my-9 zhihu-stepped-field rounded-2xl px-4 py-6 sm:px-6 sm:py-8"
          >
            <div class="grid gap-5 md:grid-cols-12 items-center">
              <!-- LEFT: Floating Rectangular Screen receiving English Subtitle Sequence -->
              <div class="md:col-span-4">
                <div class="zb-left-screen relative overflow-hidden rounded-xl border border-border bg-card/95 backdrop-blur-md transition-all duration-300">
                  <div class="flex items-center justify-between border-b border-border px-3.5 py-2 text-[10px] font-mono text-muted-foreground">
                    <span class="inline-flex items-center gap-1.5">
                      <span class="size-1.5 rounded-full bg-primary"></span>
                      <span>AI SUBTITLE · SRT</span>
                    </span>
                    <span class="text-primary font-medium">EN-US</span>
                  </div>
                  <div class="p-3.5 space-y-2 min-h-[146px] flex flex-col justify-center">
                    <div class="zb-sub-line zb-sub-line-1 rounded-md border border-primary/20 bg-secondary/55 px-2.5 py-1.5">
                      <div class="font-mono text-[9px] text-primary">00:00:01 → 00:00:04</div>
                      <div class="text-xs font-medium text-foreground">Three years are up.</div>
                    </div>
                    <div class="zb-sub-line zb-sub-line-2 rounded-md border border-primary/20 bg-secondary/55 px-2.5 py-1.5">
                      <div class="font-mono text-[9px] text-primary">00:00:04 → 00:00:07</div>
                      <div class="text-xs font-medium text-foreground">Drop the act &amp; sign now.</div>
                    </div>
                    <div class="zb-sub-line zb-sub-line-3 rounded-md border border-primary/20 bg-secondary/55 px-2.5 py-1.5">
                      <div class="font-mono text-[9px] text-primary">00:00:08 → 00:00:11</div>
                      <div class="text-xs font-medium text-foreground">The trust fund is mine.</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- CENTER: 3-Keyframe Animated Liu Kanshan (No manual toggle!) -->
              <div class="md:col-span-4 flex flex-col items-center justify-center relative">
                <div class="relative h-52 w-52 sm:h-60 sm:w-60 flex items-center justify-center">
                  <!-- Tap ripple indicator on left when Act 1 -->
                  <span id="hero-tap-ripple" class="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 size-7 rounded-full border-2 border-primary/60 animate-ping"></span>

                  <img
                    id="kanshan-f-left"
                    src="/assets/kanshan-frame-left.png"
                    alt="刘看山点击左侧字幕屏"
                    class="zb-kanshan-left absolute inset-0 m-auto h-52 w-52 sm:h-60 sm:w-60 object-contain select-none transition-opacity duration-250 opacity-100"
                  />
                  <img
                    id="kanshan-f-center"
                    src="/assets/kanshan-frame-center.png"
                    alt="刘看山居中正视"
                    class="absolute inset-0 m-auto h-52 w-52 sm:h-60 sm:w-60 object-contain select-none transition-opacity duration-250 opacity-0"
                  />
                  <img
                    id="kanshan-f-right"
                    src="/assets/kanshan-frame-right.png"
                    alt="刘看山给右侧盒装产品贴新标签"
                    class="zb-kanshan-right absolute inset-0 m-auto h-52 w-52 sm:h-60 sm:w-60 object-contain select-none transition-opacity duration-250 opacity-0"
                  />
                </div>
                <div id="hero-act-caption" class="mt-1 text-[11px] font-medium text-primary">
                  正在点击空中屏幕 · 自动生成英文字幕序列
                </div>
              </div>

              <!-- RIGHT: Rectangular Boxed Product with Materializing New English Ad Label -->
              <div class="md:col-span-4 flex items-center justify-center">
                <div class="relative w-full max-w-[260px]">
                  <!-- 3D Top Lid Edge of Rectangular Product Box -->
                  <div class="mx-3 h-3 rounded-t-md border-x border-t border-border bg-muted/80"></div>
                  <!-- Main Box Front Face -->
                  <div class="zb-right-box relative overflow-hidden rounded-xl border border-border bg-card p-4 min-h-[158px] flex flex-col justify-between transition-all duration-300">
                    <div class="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                      <span>PRODUCT BOX</span>
                      <span>PULSERING X1</span>
                    </div>

                    <!-- Old faint Chinese draft stamp underneath -->
                    <div class="my-2 text-center text-[11px] text-muted-foreground/50 line-through">
                      医疗级堆料主板 · 原包装
                    </div>

                    <!-- Materializing New Zhihu-Blue English Ad Label -->
                    <div class="zb-magic-label relative overflow-hidden rounded-lg bg-primary px-3 py-2.5 text-primary-foreground shadow-md">
                      <div class="zb-label-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/30"></div>
                      <div class="flex items-center justify-between text-[9px] font-mono opacity-85">
                        <span>NEW AD LABEL</span>
                        <span>FDA-SAFE ✓</span>
                      </div>
                      <div class="mt-1 text-xs font-semibold leading-snug">
                        Custom 6-Layer PCB · Daily Wellness
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Asymmetric Flanking Editorial Copy + Centered Primary CTA (Tars.pro Signature Layout) -->
          <div class="grid gap-8 md:grid-cols-12 md:items-end pt-2">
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
