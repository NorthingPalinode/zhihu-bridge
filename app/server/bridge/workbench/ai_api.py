"""V2.0 项目持久化、AI 双模态（文本推理 + 产品主视觉生图）与自动抠图 API。"""
from __future__ import annotations

import base64
import binascii
import hashlib
import re
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from ..adapters.siliconflow import (
    DEFAULT_IMAGE_MODEL,
    DEFAULT_TEXT_MODEL,
    SUPPORTED_IMAGE_MODELS,
    SiliconFlowClient,
    SiliconFlowError,
)
from ..adapters.zhihu import ZhihuError
from ..api.public_guard import visitor_id
from .image_cutout import remove_studio_background

SAFE_ID_RE = re.compile(r"^[A-Za-z0-9._-]{1,80}$")
DATA_URL_RE = re.compile(r"^data:image/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)$", re.IGNORECASE)
MAX_CUTOUT_BYTES = 8 * 1024 * 1024


class ProjectUpsertBody(BaseModel):
    project: dict[str, Any]


class ConfigTestBody(BaseModel):
    apiKey: str = Field(default="", max_length=512)
    textModel: str = Field(default="", max_length=160)
    imageModel: str = Field(default="", max_length=160)
    zhihuSecret: str = Field(default="", max_length=512)


class AiChatBody(BaseModel):
    systemPrompt: str = Field(default="", max_length=6000)
    userPrompt: str = Field(min_length=1, max_length=12000)
    model: str = Field(default="", max_length=160)
    maxTokens: int = Field(default=600, ge=32, le=4096)
    temperature: float = Field(default=0.3, ge=0.0, le=1.5)
    jsonMode: bool = False
    apiKey: str = Field(default="", max_length=512)


class GenerateHeroBody(BaseModel):
    projectId: str = Field(min_length=1, max_length=80)
    productName: str = Field(min_length=1, max_length=200)
    facts: list[str] = Field(default_factory=list, max_length=16)
    customPrompt: str = Field(default="", max_length=500)
    imageModel: str = Field(default="", max_length=160)
    apiKey: str = Field(default="", max_length=512)
    forceRefresh: bool = False


class CutoutImageBody(BaseModel):
    imageDataUrl: str = Field(min_length=32, max_length=12_000_000)


def _sf_error_response(exc: SiliconFlowError) -> JSONResponse:
    status_map = {"disabled": 503, "auth": 401, "rate_limit": 429, "timeout": 504, "bad_output": 502}
    return JSONResponse(
        status_code=status_map.get(exc.kind, 502),
        content={"ok": False, "kind": exc.kind, "detail": str(exc)},
    )


def _fallback_hero_prompt(product_name: str, facts: list[str], custom_prompt: str) -> str:
    joined = f"{product_name} {' '.join(facts)} {custom_prompt}".lower()
    if any(k in joined for k in ("ring", "戒指", "titanium", "钛")):
        subject = "sleek brushed aerospace-grade titanium smart ring with subtle glowing teal PPG optical sensors and gold charging contacts inside the inner band"
    elif any(k in joined for k in ("serum", "精华", "drop", "护肤", "美妆", "bottle")):
        subject = "luxury frosted amber glass skincare dropper serum bottle with brushed gold collar and crisp translucent liquid glow"
    elif any(k in joined for k in ("coffee", "espresso", "咖啡", "brew")):
        subject = "modern matte stainless steel precision espresso machine with walnut portafilter handle and brushed chrome pressure gauge"
    elif any(k in joined for k in ("earbud", "headphone", "耳机", "audio", "anc")):
        subject = "sleek matte obsidian wireless open-ear headphones with anodized titanium accents and fine acoustic mesh"
    else:
        subject = f"flagship industrial-design consumer hardware product inspired by {product_name}"
    extra = f", {custom_prompt.strip()}" if custom_prompt.strip() else ""
    return (
        f"Commercial industrial-design studio product photography of a {subject}{extra}, "
        "floating at a dramatic three-quarter hero angle, crisp studio rim lighting, subtle metallic reflections, "
        "centered with generous white margin, completely isolated on a pure solid #FFFFFF studio white background, "
        "no pedestal, no floor shadow, no text, no watermark, ultra sharp 8k product render."
    )


async def _build_hero_prompt(sf: SiliconFlowClient, body: GenerateHeroBody) -> str:
    base_fallback = _fallback_hero_prompt(body.productName, body.facts, body.customPrompt)
    if not sf.enabled:
        return base_fallback
    sys_prompt = (
        "You are an industrial design photography art director. Convert the Chinese/English product summary into ONE "
        "concise English studio product photography prompt (max 85 words) for an isolated hero cutout render. "
        "CRITICAL RULES:\n"
        "1. Always specify: 'floating at a three-quarter hero angle, centered with generous margin, isolated on a pure solid #FFFFFF white studio background, no pedestal, no floor shadow, no text, no logos, no hands'.\n"
        "2. Translate verified physical materials/colors/hardware cues faithfully (do not invent medical symbols or fake certification badges).\n"
        "3. Reply strictly as JSON: {\"prompt\": \"...\"}"
    )
    user_prompt = (
        f"Product: {body.productName}\n"
        f"Verified Specs/Materials: {'; '.join(body.facts[:8]) or 'None'}\n"
        f"User Visual Direction: {body.customPrompt or 'Flagship industrial tech studio aesthetic'}"
    )
    try:
        data, _ = await sf.chat_json(sys_prompt, user_prompt, max_tokens=220, temperature=0.35, cache_namespace="hero_prompt")
        prompt = str(data.get("prompt") or "").strip()
        if len(prompt) >= 24:
            if "#FFFFFF" not in prompt and "white background" not in prompt.lower():
                prompt += ", isolated on pure solid #FFFFFF white studio background, no text, no floor shadow"
            return prompt
    except SiliconFlowError:
        pass
    return base_fallback


def register_ai_api(app: FastAPI) -> None:
    deps = app.state.deps

    # ---------------- SQLite 项目持久化 ----------------
    public = deps.settings.public_mode

    def storage_key(request: Request, project_id: str) -> str:
        """公网模式下项目按访客隔离：每个浏览器只读写自己的项目，示例项目对每位访客都是初始状态。"""
        if not public:
            return project_id
        visitor = visitor_id(request)
        if visitor is None:
            raise HTTPException(400, "缺少访客标识，请刷新页面后再试")
        return f"{visitor}~{project_id}"

    @app.get("/api/projects")
    def list_projects(request: Request) -> dict:
        if not public:
            return {"ok": True, "projects": deps.store.list_projects()}
        visitor = visitor_id(request)
        if visitor is None:
            return {"ok": True, "projects": []}
        prefix = f"{visitor}~"
        return {"ok": True, "projects": [p for key, p in deps.store.list_projects_with_keys() if key.startswith(prefix)]}

    @app.put("/api/projects/{project_id}")
    def upsert_project(project_id: str, body: ProjectUpsertBody, request: Request) -> dict:
        if not SAFE_ID_RE.match(project_id):
            raise HTTPException(422, "项目 ID 格式无效")
        key = storage_key(request, project_id)
        if public and deps.store.get_project(key) is None:
            visitor = key.split("~", 1)[0]
            owned = sum(1 for k, _ in deps.store.list_projects_with_keys() if k.startswith(f"{visitor}~"))
            if owned >= deps.settings.public_max_projects:
                raise HTTPException(429, f"演示环境每位访客最多保存 {deps.settings.public_max_projects} 个项目，请先删除不用的项目")
        proj = dict(body.project)
        proj["id"] = project_id
        scenario = str(proj.get("scenario") or "product")
        name = str(proj.get("name") or project_id)[:200]
        market = str(proj.get("market") or "US")
        deps.store.upsert_project(key, scenario, name, market, proj)
        return {"ok": True, "id": project_id}

    @app.delete("/api/projects/{project_id}")
    def delete_project(project_id: str, request: Request) -> dict:
        if not SAFE_ID_RE.match(project_id):
            raise HTTPException(422, "项目 ID 格式无效")
        deleted = deps.store.delete_project(storage_key(request, project_id))
        return {"ok": True, "deleted": deleted, "id": project_id}

    # ---------------- AI 引擎 + 知乎连通性检测 ----------------
    @app.post("/api/ai/config/test")
    async def test_ai_config(body: ConfigTestBody):
        if deps.is_offline():
            return {
                "ok": True,
                "mode": "offline",
                "siliconflow": {"ok": True, "skipped": True, "detail": "离线模式已拦截"},
                "zhihu": {"ok": True, "skipped": True, "detail": "离线模式已拦截"},
                "supportedImageModels": [{"id": mid, "label": label} for mid, label in SUPPORTED_IMAGE_MODELS],
            }
        sf_client = deps.siliconflow.with_key(body.apiKey) if body.apiKey.strip() else deps.siliconflow
        sf_result: dict[str, Any]
        if sf_client.enabled:
            try:
                sf_result = await sf_client.test_connection(
                    text_model=body.textModel or None,
                    image_model=body.imageModel or None,
                )
            except SiliconFlowError as exc:
                sf_result = {"ok": False, "kind": exc.kind, "detail": str(exc)}
            finally:
                if sf_client is not deps.siliconflow:
                    await sf_client.close()
        else:
            sf_result = {"ok": False, "kind": "disabled", "detail": "未配置 AI 引擎 API Key"}

        zhihu_result: dict[str, Any] = {"ok": False, "mode": "disabled", "detail": "知乎实时检索未配置"}
        secret = body.zhihuSecret.strip()
        z_client = deps.zhihu.personal(secret) if secret else deps.zhihu
        if z_client.enabled:
            try:
                quota = await z_client.import_quota() if secret else None
                zhihu_result = {"ok": True, "mode": "personal" if secret else "shared", "quota": quota}
            except ZhihuError as exc:
                zhihu_result = {"ok": False, "mode": exc.kind, "detail": str(exc)}
            finally:
                if z_client is not deps.zhihu:
                    await z_client.close()

        return {
            "ok": bool(sf_result.get("ok")),
            "siliconflow": sf_result,
            "zhihu": zhihu_result,
            "supportedImageModels": [{"id": mid, "label": label} for mid, label in SUPPORTED_IMAGE_MODELS],
        }

    # ---------------- AI 引擎文本对话代理 ----------------
    @app.post("/api/ai/chat")
    async def ai_chat(body: AiChatBody):
        if deps.is_offline():
            msg = "当前处于离线模式，已拦截外部大模型请求"
            return JSONResponse(
                status_code=200,
                content={"ok": False, "mode": "offline", "kind": "offline", "error": msg, "detail": msg},
            )
        own_key = bool(body.apiKey.strip())
        sf_client = deps.siliconflow.with_key(body.apiKey) if own_key else deps.siliconflow
        model = body.model or None
        max_tokens = body.maxTokens
        if public and not own_key:
            # 用站方 key 时只允许服务端配置的模型，并限制单次输出长度，防止被当作免费大模型中转
            allowed = {deps.settings.siliconflow_model, DEFAULT_TEXT_MODEL, deps.settings.llm_light_model} - {""}
            if model not in allowed:
                model = None
            max_tokens = min(max_tokens, deps.settings.public_chat_max_tokens)
        try:
            content, mode = await sf_client.chat_text(
                body.systemPrompt,
                body.userPrompt,
                model=model,
                max_tokens=max_tokens,
                temperature=body.temperature,
                json_mode=body.jsonMode,
            )
            return {
                "ok": True,
                "content": content,
                "model": (model or deps.settings.siliconflow_model or DEFAULT_TEXT_MODEL),
                "mode": mode,
            }
        except SiliconFlowError as exc:
            return _sf_error_response(exc)
        finally:
            if sf_client is not deps.siliconflow:
                await sf_client.close()

    # ---------------- P1: 多品类 AI 产品主视觉生成 + 自动去背 ----------------
    @app.post("/api/product/generate-hero")
    async def generate_product_hero(body: GenerateHeroBody):
        if not SAFE_ID_RE.match(body.projectId):
            raise HTTPException(422, "项目 ID 格式无效")
        if deps.is_offline():
            msg = "当前处于离线模式，已拦截AI生图请求"
            return JSONResponse(
                status_code=200,
                content={"ok": False, "mode": "offline", "kind": "offline", "error": msg, "detail": msg},
            )

        target_model = (body.imageModel or deps.settings.siliconflow_image_model or DEFAULT_IMAGE_MODEL).strip()
        cache_sig = hashlib.sha256(
            f"{body.projectId}|{body.productName}|{body.facts}|{body.customPrompt}|{target_model}".encode("utf-8")
        ).hexdigest()

        if not body.forceRefresh:
            cached = deps.store.ai_cache_get("hero_image", cache_sig)
            if cached and cached.get("filename"):
                asset_path = deps.settings.assets_dir / cached["filename"]
                if asset_path.is_file():
                    raw = asset_path.read_bytes()
                    b64 = base64.b64encode(raw).decode("ascii")
                    return {
                        "ok": True,
                        "mode": "cache",
                        "model": cached.get("model", target_model),
                        "promptUsed": cached.get("promptUsed", ""),
                        "assetUrl": f"/api/assets/{cached['filename']}",
                        "dataUrl": f"data:image/png;base64,{b64}",
                    }

        sf_client = deps.siliconflow.with_key(body.apiKey) if body.apiKey.strip() else deps.siliconflow
        if not sf_client.enabled:
            return JSONResponse(
                status_code=503,
                content={
                    "ok": False,
                    "kind": "disabled",
                    "detail": "尚未配置 AI 引擎 API Key，请在侧栏「AI 引擎配置」填入 Key 或配置环境变量 SILICONFLOW_API_KEY",
                },
            )
        if "deepseek.com" in (deps.settings.siliconflow_base_url or "").lower():
            if sf_client is not deps.siliconflow:
                await sf_client.close()
            msg = "当前文本引擎（deepseek.com）不支持文生图，请上传产品实拍图使用本地智能抠图，或配置支持文生图的 SiliconFlow / 火山引擎方舟接口"
            return JSONResponse(
                status_code=400,
                content={
                    "ok": False,
                    "kind": "unsupported_provider",
                    "error": msg,
                    "detail": msg,
                },
            )

        try:
            prompt = await _build_hero_prompt(sf_client, body)
            raw_img, model_used = await sf_client.generate_image_bytes(prompt, model=target_model)
            cutout_png = await run_in_threadpool(remove_studio_background, raw_img, max_dim=640)
        except SiliconFlowError as exc:
            return _sf_error_response(exc)
        finally:
            if sf_client is not deps.siliconflow:
                await sf_client.close()

        assets_dir: Path = deps.settings.assets_dir
        assets_dir.mkdir(parents=True, exist_ok=True)
        filename = f"{body.projectId}-hero-{cache_sig[:10]}.png"
        (assets_dir / filename).write_bytes(cutout_png)
        deps.store.ai_cache_put(
            "hero_image",
            cache_sig,
            {"filename": filename, "model": model_used, "promptUsed": prompt},
        )
        b64 = base64.b64encode(cutout_png).decode("ascii")
        return {
            "ok": True,
            "mode": "live",
            "model": model_used,
            "promptUsed": prompt,
            "assetUrl": f"/api/assets/{filename}",
            "dataUrl": f"data:image/png;base64,{b64}",
        }

    # ---------------- 上传产品图一键智能抠图 ----------------
    @app.post("/api/product/cutout-image")
    async def cutout_uploaded_image(body: CutoutImageBody):
        match = DATA_URL_RE.match(body.imageDataUrl.strip())
        if not match:
            raise HTTPException(422, "仅支持 PNG / JPG / WebP 格式的图像数据")
        try:
            raw = base64.b64decode(match.group(2), validate=True)
        except (ValueError, binascii.Error) as exc:
            raise HTTPException(422, "图像 Base64 数据无效") from exc
        if not raw or len(raw) > MAX_CUTOUT_BYTES:
            raise HTTPException(413, "单张图片需不超过 8 MiB")
        try:
            cutout_png = await run_in_threadpool(remove_studio_background, raw, max_dim=640)
        except Exception as exc:
            raise HTTPException(422, "无法解析该图片文件，请更换清晰的 PNG/JPG 图片") from exc
        return {
            "ok": True,
            "dataUrl": "data:image/png;base64," + base64.b64encode(cutout_png).decode("ascii"),
        }

    @app.get("/api/assets/{filename}")
    def get_asset(filename: str):
        media = {".png": "image/png", ".jpg": "image/jpeg"}.get(Path(filename).suffix.lower())
        if not SAFE_ID_RE.match(filename) or not media:
            raise HTTPException(404, "资源不存在")
        target = (deps.settings.assets_dir / filename).resolve()
        root = deps.settings.assets_dir.resolve()
        if root not in target.parents or not target.is_file():
            raise HTTPException(404, "资源不存在")
        return FileResponse(target, media_type=media, headers={"Cache-Control": "public, max-age=86400"})
