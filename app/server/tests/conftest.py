import os
import sys
from pathlib import Path

import pytest

SERVER = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SERVER))

# 测试环境：关闭外部实时调用、清空凭据环境变量，确保测试不触发真实网络请求。
for k in ("LLM_API_KEY", "SILICONFLOW_API_KEY", "ZHIHU_ACCESS_SECRET", "LLM_BASE_URL", "ARK_API_KEY"):
    os.environ.pop(k, None)
os.environ["LLM_PROVIDER"] = "disabled"
os.environ["ZHIHU_LIVE_ENABLED"] = "false"
os.environ["BRIDGE_RUNTIME_MODE"] = "online"

from bridge.api.app import build_deps  # noqa: E402
from bridge.config import Settings  # noqa: E402


@pytest.fixture
def make_settings(tmp_path, monkeypatch):
    def _make(**env):
        monkeypatch.setenv("DB_PATH", str(tmp_path / "bridge.sqlite3"))
        monkeypatch.setenv("ASSETS_DIR", str(tmp_path / "assets"))
        monkeypatch.setenv("WEB_DIST", str(tmp_path / "no-dist"))
        for k, v in env.items():
            monkeypatch.setenv(k, str(v))
        return Settings()

    return _make


@pytest.fixture
def deps(make_settings):
    built = build_deps(make_settings())
    yield built
    built.store.close()
