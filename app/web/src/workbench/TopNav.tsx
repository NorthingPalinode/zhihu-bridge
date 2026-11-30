import { useEffect, useState } from "react";
import { Icon, Logo } from "./icons";

const THEME_KEY = "zb-wb-theme";
type ThemeMode = "light" | "dark";

function readInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // ignore storage access errors
  }
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/** Tars.pro 风格极简顶栏：居中悬浮胶囊导航 + 极简知乎白默认主题 + 暗色切换 + 高对比主按钮 */
export function TopNav({ onHome, onNew, onRecent, onDemo, current }: {
  onHome: () => void; onNew: () => void; onRecent: () => void; onDemo: () => void; current?: "home" | "project";
}) {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <header className="nav">
      <div className="nav-inner">
        <Logo onClick={onHome} />

        <nav className="nav-links" aria-label="主导航">
          <button
            type="button"
            className="nav-link"
            aria-current={current === "home" ? "page" : undefined}
            onClick={onHome}
          >
            <span>产品概览</span>
          </button>
          <button type="button" className="nav-link" onClick={onRecent}>
            <span>最近项目</span>
          </button>
          <button
            type="button"
            className="nav-link"
            aria-current={current === "project" ? "page" : undefined}
            onClick={onDemo}
          >
            <span>Demo</span>
          </button>
        </nav>

        <div className="nav-right">
          <button
            type="button"
            className="theme-btn"
            onClick={toggleTheme}
            title={theme === "light" ? "切换至深色模式" : "切换至浅色模式"}
            aria-label={theme === "light" ? "切换至深色模式" : "切换至浅色模式"}
          >
            <Icon name={theme === "light" ? "moon" : "sun"} small />
          </button>
          <button type="button" className="btn btn-ink btn-sm" onClick={onNew}>
            <span>新建项目</span>
            <Icon name="right" small />
          </button>
        </div>
      </div>
    </header>
  );
}
