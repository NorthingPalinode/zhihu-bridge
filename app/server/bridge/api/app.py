"""Zhihu Bridge 本地 FastAPI 应用入口。默认仅绑定 127.0.0.1。"""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal, Optional

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

from ..adapters.siliconflow import SUPPORTED_IMAGE_MODELS, SiliconFlowClient
from ..adapters.volcengine import ArkImageClient
from ..adapters.zhihu import ZhihuClient
from ..config import Settings
from ..core.store import Store
from ..workbench.ai_api import register_ai_api
from ..workbench.drama_zip import register_drama_zip_api
from .public_guard import install_public_guard
from ..workbench.ecosystem_api import register_ecosystem_api
from ..workbench.poster_ai import register_poster_ai_api
from ..workbench.product_api import register_product_api
from ..workbench.runtime_api import register_runtime_api
from ..workbench.zhihu_oauth import oauth_configured, register_zhihu_oauth

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
# 避免 httpx 的 INFO 日志把用户检索词写入控制台。
logging.getLogger("httpx").setLevel(logging.WARNING)


@dataclass
class AppDeps:
    settings: Settings
    store: Store
    zhihu: ZhihuClient
    siliconflow: SiliconFlowClient
    ark: ArkImageClient
    zhihu_auth_failed: bool = False
    last_diagnostics: dict[str, dict[str, Any]] = field(default_factory=dict)

    def get_runtime_mode(self) -> Literal["offline", "online"]:
        saved = self.store.get_setting("runtime_mode")
        if saved in ("offline", "online"):
            return saved  # type: ignore[return-value]
        return "offline" if self.settings.runtime_mode_default == "offline" else "online"

    def is_offline(self) -> bool:
        return self.get_runtime_mode() == "offline"

    def set_runtime_mode(self, mode: str) -> Literal["offline", "online"]:
        clean = (mode or "").strip().lower()
        if clean not in ("offline", "online"):
            raise ValueError(f"unsupported runtime mode: {mode}")
        self.store.set_setting("runtime_mode", clean)
        return clean  # type: ignore[return-value]

    def record_diagnostic(
        self,
        service: str,
        ok: bool,
        detail: str,
        latency_ms: Optional[int] = None,
    ) -> dict[str, Any]:
        entry: dict[str, Any] = {
            "ok": bool(ok),
            "detail": str(detail),
            "checkedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        }
        if latency_ms is not None:
            entry["latencyMs"] = int(latency_ms)
        self.last_diagnostics[service] = entry
        return entry


def build_deps(
    settings: Optional[Settings] = None,
    *,
    zhihu_transport: Optional[httpx.BaseTransport] = None,
    siliconflow_transport: Optional[httpx.BaseTransport] = None,
    ark_transport: Optional[httpx.BaseTransport] = None,
) -> AppDeps:
    cfg = settings or Settings()
    store = Store(cfg.db_path)

    def _is_offline() -> bool:
        saved = store.get_setting("runtime_mode")
        mode = saved if saved in ("offline", "online") else cfg.runtime_mode_default
        return mode == "offline"

    zhihu = ZhihuClient(cfg, store, transport=zhihu_transport, offline_check=_is_offline)
    siliconflow = SiliconFlowClient(cfg, store, transport=siliconflow_transport, offline_check=_is_offline)
    ark = ArkImageClient(cfg, transport=ark_transport, offline_check=_is_offline)
    return AppDeps(settings=cfg, store=store, zhihu=zhihu, siliconflow=siliconflow, ark=ark)


def create_app(settings: Optional[Settings] = None, deps: Optional[AppDeps] = None) -> FastAPI:
    active_deps = deps or build_deps(settings)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        try:
            yield
        finally:
            await active_deps.zhihu.close()
            await active_deps.siliconflow.close()
            await active_deps.ark.close()
            if deps is None:
                active_deps.store.close()

    app = FastAPI(
        title="Zhihu Bridge",
        version="2.0.0",
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )
    app.state.deps = active_deps
    if active_deps.settings.public_mode:
        install_public_guard(app)

    @app.get("/api/health")
    def health() -> dict:
        view = active_deps.settings.public_view()
        settings = active_deps.settings
        return {
            "publicMode": settings.public_mode,
            "zhihuSearchLeft": active_deps.store.left("zhihu_search", settings.budget_zhihu_search_cap),
            "zhihuSearchCap": settings.budget_zhihu_search_cap,
            "ok": True,
            "status": "ok",
            "runtimeMode": active_deps.get_runtime_mode(),
            "llmProvider": view["llmProvider"],
            "siliconflowConfigured": active_deps.siliconflow.configured,
            "siliconflowLive": active_deps.siliconflow.enabled,
            "siliconflowModel": view["siliconflowModel"],
            "siliconflowImageModel": view["siliconflowImageModel"],
            "supportedImageModels": [{"id": mid, "label": label} for mid, label in SUPPORTED_IMAGE_MODELS],
            "zhihuLive": active_deps.zhihu.enabled,
            "zhihuOauthConfigured": oauth_configured(),
            "zhihuSecretConfigured": view["zhihuSecretConfigured"],
            "llmKeyConfigured": view["llmKeyConfigured"] or active_deps.siliconflow.configured,
            "arkPosterConfigured": active_deps.ark.configured,
            "arkPosterLive": active_deps.ark.enabled,
            "arkImageModel": active_deps.ark.model,
        }

    register_runtime_api(app)
    register_product_api(app)
    register_drama_zip_api(app)
    register_ai_api(app)
    register_ecosystem_api(app)
    register_poster_ai_api(app)
    register_zhihu_oauth(app)

    active_deps.settings.assets_dir.mkdir(parents=True, exist_ok=True)
    app.mount("/var-assets", StaticFiles(directory=active_deps.settings.assets_dir), name="var_assets")

    dist: Path = active_deps.settings.web_dist
    if (dist / "index.html").exists():
        if (dist / "assets").exists():
            app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")

        @app.get("/{path:path}", include_in_schema=False)
        def spa(path: str, request: Request):
            # 知乎 OAuth 回调地址可以只填作品首页：带授权码回到首页时转交给回调接口处理。
            q = request.query_params
            if path in ("", "index.html") and (q.get("authorization_code") or q.get("code")):
                return RedirectResponse(f"/api/auth/zhihu/callback?{request.url.query}", status_code=302)
            target = (dist / path).resolve()
            if path and target != (dist / "index.html").resolve() and target.is_file() and dist.resolve() in target.parents:
                return FileResponse(target)
            # Only the HTML entry point needs revalidation after a release.
            return FileResponse(dist / "index.html", headers={"Cache-Control": "no-cache, must-revalidate"})

    return app


def get_app() -> FastAPI:  # uvicorn --factory 入口
    return create_app()
