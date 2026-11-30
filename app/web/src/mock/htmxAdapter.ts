import { dispatchHx } from "./router";

export interface MockAdapterHooks {
  onToast: (msg: string) => void;
  onCloseModal: () => void;
  onNavigate?: (hxUrl: string) => void;
}

/**
 * Intercepts HTMX XMLHttpRequest calls to `/hx/*` and fulfills them
 * synchronously-async via our in-memory mock router.
 * Works identically in `vite dev`, `vite preview`, and static builds.
 */
export function installHtmxMockAdapter(hooks: MockAdapterHooks): void {
  const NativeXHR = window.XMLHttpRequest;

  class MockableXHR extends NativeXHR {
    private _mockMethod = "GET";
    private _mockUrl = "";
    private _isMock = false;

    open(method: string, url: string | URL, async = true, username?: string | null, password?: string | null): void {
      const urlStr = typeof url === "string" ? url : url.toString();
      if (urlStr.startsWith("/hx/") || urlStr.includes("/hx/")) {
        this._isMock = true;
        this._mockMethod = method.toUpperCase();
        this._mockUrl = urlStr;
        return;
      }
      this._isMock = false;
      super.open(method, urlStr, async, username ?? null, password ?? null);
    }

    setRequestHeader(name: string, value: string): void {
      if (this._isMock) return;
      super.setRequestHeader(name, value);
    }

    overrideMimeType(mime: string): void {
      if (this._isMock) return;
      super.overrideMimeType(mime);
    }

    getAllResponseHeaders(): string {
      if (this._isMock) return "content-type: text/html; charset=utf-8\r\n";
      return super.getAllResponseHeaders();
    }

    getResponseHeader(name: string): string | null {
      if (this._isMock) {
        if (name.toLowerCase() === "content-type") return "text/html; charset=utf-8";
        return null;
      }
      return super.getResponseHeader(name);
    }

    send(body?: Document | XMLHttpRequestBodyInit | null): void {
      if (!this._isMock) {
        super.send(body);
        return;
      }

      const params = new URLSearchParams();
      if (typeof body === "string") {
        for (const [k, v] of new URLSearchParams(body).entries()) params.append(k, v);
      } else if (body instanceof FormData) {
        body.forEach((v, k) => {
          if (typeof v === "string") params.append(k, v);
        });
      }

      const res = dispatchHx(this._mockMethod, this._mockUrl, params);

      queueMicrotask(() => {
        Object.defineProperty(this, "readyState", { value: 4, configurable: true });
        Object.defineProperty(this, "status", { value: 200, configurable: true });
        Object.defineProperty(this, "statusText", { value: "OK", configurable: true });
        Object.defineProperty(this, "responseText", { value: res.html, configurable: true });
        Object.defineProperty(this, "response", { value: res.html, configurable: true });
        Object.defineProperty(this, "responseURL", {
          value: new URL(this._mockUrl, window.location.origin).href,
          configurable: true,
        });

        this.dispatchEvent(new Event("readystatechange"));
        this.dispatchEvent(new ProgressEvent("load"));
        this.dispatchEvent(new ProgressEvent("loadend"));

        if (res.closeModal) hooks.onCloseModal();
        if (res.toast) hooks.onToast(res.toast);
        if (this._mockMethod === "GET") hooks.onNavigate?.(this._mockUrl);
        if (res.navigateTo) hooks.onNavigate?.(res.navigateTo);
      });
    }
  }

  window.XMLHttpRequest = MockableXHR as unknown as typeof XMLHttpRequest;
}
