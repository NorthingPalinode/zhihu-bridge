# Zhihu Bridge · 本地运行与验收说明

本目录包含 Zhihu Bridge 的本地后端（FastAPI + SQLite）与前端工作台（Vite + TypeScript）。默认仅绑定 `127.0.0.1`。

## 1. 环境要求

- **Python**：3.10 及以上（推荐 3.12）
- **Node.js / npm**：仅修改前端源码时需要（仓库附带已构建的 `web/dist/`）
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

## 4. 环境变量（知乎开放平台 / LLM）

本项目不会自动读取 `.env` 文件，请在启动前设置环境变量（全部键名见 `.env.example`）：

```powershell
$env:ZHIHU_LIVE_ENABLED = 'true'
$env:ZHIHU_ACCESS_SECRET = '<你的知乎 Access Secret>'
.\start.ps1
```

## 5. 测试与验收

**后端单测与凭证扫描**（Windows PowerShell）：

```powershell
$env:PYTHONPATH = "$PWD\server"
.\.venv-win\Scripts\python.exe -m pytest server/tests -q
.\.venv-win\Scripts\python.exe server/scripts/scan_secrets.py
```

**前端构建与产品 E2E 验收（M1–M4 + 短剧回归）**：

```powershell
cd web
npm run build
npm run test:product
```

**一键冒烟验收**：

```powershell
python start.py --smoke --skip-install
```
