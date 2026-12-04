import type { ProductAdCopy } from "../mock/store";
import ringHero from "./assets/pulsering-hero.png?inline";
import {
  posterFont as font,
  posterMono,
  posterPalettes,
  pressMarks,
  type PosterPalette,
  type PosterRatio,
  type PosterTheme,
} from "./posterThemes";

export { productPosterThemes } from "./posterThemes";

export type ProductPosterLayout = "editorial" | "split-visual" | "minimal-spec";
export const productPosterRatios = [
  ["portrait", "4:5 竖版"], ["square", "1:1 方图"], ["landscape", "16:9 横版"],
] as const;
export const productPosterLayouts = [
  ["editorial", "Mondo 大片"], ["split-visual", "Bass 撞色"], ["minimal-spec", "瑞士网格"],
] as const;

const dimensions: Record<PosterRatio, [number, number]> = {
  portrait: [720, 900], square: [800, 800], landscape: [960, 540], story: [540, 960],
};

export function productPosterSize(ratio: PosterRatio) {
  const [width, height] = dimensions[ratio];
  return [width * 2, height * 2];
}

async function rasterizePoster(svgMarkup: string): Promise<HTMLCanvasElement> {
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

function textIn(text: string, box: Box, fontSize: number, color: string, weight = 400, align: "start" | "middle" | "end" = "start", family = font) {
  if (!text.trim()) return "";
  for (let size = fontSize; ; size *= 0.89) {
    const lines = wrapMeasuredText(text, box.w - 5, size, weight, family).map((line) => {
      const metrics = canvasMetrics(line, size, weight, family);
      return {
        line,
        width: metrics?.width ?? measure(line, size, weight, family),
        ascent: Math.max(size * 0.93, metrics?.fontBoundingBoxAscent ?? 0, metrics?.actualBoundingBoxAscent ?? 0),
        descent: Math.max(size * 0.27, metrics?.fontBoundingBoxDescent ?? 0, metrics?.actualBoundingBoxDescent ?? 0),
      };
    });
    const gap = Math.max(1.5, size * 0.04);
    const height = lines.reduce((sum, line) => sum + line.ascent + line.descent, 0) + Math.max(0, lines.length - 1) * gap;
    if (height > box.h || lines.some((line) => line.width > box.w - 5)) continue;
    let y = box.y + (align === "middle" ? (box.h - height) / 2 : 0);
    return lines.map(({ line, width, ascent, descent }) => {
      const baseline = y + ascent;
      y = baseline + descent + gap;
      return `<text x="${align === "middle" ? box.x + box.w / 2 : align === "end" ? box.x + box.w - 2 : box.x + 2}" y="${baseline}" text-anchor="${align}" fill="${color}" font-family="${family}" font-size="${size.toFixed(3)}" font-weight="${weight}" textLength="${width.toFixed(3)}" lengthAdjust="spacingAndGlyphs">${escapeXml(line)}</text>`;
    }).join("");
  }
}

export const safeProductImage = (url?: string) => typeof url === "string" && url.length <= 450_000 &&
  /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i.test(url);

interface PosterContext {
  name?: string;
  market?: string;
}

function productArtwork(copy: ProductAdCopy, project: PosterContext, uid: string, size: number, paint: PosterPalette) {
  const identity = [project.name, copy.brand, copy.eyebrow].filter(Boolean).join(" ");
  const ring = /\bringconn\b|\bpulse[ -]?ring\b|\bsmart(?:[ -]+\w+){0,2}[ -]+ring\b|\bwearables?\b|戒指|指輪|可穿戴/i.test(identity);
  const uploaded = safeProductImage(copy.productImageDataUrl);
  const source = uploaded ? copy.productImageDataUrl! : ring ? ringHero : undefined;
  if (source) {
    const edge = size * (uploaded ? 0.92 : 1.18);
    return `
      <defs><radialGradient id="${uid}-shadow">
        <stop stop-color="${paint.paper}" stop-opacity=".72"/><stop offset="1" stop-color="${paint.paper}" stop-opacity="0"/>
      </radialGradient></defs>
      <ellipse cy="${size * .42}" rx="${size * .38}" ry="${size * .08}" fill="url(#${uid}-shadow)"/>
      <image x="${-edge / 2}" y="${-edge / 2}" width="${edge}" height="${edge}" preserveAspectRatio="xMidYMid meet" href="${source}"/>`;
  }

  let symbol: string;
  if (/\b(serum|skincare|essence|dropper)\b|精华|護膚|护肤/i.test(identity)) {
    symbol = `<path d="M-12-34v-19a12 12 0 0124 0v19m-23 9h22l6 12v66h-34v-66z"/>
      <rect x="-17" y="-40" width="34" height="16"/><path d="M-17 11h34v24h-34z" fill="${paint.paper}"/>
      <path d="M0 16q-11 14 0 15 11-1 0-15z"/>`;
  } else if (/\b(coffee|espresso|portafilter)\b|咖啡/i.test(identity)) {
    symbol = `<path d="M-45-20h43v12l-7 15h-28l-8-15zM-4-14h61v13H-4zM-30 7h13v13h-13z"/>
      <path d="M-49 35h50l-12 20h-27zM-44-33h43v6h-43zM-25 24h4v7h-4z"/>`;
  } else if (/\b(headphones?|earbuds?|headsets?|earphones?|shokz|openfit|openrun)\b|耳机|耳機/i.test(identity)) {
    symbol = `<path d="M-49 10v-13a49 49 0 0198 0v13h-9V-3a40 40 0 00-80 0v13zM-48 15h18v36h-10l-8-11zM48 15H30v36h10l8-11z"/>
      <path d="M-19 27h7m6-9v19m12-14v9m6-5h7" fill="none" stroke="${paint.ink}" stroke-width="3"/>`;
  } else if (/\b(action|camera|osmo|dji)\b|相机|相機/i.test(identity)) {
    symbol = `<rect x="-54" y="-32" width="108" height="72" rx="14"/>
      <rect x="-40" y="-42" width="22" height="10" rx="3"/>
      <circle cx="-18" cy="4" r="24" fill="${paint.paper}"/>
      <circle cx="-18" cy="4" r="16" fill="${paint.ink}"/>
      <circle cx="-18" cy="4" r="7" fill="${paint.paper}"/>
      <circle cx="-13" cy="-2" r="2.5" fill="${paint.ink}"/>
      <rect x="14" y="-16" width="28" height="36" rx="4" fill="${paint.paper}"/>
      <rect x="19" y="-11" width="18" height="26" rx="2" fill="${paint.ink}"/>`;
  } else {
    symbol = `<path d="M0-59 54-29v58L0 59l-54-30v-58z"/>
      <path d="M-54-29 0 2l54-31M0 2v57M-30-28 0-45l30 17" fill="none" stroke="${paint.paper}" stroke-width="3"/>`;
  }

  return `<g transform="scale(${size / 158})" fill="${paint.ink}">${symbol}</g>`;
}

function visualStage(box: Box, copy: ProductAdCopy, project: PosterContext, theme: PosterTheme,
  layout: ProductPosterLayout, uid: string, canvasWidth: number, landscape: boolean) {
  const { x, y, w, h } = box;
  const { paper, ink, field, accent } = posterPalettes[theme];
  const split = layout === "split-visual";
  const grid = layout === "minimal-spec";
  const size = Math.min(h, w) * (grid ? .94 : .98);
  const cx = x + w * (split && !landscape ? .58 : .5);
  const cy = y + h * .49;
  const r = size * .41;
  const arch = `M${-r} ${r}V0 A${r} ${r} 0 0 1 ${r} 0V${r}Z`;
  const motif = theme === "warm-luxury" ? `<path d="${arch}" fill="${field}"/>
    <path d="${arch}" transform="scale(1.08)" stroke="${accent}" fill="none"/>`
    : theme === "botanical-fresh" ? `<path d="M${-r} ${r * .74}Q${-r * 1.22} ${-r * .76} 0 ${-r}T${r} ${r * .45}Q0 ${r * 1.03} ${-r} ${r * .74}Z" fill="${field}"/>`
    : `<circle r="${r}" fill="${split ? paper : field}" ${split ? 'fill-opacity=".62"' : ""}/>
       ${theme === "cyber-neon" ? `<circle cx="5" cy="-4" r="${r}" fill="none" stroke="${accent}" stroke-width="2"/>` : ""}`;
  const bounds = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  const diagonal = landscape
    ? `M${x + w * .36} ${y}H${canvasWidth}V${y + h}H${x - w * .06}Z`
    : `M0 ${y}H${canvasWidth}V${y + h * .32}L0 ${y + h * .94}Z`;
  const gridLines = `<rect ${bounds} fill="url(#${uid}-grid)" stroke="${ink}" stroke-opacity=".38"/>
    <path d="M${x + 10} ${cy}H${x + w - 10}M${cx} ${y + 10}V${y + h - 10}" stroke="${accent}" stroke-opacity=".6" stroke-dasharray="5 5"/>
    <rect x="${x}" y="${y}" width="${Math.min(94, w * .19)}" height="5" fill="${accent}"/>`;
  const ticks = Array.from({ length: 48 }, (_, i) =>
    `<path transform="rotate(${i * 7.5})" d="M0 ${-r * 1.13}v${i % 6 === 0 ? 9 : 4}"/>`).join("");
  return `
    <defs>
      <pattern id="${uid}-grid" width="24" height="24" patternUnits="userSpaceOnUse" x="${x}" y="${y}">
        <path d="M24 0H0v24" fill="none" stroke="${ink}" stroke-opacity=".23"/>
      </pattern>
      <pattern id="${uid}-dots" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <circle cx="1.5" cy="1.5" r="1.05" fill="${ink}"/>
      </pattern>
      <radialGradient id="${uid}-dot-fade">
        <stop stop-color="white" stop-opacity=".1"/><stop offset=".57" stop-color="white" stop-opacity=".32"/>
        <stop offset=".8" stop-color="white" stop-opacity=".5"/><stop offset="1" stop-color="white" stop-opacity="0"/>
      </radialGradient>
      <mask id="${uid}-halftone">
        <ellipse cx="${cx}" cy="${cy}" rx="${Math.min(w * .5, r * 1.73)}" ry="${h * .50}" fill="url(#${uid}-dot-fade)"/>
      </mask>
    </defs>
    ${split ? `<path d="${diagonal}" fill="${field}"/><path d="${diagonal}" fill="url(#${uid}-dots)" opacity=".17"/>` : ""}
    ${grid ? gridLines : ""}
    <g transform="translate(${cx} ${cy})">${motif}</g>
    <rect ${bounds} fill="url(#${uid}-dots)" mask="url(#${uid}-halftone)"/>
    <g transform="translate(${cx} ${cy})">
      <g fill="none" stroke="${accent}">
        <circle r="${r * .72}" stroke-opacity=".42"/>
        <circle r="${r * 1.06}" stroke-opacity=".58"/>
        <circle r="${r * 1.13}" stroke-opacity=".28"/>
        ${grid || theme === "dark-editorial" || theme === "cyber-neon" || theme === "clean-light" ? `<g stroke-opacity=".72">${ticks}</g>` : ""}
        ${!grid && !split ? `<path d="M${-r * 1.46} ${r * .28}Q${-r * .38} ${-r * .98} ${r * 1.42} ${-r * .43}" stroke-opacity=".76"/>` : ""}
      </g>
      ${productArtwork(copy, project, uid, size, posterPalettes[theme])}
      <path d="M${-r * 1.16 - 6} 0h12m-6-6v12M${r * 2.32 - 6} 0h12m-6-6v12" stroke="${accent}" stroke-opacity=".82"/>
    </g>`;
}

function specMatrix(copy: ProductAdCopy, box: Box, paint: PosterPalette, layout: ProductPosterLayout) {
  const { x, y, w, h } = box;
  const bullets = copy.bullets.slice(0, 3).filter((bullet) => bullet.trim());
  if (!bullets.length) return "";
  const rows = layout === "split-visual";
  const cellW = rows ? w : w / bullets.length;
  const cellH = rows ? h / bullets.length : h;
  const rule = (d: string) => `<path d="${d}" stroke="${paint.ink}" stroke-opacity=".54"/>`;
  return rule(`M${x} ${y}h${w}M${x} ${y + h}h${w}`) + bullets.map((bullet, i) => {
    const col = x + (rows ? 0 : i * cellW);
    const row = y + (rows ? i * cellH : 0);
    const inset = rows ? 40 : 12;
    const label = (layout === "minimal-spec" ? "SPEC " : "") + String(i + 1).padStart(2, "0");
    return (i ? rule(rows ? `M${col} ${row}h${w}` : `M${col} ${row}v${h}`) : "") +
      `<g data-poster-field="bullet:${i}" style="cursor:pointer">` +
      textIn(label, { x: col + 10, y: row + 6, w: rows ? 26 : cellW - 22, h: 15 }, 11,
        paint.ink, 700, "start", posterMono) +
      textIn(bullet, { x: col + inset, y: row + (rows ? 3 : 24), w: cellW - inset - 10, h: cellH - (rows ? 6 : 31) },
        rows ? 16 : 18, paint.ink, 700) +
      `</g>`;
  }).join("");
}

export function buildProductPosterSvg(copy: ProductAdCopy, uid = "product-poster", project: PosterContext = {}): string {
  uid = uid.replace(/[^a-z\d_-]/gi, "") || "product-poster";
  const [w, h] = dimensions[copy.posterRatio] ?? dimensions.portrait;
  const theme = Object.hasOwn(posterPalettes, copy.posterTheme) ? copy.posterTheme : "zhihu-blue";
  const paint = posterPalettes[theme];
  const layout = copy.posterLayout ?? "split-visual";
  const minimal = layout === "minimal-spec";
  const split = layout === "split-visual";
  const land = w > h;
  const square = w === h;
  const story = copy.posterRatio === "story";
  const p = land ? 38 : story ? 36 : 44;
  const width = w - 2 * p;
  const textW = land ? (split ? 416 : 438) : width;
  const footerY = h - (land ? 56 : 71);
  const ctaY = footerY - (land ? 49 : 61);
  const ctaW = land ? 276 : 320;
  const ctaH = land ? 35 : 43;
  const specY = land ? (split ? 280 : 296) : ctaY - (split ? 114 : 100);
  const titleY = land || minimal ? 78 : story ? (split ? 465 : 500) : square ? (split ? 350 : 377) : (split ? 429 : 469);
  const titleH = land ? (split ? 132 : 140) : minimal ? (square ? 104 : 116) : story ? 128 : square ? 118 : 126;
  const subY = titleY + titleH + 3;
  const subH = land ? specY - subY - 9 : minimal ? 38 : specY - subY - 8;
  // Keep the editorial deck on one line when it fits at a readable size.
  const subSize = land ? 16 : layout === "editorial"
    ? Math.max(13, Math.min(18, 18 * (textW - 6) / Math.max(1, measure(copy.subheadline, 18, 400))))
    : 18;
  const art: Box = land
    ? { x: p + textW + 21, y: 73, w: width - textW - 21, h: footerY - 88 }
    : minimal
      ? { x: p, y: subY + subH + 8, w: width, h: specY - subY - subH - 22 }
      : { x: p, y: 70, w: width, h: titleY - 77 };
  const edition = project.market ? `NO.01 // ${project.market} EDITION` : "NO.01 // PRODUCT EDITION";
  const rules = `M${p} 59h${width}M${p} ${footerY}h${width}`;
  const cta = `<path d="M${p} ${ctaY}h${ctaW}v${ctaH - 9}l-9 9H${p}Z" fill="${paint.cta}"/>
    <path d="M${p + ctaW - 30} ${ctaY + ctaH / 2}h13m-5-5 5 5-5 5" fill="none" stroke="${paint.ctaInk}" stroke-width="1.5"/>
    ${textIn(copy.cta, { x: p + 13, y: ctaY + 4, w: ctaW - 54, h: ctaH - 8 },
      land ? 16 : 19, paint.ctaInk, 700, "middle")}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${font}" role="img" aria-label="${escapeXml(copy.brand)} product poster">
    <rect width="${w}" height="${h}" fill="${paint.paper}"/>
    ${visualStage(art, copy, project, theme, layout, uid, w, land)}
    ${pressMarks(theme, w, h)}
    <path d="${rules}" stroke="${paint.ink}" stroke-opacity=".52"/>
    ${textIn([copy.brand, copy.eyebrow].filter(Boolean).join(" · "), { x: p, y: 32, w: width - 220, h: 22 },
      13, paint.ink, 700, "start", posterMono)}
    ${textIn(edition, { x: w - p - 210, y: 32, w: 210, h: 22 }, 13, paint.ink, 700, "end", posterMono)}
    ${minimal ? `<rect x="${p}" y="58" width="60" height="4" fill="${paint.field}"/>` : ""}
    <g data-poster-field="headline" style="cursor:pointer">${textIn(copy.headline, { x: p - 2, y: titleY, w: textW, h: titleH }, land ? 58 : story ? 62 : 72,
      paint.ink, paint.displayWeight, "start", paint.displayFont)}</g>
    <g data-poster-field="subheadline" style="cursor:pointer">${textIn(copy.subheadline, { x: p, y: subY, w: textW, h: subH }, subSize, paint.ink)}</g>
    ${specMatrix(copy, { x: p, y: specY, w: textW, h: ctaY - specY - 15 }, paint, layout)}
    ${copy.cta.trim() ? `<g data-poster-field="cta" style="cursor:pointer">${cta}</g>` : ""}
    <g transform="translate(${w - p - 39} ${footerY + 13})">
      <path d="M0 0h11v11H0z" fill="${paint.field}"/><path d="M14 0h11v11H14z" fill="${paint.accent}"/>
      <path d="M28 0h11v11H28z" fill="none" stroke="${paint.ink}"/>
    </g>
    <g data-poster-field="disclaimer" style="cursor:pointer">${textIn(copy.disclaimer ?? "", { x: p, y: footerY + 10, w: width - 55, h: h - footerY - 29 },
      land ? 10.5 : 12, paint.ink, 400, "start", posterMono)}</g>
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
