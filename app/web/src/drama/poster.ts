import {
  LANG_META,
  MARKET_META,
  PLATFORM_META,
  store,
  type DramaCoverSource,
  type DramaPosterStyle,
  type ProjectData,
} from "../mock/store";
import { escapeHtml } from "../ui/html";
import { icon } from "../ui/icons";

export const DRAMA_POSTER_STYLES: { id: DramaPosterStyle; label: string; hint: string; swatch: string }[] = [
  { id: "cinematic", label: "电影质感", hint: "暗调青橙光影", swatch: "linear-gradient(135deg,#09192f,#0f4c75,#d97706)" },
  { id: "neon", label: "都市霓虹", hint: "午夜钴蓝品红", swatch: "linear-gradient(135deg,#0b1128,#1d4ed8,#db2777)" },
  { id: "gilded", label: "豪门暗金", hint: "黑金奢华悬疑", swatch: "linear-gradient(135deg,#12100e,#5c4014,#eab308)" },
  { id: "ink", label: "东方水墨", hint: "远山月影古风", swatch: "linear-gradient(135deg,#0c1724,#1e3a5f,#67e8f9)" },
];

const STYLE_PALETTES: Record<
  DramaPosterStyle,
  { bg0: string; bg1: string; bg2: string; glow: string; accent: string; sub: string; tag: string }
> = {
  cinematic: { bg0: "#06101f", bg1: "#0d2440", bg2: "#081426", glow: "#f59e0b", accent: "#60a5fa", sub: "#cbd5e1", tag: "CINEMA CUT" },
  neon: { bg0: "#080c21", bg1: "#172554", bg2: "#1e1038", glow: "#ec4899", accent: "#38bdf8", sub: "#e2e8f0", tag: "METROPOLIS" },
  gilded: { bg0: "#0e0c0a", bg1: "#291e0f", bg2: "#0c0a09", glow: "#f59e0b", accent: "#fbbf24", sub: "#f5e7c6", tag: "PRESTIGE" },
  ink: { bg0: "#07131f", bg1: "#132c44", bg2: "#0b1a29", glow: "#38bdf8", accent: "#a5f3fc", sub: "#d1e9f6", tag: "INK TALE" },
};

function escapeSvg(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Visual width unit per character so CJK, Arabic, and Latin wrap accurately without clipping. */
function charUnits(ch: string): number {
  const code = ch.codePointAt(0) ?? 0;
  if (
    (code >= 0x2e80 && code <= 0x9fff) ||
    (code >= 0xac00 && code <= 0xd7af) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xff00 && code <= 0xffef) ||
    (code >= 0x3000 && code <= 0x303f)
  ) {
    return 2.0;
  }
  if (ch === " ") return 0.55;
  if (/[A-Z0-9@#%&WMW]/.test(ch)) return 1.18;
  return 0.95;
}

function visualUnits(s: string): number {
  let total = 0;
  for (const ch of s) total += charUnits(ch);
  return total;
}

function wrapByVisualUnits(text: string, maxUnits: number, maxLines: number): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const chars = Array.from(clean);
  const lines: string[] = [];
  let idx = 0;

  while (idx < chars.length && lines.length < maxLines) {
    let units = 0;
    let end = idx;
    let lastSpace = -1;
    while (end < chars.length) {
      const u = charUnits(chars[end]);
      if (units + u > maxUnits) break;
      units += u;
      if (chars[end] === " " || chars[end] === "·" || chars[end] === "，" || chars[end] === "、") {
        lastSpace = end;
      }
      end++;
    }
    if (end === idx) end = idx + 1;

    const isLastLine = lines.length === maxLines - 1;
    if (end < chars.length && isLastLine) {
      // Reserve space for ellipsis on final line only when overflowing
      while (end > idx + 1 && visualUnits(chars.slice(idx, end).join("")) > maxUnits - 1.5) {
        end--;
      }
      lines.push(chars.slice(idx, end).join("").trimEnd() + "…");
      break;
    }

    if (end < chars.length && lastSpace > idx + 2 && lastSpace >= idx + Math.floor((end - idx) * 0.45)) {
      const includePunct = chars[lastSpace] !== " ";
      lines.push(chars.slice(idx, includePunct ? lastSpace + 1 : lastSpace).join("").trim());
      idx = lastSpace + 1;
    } else {
      lines.push(chars.slice(idx, end).join("").trim());
      idx = end;
    }
    while (idx < chars.length && chars[idx] === " ") idx++;
  }
  return lines.filter(Boolean);
}

function renderSkinDecoration(style: DramaPosterStyle, pal: (typeof STYLE_PALETTES)[DramaPosterStyle]): string {
  if (style === "neon") {
    return `
      <line x1="34" y1="74" x2="366" y2="74" stroke="${pal.accent}" stroke-opacity="0.25" stroke-width="1" />
      <rect x="44" y="100" width="6" height="118" rx="3" fill="${pal.accent}" opacity="0.28" />
      <rect x="350" y="122" width="6" height="106" rx="3" fill="${pal.glow}" opacity="0.28" />
      <circle cx="200" cy="166" r="88" fill="none" stroke="${pal.glow}" stroke-opacity="0.28" stroke-width="1.2" />
      <circle cx="200" cy="166" r="62" fill="none" stroke="${pal.accent}" stroke-opacity="0.24" stroke-dasharray="6 5" stroke-width="1" />`;
  }
  if (style === "gilded") {
    return `
      <rect x="24" y="24" width="352" height="452" rx="10" fill="none" stroke="${pal.accent}" stroke-opacity="0.28" stroke-width="1" />
      <polygon points="200,82 284,166 200,250 116,166" fill="none" stroke="${pal.accent}" stroke-opacity="0.22" stroke-width="1" />
      <circle cx="200" cy="166" r="64" fill="none" stroke="${pal.glow}" stroke-opacity="0.25" stroke-width="1" />`;
  }
  if (style === "ink") {
    return `
      <circle cx="200" cy="162" r="76" fill="${pal.accent}" fill-opacity="0.07" stroke="${pal.accent}" stroke-opacity="0.25" stroke-width="1" />
      <path d="M18,266 Q105,212 188,248 T382,232 L382,315 L18,315 Z" fill="${pal.bg1}" opacity="0.55" />
      <path d="M18,284 Q130,242 246,274 T382,258 L382,330 L18,330 Z" fill="${pal.bg0}" opacity="0.65" />`;
  }
  // cinematic
  return `
    <polygon points="150,0 250,0 350,310 50,310" fill="${pal.glow}" opacity="0.08" />
    <circle cx="200" cy="166" r="94" fill="none" stroke="${pal.accent}" stroke-opacity="0.22" stroke-width="1" />
    <circle cx="200" cy="166" r="64" fill="none" stroke="${pal.glow}" stroke-opacity="0.18" stroke-dasharray="4 6" stroke-width="1" />`;
}

export function buildDramaPosterSvg(p: ProjectData, uid = p.id): string {
  const style: DramaPosterStyle = p.dramaPosterStyle ?? "cinematic";
  const pal = STYLE_PALETTES[style] ?? STYLE_PALETTES.cinematic;
  const lang = store.getTargetLang(p);
  const langMeta = LANG_META[lang];
  const marketMeta = MARKET_META[p.market];
  const platMeta = PLATFORM_META[p.platform ?? "tiktok"];
  const cues = p.dramaCues ?? [];
  const rawHook =
    cues.find((c) => c.en && !/^(Localized English line|\(Pending|\(Pendiente|（日本語訳待ち|（بانتظار)/i.test(c.en.trim()))?.en ||
    cues[0]?.zh ||
    "";
  const cleanTitle = p.name.replace(/·\s*短剧字幕$/, "").trim();
  const titleUnits = visualUnits(cleanTitle);

  // Dynamically size and wrap title so EVERY character fits comfortably inside x=34..366 (332px width)
  const titleFontSize = titleUnits <= 18 ? 25 : titleUnits <= 34 ? 22 : 19;
  const titleLineHeight = titleFontSize + 8;
  const titleMaxUnitsPerLine = Math.floor(324 / (titleFontSize * 0.56));
  const titleLines = wrapByVisualUnits(cleanTitle, titleMaxUnitsPerLine, 3);

  const isHookRtl = /[\u0600-\u06ff]/.test(rawHook);
  const hookLines = wrapByVisualUnits(rawHook, 34, 2);

  // Bottom-up vertical layout guarantees zero overlap with footer or top emblem
  const footerY = 468;
  const hookLineHeight = 18;
  const hookStartY = hookLines.length > 0 ? footerY - 26 - (hookLines.length - 1) * hookLineHeight : footerY - 24;
  const dividerY = hookLines.length > 0 ? hookStartY - 18 : footerY - 34;
  const titleBottomY = dividerY - 16;
  const titleStartY = titleBottomY - (Math.max(1, titleLines.length) - 1) * titleLineHeight;

  const idSafe = uid.replace(/[^A-Za-z0-9_-]/g, "");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" class="w-full h-auto block" role="img" aria-label="${escapeSvg(p.name)} 封面">
    <defs>
      <linearGradient id="dbg-${idSafe}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.bg0}" />
        <stop offset="52%" stop-color="${pal.bg1}" />
        <stop offset="100%" stop-color="${pal.bg2}" />
      </linearGradient>
      <radialGradient id="dglow-${idSafe}" cx="50%" cy="30%" r="58%">
        <stop offset="0%" stop-color="${pal.glow}" stop-opacity="0.34" />
        <stop offset="55%" stop-color="${pal.accent}" stop-opacity="0.10" />
        <stop offset="100%" stop-color="${pal.bg0}" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="dvig-${idSafe}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#020617" stop-opacity="0.32" />
        <stop offset="44%" stop-color="#020617" stop-opacity="0.06" />
        <stop offset="100%" stop-color="#020617" stop-opacity="0.94" />
      </linearGradient>
      <clipPath id="dclip-${idSafe}">
        <rect x="28" y="28" width="344" height="448" />
      </clipPath>
    </defs>
    <rect width="400" height="500" fill="url(#dbg-${idSafe})" />
    <rect width="400" height="500" fill="url(#dglow-${idSafe})" />
    ${renderSkinDecoration(style, pal)}
    <rect x="18" y="18" width="364" height="464" rx="14" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1" />
    <rect width="400" height="500" fill="url(#dvig-${idSafe})" />

    <g clip-path="url(#dclip-${idSafe})">
      <!-- Top Kicker -->
      <text x="34" y="48" fill="${pal.accent}" font-size="10.5" font-family="ui-monospace, SFMono-Regular, monospace" font-weight="700" letter-spacing="1.6">${escapeSvg(pal.tag)} · ${escapeSvg(marketMeta.short)}</text>
      <text x="366" y="48" text-anchor="end" fill="#ffffff" fill-opacity="0.72" font-size="10" font-family="ui-monospace, SFMono-Regular, monospace">${escapeSvg(langMeta.short)} · ${cues.length} 条</text>

      <!-- Center Emblem Silhouette -->
      <g transform="translate(200,166)" opacity="0.9">
        <circle r="31" fill="${pal.bg0}" fill-opacity="0.65" stroke="${pal.accent}" stroke-opacity="0.52" stroke-width="1.5" />
        <polygon points="-8,-12 14,0 -8,12" fill="${pal.accent}" />
      </g>

      <!-- Title Block (auto-sized & wrapped, never clipped) -->
      <g font-family="'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif">
        ${titleLines
          .map(
            (line, idx) =>
              `<text x="34" y="${titleStartY + idx * titleLineHeight}" fill="#ffffff" font-size="${titleFontSize}" font-weight="800" letter-spacing="-0.2">${escapeSvg(line)}</text>`
          )
          .join("")}
      </g>

      <!-- Accent Divider -->
      <line x1="34" y1="${dividerY}" x2="108" y2="${dividerY}" stroke="${pal.glow}" stroke-width="2.5" stroke-linecap="round" />

      <!-- Localized Subtitle Hook -->
      ${
        hookLines.length > 0
          ? `<g font-family="Inter, 'PingFang SC', system-ui, sans-serif">
              ${hookLines
                .map(
                  (line, idx) =>
                    `<text x="${isHookRtl ? 366 : 34}" y="${hookStartY + idx * hookLineHeight}" ${isHookRtl ? 'text-anchor="end" direction="rtl"' : ""} fill="${pal.sub}" font-size="12" font-weight="500">${escapeSvg(line)}</text>`
                )
                .join("")}
            </g>`
          : ""
      }

      <!-- Footer Credits -->
      <text x="34" y="${footerY}" fill="#94a3b8" font-size="9.5" font-family="ui-monospace, SFMono-Regular, monospace" letter-spacing="1">ZHIHU BRIDGE · ${escapeSvg(platMeta.short.toUpperCase())}</text>
      <text x="366" y="${footerY}" text-anchor="end" fill="${pal.accent}" font-size="9.5" font-family="ui-monospace, SFMono-Regular, monospace">${escapeSvg(p.tone)}</text>
    </g>
  </svg>`;
}

export function getDramaActiveCover(p: ProjectData): {
  kind: DramaCoverSource;
  src?: string;
  svg?: string;
  badge: string;
} {
  const styleLabel = DRAMA_POSTER_STYLES.find((s) => s.id === (p.dramaPosterStyle ?? "cinematic"))?.label ?? "电影质感";
  if (p.dramaPosterSource === "custom" && p.dramaCustomCoverDataUrl) {
    return { kind: "custom", src: p.dramaCustomCoverDataUrl, badge: "本地封面" };
  }
  if (!p.dramaPosterSource && p.dramaCover) {
    return { kind: "custom", src: p.dramaCover, badge: "官方封面" };
  }
  return { kind: "svg", svg: buildDramaPosterSvg(p, `cover-${p.id}`), badge: styleLabel };
}

function currentHxRefreshUrl(): string {
  const hash = window.location.hash || "#/projects";
  if (hash.startsWith("#/workbench/")) {
    return `/hx/${hash.slice(2)}`;
  }
  if (hash.startsWith("#/projects")) {
    return "/hx/projects";
  }
  return "/hx/projects";
}

function refreshActiveViews(projectId: string, refreshModal = false): void {
  window.htmx?.ajax("get", currentHxRefreshUrl(), { target: "#main-view", swap: "innerHTML show:none" });
  if (refreshModal && document.getElementById("zb-drama-cover-modal")) {
    window.htmx?.ajax("get", `/hx/modal/drama-cover/${projectId}`, { target: "#modal-root", swap: "innerHTML" });
  }
}

/**
 * In-memory session cache of raw uploaded cover images (pre-crop) so users can re-adjust
 * drag position and zoom cleanly without re-selecting the file.
 */
const rawCoverCache = new Map<string, string>();

interface CoverCropState {
  projectId: string;
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  zoom: number; // 1.0 .. 3.0
  offsetX: number; // px in stage space
  offsetY: number; // px in stage space
  dragging: boolean;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
}

let activeCrop: CoverCropState | null = null;

function readFileAsImageDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("读取图片失败"));
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return reject(new Error("空图片数据"));
      const img = new Image();
      img.onload = () => {
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        if (scale >= 1) return resolve(dataUrl);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(dataUrl);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.92));
      };
      img.onerror = () => reject(new Error("无法解析该图片文件"));
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function getBaseDrawSize(stageW: number, stageH: number, natW: number, natH: number): { baseW: number; baseH: number } {
  const coverScale = Math.max(stageW / Math.max(1, natW), stageH / Math.max(1, natH));
  return { baseW: natW * coverScale, baseH: natH * coverScale };
}

function clampCropOffsets(state: CoverCropState, stageW: number, stageH: number): void {
  const { baseW, baseH } = getBaseDrawSize(stageW, stageH, state.naturalWidth, state.naturalHeight);
  const drawW = baseW * state.zoom;
  const drawH = baseH * state.zoom;
  const maxOffsetX = Math.max(0, (drawW - stageW) / 2);
  const maxOffsetY = Math.max(0, (drawH - stageH) / 2);
  state.offsetX = Math.max(-maxOffsetX, Math.min(maxOffsetX, state.offsetX));
  state.offsetY = Math.max(-maxOffsetY, Math.min(maxOffsetY, state.offsetY));
}

function syncCropPreviewDom(): void {
  if (!activeCrop) return;
  const stage = document.getElementById("zb-cover-crop-stage");
  const img = document.getElementById("zb-cover-crop-img") as HTMLImageElement | null;
  const slider = document.getElementById("zb-cover-crop-zoom") as HTMLInputElement | null;
  const pct = document.getElementById("zb-cover-crop-zoom-val");
  if (!stage || !img) return;
  const stageW = stage.clientWidth || 240;
  const stageH = stage.clientHeight || 300;
  clampCropOffsets(activeCrop, stageW, stageH);

  const { baseW, baseH } = getBaseDrawSize(stageW, stageH, activeCrop.naturalWidth, activeCrop.naturalHeight);
  const drawW = baseW * activeCrop.zoom;
  const drawH = baseH * activeCrop.zoom;
  const left = (stageW - drawW) / 2 + activeCrop.offsetX;
  const top = (stageH - drawH) / 2 + activeCrop.offsetY;

  img.style.width = `${drawW}px`;
  img.style.height = `${drawH}px`;
  img.style.left = `${left}px`;
  img.style.top = `${top}px`;

  if (slider) slider.value = String(Math.round(activeCrop.zoom * 100));
  if (pct) pct.textContent = `${Math.round(activeCrop.zoom * 100)}%`;
}

function mountCropStage(projectId: string, src: string, toast?: (msg: string) => void): void {
  const host = document.getElementById("zb-cover-preview-host");
  if (!host) return;

  const probe = new Image();
  probe.onload = () => {
    activeCrop = {
      projectId,
      src,
      naturalWidth: probe.naturalWidth || 800,
      naturalHeight: probe.naturalHeight || 1000,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      dragging: false,
      startX: 0,
      startY: 0,
      originX: 0,
      originY: 0,
    };

    host.innerHTML = `
      <div class="space-y-2.5">
        <div
          id="zb-cover-crop-stage"
          class="relative w-full aspect-[4/5] overflow-hidden rounded-xl border-2 border-primary bg-[#071a38] shadow-lg select-none touch-none cursor-grab active:cursor-grabbing"
          title="按住拖动调整画面位置，滚动滚轮可缩放"
        >
          <img
            id="zb-cover-crop-img"
            src="${escapeHtml(src)}"
            alt="裁剪预览"
            draggable="false"
            class="pointer-events-none absolute max-w-none select-none"
          />
          <!-- Rule-of-thirds guide grid -->
          <div class="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            <div class="border-r border-b border-white/20"></div>
            <div class="border-r border-b border-white/20"></div>
            <div class="border-b border-white/20"></div>
            <div class="border-r border-b border-white/20"></div>
            <div class="border-r border-b border-white/20"></div>
            <div class="border-b border-white/20"></div>
            <div class="border-r border-white/20"></div>
            <div class="border-r border-white/20"></div>
            <div></div>
          </div>
          <span class="pointer-events-none absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
            按住拖动 · 滚轮/滑块缩放
          </span>
        </div>

        <div class="rounded-lg border border-border bg-muted/35 p-2.5 space-y-2">
          <div class="flex items-center gap-2 text-[11px]">
            <span class="text-muted-foreground shrink-0">缩放</span>
            <button type="button" onclick="window.zbDramaCoverZoomStep?.(-15)" class="btn px-1.5" data-variant="outline" data-size="xs" aria-label="缩小">−</button>
            <input
              id="zb-cover-crop-zoom"
              type="range"
              min="100"
              max="300"
              step="2"
              value="100"
              oninput="window.zbDramaCoverSetZoom?.(Number(this.value))"
              class="flex-1 accent-primary cursor-pointer"
              aria-label="缩放比例"
            />
            <button type="button" onclick="window.zbDramaCoverZoomStep?.(15)" class="btn px-1.5" data-variant="outline" data-size="xs" aria-label="放大">+</button>
            <span id="zb-cover-crop-zoom-val" class="font-mono font-semibold text-primary w-10 text-right">100%</span>
          </div>

          <div class="flex items-center justify-between gap-1.5">
            <button type="button" onclick="window.zbDramaCoverResetCrop?.()" class="btn" data-variant="ghost" data-size="xs">重置</button>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="window.zbDramaCoverCancelCrop?.('${projectId}')" class="btn" data-variant="outline" data-size="xs">取消</button>
              <button type="button" onclick="window.zbDramaCoverConfirmCrop?.('${projectId}')" class="btn" data-variant="primary" data-size="xs">保存裁切封面</button>
            </div>
          </div>
        </div>
      </div>`;

    const stage = document.getElementById("zb-cover-crop-stage");
    if (stage) {
      stage.addEventListener("pointerdown", (ev) => {
        if (!activeCrop) return;
        activeCrop.dragging = true;
        activeCrop.startX = ev.clientX;
        activeCrop.startY = ev.clientY;
        activeCrop.originX = activeCrop.offsetX;
        activeCrop.originY = activeCrop.offsetY;
        try {
          stage.setPointerCapture(ev.pointerId);
        } catch {
          // ignore
        }
      });
      stage.addEventListener("pointermove", (ev) => {
        if (!activeCrop || !activeCrop.dragging) return;
        activeCrop.offsetX = activeCrop.originX + (ev.clientX - activeCrop.startX);
        activeCrop.offsetY = activeCrop.originY + (ev.clientY - activeCrop.startY);
        syncCropPreviewDom();
      });
      const endDrag = (ev: PointerEvent) => {
        if (!activeCrop) return;
        activeCrop.dragging = false;
        try {
          stage.releasePointerCapture(ev.pointerId);
        } catch {
          // ignore
        }
      };
      stage.addEventListener("pointerup", endDrag);
      stage.addEventListener("pointercancel", endDrag);
      stage.addEventListener(
        "wheel",
        (ev) => {
          if (!activeCrop) return;
          ev.preventDefault();
          const delta = ev.deltaY < 0 ? 0.1 : -0.1;
          activeCrop.zoom = Math.max(1, Math.min(3, +(activeCrop.zoom + delta).toFixed(2)));
          syncCropPreviewDom();
        },
        { passive: false }
      );
    }

    syncCropPreviewDom();
    toast?.("图片已载入：拖动可调整画面位置，滑块或滚轮可缩放，满意后点击「保存裁切封面」");
  };
  probe.onerror = () => toast?.("图片加载失败，请更换其他图片重试");
  probe.src = src;
}

export function setDramaCoverCropZoom(pct: number): void {
  if (!activeCrop) return;
  activeCrop.zoom = Math.max(1, Math.min(3, pct / 100));
  syncCropPreviewDom();
}

export function stepDramaCoverCropZoom(deltaPct: number): void {
  if (!activeCrop) return;
  setDramaCoverCropZoom(Math.round(activeCrop.zoom * 100) + deltaPct);
}

export function resetDramaCoverCrop(): void {
  if (!activeCrop) return;
  activeCrop.zoom = 1;
  activeCrop.offsetX = 0;
  activeCrop.offsetY = 0;
  syncCropPreviewDom();
}

export function cancelDramaCoverCrop(projectId: string): void {
  activeCrop = null;
  if (document.getElementById("zb-drama-cover-modal")) {
    window.htmx?.ajax("get", `/hx/modal/drama-cover/${projectId}`, { target: "#modal-root", swap: "innerHTML" });
  }
}

export function editExistingDramaCover(projectId: string, toast?: (msg: string) => void): void {
  const p = store.get(projectId);
  const src = rawCoverCache.get(projectId) || p.dramaCustomCoverDataUrl;
  if (!src) {
    toast?.("请先上传一张本地封面图片");
    return;
  }
  mountCropStage(projectId, src, toast);
}

export function confirmDramaCoverCrop(projectId: string, toast?: (msg: string) => void): void {
  if (!activeCrop || activeCrop.projectId !== projectId) return;
  const stage = document.getElementById("zb-cover-crop-stage");
  const stageW = stage?.clientWidth || 240;
  const stageH = stage?.clientHeight || 300;
  const crop = activeCrop;
  clampCropOffsets(crop, stageW, stageH);

  const img = new Image();
  img.onload = () => {
    const outW = 640;
    const outH = 800;
    const { baseW, baseH } = getBaseDrawSize(stageW, stageH, crop.naturalWidth, crop.naturalHeight);
    const drawW = baseW * crop.zoom;
    const drawH = baseH * crop.zoom;
    const left = (stageW - drawW) / 2 + crop.offsetX;
    const top = (stageH - drawH) / 2 + crop.offsetY;

    const ratioX = outW / stageW;
    const ratioY = outH / stageH;

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#071a38";
    ctx.fillRect(0, 0, outW, outH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, left * ratioX, top * ratioY, drawW * ratioX, drawH * ratioY);

    const croppedDataUrl = canvas.toDataURL("image/jpeg", 0.88);
    activeCrop = null;
    store.updateDramaCover(projectId, {
      dramaCustomCoverDataUrl: croppedDataUrl,
      dramaPosterSource: "custom",
      dramaPosterPending: false,
      dramaPosterUpdatedAt: new Date().toISOString(),
    });
    refreshActiveViews(projectId, true);
    toast?.("已保存裁切后的本地短剧封面");
  };
  img.src = crop.src;
}

export async function uploadDramaCustomCover(
  projectId: string,
  input: HTMLInputElement,
  toast?: (msg: string) => void
): Promise<void> {
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    toast?.("请选择 PNG / JPG / WebP 格式的图片文件");
    return;
  }
  try {
    const rawDataUrl = await readFileAsImageDataUrl(file);
    rawCoverCache.set(projectId, rawDataUrl);
    if (document.getElementById("zb-cover-preview-host")) {
      mountCropStage(projectId, rawDataUrl, toast);
      return;
    }
    // Fallback if uploaded outside modal
    store.updateDramaCover(projectId, {
      dramaCustomCoverDataUrl: rawDataUrl,
      dramaPosterSource: "custom",
      dramaPosterPending: false,
      dramaPosterUpdatedAt: new Date().toISOString(),
    });
    refreshActiveViews(projectId, true);
    toast?.("已更换本地封面并保存");
  } catch {
    toast?.("图片读取失败，请更换其他图片重试");
  }
}

export function switchDramaPosterStyle(projectId: string, style: DramaPosterStyle, toast?: (msg: string) => void): void {
  const p = store.get(projectId);
  if (!p || p.scenario !== "drama") return;
  activeCrop = null;
  store.updateDramaCover(projectId, {
    dramaPosterStyle: style,
    dramaPosterSource: "svg",
  });
  refreshActiveViews(projectId, true);
  const label = DRAMA_POSTER_STYLES.find((s) => s.id === style)?.label ?? style;
  toast?.(`已切换默认封面皮肤为「${label}」`);
}

export function setDramaCoverSource(projectId: string, source: DramaCoverSource, toast?: (msg: string) => void): void {
  const p = store.get(projectId);
  if (!p || p.scenario !== "drama") return;
  activeCrop = null;
  const normalized: DramaCoverSource = source === "custom" && p.dramaCustomCoverDataUrl ? "custom" : "svg";
  store.updateDramaCover(projectId, { dramaPosterSource: normalized });
  refreshActiveViews(projectId, true);
  toast?.(`已切换项目封面为：${normalized === "custom" ? "本地封面" : "默认皮肤"}`);
}

export function renderDramaCoverModal(projectId: string): string {
  activeCrop = null;
  const p = store.get(projectId);
  const cover = getDramaActiveCover(p);
  const currentStyle: DramaPosterStyle = p.dramaPosterStyle ?? "cinematic";

  const previewHtml =
    cover.kind === "svg"
      ? `<div class="w-full overflow-hidden rounded-xl shadow-lg border border-border">${cover.svg}</div>`
      : `<div class="relative w-full aspect-[4/5] overflow-hidden rounded-xl shadow-lg border border-border bg-[#071a38]">
           <img src="${escapeHtml(cover.src || "")}" alt="${escapeHtml(p.name)} 封面" class="h-full w-full object-cover block" />
         </div>`;

  return `
    <div id="zb-drama-cover-modal" data-modal-backdrop class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div class="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-border bg-card shadow-xl overflow-hidden">
        <div class="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-foreground truncate">短剧封面设置 · ${escapeHtml(p.name)}</h2>
            <p class="text-xs text-muted-foreground mt-0.5">选择内置短剧封面皮肤，或上传本地图片并拖动缩放裁切作为项目封面。</p>
          </div>
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn shrink-0"
            data-variant="ghost"
            data-size="icon-sm"
            aria-label="关闭弹窗"
          >${icon("x", "size-4")}</button>
        </div>

        <div class="p-5 overflow-y-auto grid gap-5 sm:grid-cols-12 items-start">
          <div class="sm:col-span-5 space-y-2">
            <div id="zb-cover-preview-host">
              ${previewHtml}
            </div>
            <div class="flex items-center justify-between text-[11px] text-muted-foreground px-0.5">
              <span>当前封面：<strong class="text-foreground">${escapeHtml(cover.badge)}</strong></span>
              <span class="font-mono text-[10px]">4:5 竖版</span>
            </div>
          </div>

          <div class="sm:col-span-7 space-y-4">
            <div class="space-y-2">
              <div class="text-xs font-semibold text-foreground">1. 选择默认封面皮肤</div>
              <div class="grid grid-cols-2 gap-2">
                ${DRAMA_POSTER_STYLES.map((st) => {
                  const active = cover.kind === "svg" && currentStyle === st.id;
                  return `
                    <button
                      type="button"
                      onclick="window.zbSwitchDramaPosterStyle?.('${p.id}', '${st.id}')"
                      class="flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                        active ? "border-primary bg-primary/8 ring-1 ring-primary/30" : "border-border hover:border-primary/40"
                      }"
                    >
                      <span class="size-7 rounded-lg shrink-0 border border-white/15" style="background:${st.swatch}"></span>
                      <span class="min-w-0">
                        <span class="block text-xs font-semibold text-foreground">${st.label}</span>
                        <span class="block text-[10.5px] text-muted-foreground leading-tight mt-0.5">${st.hint}</span>
                      </span>
                    </button>`;
                }).join("")}
              </div>
            </div>

            <div class="space-y-2">
              <div class="text-xs font-semibold text-foreground">2. 上传本地封面（支持拖动与缩放裁切）</div>
              <div class="flex flex-wrap gap-2">
                <label class="btn cursor-pointer" data-variant="primary" data-size="sm">
                  ${icon("upload", "size-3.5")}
                  <span>${p.dramaCustomCoverDataUrl ? "重新上传本地封面" : "上传本地封面"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    class="sr-only"
                    onchange="window.zbUploadDramaCover?.('${p.id}', this)"
                  />
                </label>
                ${
                  p.dramaCustomCoverDataUrl
                    ? `<button
                        type="button"
                        onclick="window.zbDramaCoverEditExisting?.('${p.id}')"
                        class="btn"
                        data-variant="outline"
                        data-size="sm"
                      >调整位置与缩放</button>`
                    : ""
                }
              </div>
              <p class="text-[11px] text-muted-foreground leading-relaxed">
                支持 PNG / JPG / WebP 图片。上传后可在左侧直接按住拖动画面位置、使用滚轮或滑块缩放（100%–300%），确认后永久保存至项目看板。
              </p>
            </div>

            ${
              p.dramaCustomCoverDataUrl
                ? `<div class="space-y-2 border-t border-border pt-3">
                    <div class="text-xs font-semibold text-foreground">3. 切换当前展示封面来源</div>
                    <div class="flex flex-wrap gap-2">
                      <button type="button" onclick="window.zbSetDramaCoverSource?.('${p.id}', 'svg')" class="btn" data-variant="${cover.kind === "svg" ? "secondary" : "outline"}" data-size="xs">使用默认皮肤</button>
                      <button type="button" onclick="window.zbSetDramaCoverSource?.('${p.id}', 'custom')" class="btn" data-variant="${cover.kind === "custom" ? "secondary" : "outline"}" data-size="xs">使用本地封面</button>
                    </div>
                  </div>`
                : ""
            }
          </div>
        </div>
      </div>
    </div>
  `;
}
