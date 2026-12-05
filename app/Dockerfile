# Zhihu Bridge 公网演示镜像：FastAPI 后端 + 已构建的前端静态包（web/dist）
# 构建前请先在 app/web 执行 npm ci && npm run build，确保 web/dist 是最新的。
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PUBLIC_MODE=true \
    DB_PATH=/data/bridge.sqlite3 \
    ASSETS_DIR=/data/assets \
    PORT=8080

WORKDIR /app
COPY server/requirements.lock.txt server/requirements.lock.txt
RUN pip install -r server/requirements.lock.txt

COPY server/bridge server/bridge
COPY web/dist web/dist

RUN mkdir -p /data/assets && useradd --create-home --uid 10001 bridge && chown -R bridge /data /app
USER bridge

EXPOSE 8080
CMD ["sh", "-c", "exec python -m uvicorn bridge.api.app:get_app --factory --app-dir server --host 0.0.0.0 --port ${PORT}"]
