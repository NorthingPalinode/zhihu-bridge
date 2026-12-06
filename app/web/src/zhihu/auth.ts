import "./zhihu.css";

/**
 * 知乎 OAuth 一键登录（前端）。登录完全可选：不登录也能用全部功能。
 * 后端未配置 app_id 时 configured=false，登录入口不出现（此刻没用的不出现）。
 */

export interface ZhihuUser {
  uid: string;
  name: string;
  avatar: string;
  headline: string;
}

interface AuthState {
  configured: boolean;
  loggedIn: boolean;
  user: ZhihuUser | null;
}

let state: AuthState = { configured: false, loggedIn: false, user: null };

declare global {
  interface Window {
    zbZhihuLogin: () => void;
    zbZhihuLogout: () => void;
  }
}

export function currentZhihuUser(): ZhihuUser | null {
  return state.loggedIn ? state.user : null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Small chip for headers and the sidebar; empty when login is not available. */
export function renderZhihuAuthChip(variant: "dark" | "sidebar" | "header" = "sidebar"): string {
  if (!state.configured) return `<span data-zhihu-auth="${variant}" hidden></span>`;
  const cls = `zb-zauth zb-zauth-${variant}`;
  if (state.loggedIn && state.user) {
    const avatar = /^https:\/\//.test(state.user.avatar)
      ? `<img src="${esc(state.user.avatar)}" alt="" class="zb-zauth-avatar" referrerpolicy="no-referrer" />`
      : `<span class="zb-zauth-avatar zb-zauth-fallback">知</span>`;
    return `<span data-zhihu-auth="${variant}" class="${cls}">${avatar}<span class="zb-zauth-name">${esc(state.user.name)}</span>
      <button type="button" class="zb-zauth-out" onclick="window.zbZhihuLogout()">退出</button></span>`;
  }
  return `<button type="button" data-zhihu-auth="${variant}" class="${cls} zb-zauth-login" onclick="window.zbZhihuLogin()">
    <span class="zb-zauth-avatar zb-zauth-fallback">知</span>使用知乎账号登录</button>`;
}

function repaint(): void {
  document.querySelectorAll<HTMLElement>("[data-zhihu-auth]").forEach((el) => {
    el.outerHTML = renderZhihuAuthChip((el.dataset.zhihuAuth as "dark" | "sidebar" | "header") || "sidebar");
  });
}

export async function hydrateZhihuAuth(): Promise<void> {
  try {
    const resp = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (resp.ok) state = (await resp.json()) as AuthState;
  } catch {
    // offline preview: login stays hidden
  }
  repaint();
  const result = new URLSearchParams(location.hash.split("?")[1] ?? "").get("zhihu_login");
  if (result) {
    const msg: Record<string, string> = {
      ok: state.user ? `已用知乎账号「${state.user.name}」登录` : "知乎登录成功",
      expired: "登录已过期，请重新点一次「使用知乎账号登录」",
    };
    window.zbToast?.(msg[result] ?? "知乎登录没有完成，请稍后再试");
    history.replaceState(null, "", location.hash.split("?")[0] || "#/landing");
  }
}

export function installZhihuAuth(): void {
  window.zbZhihuLogin = () => {
    location.href = `/api/auth/zhihu/login?next=${encodeURIComponent("/" + (location.hash || "#/landing"))}`;
  };
  window.zbZhihuLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
    state = { ...state, loggedIn: false, user: null };
    repaint();
    window.zbToast?.("已退出知乎账号");
  };
  document.addEventListener("htmx:afterSettle", repaint);
  void hydrateZhihuAuth();
}
