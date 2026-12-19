"""默认 AI 引擎统一异步双模态适配器：DeepSeek 文本推理 + Kolors/Z-Image 文生图。"""
from __future__ import annotations

import hashlib
import json
import re
from typing import Any, Callable, Optional
from urllib.parse import urlsplit

import httpx

from ..config import Settings
from ..core.store import Store

DEFAULT_TEXT_MODEL = "deepseek-ai/DeepSeek-V3"
DEFAULT_IMAGE_MODEL = "Kwai-Kolors/Kolors"
SUPPORTED_IMAGE_MODELS = (
    ("Kwai-Kolors/Kolors", "Kolors 快手可图（快速 · 棚拍质感）"),
    ("Tongyi-MAI/Z-Image-Turbo", "Z-Image-Turbo 通义极速（高精度细节）"),
    ("Qwen/Qwen-Image", "Qwen-Image 通义千问图像"),
)


class SiliconFlowError(Exception):
    def __init__(self, kind: str, message: str = "", status: int = 0):
        super().__init__(message or kind)
        self.kind = kind
        self.status = status


def _extract_json(text: str) -> dict[str, Any]:
    raw = (text or "").strip()
    if not raw:
        raise SiliconFlowError("bad_output", "模型返回内容为空")
    # 剥离 Markdown 代码围栏
    fenced = re.search(r"```(?:json)?\s*([\s\S]*?)```", raw, re.IGNORECASE)
    if fenced:
        raw = fenced.group(1).strip()
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, dict):
            return parsed
    except json.JSONDecodeError:
        pass
    # 从混排文本中截取最外层 JSON 对象
    start = raw.find("{")
    end = raw.rfind("}")
    if start >= 0 and end > start:
        try:
            parsed = json.loads(raw[start : end + 1])
            if isinstance(parsed, dict):
                return parsed
        except json.JSONDecodeError:
            pass
    raise SiliconFlowError("bad_output", "模型未返回有效的 JSON 结构")


def _safe_https_image_url(url: str) -> bool:
    try:
        parsed = urlsplit(url)
    except ValueError:
        return False
    host = (parsed.hostname or "").lower()
    if parsed.scheme != "https" or not host:
        return False
    if host in ("localhost", "127.0.0.1", "0.0.0.0", "::1") or host.startswith("10.") or host.startswith("192.168."):
        return False
    return True


class SiliconFlowClient:
    def __init__(
        self,
        settings: Settings,
        store: Store,
        *,
        transport: Optional[httpx.BaseTransport] = None,
        api_key: Optional[str] = None,
        offline_check: Optional[Callable[[], bool]] = None,
    ):
        self.s = settings
        self.store = store
        self._transport = transport
        self._api_key = (api_key if api_key is not None else settings.siliconflow_api_key).strip()
        self._offline_check = offline_check
        self._client = httpx.AsyncClient(
            base_url=settings.siliconflow_base_url,
            timeout=settings.llm_timeout_s,
            transport=transport,
        )

    def _is_offline(self) -> bool:
        return bool(self._offline_check and self._offline_check())

    @property
    def configured(self) -> bool:
        return bool(self._api_key)

    @property
    def enabled(self) -> bool:
        return bool(self._api_key) and not self._is_offline()

    def with_key(self, api_key: str) -> "SiliconFlowClient":
        clean = (api_key or "").strip()
        if not clean or clean == self._api_key:
            return self
        return SiliconFlowClient(
            self.s,
            self.store,
            transport=self._transport,
            api_key=clean,
            offline_check=self._offline_check,
        )

    async def close(self) -> None:
        await self._client.aclose()

    def _headers(self) -> dict[str, str]:
        if self._is_offline():
            raise SiliconFlowError("disabled", "当前处于离线模式，已拦截外部 AI 引擎请求")
        if not self._api_key:
            raise SiliconFlowError("disabled", "未配置 AI 引擎 API Key（SILICONFLOW_API_KEY）")
        return {
            "Authorization": f"Bearer {self._api_key}",
            "Content-Type": "application/json",
        }

    def _handle_http_error(self, resp: httpx.Response) -> None:
        if resp.status_code == 200:
            return
        detail = ""
        try:
            body = resp.json()
            detail = str(body.get("message") or body.get("error", {}).get("message") or "")[:160]
        except Exception:
            detail = resp.text[:160]
        if resp.status_code in (401, 403):
            raise SiliconFlowError("auth", detail or "AI 引擎 API Key 无效或无权限", resp.status_code)
        if resp.status_code == 429:
            raise SiliconFlowError("rate_limit", detail or "AI 引擎触发频率或额度限制", resp.status_code)
        raise SiliconFlowError("upstream", detail or f"AI 引擎服务返回 HTTP {resp.status_code}", resp.status_code)

    async def test_connection(self, *, text_model: Optional[str] = None, image_model: Optional[str] = None) -> dict:
        headers = self._headers()
        try:
            resp = await self._client.get(
                "/models", params={"type": "text", "sub_type": "chat"}, headers=headers, timeout=12.0
            )
        except httpx.TimeoutException as exc:
            raise SiliconFlowError("timeout", "连接AI 引擎超时") from exc
        except httpx.HTTPError as exc:
            raise SiliconFlowError("upstream", f"无法连接AI 引擎：{exc}") from exc
        self._handle_http_error(resp)
        models = [m.get("id", "") for m in resp.json().get("data", []) if isinstance(m, dict)]
        target_text = (text_model or self.s.siliconflow_model or DEFAULT_TEXT_MODEL).strip()
        target_img = (image_model or self.s.siliconflow_image_model or DEFAULT_IMAGE_MODEL).strip()
        return {
            "ok": True,
            "provider": "siliconflow",
            "textModel": target_text,
            "imageModel": target_img,
            "availableTextCount": len(models),
            "textModelListed": target_text in models if models else True,
        }

    async def chat_text(
        self,
        system_prompt: str,
        user_prompt: str,
        *,
        model: Optional[str] = None,
        max_tokens: int = 800,
        temperature: float = 0.3,
        json_mode: bool = False,
        cache_namespace: Optional[str] = None,
        use_cache: bool = True,
    ) -> tuple[str, str]:
        """返回正文和来源。文本代理保留截断标记，不缓存不完整的正文。"""
        if self._is_offline():
            raise SiliconFlowError("disabled", "当前处于离线模式，已拦截外部 AI 引擎请求")
        target_model = (model or self.s.siliconflow_model or DEFAULT_TEXT_MODEL).strip()
        cache_key = None
        if use_cache and cache_namespace:
            digest = hashlib.sha256(
                f"{target_model}|{json_mode}|{system_prompt}|{user_prompt}".encode("utf-8")
            ).hexdigest()
            cache_key = f"{cache_namespace}:{digest}"
            cached = self.store.ai_cache_get("sf_chat", cache_key)
            if cached and isinstance(cached.get("content"), str):
                return cached["content"], "cache"

        payload: dict[str, Any] = {
            "model": target_model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": temperature,
            "max_tokens": max_tokens,
            "stream": False,
            "enable_thinking": False,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}

        try:
            resp = await self._client.post("/chat/completions", headers=self._headers(), json=payload)
        except httpx.TimeoutException as exc:
            raise SiliconFlowError("timeout", "AI 引擎文本推理超时，请稍后重试") from exc
        except httpx.HTTPError as exc:
            raise SiliconFlowError("upstream", f"AI 引擎请求失败：{exc}") from exc
        self._handle_http_error(resp)
        data = resp.json()
        choices = data.get("choices") or []
        content = str((choices[0].get("message") or {}).get("content") or "").strip() if choices else ""
        if not content:
            raise SiliconFlowError("bad_output", "AI 引擎返回内容为空")
        if choices[0].get("finish_reason") in ("length", "max_tokens"):
            if cache_key:
                raise SiliconFlowError("bad_output", "模型输出达到长度上限，未缓存本次结果")
            return content, "truncated"
        if cache_key:
            self.store.ai_cache_put("sf_chat", cache_key, {"content": content, "model": target_model})
        return content, "live"

    async def chat_json(
        self,
        system_prompt: str,
        user_prompt: str,
        *,
        model: Optional[str] = None,
        max_tokens: int = 1024,
        temperature: float = 0.25,
        cache_namespace: Optional[str] = None,
    ) -> tuple[dict[str, Any], str]:
        content, mode = await self.chat_text(
            system_prompt,
            user_prompt,
            model=model,
            max_tokens=max_tokens,
            temperature=temperature,
            json_mode=True,
            cache_namespace=cache_namespace,
        )
        if mode == "truncated":
            raise SiliconFlowError("bad_output", "结构化结果被截断，请缩短输入后重试")
        return _extract_json(content), mode

    async def generate_image_bytes(
        self,
        prompt: str,
        *,
        model: Optional[str] = None,
        image_size: str = "1024x1024",
        negative_prompt: str = "text, watermark, logo, words, cluttered background, table, hands, low quality, blurry, shadows on floor",
    ) -> tuple[bytes, str]:
        """调用AI 引擎文生图并下载原始 PNG/JPEG 字节。返回 (raw_bytes, model_used)。"""
        if self._is_offline():
            raise SiliconFlowError("disabled", "当前处于离线模式，已拦截外部 AI 生图请求")
        target_model = (model or self.s.siliconflow_image_model or DEFAULT_IMAGE_MODEL).strip()
        steps = 8 if "turbo" in target_model.lower() else 20
        body: dict[str, Any] = {
            "model": target_model,
            "prompt": prompt,
            "image_size": image_size,
            "num_inference_steps": steps,
        }
        if "kolors" in target_model.lower():
            body["negative_prompt"] = negative_prompt

        try:
            resp = await self._client.post("/images/generations", headers=self._headers(), json=body, timeout=60.0)
        except httpx.TimeoutException as exc:
            raise SiliconFlowError("timeout", "AI 引擎生图超时，请稍后重试") from exc
        except httpx.HTTPError as exc:
            raise SiliconFlowError("upstream", f"AI 引擎生图请求失败：{exc}") from exc
        self._handle_http_error(resp)
        data = resp.json()

        images = data.get("images") or data.get("data") or []
        if not images or not isinstance(images[0], dict):
            raise SiliconFlowError("bad_output", "生图接口未返回图像地址")
        url = str(images[0].get("url") or "").strip()
        if not _safe_https_image_url(url):
            raise SiliconFlowError("bad_output", "生图返回地址无效")

        # 下载临时图像字节（独立客户端不带 Authorization 头给 S3 预签名地址）
        async with httpx.AsyncClient(timeout=30.0, transport=self._transport) as dl:
            try:
                img_resp = await dl.get(url)
            except httpx.HTTPError as exc:
                raise SiliconFlowError("upstream", f"下载生成的产品图失败：{exc}") from exc
        if img_resp.status_code != 200 or not img_resp.content:
            raise SiliconFlowError("upstream", f"下载生成的产品图失败（HTTP {img_resp.status_code}）")
        return img_resp.content, target_model
