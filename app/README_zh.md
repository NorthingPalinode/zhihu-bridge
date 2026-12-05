# Zhihu Bridge · 本地运行与验收说明

本目录包含 Zhihu Bridge 的本地后端（FastAPI + SQLite）与前端工作台（Vite + TypeScript）。默认仅绑定 `127.0.0.1`。

## 1. 环境要求

- **Python**：3.10 及以上（推荐 3.12）
- **Node.js / npm**：构建与前端测试需要 Node.js 20.19+（20.x）或 22.12+。仓库附带已构建的 `web/dist/`。
- **浏览器**：现代桌面浏览器（Chrome / Edge / Safari / Firefox）

## 2. 一键启动

进入 `app/` 目录：

- **Windows（PowerShell）**：`.\start.ps1` 或 `python start.py`
- **Windows（cmd）**：`start.bat`
- **Linux / macOS**：`./start.sh` 或 `python3 start.py`

启动后打开 **http://127.0.0.1:8787/**。

常用参数：

```bash
python start.py --port 9000       # 指定端口
python start.py --rebuild-web     # 重新构建前端后启动
python start.py --with-dev        # 额外安装 pytest 等开发测试依赖
python start.py --smoke           # 启动 → 自动验收核心接口 → 关闭
python start.py --skip-install    # 跳过 pip 依赖检查
```

## 3. 前端热更新开发

在一个终端运行 `python start.py`，另开终端：

```bash
cd app/web
npm ci
npm run dev   # http://127.0.0.1:5173/ ，/api 自动代理到 127.0.0.1:8787
```

## 4. 环境变量（知乎开放平台 / 模型）

后端本身只读环境变量（全部键名见 `.env.example`）。为方便本机使用，`start.py` 启动时会额外读取 `app/var/local.env`（`var/` 已被 git 忽略、也不在凭证扫描范围内），已设置的环境变量优先：

```text
# app/var/local.env —— 在等号后填入你的火山引擎方舟 API Key
ARK_API_KEY=
```

也可以直接设置环境变量：

```powershell
$env:ZHIHU_LIVE_ENABLED = 'true'
$env:ZHIHU_ACCESS_SECRET = '<你的知乎 Access Secret>'
$env:SILICONFLOW_API_KEY = '<你的 AI 引擎 API Key>'
.\start.ps1
```

AI 引擎用于 V2 文本推理和生图，可通过 `SILICONFLOW_MODEL` 与 `SILICONFLOW_IMAGE_MODEL` 选择模型。工作台通过 `/api/projects` 将项目同步到 SQLite，数据库默认位于 `app/var/bridge.sqlite3`。Python 的 OpenAI 兼容文本适配器读 `LLM_BASE_URL`、`LLM_API_KEY` 与 `LLM_MAIN_MODEL`，可单独调用。

## 5. 测试与验收

**后端单测与凭证扫描**（Windows PowerShell）：

```powershell
.\.venv-win\Scripts\python.exe -m pytest server/tests -q
.\.venv-win\Scripts\python.exe server/scripts/scan_secrets.py
```

**前端构建与产品 E2E 验收（M1–M4 + 短剧回归）**：

```powershell
cd web
npm ci
npm run build
npm run test:product
```

E2E 默认使用仓库内的 Python 虚拟环境和本机 Chrome、Edge 或 Chromium。可用 `ZB_PYTHON` 和 `ZB_BROWSER` 指定可执行文件。

**一键冒烟验收**（在 `app/` 下执行）：

```powershell
.\.venv-win\Scripts\python.exe start.py --smoke --skip-install
```

冒烟覆盖首页、健康检查、知乎检索回退和真实样本解析，结束后自动关闭服务。
