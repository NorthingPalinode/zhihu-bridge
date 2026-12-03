"""OpenAI 兼容的异步 JSON 文本适配器。"""
from __future__ import annotations

import json
import re
from typing import Any

import httpx

from ..config import Settings


class LLMError(Exception):
    def __init__(self, kind: str, message: str, *, retry_after: int = 0):
        super().__init__(message)
        self.kind = kind
        self.retry_after = retry_after


class OpenAICompatibleLLM:
    name = "openai_compatible"
    provenance = "real_run"

    def __init__(self, settings: Settings, transport: httpx.AsyncBaseTransport | None = None):
        if not (settings.llm_base_url and settings.llm_api_key and settings.llm_main_model):
            raise LLMError("unavailable", "缺少 LLM_BASE_URL / LLM_API_KEY / LLM_MAIN_MODEL")
        self.main = settings.llm_main_model
        self.light = settings.llm_light_model or self.main
        self.model_version = f"{self.main}|{self.light}"
        self._client = httpx.AsyncClient(
            base_url=settings.llm_base_url.rstrip("/"),
            timeout=settings.llm_timeout_s,
            transport=transport,
            headers={"Authorization": f"Bearer {settings.llm_api_key}"},
        )

    async def close(self) -> None:
        await self._client.aclose()

    def _body(self, model: str, system: str, user: str, max_tokens: int) -> dict:
        return {
            "model": model,
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
            "response_format": {"type": "json_object"},
            "max_tokens": max_tokens,
            "temperature": 0.2,
        }

    def _decode_content(self, content: str) -> dict[str, Any]:
        text = content.strip()
        try:
            obj = json.loads(text)
        except json.JSONDecodeError:
            pass
        else:
            if isinstance(obj, dict):
                return obj
            raise ValueError("expected a JSON object")
        blocks = re.findall(r"```(?:json)?\s*([\s\S]*?)\s*```", text, flags=re.IGNORECASE)
        parsed = []
        for block in blocks:
            try:
                obj = json.loads(block.strip())
            except json.JSONDecodeError:
                continue
            if isinstance(obj, dict):
                parsed.append(obj)
        if len(parsed) == 1:
            return parsed[0]
        start = text.find("{")
        if start >= 0:
            decoder = json.JSONDecoder()
            obj, end = decoder.raw_decode(text, start)
            if isinstance(obj, dict) and "{" not in text[end:]:
                return obj
        raise json.JSONDecodeError("Unable to decode JSON object", text, 0)

    async def task_json(self, system: str, user: str, max_tokens: int = 1800) -> dict[str, Any]:
        try:
            resp = await self._client.post("chat/completions", json=self._body(self.main, system, user, max_tokens))
        except httpx.TimeoutException as exc:
            raise LLMError("timeout", "模型请求超时") from exc
        except httpx.HTTPError as exc:
            raise LLMError("upstream", f"模型请求失败：{exc.__class__.__name__}") from exc
        if resp.status_code == 429:
            retry = resp.headers.get("Retry-After", "")
            raise LLMError("rate_limit", "模型限流（429）", retry_after=int(retry) if retry.isdigit() else 0)
        if resp.status_code in (401, 403):
            raise LLMError("auth", f"模型鉴权失败（HTTP {resp.status_code}）")
        if not resp.is_success:
            raise LLMError("upstream", f"模型返回 HTTP {resp.status_code}")
        finish_reason = None
        try:
            choice = resp.json()["choices"][0]
            finish_reason = choice.get("finish_reason")
            content = choice.get("message", {}).get("content")
            if not isinstance(content, str) or not content.strip():
                if finish_reason == "length":
                    raise LLMError("bad_output", "模型输出因达到 max_tokens 上限被截断，内容为空")
                raise LLMError("bad_output", "模型返回空内容")
            return self._decode_content(content)
        except LLMError:
            raise
        except (AttributeError, IndexError, KeyError, TypeError, ValueError) as exc:
            if finish_reason == "length":
                raise LLMError("bad_output", "模型输出因达到 max_tokens 上限被截断，JSON 不完整") from exc
            raise LLMError("bad_output", f"模型输出不是合法 JSON（{exc.__class__.__name__}）") from exc
