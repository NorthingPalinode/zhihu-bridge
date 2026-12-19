"""统一运行时双模控制面（offline / online）与服务连通性诊断 API。"""
from __future__ import annotations

import time
from typing import Any, Literal

from fastapi import FastAPI
from pydantic import BaseModel

from ..adapters.siliconflow import SiliconFlowError
from ..adapters.zhihu import ZhihuError
from .zhihu_oauth import oauth_configured


class RuntimeModeBody(BaseModel):
    mode: Literal["offline", "online"]


def build_runtime_config(deps: Any) -> dict[str, Any]:
    view = deps.settings.public_view()
    return {
        "ok": True,
        "runtimeMode": deps.get_runtime_mode(),
        "llmProvider": view["llmProvider"],
        "siliconflowConfigured": deps.siliconflow.configured,
        "siliconflowLive": deps.siliconflow.enabled,
        "siliconflowModel": view["siliconflowModel"],
        "siliconflowImageModel": view["siliconflowImageModel"],
        "arkPosterConfigured": deps.ark.configured,
        "arkPosterLive": deps.ark.enabled,
        "arkImageModel": deps.ark.model,
        "zhihuLive": deps.zhihu.enabled,
        "zhihuOauthConfigured": oauth_configured(),
        "zhihuSecretConfigured": view["zhihuSecretConfigured"],
        "publicMode": deps.settings.public_mode,
        "lastDiagnostics": dict(deps.last_diagnostics),
    }


def _sf_error_detail(exc: SiliconFlowError) -> str:
    msg = str(exc).strip()
    if exc.kind == "auth":
        return f"大模型鉴权失败：{msg or 'API Key 无效或无权限'}"
    if exc.kind == "timeout":
        return f"大模型连接超时：{msg or '请求响应超时'}"
    if exc.kind == "rate_limit":
        return f"大模型触发限流或额度不足：{msg or '请稍后重试'}"
    if exc.kind == "upstream":
        return f"大模型网络或上游异常：{msg or '无法连接推理接口'}"
    return f"大模型检测失败（{exc.kind}）：{msg or '返回异常'}"


def _zhihu_error_detail(exc: ZhihuError) -> str:
    msg = str(exc).strip()
    if exc.kind == "auth":
        return f"知乎开放平台鉴权失败：{msg or 'Access Secret 无效或无权限'}"
    if exc.kind == "timeout":
        return f"知乎开放平台连接超时：{msg or '请求响应超时'}"
    if exc.kind == "rate_limit":
        return f"知乎开放平台触发限流：{msg or '请稍后重试'}"
    return f"知乎开放平台检测失败（{exc.kind}）：{msg or '无法连接接口'}"


def register_runtime_api(app: FastAPI) -> None:
    deps = app.state.deps

    @app.get("/api/runtime/config")
    def get_runtime_config() -> dict[str, Any]:
        return build_runtime_config(deps)

    @app.post("/api/runtime/mode")
    def set_runtime_mode(body: RuntimeModeBody) -> dict[str, Any]:
        deps.set_runtime_mode(body.mode)
        return build_runtime_config(deps)

    @app.post("/api/runtime/test")
    async def test_runtime() -> dict[str, Any]:
        t_local = time.monotonic()
        _ = deps.store.get_setting("runtime_mode")
        local_ms = round((time.monotonic() - t_local) * 1000)

        if deps.is_offline():
            checks: dict[str, Any] = {
                "localServer": {
                    "ok": True,
                    "detail": "FastAPI 服务与 SQLite 存储正常",
                    "latencyMs": local_ms,
                },
                "llm": {
                    "ok": True,
                    "skipped": True,
                    "detail": "离线模式已硬拦截外部大模型请求，当前使用本地规则引擎",
                },
                "zhihu": {
                    "ok": True,
                    "skipped": True,
                    "detail": "离线模式已硬拦截知乎外部请求，当前使用内置知乎样本与本地检索链接",
                },
                "image": {
                    "ok": True,
                    "skipped": True,
                    "detail": "离线模式已硬拦截外部生图请求，当前使用本地高精海报与内置分镜图",
                },
            }
            for service, item in checks.items():
                deps.record_diagnostic(service, bool(item["ok"]), item["detail"], item.get("latencyMs"))
            return {
                "ok": True,
                "mode": "offline",
                "summary": "当前处于离线模式：本地服务正常，外部模型/知乎/生图请求已由服务端硬拦截。",
                "checks": checks,
            }

        # online 模式：真实执行连通性检测
        checks = {
            "localServer": {
                "ok": True,
                "detail": "FastAPI 服务与 SQLite 存储正常",
                "latencyMs": local_ms,
            }
        }
        deps.record_diagnostic("localServer", True, checks["localServer"]["detail"], local_ms)

        # 1) LLM 真实探测（先 /models 再轻量 chat_text）
        if deps.siliconflow.enabled:
            t_llm = time.monotonic()
            try:
                conn_info = await deps.siliconflow.test_connection()
                reply, _ = await deps.siliconflow.chat_text(
                    "Reply with OK.",
                    "Reply with OK",
                    max_tokens=8,
                    temperature=0.0,
                    use_cache=False,
                )
                llm_ms = round((time.monotonic() - t_llm) * 1000)
                model_name = conn_info.get("textModel") or deps.settings.siliconflow_model
                detail = f"大模型连通正常（{model_name}，响应「{reply[:24]}」，耗时 {llm_ms} ms）"
                checks["llm"] = {
                    "ok": True,
                    "model": model_name,
                    "detail": detail,
                    "latencyMs": llm_ms,
                }
            except SiliconFlowError as exc:
                llm_ms = round((time.monotonic() - t_llm) * 1000)
                detail = _sf_error_detail(exc)
                checks["llm"] = {
                    "ok": False,
                    "kind": exc.kind,
                    "model": deps.settings.siliconflow_model,
                    "detail": detail,
                    "latencyMs": llm_ms,
                }
            deps.record_diagnostic("llm", checks["llm"]["ok"], checks["llm"]["detail"], checks["llm"]["latencyMs"])
        else:
            checks["llm"] = {
                "ok": False,
                "skipped": True,
                "detail": "未配置服务端大模型 Key（SILICONFLOW_API_KEY），当前回退本地规则引擎",
            }
            deps.record_diagnostic("llm", False, checks["llm"]["detail"])

        # 2) 知乎开放平台探测
        if deps.zhihu.enabled:
            t_zh = time.monotonic()
            try:
                quota = await deps.zhihu.import_quota()
                zh_ms = round((time.monotonic() - t_zh) * 1000)
                detail = f"知乎开放平台连通正常（已获取 {len(quota)} 项接口配额，耗时 {zh_ms} ms）"
                checks["zhihu"] = {
                    "ok": True,
                    "quota": quota,
                    "detail": detail,
                    "latencyMs": zh_ms,
                }
            except ZhihuError as exc:
                zh_ms = round((time.monotonic() - t_zh) * 1000)
                detail = _zhihu_error_detail(exc)
                checks["zhihu"] = {
                    "ok": False,
                    "kind": exc.kind,
                    "detail": detail,
                    "latencyMs": zh_ms,
                }
            deps.record_diagnostic("zhihu", checks["zhihu"]["ok"], checks["zhihu"]["detail"], checks["zhihu"]["latencyMs"])
        else:
            checks["zhihu"] = {
                "ok": True,
                "skipped": True,
                "detail": "知乎实时检索未启用，系统内置知乎样本与离线引擎可用",
            }
            deps.record_diagnostic("zhihu", True, checks["zhihu"]["detail"])

        # 3) 图像引擎状态检查
        sf_base = (deps.settings.siliconflow_base_url or "").lower()
        is_deepseek = "deepseek.com" in sf_base
        if deps.ark.enabled:
            detail = f"火山引擎方舟 Seedream 已配置（{deps.ark.model}），支持 AI 商业海报与剧照生成"
            if is_deepseek:
                detail += "；当前文本接口为 deepseek.com（不支持文生图），海报将优先走方舟或本地高精引擎"
            checks["image"] = {
                "ok": True,
                "provider": "ark",
                "model": deps.ark.model,
                "detail": detail,
                "latencyMs": 0,
            }
        elif deps.siliconflow.enabled and not is_deepseek:
            checks["image"] = {
                "ok": True,
                "provider": "siliconflow",
                "model": deps.settings.siliconflow_image_model,
                "detail": f"SiliconFlow 文生图已配置（{deps.settings.siliconflow_image_model}）；未配置方舟 Seedream，商业海报走本地高精引擎",
                "latencyMs": 0,
            }
        elif is_deepseek:
            checks["image"] = {
                "ok": True,
                "skipped": True,
                "provider": "local",
                "detail": "当前接口为 deepseek.com，不支持文生图；商业海报自动走本地高精引擎",
                "latencyMs": 0,
            }
        else:
            checks["image"] = {
                "ok": True,
                "skipped": True,
                "provider": "local",
                "detail": "未配置外部生图服务（ARK_API_KEY / SiliconFlow），海报将使用本地高精引擎",
                "latencyMs": 0,
            }
        deps.record_diagnostic("image", checks["image"]["ok"], checks["image"]["detail"], checks["image"].get("latencyMs"))

        active_failures = [
            name
            for name, item in checks.items()
            if not item.get("ok") and not item.get("skipped")
        ]
        overall_ok = len(active_failures) == 0
        if overall_ok:
            if checks["llm"].get("ok"):
                summary = "在线模式检测通过：本地服务与外部大模型连通正常。"
            else:
                summary = "在线模式基础检测通过：本地服务正常（未配置外部大模型 Key，将使用本地引擎）。"
        else:
            summary = f"在线模式检测发现异常（{', '.join(active_failures)}），请检查凭据或切换为离线模式。"

        return {
            "ok": overall_ok,
            "mode": "online",
            "summary": summary,
            "checks": checks,
        }
