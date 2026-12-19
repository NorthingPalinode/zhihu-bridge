import type { AiPosterRecord, AiPosterText, ProductAdCopy } from "../mock/store";
import djiActionArt from "./assets/dji-osmo-action-5-pro.webp?inline";
import dingtalkA1Art from "./assets/dingtalk-a1.webp?inline";
import ringHero from "./assets/pulsering-hero.png?inline";
import shokzOpenFitArt from "./assets/shokz-openfit-2.webp?inline";
import {
  defaultPosterTheme,
  posterFont as font,
  posterMono,
  posterNumeric,
  posterPalettes,
  type PosterPalette,
  type PosterRatio,
  type PosterTheme,
} from "./posterThemes";

export { productPosterThemes } from "./posterThemes";

export type ProductPosterLayout = "editorial" | "split-visual" | "minimal-spec";
export const productPosterRatios = [
  ["portrait", "4:5 竖版"], ["story", "9:16 竖屏"], ["square", "1:1 方形"], ["landscape", "16:9 横版"],
] as const;
/** Layout keys are kept from the first poster generation so saved projects still resolve. */
export const productPosterLayouts = [
  ["editorial", "Studio 聚光"], ["minimal-spec", "Lab 标注"], ["split-visual", "Aurora 星云"],
] as const;
export const defaultPosterLayout: ProductPosterLayout = "editorial";

const dimensions: Record<PosterRatio, [number, number]> = {
  portrait: [720, 900], square: [800, 800], landscape: [960, 540], story: [540, 960],
};

export function productPosterSize(ratio: PosterRatio) {
  const [width, height] = dimensions[ratio];
  return [width * 2, height * 2];
}

/**
 * AI posters reference images in the server asset store; an SVG drawn as an image (PNG/PDF export)
 * or saved as a file cannot load them, so they are embedded as data URLs first.
 */
export async function inlinePosterAssets(svgMarkup: string): Promise<string> {
  const urls = [...new Set([...svgMarkup.matchAll(/href="(\/api\/assets\/[^"]+)"/g)].map((m) => m[1]))];
  for (const url of urls) {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`海报图片加载失败（HTTP ${resp.status}）`);
    const contentType = resp.headers.get("content-type") ?? "";
    if (contentType && !contentType.startsWith("image/") && !contentType.includes("octet-stream")) {
      throw new Error("海报资源返回非图片内容，请重新生成海报后再导出");
    }
    const blob = await resp.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("海报图片读取失败"));
      reader.readAsDataURL(blob);
    });
    svgMarkup = svgMarkup.split(`href="${url}"`).join(`href="${dataUrl}"`);
  }
  return svgMarkup;
}

async function rasterizePoster(svgMarkup: string): Promise<HTMLCanvasElement> {
  svgMarkup = await inlinePosterAssets(svgMarkup);
  const svg = new DOMParser().parseFromString(svgMarkup.trim(), "image/svg+xml").documentElement;
  if (svg.localName !== "svg") throw new Error("海报尚未就绪");
  const width = Number(svg.getAttribute("width")) * 2;
  const height = Number(svg.getAttribute("height")) * 2;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error("海报尺寸无效");
  }
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  const source = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(source);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("当前浏览器无法渲染海报");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}
function canvasBlob(canvas: HTMLCanvasElement, type: "image/png" | "image/jpeg", quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob?.type === type ? resolve(blob) : reject(new Error("海报图片编码失败")), type, quality);
  });
}

export async function posterPng(svgHtml: string): Promise<Blob> {
  return canvasBlob(await rasterizePoster(svgHtml), "image/png");
}

const pdfPageSize: Record<PosterRatio, [number, number]> = {
  portrait: [576, 720], square: [600, 600], landscape: [720, 405], story: [405, 720],
};

export async function posterPdf(svgHtml: string, ratio: PosterRatio): Promise<Blob> {
  const canvas = await rasterizePoster(svgHtml);
  const [w, h] = pdfPageSize[ratio];
  if (canvas.width * h !== canvas.height * w) throw new Error("海报与 PDF 画幅不匹配");
  const jpeg = await canvasBlob(canvas, "image/jpeg", 0.96);
  const commands = `q\n${w} 0 0 ${h} 0 0 cm\n/Poster Do\nQ\n`;

  // Track byte offsets so the binary JPEG does not invalidate the cross-reference table.
  const parts: BlobPart[] = [];
  let length = 0;
  const encoder = new TextEncoder();
  const append = (part: string | Blob | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    parts.push(bytes);
    length += bytes instanceof Blob ? bytes.size : bytes.byteLength;
  };
  const offsets: number[] = [];
  const object = (dictionary: string, stream?: string | Blob) => {
    offsets.push(length);
    append(`${offsets.length} 0 obj\n${dictionary}\n`);
    if (stream !== undefined) {
      append("stream\n");
      append(stream);
      append("\nendstream\n");
    }
    append("endobj\n");
  };
  append("%PDF-1.4\n");
  append(new Uint8Array([37, 226, 227, 207, 211, 10]));
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Poster 4 0 R >> >> /Contents 5 0 R >>`);
  object(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>`, jpeg);
  object(`<< /Length ${commands.length} >>`, commands);
  const xref = length;
  append(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  offsets.forEach((offset) => append(`${String(offset).padStart(10, "0")} 00000 n \n`));
  append(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

const wide = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
let context: CanvasRenderingContext2D | null | undefined;

function canvasMetrics(text: string, size: number, weight: number, family: string) {
  if (context === undefined) context = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (!context) return undefined;
  context.font = `${weight} ${size}px ${family}`;
  return context.measureText(text);
}

function measure(text: string, size: number, weight: number, family = font) {
  const metrics = canvasMetrics(text, size, weight, family);
  if (metrics) return metrics.width;
  return Array.from(text).reduce((sum, char) => sum + (wide.test(char) ? 1.04 : /[ilI.,' ]/.test(char) ? 0.34 : /[MW@%]/.test(char) ? 0.95 : 0.62), 0) * size;
}

export function wrapMeasuredText(text: string, width: number, size: number, weight = 400, family = font): string[] {
  const lines: string[] = [];
  let line = "";
  const words = text.trim().match(/\s+|[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+|./gu) ?? [];
  for (const word of words) {
    if (!word.trim()) {
      if (line) line += " ";
      continue;
    }
    if (line && measure(line + word, size, weight, family) > width) {
      lines.push(line.trimEnd());
      line = "";
    }
    if (measure(word, size, weight, family) <= width) {
      line += word;
      continue;
    }
    for (const { segment } of graphemes.segment(word)) {
      if (line && measure(line + segment, size, weight, family) > width) {
        lines.push(line);
        line = "";
      }
      line += segment;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

const escapeXml = (text: string) => text.replace(/[\p{Cc}\uFFFE\uFFFF]/gu, (char) => /\s/.test(char) ? " " : "")
  .replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!);

interface Box { x: number; y: number; w: number; h: number }
interface Placed { svg: string; height: number }

const n = (value: number) => Number(value.toFixed(2));

/** Wraps text into a box, shrinking until it fits (with a >=10px minimum floor to prevent infinite loops). */
function layoutText(text: string, box: Box, fontSize: number, color: string, weight = 400,
  align: "start" | "middle" | "end" = "start", family = font, vcenter = align === "middle"): Placed {
  if (!text.trim() || box.w <= 6 || box.h <= 4) return { svg: "", height: 0 };
  const minSize = Math.min(fontSize, 10);
  const maxWidth = Math.max(10, box.w - 5);
  for (let size = fontSize; ; size = Math.max(minSize, size * 0.89)) {
    const rawLines = wrapMeasuredText(text, maxWidth, size, weight, family).map((line) => {
      const metrics = canvasMetrics(line, size, weight, family);
      return {
        line,
        width: Math.min(maxWidth, metrics?.width ?? measure(line, size, weight, family)),
        ascent: Math.max(size * 0.93, metrics?.fontBoundingBoxAscent ?? 0, metrics?.actualBoundingBoxAscent ?? 0),
        descent: Math.max(size * 0.27, metrics?.fontBoundingBoxDescent ?? 0, metrics?.actualBoundingBoxDescent ?? 0),
      };
    });
    const gap = Math.max(1.5, size * 0.06);
    const totalHeight = rawLines.reduce((sum, line) => sum + line.ascent + line.descent, 0) + Math.max(0, rawLines.length - 1) * gap;
    const atFloor = size <= minSize + 0.01;
    if (!atFloor && (totalHeight > box.h || rawLines.some((line) => measure(line.line, size, weight, family) > maxWidth))) continue;
    let lines = rawLines;
    if (totalHeight > box.h && lines.length > 1) {
      const kept: typeof rawLines = [];
      let acc = 0;
      for (const item of lines) {
        const nextH = acc + (kept.length ? gap : 0) + item.ascent + item.descent;
        if (kept.length && nextH > box.h) break;
        kept.push(item);
        acc = nextH;
      }
      if (kept.length < lines.length) {
        const last = kept[kept.length - 1];
        const clipped = last.line.length > 2 ? last.line.slice(0, -1) + "…" : last.line;
        kept[kept.length - 1] = { ...last, line: clipped, width: Math.min(maxWidth, measure(clipped, size, weight, family)) };
      }
      lines = kept;
    }
    const height = lines.reduce((sum, line) => sum + line.ascent + line.descent, 0) + Math.max(0, lines.length - 1) * gap;
    let y = box.y + (vcenter ? Math.max(0, (box.h - height) / 2) : 0);
    const x = align === "middle" ? box.x + box.w / 2 : align === "end" ? box.x + box.w - 2 : box.x + 2;
    const svg = lines.map(({ line, width, ascent, descent }) => {
      const baseline = y + ascent;
      y = baseline + descent + gap;
      return `<text x="${n(x)}" y="${n(baseline)}" text-anchor="${align}" fill="${color}" font-family="${family}" font-size="${size.toFixed(3)}" font-weight="${weight}" textLength="${width.toFixed(3)}" lengthAdjust="spacingAndGlyphs">${escapeXml(line)}</text>`;
    }).join("");
    return { svg, height };
  }
}

function textIn(text: string, box: Box, fontSize: number, color: string, weight = 400, align: "start" | "middle" | "end" = "start", family = font) {
  return layoutText(text, box, fontSize, color, weight, align, family).svg;
}

/** One tracked line (wordmarks, kickers, numerals); shrinks to `maxW`. */
function label(text: string, x: number, y: number, size: number, color: string,
  opts: { family?: string; weight?: number; spacing?: number; anchor?: "start" | "middle" | "end"; maxW?: number; extra?: string } = {}) {
  if (!text.trim()) return "";
  const { family = posterMono, weight = 600, spacing = 0, anchor = "start", maxW } = opts;
  let s = size;
  const width = (value: number) => measure(text, value, weight, family) + spacing * (value / size) * Array.from(text).length;
  while (maxW && width(s) > maxW && s > 4) s *= 0.92;
  return `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" fill="${color}" font-family="${family}" font-size="${s.toFixed(2)}" font-weight="${weight}"${spacing ? ` letter-spacing="${(spacing * s / size).toFixed(2)}"` : ""}${opts.extra ?? ""}>${escapeXml(text)}</text>`;
}

export const safeProductImage = (url?: string) => typeof url === "string" && url.length <= 450_000 &&
  /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i.test(url);

interface PosterContext {
  name?: string;
  market?: string;
}

/**
 * Product shots for the bundled sample products: official transparent images from each brand's product page
 * (DJI, Shokz, DingTalk), plus the rendered hero of the fictional PulseRing X1. Demo use only.
 * A real product is never shown with another product's image; anything else falls back to an icon.
 * `crop` trims transparent margins baked into an image (x, y, w, h in source pixels).
 */
interface Artwork { href: string; w: number; h: number; crop?: [number, number, number, number] }
const officialArtwork: [RegExp, Artwork][] = [
  [/\bpulse[ -]?ring\b/i, { href: ringHero, w: 640, h: 640, crop: [97, 70, 446, 500] }],
  [/\bosmo\s*action\s*5\b|\baction\s*5\s*pro\b/i, { href: djiActionArt, w: 524, h: 331 }],
  [/\bopenfit\s*2\b/i, { href: shokzOpenFitArt, w: 900, h: 821 }],
  // 钉钉官方《DingTalk A1 快速了解》中的旗舰版产品图（黑色款，已去底）
  [/\bdingtalk\s*a1\b/i, { href: dingtalkA1Art, w: 363, h: 572 }],
];

interface Art { svg: string; rect: Box; use: (extra?: string) => string }

/**
 * Fits the product into `box` and draws it once; a reflection clones it with <use>,
 * so the embedded image is never duplicated.
 */
function productArt(copy: ProductAdCopy, project: PosterContext, uid: string, box: Box, paint: PosterPalette, align: "bottom" | "center" = "bottom"): Art {
  const identity = [project.name, copy.brand, copy.eyebrow].filter(Boolean).join(" ");
  const uploaded = safeProductImage(copy.productImageDataUrl);
  const official = uploaded ? undefined : officialArtwork.find(([pattern]) => pattern.test(identity))?.[1];
  const id = `${uid}-art`;
  const use = (extra = "") => `<use href="#${id}"${extra}/>`;
  if (uploaded || official) {
    const [cw, ch] = official ? (official.crop ? [official.crop[2], official.crop[3]] : [official.w, official.h]) : [1, 1];
    const scale = Math.min(box.w / cw, box.h / ch);
    const w = cw * scale, h = ch * scale;
    const rect = { x: box.x + (box.w - w) / 2, y: align === "bottom" ? box.y + box.h - h : box.y + (box.h - h) / 2, w, h };
    const href = uploaded ? copy.productImageDataUrl! : official!.href;
    const image = official?.crop
      ? `<svg id="${id}" x="${n(rect.x)}" y="${n(rect.y)}" width="${n(w)}" height="${n(h)}" viewBox="${official.crop.join(" ")}" overflow="hidden"><image width="${official.w}" height="${official.h}" href="${href}"/></svg>`
      : `<image id="${id}" x="${n(rect.x)}" y="${n(rect.y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="xMid${align === "bottom" ? "YMax" : "YMid"} meet" href="${href}"/>`;
    return { svg: image, rect, use };
  }

  let symbol: string;
  if (/\b(serum|skincare|essence|dropper)\b|精华|護膚|护肤/i.test(identity)) {
    symbol = `<path d="M-12-34v-19a12 12 0 0124 0v19m-23 9h22l6 12v66h-34v-66z"/><rect x="-17" y="-40" width="34" height="16"/>`;
  } else if (/\b(coffee|espresso|portafilter)\b|咖啡/i.test(identity)) {
    symbol = `<path d="M-45-20h43v12l-7 15h-28l-8-15zM-4-14h61v13H-4zM-30 7h13v13h-13z"/><path d="M-49 35h50l-12 20h-27zM-44-33h43v6h-43z"/>`;
  } else if (/\b(headphones?|earbuds?|headsets?|earphones?|shokz|openfit|openrun)\b|耳机|耳機/i.test(identity)) {
    symbol = `<path d="M-49 10v-13a49 49 0 0198 0v13h-9V-3a40 40 0 00-80 0v13zM-48 15h18v36h-10l-8-11zM48 15H30v36h10l8-11z"/>`;
  } else if (/\b(dingtalk|recorder|voice\s*recorder)\b|钉钉|釘釘|录音卡|錄音卡|录音笔/i.test(identity)) {
    symbol = `<rect x="-34" y="-54" width="68" height="108" rx="10"/><rect x="-22" y="-38" width="44" height="28" rx="4" fill="${paint.bg}"/><circle cx="0" cy="20" r="14" fill="${paint.bg}"/><circle cx="0" cy="20" r="6"/>`;
  } else if (/\b(action|camera|osmo|dji)\b|相机|相機/i.test(identity)) {
    symbol = `<rect x="-54" y="-32" width="108" height="72" rx="14"/><circle cx="-18" cy="4" r="22" fill="${paint.bg}"/><circle cx="-18" cy="4" r="13"/>`;
  } else if (/ring|戒指|指輪/i.test(identity)) {
    symbol = `<path fill-rule="evenodd" d="M0-52a52 40 0 1 1 0 104A52 40 0 1 1 0-52zm0 14a36 26 0 1 0 0 76 36 26 0 1 0 0-76z"/>`;
  } else {
    symbol = `<path d="M0-59 54-29v58L0 59l-54-30v-58z"/>`;
  }
  const size = Math.min(box.w, box.h) * 0.72;
  const rect = { x: box.x + (box.w - size) / 2, y: align === "bottom" ? box.y + box.h - size : box.y + (box.h - size) / 2, w: size, h: size };
  return {
    svg: `<g id="${id}" transform="translate(${n(rect.x + size / 2)} ${n(rect.y + size / 2)}) scale(${n(size / 130)})" fill="${paint.ink}" fill-opacity=".86">${symbol}</g>`,
    rect, use,
  };
}

/** The product name as a wordmark: "SHOKZ OPENFIT 2（T921）" → "SHOKZ OPENFIT 2". */
export const productName = (brand: string) => brand.replace(/[（(][^）)]*[）)]/g, "").split(/\s+\/\s+|\//)[0].trim() || brand.trim();

/** A measured value worth setting large, taken verbatim from the bullet (never invented). */
function heroValue(bullet: string): { num: string; unit: string } | undefined {
  const all = [...bullet.matchAll(/(?<![\w.])(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?)\s*(fps|nm|mAh|mm|cm|m\b|ATM|bar\b|g\b|kg\b|h\b|hours?\b|days?\b|%|-layer|×)/gi)];
  const m = all.find((item) => item[2] !== "×") ?? all[0];
  if (!m || m[1].length > 9) return undefined;
  return { num: m[1], unit: m[2].replace(/^-/, "").replace(/^hours?$/i, "h").replace(/^days?$/i, "days") };
}

const bulletsOf = (copy: ProductAdCopy) => copy.bullets.slice(0, 3).map((text, index) => ({ text, index })).filter((item) => item.text.trim());
const field = (key: string, body: string) => body ? `<g data-poster-field="${key}" style="cursor:pointer">${body}</g>` : "";

interface Frame { w: number; h: number; pad: number; land: boolean; story: boolean; square: boolean; uid: string; paint: PosterPalette; copy: ProductAdCopy; project: PosterContext }

/** Bottom row shared by all layouts: CTA and disclaimer side by side; the disclaimer is always the last text. */
function footer(f: Frame, kind: "lab" | "studio" | "aurora", ctaLeft: boolean) {
  const { w, h, pad, paint, copy, uid } = f;
  const ctaH = f.land ? 40 : 44;
  const ctaY = h - pad - ctaH;
  const ctaTextW = Math.min(measure(copy.cta, 14.5, 600), w * 0.36);
  const ctaW = copy.cta.trim() ? Math.min(Math.max(ctaTextW + 70, 170), (w - 2 * pad) * 0.56) : 0;
  const ctaX = ctaLeft ? pad : w - pad - ctaW;
  const darkText = paint.mode === "dark" ? paint.bg : "#FFFFFF";
  let cta = "";
  if (ctaW) {
    // Lab: squared ink button with an accent arrow. Studio: ink pill. Aurora: accent gradient pill.
    const lab = kind === "lab";
    const fill = kind === "aurora" ? `url(#${uid}-cta)` : paint.ink;
    const ink = kind === "aurora" ? darkText : paint.bg;
    cta = `<rect x="${n(ctaX)}" y="${ctaY}" width="${n(ctaW)}" height="${ctaH}" rx="${lab ? 4 : ctaH / 2}" fill="${fill}"/>
      <path d="M${n(ctaX + ctaW - (lab ? 30 : 34))} ${ctaY + ctaH / 2}h13m-5-5 5 5-5 5" fill="none" stroke="${lab ? paint.accent : ink}" stroke-width="1.8"/>` +
      layoutText(copy.cta, { x: ctaX + (lab ? 16 : 20), y: ctaY, w: ctaW - (lab ? 52 : 60), h: ctaH }, 14.5, ink, 600, "start", font, true).svg;
  }
  const dx = ctaLeft ? pad + ctaW + (ctaW ? 22 : 0) : pad;
  const dw = w - 2 * pad - ctaW - (ctaW ? 22 : 0);
  const disclaimer = layoutText(copy.disclaimer ?? "", { x: dx, y: ctaY, w: dw, h: ctaH + 4 }, f.land ? 10 : 10.5, paint.muted, 400,
    ctaLeft ? "end" : "start", posterMono, true).svg;
  return { top: ctaY, svg: field("cta", cta) + `<!--disclaimer-->` + field("disclaimer", disclaimer) };
}

function header(f: Frame, right: string, style: "mono" | "wordmark", rightColor = f.paint.muted) {
  const { w, pad, paint, copy } = f;
  const y = pad + 14;
  const rightW = measure(right, 11, 600, posterMono) + right.length * 1.5 + 4;
  const name = productName(copy.brand);
  const left = style === "mono"
    ? label(name, pad, y, 12.5, paint.ink, { spacing: 1.8, maxW: w - 2 * pad - rightW - 28 })
    : label(name, pad, y, 15, paint.ink, { family: font, weight: 600, spacing: 4, maxW: w - 2 * pad - rightW - 28 });
  return { y, svg: left + label(right, w - pad, y, 11, rightColor, { spacing: 1.5, anchor: "end" }) };
}

/* ---------------------------------------------------------------- B · Lab 标注 (default) */
function labLayout(f: Frame) {
  const { w, h, pad, land, story, paint, copy, uid, project } = f;
  const light = paint.mode === "light";
  const head = header(f, `SPEC SHEET / ${project.market ?? "GLOBAL"}`, "mono");
  const rule = `<path d="M${pad} ${head.y + 13}H${w - pad}" stroke="${paint.ink}" stroke-opacity="${light ? .85 : .5}"/>`;
  const colW = land ? 400 : story ? w - 2 * pad : Math.round(w * 0.3);
  const kickerY = head.y + 44;
  const kicker = `<rect x="${pad}" y="${kickerY - 8}" width="26" height="4" fill="${paint.accent}"/>` +
    label(copy.eyebrow.toUpperCase(), pad + 38, kickerY - 2, 10.5, paint.muted, { spacing: 1.6, maxW: (land ? colW : w - 2 * pad) - 40 });
  const headSize = land ? 40 : story ? 42 : f.square ? 46 : 54;
  const headBox = { x: pad - 2, y: kickerY + 14, w: land ? colW : w - 2 * pad, h: land ? 104 : story ? 150 : f.square ? 112 : 186 };
  const headline = layoutText(copy.headline, headBox, headSize, paint.ink, 700);
  const subY = headBox.y + headline.height + 10;
  const sub = layoutText(copy.subheadline, { x: pad, y: subY, w: headBox.w, h: land ? 44 : story ? 46 : 46 }, 16, paint.muted);
  const foot = footer(f, "lab", true);
  const regionTop = subY + sub.height + (land ? 22 : 30);
  const regionBottom = foot.top - (land ? 26 : 34);
  const items = bulletsOf(copy);

  // Product: right of the callout column (or full width on narrow story).
  const artBox = land
    ? { x: pad + colW + 70, y: head.y + 40, w: w - pad - (pad + colW + 70), h: foot.top - 30 - (head.y + 40) }
    : story
      ? { x: pad + 20, y: regionTop, w: w - 2 * pad - 40, h: (regionBottom - regionTop) * 0.5 }
      : { x: pad + colW + 44, y: regionTop - 10, w: w - pad - (pad + colW + 44), h: regionBottom - regionTop + 10 };
  const art = productArt(copy, project, uid, artBox, paint, "center");
  const { rect } = art;
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
  const haloR = Math.max(rect.w, rect.h) * 0.62;

  const calloutTop = land ? regionTop : story ? artBox.y + artBox.h + 26 : regionTop;
  const calloutBottom = regionBottom;
  const blockH = items.length ? Math.min(land ? 78 : 112, (calloutBottom - calloutTop) / items.length) : 0;
  const offset = land || story ? 0 : Math.max(0, (calloutBottom - calloutTop - blockH * items.length) / 2);
  const anchors: [number, number][] = [[.24, .3], [.32, .72], [.66, .86]];
  const callouts = items.map(({ text, index }, i) => {
    const y = calloutTop + offset + i * blockH;
    const hv = heroValue(text);
    const tag = label(`${String(index + 1).padStart(2, "0")}${hv ? `  ·  ${hv.num} ${hv.unit}` : ""}`, pad, y + 11, 11, paint.accent, { spacing: 1.4, maxW: colW });
    const body = textIn(text, { x: pad - 2, y: y + 20, w: colW, h: blockH - 26 }, land ? 13 : 13.5, paint.ink, 500);
    let leader = "";
    if (!story) {
      const [ax, ay] = anchors[i];
      const px = rect.x + rect.w * ax, py = rect.y + rect.h * ay;
      leader = `<path d="M${pad + colW + 8} ${n(y + 7)}H${pad + colW + 26}L${n(px)} ${n(py)}" fill="none" stroke="${paint.ink}" stroke-opacity="${light ? .85 : .6}"/>
        <circle cx="${n(px)}" cy="${n(py)}" r="4.5" fill="${paint.bg}" stroke="${paint.accent}" stroke-width="2"/>`;
    } else {
      leader = `<path d="M${pad - 14} ${n(y + 2)}v${n(blockH - 24)}" stroke="${paint.accent}" stroke-width="2"/>`;
    }
    return field(`bullet:${index}`, tag + body) + leader;
  }).join("");

  return `
    <defs>
      <pattern id="${uid}-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="${paint.ink}" fill-opacity="${light ? .14 : .16}"/></pattern>
      <radialGradient id="${uid}-halo"><stop stop-color="${light ? paint.bgLift : paint.bgLift}" stop-opacity="${light ? 1 : .55}"/><stop offset="1" stop-color="${paint.bg}" stop-opacity="0"/></radialGradient>
      <filter id="${uid}-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="${paint.bg}"/>
    <rect width="${w}" height="${h}" fill="url(#${uid}-dots)"/>
    <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(haloR * 1.15)}" fill="url(#${uid}-halo)"/>
    <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(haloR)}" fill="none" stroke="${paint.ink}" stroke-opacity=".14" stroke-dasharray="2 6"/>
    <ellipse cx="${n(cx)}" cy="${n(rect.y + rect.h + 4)}" rx="${n(rect.w * .36)}" ry="9" fill="#000" opacity="${light ? .26 : .6}" filter="url(#${uid}-soft)"/>
    ${art.svg}
    ${head.svg}${rule}${kicker}
    ${field("headline", headline.svg)}${field("subheadline", sub.svg)}
    ${callouts}
    <path d="M${pad} ${foot.top - (land ? 16 : 20)}H${w - pad}" stroke="${paint.ink}" stroke-opacity=".18"/>
    ${foot.svg}`;
}

/* ---------------------------------------------------------------- A · Studio 聚光 */
function specRow(f: Frame, box: Box, kind: "studio" | "aurora") {
  const { paint, uid } = f;
  const items = bulletsOf(f.copy);
  if (!items.length) return "";
  const gap = kind === "aurora" ? 12 : 0;
  const colW = (box.w - gap * (items.length - 1)) / items.length;
  return items.map(({ text, index }, i) => {
    const x = box.x + i * (colW + gap);
    const inner = kind === "aurora" ? 16 : i ? 18 : 0;
    const hv = heroValue(text);
    const numSize = kind === "aurora" ? 26 : 34;
    const top = kind === "aurora" ? box.y + 14 : box.y + 6;
    let lead: string;
    if (hv) {
      lead = label(`${hv.num}`, x + inner, top + numSize * .9, numSize, kind === "aurora" ? `url(#${uid}-num)` : paint.ink,
        { family: posterNumeric, weight: 600, maxW: colW - inner - 46 - (kind === "aurora" ? 16 : 0) });
      const numW = Math.min(measure(hv.num, numSize, 600, posterNumeric), colW - inner - 46);
      lead += label(hv.unit, x + inner + numW + 5, top + numSize * .9, 13, kind === "aurora" ? paint.accent : paint.muted, { family: posterNumeric, weight: 500, maxW: 40 });
    } else {
      lead = kind === "aurora"
        ? `<circle cx="${n(x + 22)}" cy="${n(top + 12)}" r="5" fill="${paint.accent}"/><circle cx="${n(x + 22)}" cy="${n(top + 12)}" r="10" fill="${paint.accent}" fill-opacity=".2"/>`
        : label(String(index + 1).padStart(2, "0"), x + inner, top + 14, 11.5, paint.accent, { spacing: 2 });
    }
    const textTop = hv ? top + numSize + 8 : top + (kind === "aurora" ? 30 : 26);
    const body = textIn(text, { x: x + inner - 2, y: textTop, w: colW - inner - (kind === "aurora" ? 14 : 22), h: box.y + box.h - textTop - (kind === "aurora" ? 10 : 0) },
      12.5, kind === "aurora" ? paint.ink : paint.muted, 400);
    const card = kind === "aurora"
      ? `<rect x="${n(x)}" y="${box.y}" width="${n(colW)}" height="${box.h}" rx="14" fill="${paint.mode === "dark" ? "#FFFFFF" : "#FFFFFF"}" fill-opacity="${paint.mode === "dark" ? .06 : .62}" stroke="${paint.mode === "dark" ? paint.accent : paint.ink}" stroke-opacity="${paint.mode === "dark" ? .24 : .1}"/>`
      : i ? `<path d="M${n(x)} ${box.y}v${box.h}" stroke="${paint.ink}" stroke-opacity=".14"/>` : "";
    return card + field(`bullet:${index}`, lead + body);
  }).join("");
}

function textStack(f: Frame, col: Box, bottom: number, kicker: string, sizes: { head: number; headH: number; subH: number }) {
  const { paint, copy } = f;
  const subH = copy.subheadline.trim() ? sizes.subH : 0;
  const top = bottom - sizes.headH - (subH ? subH + 8 : 0);
  const eyebrowY = top - 12;
  const headline = layoutText(copy.headline, { x: col.x - 2, y: top, w: col.w, h: sizes.headH }, sizes.head, paint.ink, 600);
  const sub = layoutText(copy.subheadline, { x: col.x, y: top + headline.height + 8, w: col.w, h: subH + sizes.headH - headline.height }, 16.5, paint.muted);
  return {
    eyebrowY,
    svg: label(copy.eyebrow.toUpperCase(), col.x, eyebrowY, 11, kicker, { spacing: 2.2, maxW: col.w }) +
      field("headline", headline.svg) + field("subheadline", sub.svg),
  };
}

function studioLayout(f: Frame) {
  const { w, h, pad, land, story, paint, copy, uid, project } = f;
  const light = paint.mode === "light";
  const head = header(f, `${project.market ?? "GLOBAL"} EDITION`, "wordmark");
  const foot = footer(f, "studio", land);
  const specH = land ? 84 : story ? 104 : 92;
  const col = land ? { x: pad, y: 0, w: 420 } : { x: pad, y: 0, w: w - 2 * pad };
  const specTop = foot.top - (land ? 26 : 30) - specH;
  const text = textStack(f, { ...col, h: 0 }, specTop - (land ? 22 : 28), paint.accent,
    land ? { head: 38, headH: 96, subH: 44 } : story ? { head: 38, headH: 134, subH: 46 } : f.square ? { head: 40, headH: 92, subH: 24 } : { head: 44, headH: 104, subH: 46 });
  const artBox = land
    ? { x: pad + 470, y: head.y + 44, w: w - pad - (pad + 470), h: foot.top - 70 - (head.y + 44) }
    : { x: pad + (w - 2 * pad) * 0.06, y: head.y + 40, w: (w - 2 * pad) * 0.88, h: text.eyebrowY - 56 - (head.y + 40) };
  const art = productArt(copy, project, uid, artBox, paint, "bottom");
  const { rect } = art;
  const floor = rect.y + rect.h;
  const cx = rect.x + rect.w / 2;
  return `
    <defs>
      <radialGradient id="${uid}-bg" cx="${n(cx / w)}" cy="${n((rect.y + rect.h * .45) / h)}" r="${land ? .75 : .82}">
        <stop stop-color="${paint.bgLift}"/><stop offset=".58" stop-color="${paint.bg}"/><stop offset="1" stop-color="${paint.bg}"/>
      </radialGradient>
      <radialGradient id="${uid}-spot"><stop stop-color="#FFFFFF" stop-opacity="${light ? .9 : .14}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
      <linearGradient id="${uid}-fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFFFFF" stop-opacity="${light ? .32 : .24}"/><stop offset=".6" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
      <linearGradient id="${uid}-floor" x1="0" x2="1"><stop stop-color="${paint.ink}" stop-opacity="0"/><stop offset=".5" stop-color="${paint.ink}" stop-opacity=".22"/><stop offset="1" stop-color="${paint.ink}" stop-opacity="0"/></linearGradient>
      <mask id="${uid}-reflect"><rect x="0" y="${n(floor)}" width="${w}" height="${n(rect.h)}" fill="url(#${uid}-fade)"/></mask>
      <filter id="${uid}-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="13"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#${uid}-bg)"/>
    <ellipse cx="${n(cx)}" cy="${n(rect.y + rect.h * .5)}" rx="${n(Math.max(rect.w, rect.h) * .78)}" ry="${n(rect.h * .9)}" fill="url(#${uid}-spot)"/>
    <path d="M${land ? pad + 430 : 0} ${n(floor)}H${w}" stroke="url(#${uid}-floor)"/>
    <ellipse cx="${n(cx)}" cy="${n(floor + 3)}" rx="${n(rect.w * .42)}" ry="11" fill="#000" opacity="${light ? .3 : .75}" filter="url(#${uid}-soft)"/>
    <g mask="url(#${uid}-reflect)">${art.use(` transform="translate(0 ${n(2 * floor)}) scale(1 -1)"`)}</g>
    ${art.svg}
    ${head.svg}
    ${text.svg}
    <path d="M${pad} ${specTop - 10}H${land ? pad + col.w : w - pad}" stroke="${paint.ink}" stroke-opacity=".16"/>
    ${specRow(f, { x: pad, y: specTop, w: col.w, h: specH }, "studio")}
    ${foot.svg}`;
}

/* ---------------------------------------------------------------- C · Aurora 星云 */
function auroraLayout(f: Frame) {
  const { w, h, pad, land, story, paint, copy, uid, project } = f;
  const dark = paint.mode === "dark";
  const market = `${project.market ?? "GLOBAL"} EDITION`;
  const head = header(f, market, "wordmark", paint.accent);
  const chipW = measure(market, 11, 600, posterMono) + market.length * 1.5 + 26;
  const chip = `<rect x="${n(w - pad - chipW + 12)}" y="${head.y - 18}" width="${n(chipW)}" height="26" rx="13" fill="${paint.accent}" fill-opacity=".1" stroke="${paint.accent}" stroke-opacity=".5"/>`;
  const headerSvg = head.svg;
  const foot = footer(f, "aurora", land);
  const cardH = land ? 92 : story ? 108 : 96;
  const col = land ? { x: pad, w: 430 } : { x: pad, w: w - 2 * pad };
  const cardsTop = foot.top - (land ? 22 : 26) - cardH;
  const text = textStack(f, { ...col, y: 0, h: 0 }, cardsTop - (land ? 20 : 24), paint.accent,
    land ? { head: 36, headH: 92, subH: 44 } : story ? { head: 38, headH: 134, subH: 46 } : f.square ? { head: 38, headH: 88, subH: 24 } : { head: 42, headH: 100, subH: 46 });
  const apexY = land ? h * .78 : text.eyebrowY - 48;
  const artBox = land
    ? { x: pad + 480, y: head.y + 40, w: w - pad - (pad + 480), h: apexY - 26 - (head.y + 40) }
    : { x: pad + (w - 2 * pad) * .08, y: head.y + 44, w: (w - 2 * pad) * .84, h: apexY - 34 - (head.y + 44) };
  const art = productArt(copy, project, uid, artBox, paint, "bottom");
  const { rect } = art;
  const cx = rect.x + rect.w / 2;
  const edgeY = apexY + h * .07;
  const arc = land
    ? `M${-w * .2} ${n(h + 40)}Q${n(cx - 40)} ${n(apexY - h * .2)} ${n(w * 1.15)} ${n(apexY + h * .08)}`
    : `M${-w * .3} ${n(edgeY)}Q${w / 2} ${n(apexY - (edgeY - apexY))} ${w * 1.3} ${n(edgeY)}`;
  const blur = Math.round(Math.min(w, h) * .085);
  const stars = dark ? Array.from({ length: 28 }, (_, i) => `<circle cx="${(i * 137) % w}" cy="${n(((i * 89) % Math.max(60, apexY - 40)) + 18)}" r="${i % 5 ? .8 : 1.3}" fill="#FFFFFF" opacity="${(.22 + (i % 4) * .12).toFixed(2)}"/>`).join("") : "";
  return `
    <defs>
      <filter id="${uid}-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${blur}"/></filter>
      <filter id="${uid}-line" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      <linearGradient id="${uid}-arc" x1="0" x2="1"><stop stop-color="${paint.accent}" stop-opacity="0"/><stop offset=".5" stop-color="${paint.accent}"/><stop offset="1" stop-color="${paint.accent}" stop-opacity="0"/></linearGradient>
      <linearGradient id="${uid}-planet" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${dark ? paint.bgLift : "#FFFFFF"}" stop-opacity="${dark ? .55 : .75}"/><stop offset=".55" stop-color="${paint.bg}"/></linearGradient>
      <linearGradient id="${uid}-num" x1="0" x2="1"><stop stop-color="${paint.accent}"/><stop offset="1" stop-color="${paint.ink}"/></linearGradient>
      <linearGradient id="${uid}-cta" x1="0" x2="1"><stop stop-color="${paint.accent}"/><stop offset="1" stop-color="${paint.accent2}"/></linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="${paint.bg}"/>
    <g filter="url(#${uid}-glow)" opacity="${dark ? 1 : .85}">
      <ellipse cx="${n(w * .22)}" cy="${n(apexY * .62)}" rx="${n(w * .32)}" ry="${n(apexY * .36)}" fill="${paint.glow[0]}" opacity="${dark ? .6 : .75}"/>
      <ellipse cx="${n(w * .78)}" cy="${n(apexY * .42)}" rx="${n(w * .28)}" ry="${n(apexY * .3)}" fill="${paint.glow[1]}" opacity="${dark ? .42 : .7}"/>
      <ellipse cx="${n(w * .7)}" cy="${n(apexY * .9)}" rx="${n(w * .25)}" ry="${n(apexY * .2)}" fill="${paint.glow[2]}" opacity="${dark ? .32 : .6}"/>
    </g>
    ${stars}
    <path d="${arc}V${h + 60}H${-w * .3}Z" fill="url(#${uid}-planet)"/>
    <path d="${arc}" fill="none" stroke="url(#${uid}-arc)" stroke-width="6" filter="url(#${uid}-line)"/>
    <path d="${arc}" fill="none" stroke="url(#${uid}-arc)" stroke-width="1.4"/>
    <ellipse cx="${n(cx)}" cy="${n(rect.y + rect.h * .55)}" rx="${n(rect.w * .46)}" ry="${n(rect.h * .42)}" fill="${paint.accent}" opacity="${dark ? .18 : .22}" filter="url(#${uid}-glow)"/>
    ${art.svg}
    ${chip}${headerSvg}
    ${text.svg}
    ${specRow(f, { x: pad, y: cardsTop, w: col.w, h: cardH }, "aurora")}
    ${foot.svg}`;
}

export function buildProductPosterSvg(copy: ProductAdCopy, uid = "product-poster", project: PosterContext = {}): string {
  uid = uid.replace(/[^a-z\d_-]/gi, "") || "product-poster";
  const [w, h] = dimensions[copy.posterRatio] ?? dimensions.portrait;
  const theme: PosterTheme = Object.hasOwn(posterPalettes, copy.posterTheme) ? copy.posterTheme : defaultPosterTheme;
  const paint: PosterPalette = posterPalettes[theme];
  const layout = copy.posterLayout ?? defaultPosterLayout;
  const land = w > h;
  const frame: Frame = {
    w, h, land, story: copy.posterRatio === "story", square: w === h,
    pad: land ? 40 : Math.round(w * .062), uid, paint, copy, project,
  };
  const body = layout === "editorial" ? studioLayout(frame) : layout === "split-visual" ? auroraLayout(frame) : labLayout(frame);
  return `<svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${font}" role="img" aria-label="${escapeXml(copy.brand)} product poster">${body.replace("<!--disclaimer-->", "")}
  </svg>`;
}


export async function encodeProductImage(file: File): Promise<string> {
  if (file.size > 15 * 1024 * 1024 || !/^image\/(?:png|jpeg|webp)$/i.test(file.type)) {
    throw new Error("请选择 15 MB 以内的 PNG、JPEG 或 WebP 图片");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("当前浏览器无法处理图片");
    for (const edge of [900, 720, 540, 420, 320]) {
      const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/webp", 0.84);
      if (safeProductImage(url)) return url;
    }
    throw new Error("压缩后仍超过单图保存上限，请使用较小的图片");
  } finally {
    bitmap.close();
  }
}

/* ---------------------------------------------------------------- AI commercial posters (Seedream) */

/** Style templates; ids match the server (bridge/workbench/poster_ai.py). */
export const aiPosterTemplates = [
  ["spotlight", "暗场聚光", "黑色影棚 + 顶部光柱，产品悬浮于暗色岩石之上"],
  ["action", "极限运动", "运动实拍场景，阳光与动感，产品在使用中"],
  ["tech", "科技透视", "半透明透视，内部结构发出蓝光，配引线标注"],
  ["macro", "微距质感", "极近距离特写，展示材质与做工"],
  ["studio-white", "极简白", "纯白无缝影棚，柔光与轻阴影，克制留白"],
  ["aurora", "星云极光", "深空海军蓝 + 极光 + 地平线弧光"],
] as const;
export const defaultAiPosterTemplate = "spotlight";

export function posterSubject(copy: ProductAdCopy, project: PosterContext): "camera" | "audio" | "ring" | "watch" | "recorder" | "generic" {
  const identity = [project.name, copy.brand, copy.eyebrow].filter(Boolean).join(" ");
  if (/\b(action|camera|osmo|gopro|insta360)\b|相机|相機/i.test(identity)) return "camera";
  if (/\b(dingtalk|recorder|voice\s*recorder)\b|钉钉|釘釘|录音卡|錄音卡|录音笔|\bdingtalk\s*a1\b/i.test(identity) ||
      (/\bA1\b/.test(identity) && /录音|voice|meeting|note/i.test(identity))) return "recorder";
  if (/\b(headphones?|earbuds?|headsets?|earphones?|shokz|openfit|openrun|buds)\b|耳机|耳機/i.test(identity)) return "audio";
  if (/\bring\b|ringconn|pulse[ -]?ring|戒指|指輪/i.test(identity)) return "ring";
  if (/\bwatch\b|手表|手錶/i.test(identity)) return "watch";
  return "generic";
}

/** The product photo the model must reproduce: the user's upload, else the bundled official image. */
export function productReferenceImage(copy: ProductAdCopy, project: PosterContext): string | undefined {
  if (safeProductImage(copy.productImageDataUrl)) return copy.productImageDataUrl;
  const identity = [project.name, copy.brand, copy.eyebrow].filter(Boolean).join(" ");
  return officialArtwork.find(([pattern]) => pattern.test(identity))?.[1].href;
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Words a cut phrase must not end on ("… link to two", "… up to"), plus trailing separators and open brackets. */
const DANGLING_TAIL = /\s+(?:to|with|for|in|of|and|or|&|\+|the|a|an|up|via|on|at|by|from|two|three)$/i;
function tidyPhrase(text: string): string {
  let out = text.replace(/\s*\([^)]*$/, "").replace(/[\s,·–—\-:;(]+$/, "").trim();
  while (DANGLING_TAIL.test(out)) out = out.replace(DANGLING_TAIL, "").replace(/[\s,·–—\-:;(]+$/, "").trim();
  return out;
}

/**
 * Poster badge from a copy bullet: the bullet's first clause, as "value · caption" when it carries a measured value.
 * "20 m (65 ft) waterproof standalone — up to 60 m …" → "20 m · Waterproof standalone".
 */
function compactBadge(bullet: string): string {
  const text = bullet.trim();
  if (text.split(/\s+/).length <= 7 && !/\s[·—–]\s/.test(text)) return text;
  // The first clause carries the claim; later clauses add conditions that do not fit a badge.
  const head = tidyPhrase(text.split(/\s+[·—–]\s+|;\s+|,\s+|\s+\+\s+/)[0]);
  const hv = heroValue(head);
  if (hv) {
    const rest = tidyPhrase(head.replace(new RegExp(`${escapeRegExp(hv.num)}\\s*-?${escapeRegExp(hv.unit)}`, "i"), "")
      .replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").replace(/^[\s,·–—-]+/, "")
      .split(" ").filter(Boolean).slice(0, 5).join(" "));
    return rest ? `${hv.num} ${hv.unit} · ${rest.charAt(0).toUpperCase()}${rest.slice(1)}` : `${hv.num} ${hv.unit}`;
  }
  const words = head.split(/\s+/);
  if (words.length <= 8) return head;
  const short = tidyPhrase(head.split(/\s+(?:with|via|for)\s+/i)[0]);
  return short.split(/\s+/).length <= 8 ? short : tidyPhrase(words.slice(0, 7).join(" "));
}

/** Poster text prefilled from the verified copy: product name, headline, up to three short spec badges, CTA. */
export function defaultAiPosterText(copy: ProductAdCopy): AiPosterText {
  return {
    name: productName(copy.brand),
    headline: copy.headline.trim(),
    badges: copy.bullets.map((bullet) => bullet.trim()).filter(Boolean).slice(0, 3).map(compactBadge),
    cta: copy.cta.trim(),
  };
}

const localConceptTemplates: Record<string, { theme: PosterTheme; layout: ProductPosterLayout; tag: string }> = {
  spotlight: { theme: "dark-editorial", layout: "editorial", tag: "CONCEPT · SPOTLIGHT" },
  action: { theme: "sunset-promo", layout: "split-visual", tag: "CONCEPT · ACTION" },
  tech: { theme: "zhihu-blue", layout: "minimal-spec", tag: "CONCEPT · TECH X-RAY" },
  macro: { theme: "warm-luxury", layout: "editorial", tag: "CONCEPT · MACRO" },
  "studio-white": { theme: "clean-light", layout: "minimal-spec", tag: "CONCEPT · MINIMAL STUDIO" },
  aurora: { theme: "cyber-neon", layout: "split-visual", tag: "CONCEPT · AURORA" },
};

export function isLocalConceptPoster(record?: AiPosterRecord): boolean {
  return Boolean(record?.assetUrl?.startsWith("local-concept:"));
}

export function aiPosterFor(copy: ProductAdCopy): AiPosterRecord | undefined {
  return copy.posterSource === "vector" ? undefined : copy.aiPosters?.[copy.posterRatio];
}

/** The poster the app shows and exports: the AI or local-concept poster for this ratio when chosen, else the vector layout. */
export function buildPosterSvg(copy: ProductAdCopy, uid = "product-poster", project: PosterContext = {}): string {
  const ai = aiPosterFor(copy);
  if (ai && isLocalConceptPoster(ai)) {
    const style = localConceptTemplates[ai.template] ?? localConceptTemplates.spotlight;
    const text = copy.aiPosterText ?? defaultAiPosterText(copy);
    const conceptCopy: ProductAdCopy = {
      ...copy,
      brand: text.name || copy.brand,
      eyebrow: copy.eyebrow || style.tag,
      headline: text.headline || copy.headline,
      bullets: text.badges.length ? text.badges : copy.bullets,
      cta: text.cta || copy.cta,
      posterTheme: style.theme,
      posterLayout: style.layout,
    };
    const svg = buildProductPosterSvg(conceptCopy, uid, project);
    return svg.replace("<svg ", `<svg data-ai-poster="${escapeXml(ai.template)}" data-local-concept="1" `);
  }
  if (!ai || !/^\/api\/assets\/[A-Za-z0-9._-]+$/.test(ai.assetUrl)) return buildProductPosterSvg(copy, uid, project);
  const [w, h] = dimensions[copy.posterRatio] ?? dimensions.portrait;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(copy.brand)} AI poster" data-ai-poster="${escapeXml(ai.template)}"><image href="${ai.assetUrl}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></svg>`;
}
