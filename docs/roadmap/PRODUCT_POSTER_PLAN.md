# 产品广告与海报产线 · M1–M4 交付归档

## 双场景协作边界

- **公共底座**包括 Vite 构建、HTMX 路由、项目看板与存储、工作台壳子、Basecoat 对话框和 FastAPI 静态托管。共用入口通过项目的 `scenario` 分发。
- **产品产线**由 [src/product](../../app/web/src/product/) 和 [product_api.py](../../app/server/bridge/workbench/product_api.py) 实现。产品事实、转译规则、合规选择、成稿守门与交付均读取当前产品项目。`/api/product/parse-files` 解析上传文件，`/api/zhihu-search` 为转译提供来源或检索入口。
- **短剧产线**继续由 [workbench.ts](../../app/web/src/views/workbench.ts)、[modals.ts](../../app/web/src/views/modals.ts) 与 [store.ts](../../app/web/src/mock/store.ts) 处理字幕编辑和三项交付。`drama` 导出使用原有双语 SRT、合规与礼节排查单、知乎语境术语表。

## 已交付里程碑

| 阶段 | 能力 | 主要入口 |
| --- | --- | --- |
| M1 · 资料与事实 | 多文件解析、规格核验、冲突拍板、无依据宣称隔离及扫描件文字补录 | [事实提取](../../app/web/src/product/facts.ts) · [资料页](../../app/web/src/product/step1View.ts) · [解析接口](../../app/server/bridge/workbench/product_api.py) · [M1 测试](../../app/web/e2e/product-m1.mjs) |
| M2 · 转译与排查 | 知乎来源分级、自定义转译、四市场广告法与数值排查、五维礼节适配、风险提示 | [知乎转译](../../app/web/src/product/insights.ts) · [合规规则](../../app/web/src/product/compliance.ts) · [数值守门](../../app/web/src/product/numericGuard.ts) · [M2 测试](../../app/web/e2e/product-m2.mjs) |
| M3 · 文案与海报 | 英文成稿及逐条溯源、保留手改的规则同步、实时风控、产品图、三尺寸 × 三版式 × 三主题 | [文案生成](../../app/web/src/product/generator.ts) · [成稿守门](../../app/web/src/product/relapseGuard.ts) · [海报渲染](../../app/web/src/product/posterPro.ts) · [M3 测试](../../app/web/e2e/product-m3.mjs) |
| M4 · 交付与回流 | 四页签导出、标记待确认和未解风险、完整 Markdown、单张 SVG/PNG、批量三画幅 PNG、基于改稿记录的知乎草稿 | [交付弹窗](../../app/web/src/product/export.ts) · [体检报告](../../app/web/src/product/report.ts) · [路由分发](../../app/web/src/mock/router.ts) · [M4 测试](../../app/web/e2e/product-m4.mjs) |

视觉以 [产品海报工作台 v2](../design/product-poster-mockups-v2/README.md) 为基准。导出弹窗继续使用知乎蓝、浅蓝与中性灰，未解除风险使用 `destructive`，适配 `html.dark` 和 390px 窄屏。

## 交付行为

- 导出始终可用。待拍板项与候选值写入 `[待确认]`，体检报告记录未解除阻断和终检残留告警。
- PNG 使用同一份 SVG 渲染，沿用当前主题、版式、产品图与免责脚注。2× 输出依次为 1440×1800、1600×1600、1920×1080。批量下载受浏览器多文件下载设置控制，三种画幅各自保留单独下载入口。
- 知乎草稿取自当前项目的事实拍板、启用转译、合规排查和成稿守门记录。入口支持复制和手动打开创作页。发帖前请自行确认企业敏感信息脱敏与授权。

## 本地验收

在此仓库根目录执行以下 PowerShell 命令。Windows 默认复用父工作区的 Python 虚拟环境，可通过 `ZB_PYTHON` 和 `ZB_BROWSER` 指定验收运行时。

```powershell
$env:PYTHONPATH = (Resolve-Path 'app/server').Path
& '../app/.venv-win/Scripts/python.exe' -m pytest app/server
Push-Location app/web
npm run build
npm run test:product
Pop-Location
$index = (Resolve-Path 'app/web/dist/index.html').Path
$html = [IO.File]::ReadAllText($index) -replace '\r+\n', "`n"
[IO.File]::WriteAllText($index, $html)
git diff --check
```

构建后将生成的 HTML 规范为 LF，避免 Windows 检出时的换行符被识别为行尾空白。

M4 在临时回环端口启动 FastAPI，托管本次构建的 `dist`，使用独立临时数据库。验收读取真实 DOCX 正文、检查知乎检索的本地降级 JSON、完整跑通 PulseRing X1 与 GlowDrop，并解码各自导出的三张 PNG。知乎创作页点击在浏览器测试中由本地响应接管，核验唯一出站动作是显式点击触发的 GET。短剧回归检查三页签及下载 SRT 的字节内容。
