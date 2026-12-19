"""运行配置：全部来自环境变量（见 app/.env.example），不读取 .env 文件、不内置任何密钥。"""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

APP_ROOT = Path(__file__).resolve().parents[2]


def _bool(name: str, default: bool) -> bool:
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _int(name: str, default: int) -> int:
    raw = os.environ.get(name, "").strip()
    try:
        return int(raw) if raw else default
    except ValueError:
        return default


def _float(name: str, default: float) -> float:
    raw = os.environ.get(name, "").strip()
    try:
        return float(raw) if raw else default
    except ValueError:
        return default


def _llm_provider() -> str:
    explicit = (os.environ.get("LLM_PROVIDER") or "").strip().lower()
    if explicit:
        return explicit
    if os.environ.get("SILICONFLOW_API_KEY", "").strip():
        return "siliconflow"
    return "disabled"


def _runtime_mode_default() -> str:
    explicit = (os.environ.get("BRIDGE_RUNTIME_MODE") or "").strip().lower()
    if explicit in ("offline", "online"):
        return explicit
    return "offline"


@dataclass
class Settings:
    db_path: Path = field(default_factory=lambda: Path(os.environ.get("DB_PATH") or APP_ROOT / "var" / "bridge.sqlite3"))
    assets_dir: Path = field(default_factory=lambda: Path(os.environ.get("ASSETS_DIR") or APP_ROOT / "var" / "assets"))
    web_dist: Path = field(default_factory=lambda: Path(os.environ.get("WEB_DIST") or APP_ROOT / "web" / "dist"))

    # 运行模式默认值（优先读环境变量 BRIDGE_RUNTIME_MODE，SQLite 持久化值优先级更高）
    runtime_mode_default: str = field(default_factory=_runtime_mode_default)

    # 模型与生图配置（默认 AI 引擎，支持文本 + 文生图双模态）
    llm_provider: str = field(default_factory=_llm_provider)
    llm_base_url: str = field(default_factory=lambda: os.environ.get("LLM_BASE_URL", "").strip())
    llm_api_key: str = field(default_factory=lambda: os.environ.get("LLM_API_KEY", "").strip(), repr=False)
    siliconflow_base_url: str = field(
        default_factory=lambda: os.environ.get("SILICONFLOW_BASE_URL", "https://api.siliconflow.cn/v1").rstrip("/")
    )
    siliconflow_api_key: str = field(default_factory=lambda: os.environ.get("SILICONFLOW_API_KEY", "").strip(), repr=False)
    siliconflow_model: str = field(
        default_factory=lambda: os.environ.get("SILICONFLOW_MODEL", "").strip() or "deepseek-ai/DeepSeek-V3"
    )
    siliconflow_image_model: str = field(
        default_factory=lambda: os.environ.get("SILICONFLOW_IMAGE_MODEL", "").strip() or "Kwai-Kolors/Kolors"
    )
    llm_main_model: str = field(default_factory=lambda: os.environ.get("LLM_MAIN_MODEL", "").strip())
    llm_light_model: str = field(default_factory=lambda: os.environ.get("LLM_LIGHT_MODEL", "").strip())
    llm_timeout_s: float = field(default_factory=lambda: _float("LLM_TIMEOUT_S", 75.0))

    # 火山引擎方舟 Seedream：商业海报主视觉生成
    ark_base_url: str = field(
        default_factory=lambda: os.environ.get("ARK_BASE_URL", "https://ark.cn-beijing.volces.com/api/v3").rstrip("/")
    )
    ark_api_key: str = field(default_factory=lambda: os.environ.get("ARK_API_KEY", "").strip(), repr=False)
    ark_image_model: str = field(
        default_factory=lambda: os.environ.get("ARK_IMAGE_MODEL", "").strip() or "doubao-seedream-5-5-261028"
    )
    ark_watermark: bool = field(default_factory=lambda: _bool("ARK_WATERMARK", False))
    ark_timeout_s: float = field(default_factory=lambda: _float("ARK_TIMEOUT_S", 240.0))

    # 知乎开放平台
    zhihu_live_enabled: bool = field(default_factory=lambda: _bool("ZHIHU_LIVE_ENABLED", False))
    zhihu_access_secret: str = field(default_factory=lambda: os.environ.get("ZHIHU_ACCESS_SECRET", "").strip(), repr=False)
    zhihu_api_base: str = field(default_factory=lambda: os.environ.get("ZHIHU_API_BASE", "https://developer.zhihu.com").rstrip("/"))
    zhihu_search_path: str = field(default_factory=lambda: os.environ.get("ZHIHU_SEARCH_PATH", "/api/v1/content/zhihu_search"))
    zhihu_global_search_path: str = field(default_factory=lambda: os.environ.get("ZHIHU_GLOBAL_SEARCH_PATH", "/api/v1/content/global_search"))
    zhihu_question_rec_path: str = field(default_factory=lambda: os.environ.get("ZHIHU_QUESTION_REC_PATH", "/api/v1/user/question_recommendations"))
    zhihu_question_answers_path: str = field(default_factory=lambda: os.environ.get("ZHIHU_QUESTION_ANSWERS_PATH", "/api/v1/content/question_answers"))
    zhihu_zhida_path: str = field(default_factory=lambda: os.environ.get("ZHIHU_ZHIDA_PATH", "/v1/chat/completions"))
    zhihu_soft_timeout_s: float = field(default_factory=lambda: _float("ZHIHU_SOFT_TIMEOUT_S", 5.0))
    zhihu_zhida_timeout_s: float = field(default_factory=lambda: _float("ZHIHU_ZHIDA_TIMEOUT_S", 30.0))
    zhihu_creator_timeout_s: float = field(default_factory=lambda: _float("ZHIHU_CREATOR_TIMEOUT_S", 10.0))

    # 共享配额上限
    budget_zhihu_search_cap: int = field(default_factory=lambda: _int("BUDGET_ZHIHU_SEARCH_PUBLIC_CAP", 6))
    budget_global_search_cap: int = field(default_factory=lambda: _int("BUDGET_GLOBAL_SEARCH_PUBLIC_CAP", 6))
    budget_question_discovery_cap: int = field(default_factory=lambda: _int("BUDGET_QUESTION_DISCOVERY_PUBLIC_CAP", 6))
    budget_zhida_cap: int = field(default_factory=lambda: _int("BUDGET_ZHIDA_PUBLIC_CAP", 10))
    budget_knowledge_cap: int = field(default_factory=lambda: _int("BUDGET_KNOWLEDGE_PUBLIC_CAP", 10))

    # 公网部署防护（PUBLIC_MODE=true 时生效；本机默认关闭）
    public_mode: bool = field(default_factory=lambda: _bool("PUBLIC_MODE", False))
    trust_proxy_hops: int = field(default_factory=lambda: _int("TRUST_PROXY_HOPS", 1))
    max_body_mb: int = field(default_factory=lambda: _int("PUBLIC_MAX_BODY_MB", 16))
    public_max_projects: int = field(default_factory=lambda: _int("PUBLIC_MAX_PROJECTS_PER_VISITOR", 30))
    public_chat_max_tokens: int = field(default_factory=lambda: _int("PUBLIC_CHAT_MAX_TOKENS", 1500))
    public_rate_per_hour: dict = field(default_factory=lambda: {
        "llm": _int("PUBLIC_RATE_LLM_PER_HOUR", 60),
        "zhihu": _int("PUBLIC_RATE_ZHIHU_PER_HOUR", 30),
        "image": _int("PUBLIC_RATE_IMAGE_PER_HOUR", 6),
        "cpu": _int("PUBLIC_RATE_CPU_PER_HOUR", 40),
        "config": _int("PUBLIC_RATE_CONFIG_PER_HOUR", 10),
        "write": _int("PUBLIC_RATE_WRITE_PER_HOUR", 600),
    })
    public_daily_cap: dict = field(default_factory=lambda: {
        "llm": _int("PUBLIC_DAILY_LLM_CAP", 1500),
        "zhihu": _int("PUBLIC_DAILY_ZHIHU_CAP", 400),
        "image": _int("PUBLIC_DAILY_IMAGE_CAP", 80),
    })

    def public_view(self) -> dict:
        """可写进 /api/health 和日志的非敏感视图。"""
        key_configured = {
            "zhihu_direct": bool(self.zhihu_access_secret),
            "siliconflow": bool(self.siliconflow_api_key),
            "openai_compatible": bool(self.llm_api_key),
        }
        return {
            "llmProvider": self.llm_provider,
            "siliconflowConfigured": bool(self.siliconflow_api_key),
            "siliconflowModel": self.siliconflow_model,
            "siliconflowImageModel": self.siliconflow_image_model,
            "zhihuLive": self.zhihu_live_enabled,
            "zhihuSecretConfigured": bool(self.zhihu_access_secret),
            "llmKeyConfigured": key_configured.get(self.llm_provider, False),
        }
