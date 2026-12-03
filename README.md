# Zhihu Bridge · 知乎跨文化转译工作台

面向出海业务的双场景智能工作台：**产品广告与海报（Product Ad & Poster）** 与 **AI 短剧字幕（Short Drama Subtitles）**。

通过「资料核验 → 知乎语境转译 → 法规与礼节排查 → 文案与实时海报交付」四步流程，结合知乎社区讨论与目标市场法规规则，帮助出海团队将中文工程/营销资料转化为经得起核验的海外文案与高视觉冲击力 Mondo 风格海报。

## 快速启动

安装 Python 3.10+ 后，在 `app/` 目录执行：

```bash
python start.py
```

Windows 也可直接运行 `app/start.bat` 或 `app/start.ps1`。启动后访问 [http://127.0.0.1:8787/](http://127.0.0.1:8787/)。

修改前端后，使用 Node.js 20.19+（20.x）或 22.12+ 重新构建：

```bash
cd app/web
npm ci
npm run build
```

## 目录结构

- `app/server/`：FastAPI 托管前端，提供资料解析、知乎检索和社区反馈、硅基流动文本与生图接口。SQLite 存储项目、缓存和知乎预算。适配器目录还提供可独立使用的 OpenAI 兼容文本客户端。
- `app/web/`：Vite、TypeScript 和 HTMX 前端。产品广告工作台支持实时 Mondo 海报、改动留痕和四个导出页签。短剧工作台支持逐条编辑字幕、CPS 校验和双语 SRT 下载。
- `app/fixtures/workbench/claim_rules.json`：宣称核验与合规规则库。
- `product_materials/PulseRing_X1/`：智能戒指五份真实格式示例资料包（`.md` / `.csv` / `.txt` / `.docx` / `.pdf`）。
- `sample_inputs/`：短剧字幕与多品类产品示例输入文件。
- `docs/`：产品海报规划文档与 Mondo 海报设计样张。

更多启动参数、环境变量与验收命令见 [中文使用说明](app/README_zh.md) 和 [环境变量示例](app/.env.example)。
