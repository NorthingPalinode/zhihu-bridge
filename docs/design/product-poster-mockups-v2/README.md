# 产品广告与海报工作台 · v2 设计稿

四张桌面 UI 稿均由内置 ImageGen 按源码结构生成，并校准为 1440 × 900 PNG。画布以 1024 px 居中窄栏定位左右竖线。

| 步骤 | 文件 | 内容 |
| --- | --- | --- |
| 01 资料与设定 | [v2-step1-materials.png](./v2-step1-materials.png) | 五份素材、重量冲突、同步计划与四条已确认规格 |
| 02 知乎转译 | [v2-step2-insights.png](./v2-step2-insights.png) | 三张转译规则卡片、直译与本地化表达、自定义表单 |
| 03 法规与礼节排查 | [v2-step3-review.png](./v2-step3-review.png) | 排查计数、阻断项、续航事实校验与礼节状态 |
| 04 文案与海报 | [v2-step4-poster.png](./v2-step4-poster.png) | 英文文案与溯源、润色、免责脚注和智能戒指海报 |

## 源码对照

- [index.html](../../../app/web/index.html) 提供全宽导航、居中的品牌与入口、四项主导航。
- [workbench.ts](../../../app/web/src/views/workbench.ts#L733) 提供 `max-w-5xl border-x` 容器、带蓝色下划线的步骤 Tab 和市场及语气选择。
- [styles.css](../../../app/web/src/styles.css) 提供知乎蓝 `#056DE8`、浅蓝 `#EEF5FF`、白底细线和阻断红。

## 核验

四张文件均已完整解码并确认 1440 × 900。四稿呈现同一窄栏结构、下划线步骤和单色知乎蓝体系。全局导航的像素校验值各异，细节包括导航间距、字形、边线和锁图标位置。第 4 张预览显示 4:5 选项，画内海报轮廓为近似比例。标签和控件文案以项目需求及源码为准。

<details>
<summary>ImageGen 提示词</summary>

```text
ui-mockup. Generate a pixel-sharp flat Windows web-app SCREENSHOT exactly 1440×900 landscape (8:5), no chrome, watermark, device, perspective, footer or illustration except the poster itself. Exact grid in 1440 coordinates: full-width white 64px sticky top bar and 1px #EAEDF2 bottom border; centered max-width 1152 nav with 24px inner padding: x=168 a 28px #056DE8 rounded square containing white 知, followed by compact bold 15px ZHIHU BRIDGE. Center a petite light-gray rounded segmented nav 产品概览 | 项目看板 | 示例工作台 (active white soft shadow) | AI 引擎. At right, thin moon outline and dark small button 进入工作台 →. Below nav, pure-white page with very visible empty 208px white outer gutters on BOTH sides of 1024px max-w-5xl centered workspace; continue 1px #EAEDF2 straight edge lines x=208 and x=1231 from y=65 to bottom. Workspace inner edges x=249 and x=1191. At y=97 back link ← 返回项目看板, at y=127 22px title PulseRing X1 智能戒指 · 出海广告与海报 with tiny badges 广告与海报 (light blue) and 待处理 2 (white outline); right aligned buttons as specified. At y=174–214 a flat text-only tab row with bottom hairline, exactly 01 资料与设定 | 02 知乎转译 | 03 法规与礼节排查 | 04 文案与海报. Active blue text + 2px blue UNDERLINE, unlocked dark gray and locked light gray with tiny outline locks. No tab pills or arrows in this row. On right of same row compact target select 目标市场 [北美（US） ▾] and tone select 语气 [克制专业 ▾]. All content starts y=238 inside x=249–1191. Typography precise Microsoft YaHei/Inter, crisp genuine Simplified Chinese, headings 14–16px and labels 11–13px. Basecoat/Shadcn forms, 12px radius white cards, 1px hairlines, tight disciplined whitespace. Colors only white, #F4F6F9, #EAEDF2, #5F697A and #0C1017; primary #056DE8, selected #EEF5FF with #0455B8 text; red #DC2626 only for blockers, file conflict or unreadable PDF. No green or yellow.
Step 1 active, tabs 02–04 locked. Top right outline 导出交付包 and solid blue 下一步：知乎转译 →. 12-col grid, gap 24, left 4 cols right 8. Left heading 原始素材 · 5 份 and + 追加文件. Single five-row white list card: PulseRing_X1_产品说明_v1.2.md (MD · 已解析), 硬件规格表_EVT3.csv (CSV · 已解析), 功耗与协议调试工程笔记.txt (TXT · 已解析), 中文预热营销初稿.docx (DOCX · 已解析), PulseRing_X1_认证清单.pdf (PDF · 无法读出文字 in pale red + 粘贴补录). Right heading 核心事实与设定核验. White card 待拍板冲突与计划项（2 项）. First item 机身重量冲突: selected card 3.6 g（9 号指围）· 推荐 with source 硬件规格表_EVT3.csv; unselected 3.2 g source 产品说明_v1.2.md and 自填. Second item Apple Health 双向同步: selected 照实写：上市支持导出，双向同步开发中（推荐） and white 暂不提及. Next card 明确规格事实 with 已确认 4/4 and 一键全部确认, four separated rows PCB 结构：定制 6 层主板, 外壳材质：五级钛合金, 防水等级：5 ATM 游泳级防水, 固件说明：暂不开源, each right badge 已确认. Final native compact disclosure ▸ 已隔离的无依据营销宣称（2 项，将在 03 排查拦截）：全天候医疗级心电预警 · 行业领先全天续航.
```

第 2 张沿用第 1 张的公共壳子，替换为以下步骤内容。

```text
Step 2 active, 01 unlocked and 03–04 locked. Top right outline 导出交付包 and primary 下一步：法规与礼节排查 →. Single column title 知乎语境转译规则, right 已启用 3/3. Three stacked compact hairline cards with header phrase, light blue 已启用, source chip, right 停用 and trash icon. Middle two equal boxes, left muted gray 常见直译 with strikethrough, right pale blue fine blue border 本地化表达 in bold. Card 1 高密度堆料主板 | 知乎实检 | High-density stacking motherboard | Custom 6-layer PCB with curated components. Bottom tiny reason 用规格说明具体设计 and blue 知乎硬件出海讨论 ↗. Card 2 极限压榨功耗 | 知乎实检 | Extreme battery squeezing | Power-optimized architecture (runtime testing in progress). Bottom reason 保留实测状态 and Zhihu discussion link. Card 3 底层协议调试 | AI 语境推断 gray outline | Open underlying protocol | Internal UART/BLE diagnostics (firmware not open-source). Bottom reason 明确为内部诊断能力. Under cards 新增自定义转译规则 with three inputs 中文术语 / 常见直译 / 本地化表达 and outline 添加规则.
```

第 3 张沿用第 1 张的公共壳子，替换为以下步骤内容。

```text
Step 3 active, 01 & 02 unlocked, 04 locked. Top right outline 导出交付包 and primary 下一步：文案与海报 →. Full-width white hairline 3-col summary card with vertical dividers: 广告法与数值待处理 1/3 | 礼节风俗待处理 0/2 | 未解除阻断项 1 (only this numeral red). Next row muted gray segmented tabs 当地广告法排查 (3) white selected | 当地礼节习俗排查 (2); right 适用：美国 FTC §255 + FDA + Meta 投流政策 and outline 重新扫描当前内容. Two stacked scan cards. First fine red border, red badge 阻断发布, pale blue mono FDA General Wellness Policy, muted 营销初稿 · 核心卖点. Bold 初稿含“医疗级心电预警”，无 FDA 认证禁止投放. Gray excerpt 命中高风险原文：全天候医疗级心电预警, blue 查看知乎合规讨论 ↗. Two aligned choice cards: selected 改为日常健康追踪 + 自动附带免责脚注（推荐） with preview Continuous wellness insights for sleep & HRV (not a medical device). Unselected 仅陈述光学传感器参数. Second white hairline card with blue badges 数值守门 · 已应用 and Step 1 事实一致性校验. Title 已拦下无实测支撑的“72 小时全天续航”，对齐规格表为实测中. Pale blue selection Runtime testing in progress — power-optimized design ✓. Bottom compact one-line five categories 宗教与节庆 | 价值观与 DEI | 符号数字色彩 | 幽默与语境 | 度量衡习惯 · 美区已补 164 ft.
```

第 4 张沿用第 1 张的公共壳子，替换为以下步骤内容。

```text
Step 4 active, all others unlocked. Top right only blue 导出交付包. Two equal column cards x=249–708 and x=732–1191. Left title 英文广告与海报文案, right pale blue AI 一键润色. Compact actual labeled inputs: two columns Brand = PULSERING X1 and Eyebrow = Smart Health Ring · Kickstarter; full-width Headline = Precision Wellness, Engineered on a 6-Layer PCB. Three selling-point inputs: Custom 6-layer PCB with curated low-power components; 5 ATM water resistance (tag 美区 164 ft); 3.6 g titanium body (tag 已拍板 3.6 g). Native expanded disclosure under line 1 事实：硬件规格表_EVT3 → 知乎转译：堆料 → 合规：已通过. 免责脚注 (Disclaimer) input For general wellness use only. Not a medical device. and FDA 排雷注入. Bottom pale blue compact status ✓ 实时风控守门：0 违禁词 · 参数与事实一致 and outline 保存并重绘海报. Right title 实时海报预览, outline 上传产品图 and 下载 SVG, solid 下载 PNG. Small grey segmented aspect 4:5 竖版 (selected) | 1:1 方图 | 16:9 横版; theme 知乎蓝 (selected) | 极简白 | 深空灰 and 左文右图. Centered in neutral light gray workspace a precise 4:5 portrait advertisement, at most 334px wide, elegant vivid Zhihu blue, top small PULSERING X1 · KICKSTARTER LAUNCH, big white Precision Wellness, Engineered on a 6-Layer PCB., naturally lit photoreal matte brushed titanium smart ring embedded on the right, left three selling points 6-Layer Custom PCB / 5 ATM · 164 ft / 3.6 g Titanium, white pill Reserve Early Bird → and exact tiny footer For general wellness use only. Not a medical device. Keep the entire 4:5 art in view within 900px canvas.
```

第 4 张复修以首稿为编辑目标，以第 1 张为导航字形参考，补入「AI 一键润色」和「FDA 排雷注入」，移除品牌字下的多余小字，并要求保留全部广告内容和 4:5 预览。

</details>

