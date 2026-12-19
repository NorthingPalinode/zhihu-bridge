"""火山引擎方舟（Ark）Seedream 图像生成适配器：商业海报主视觉。

只负责调用 `POST /images/generations` 并返回图片字节；提示词由 workbench/poster_ai.py 组装。
"""
from __future__ import annotations

import base64
import binascii
from typing import Any, Callable, Optional

import httpx

from ..config import Settings


class ArkError(Exception):
    def __init__(self, kind: str, detail: str, status: int = 502):
        super().__init__(detail)
        self.kind = kind
        self.detail = detail
        self.status = status


# 方舟内容审核类错误码（输入或输出图片 / 文本被判定为敏感）
_MODERATION_HINT = ("Sensitive", "Moderation", "Risk")


class ArkImageClient:
    def __init__(
        self,
        settings: Settings,
        *,
        transport: Optional[httpx.BaseTransport] = None,
        api_key: Optional[str] = None,
        offline_check: Optional[Callable[[], bool]] = None,
    ):
        self.s = settings
        self._transport = transport
        self._api_key = (api_key if api_key is not None else settings.ark_api_key).strip()
        self._offline_check = offline_check
        self._client = httpx.AsyncClient(base_url=settings.ark_base_url, timeout=settings.ark_timeout_s, transport=transport)

    def _is_offline(self) -> bool:
        return bool(self._offline_check and self._offline_check())

    @property
    def configured(self) -> bool:
        return bool(self._api_key)

    @property
    def enabled(self) -> bool:
        return bool(self._api_key) and not self._is_offline()

    @property
    def model(self) -> str:
        return self.s.ark_image_model

    async def close(self) -> None:
        await self._client.aclose()

    def _raise_for(self, resp: httpx.Response) -> None:
        code, message = "", ""
        try:
            err = resp.json().get("error") or {}
            code, message = str(err.get("code") or ""), str(err.get("message") or "")[:200]
        except Exception:
            message = resp.text[:200]
        if resp.status_code in (401, 403):
            raise ArkError("auth", "火山引擎 API Key 无效或没有该模型的调用权限", resp.status_code)
        if resp.status_code == 429:
            raise ArkError("rate_limit", "火山引擎触发了频率或额度限制，请稍后再试", 429)
        if any(hint in code for hint in _MODERATION_HINT):
            raise ArkError("moderation", "画面或文字触发了火山引擎内容审核，请调整模板或补充说明后重试", 422)
        if resp.status_code == 404 or "ModelNotOpen" in code or "NotFound" in code:
            raise ArkError("model", f"模型 {self.model} 未开通或不存在，请在方舟控制台开通后重试", 404)
        raise ArkError("upstream", message or f"火山引擎返回 HTTP {resp.status_code}", 502)

    async def generate(
        self,
        prompt: str,
        *,
        images: Optional[list[str]] = None,
        size: str = "2K",
        output_format: str = "jpeg",
    ) -> tuple[bytes, dict[str, Any]]:
        """生成单张图片，返回 (图片字节, {size, model, usage})。images 为 data URL 或公网 URL。"""
        if self._is_offline():
            raise ArkError("disabled", "当前处于离线模式，已拦截外部生图请求", 503)
        if not self._api_key:
            raise ArkError("disabled", "尚未配置火山引擎 API Key（ARK_API_KEY）", 503)
        payload: dict[str, Any] = {
            "model": self.model,
            "prompt": prompt,
            "size": size,
            "response_format": "b64_json",
            "output_format": output_format,
            "watermark": self.s.ark_watermark,
        }
        if images:
            payload["image"] = images[0] if len(images) == 1 else images
        try:
            resp = await self._client.post(
                "/images/generations",
                json=payload,
                headers={"Authorization": f"Bearer {self._api_key}", "Content-Type": "application/json"},
            )
        except httpx.TimeoutException as exc:
            raise ArkError("timeout", "火山引擎生成超时，请稍后重试", 504) from exc
        except httpx.HTTPError as exc:
            raise ArkError("upstream", f"无法连接火山引擎：{type(exc).__name__}", 502) from exc
        if resp.status_code != 200:
            self._raise_for(resp)
        body = resp.json()
        items = body.get("data") or []
        if not items:
            raise ArkError("bad_output", "火山引擎没有返回图片", 502)
        item = items[0]
        if item.get("error"):
            err = item["error"]
            code = str(err.get("code") or "")
            if any(hint in code for hint in _MODERATION_HINT):
                raise ArkError("moderation", "生成结果触发了火山引擎内容审核，请调整模板或补充说明后重试", 422)
            raise ArkError("bad_output", str(err.get("message") or "图片生成失败")[:200], 502)
        try:
            raw = base64.b64decode(item.get("b64_json") or "", validate=True)
        except (ValueError, binascii.Error) as exc:
            raise ArkError("bad_output", "火山引擎返回的图片数据无效", 502) from exc
        if not raw:
            raise ArkError("bad_output", "火山引擎返回了空图片", 502)
        return raw, {"size": item.get("size", ""), "model": body.get("model", self.model), "usage": body.get("usage") or {}}
