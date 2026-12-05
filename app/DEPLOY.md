# 公网部署说明

本文是给部署者看的。镜像由 `app/Dockerfile` 构建，包含后端和已构建的前端，监听 `PORT` 端口（默认 8080）。腾讯云 CloudBase 云托管、普通云主机加 Docker 都能用。

## 1. 构建前

```bash
cd app/web && npm ci && npm run build   # 生成最新 web/dist
cd .. && docker build -t zhihu-bridge .
```

## 2. 必填环境变量

在平台的环境变量或密钥管理里填写，**不要写进镜像或代码**。

| 变量 | 说明 |
|---|---|
| `SILICONFLOW_API_KEY` | 文本推理（DeepSeek）与生图 |
| `ARK_API_KEY` | 火山方舟 Seedream，用于 AI 商业海报 |
| `ZHIHU_ACCESS_SECRET` | 知乎开放平台 |
| `ZHIHU_LIVE_ENABLED=true` | 打开知乎实时检索 |
| `BUDGET_ZHIHU_SEARCH_PUBLIC_CAP=300` | 知乎检索每日上限。代码默认只有 6 次，公网演示一定要调高 |
| `BUDGET_GLOBAL_SEARCH_PUBLIC_CAP=200` | 全网检索每日上限 |
| `BUDGET_ZHIDA_PUBLIC_CAP=150` | 知乎直答每日上限 |

镜像已默认设置 `PUBLIC_MODE=true`，开启以下防护：
- 按 IP 每小时限流；
- 全站每日额度；
- 单次请求最大 16 MB；
- 每个浏览器的项目互相隔离，示例项目对每位访客都是初始状态；
- AI 对话代理只允许服务端配置的模型，单次最多 1500 token。

## 3. 可选环境变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `TRUST_PROXY_HOPS` | 1 | 网关之前的代理层数。CloudBase 或单层 Nginx 用 1；直接暴露端口、没有代理时设为 0 |
| `PUBLIC_RATE_LLM_PER_HOUR` | 60 | 每个 IP 每小时的 AI 调用次数 |
| `PUBLIC_RATE_IMAGE_PER_HOUR` | 6 | 每个 IP 每小时的生图次数 |
| `PUBLIC_DAILY_LLM_CAP` / `PUBLIC_DAILY_IMAGE_CAP` | 1500 / 80 | 全站每日上限，触顶后自动退回本地规则引擎 |
| `DB_PATH` | `/data/bridge.sqlite3` | 挂载持久化卷到 `/data`，重启后缓存和额度计数不丢 |

## 4. 部署后自检

```bash
curl https://<域名>/api/health
```

返回结果里应看到以下字段：
- `"publicMode": true`
- `"zhihuLive": true`
- `"siliconflowConfigured": true`
- `"arkPosterConfigured": true`

然后用浏览器打开首页，点击「体验示例」，四步流程都能走通。

**注意**：只能运行单个实例。SQLite 和限流计数都保存在本机磁盘上，多个实例之间不共享。
