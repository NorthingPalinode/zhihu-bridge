import type { PosterRatio, PosterTheme } from "../engine/poster";
import type { ProductAdCopy } from "../mock/store";
import { posterDecoration, posterFont as font, posterPalettes } from "./posterThemes";

export { productPosterThemes } from "./posterThemes";

export type ProductPosterLayout = "editorial" | "split-visual" | "minimal-spec";
export const productPosterRatios = [
  ["portrait", "4:5 竖版"], ["square", "1:1 方图"], ["landscape", "16:9 横版"],
] as const;
export const productPosterLayouts = [
  ["editorial", "杂志大字"], ["split-visual", "左文右图"], ["minimal-spec", "参数卡片"],
] as const;

const dimensions: Record<PosterRatio, [number, number]> = {
  portrait: [720, 900], square: [800, 800], landscape: [960, 540],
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
  portrait: [576, 720], square: [600, 600], landscape: [720, 405],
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

function textIn(text: string, box: Box, fontSize: number, color: string, weight = 400, center = false, family = font) {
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
    let y = box.y;
    return lines.map(({ line, width, ascent, descent }) => {
      const baseline = y + ascent;
      y = baseline + descent + gap;
      return `<text x="${center ? box.x + box.w / 2 : box.x + 2}" y="${baseline}" text-anchor="${center ? "middle" : "start"}" fill="${color}" font-family="${family}" font-size="${size.toFixed(3)}" font-weight="${weight}" textLength="${width.toFixed(3)}" lengthAdjust="spacingAndGlyphs">${escapeXml(line)}</text>`;
    }).join("");
  }
}

export const safeProductImage = (url?: string) => typeof url === "string" && url.length <= 450_000 &&
  /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i.test(url);

function illustration(box: Box, copy: ProductAdCopy, paint: (typeof posterPalettes)[PosterTheme], uid: string) {
  const { x, y, w, h } = box;
  const ring = /(?:smart ring|pulsering)\b/i.test(copy.brand + " " + copy.eyebrow);
  const hasImage = safeProductImage(copy.productImageDataUrl);
  const gradient = `${uid}-product-metal`;
  const geom = ring ? `
    <ellipse cx="0" cy="0" rx="62" ry="88" fill="none" stroke="#102444" stroke-width="27" transform="translate(8 5)"/>
    <ellipse cx="0" cy="0" rx="62" ry="88" fill="none" stroke="url(#${gradient})" stroke-width="20"/>
    <ellipse cx="0" cy="0" rx="71" ry="97" fill="none" stroke="#E7F4FF" stroke-opacity=".65" stroke-width="1.3"/>
    <circle cx="45" cy="55" r="4" fill="#D8ECFF"/><circle cx="54" cy="42" r="3" fill="#D8ECFF"/>
  ` : `
    <rect x="-62" y="-81" width="122" height="156" rx="24" fill="#102444" transform="translate(9 9)"/>
    <rect x="-62" y="-81" width="122" height="156" rx="24" fill="url(#${gradient})" stroke="#E5F1FF" stroke-width="1.4"/>
    <rect x="-45" y="-63" width="88" height="96" rx="14" fill="#1B3658"/><path d="M-27 0h52m-40-15h28m-36 30h42" stroke="#A3C8FF" stroke-width="2" stroke-linecap="round"/>
    <circle cx="0" cy="54" r="7" fill="none" stroke="#1B3658" stroke-width="2"/>
  `;
  const scale = Math.min(w / 192, h / 235);
  const badge = copy.bulletTraces?.find((trace) => trace.unitTag || trace.conflictDecision);
  const spec = (badge?.unitTag || badge?.conflictDecision || "").match(/\d+(?:\.\d+)?\s*(?:ft|g|oz)\b/i)?.[0];
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${paint.cardRadius}" fill="${paint.card}" fill-opacity="${paint.cardOpacity}" stroke="${paint.border}" stroke-opacity=".72"/>
    ${hasImage
      ? `<image x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" preserveAspectRatio="xMidYMid meet" href="${escapeXml(copy.productImageDataUrl!)}"/>`
      : `<defs><linearGradient id="${gradient}" x2="100%" y2="90%"><stop stop-color="#ECF6FF"/><stop offset=".25" stop-color="#6580A0"/><stop offset=".48" stop-color="#E7F4FF"/><stop offset=".76" stop-color="#445F81"/><stop offset="1" stop-color="#A6C1DF"/></linearGradient></defs>
      <ellipse cx="${x + w * 0.5}" cy="${y + h * 0.78}" rx="${w * 0.33}" ry="${h * 0.08}" fill="#071D38" opacity=".21"/>
      <g transform="translate(${x + w / 2} ${y + h * 0.46}) scale(${scale}) rotate(${ring ? -29 : -13})">${geom}</g>
      ${spec ? `<rect x="${x + w / 2 - 37}" y="${y + h - 28}" width="74" height="20" rx="10" fill="#102444"/>
      ${textIn(spec, { x: x + w / 2 - 34, y: y + h - 25, w: 68, h: 16 }, 11, "#fff", 700, true)}` : ""}`}`;
}

const marks = [
  '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M8 1v4m8-4v4m-8 14v4m8-4v4M1 8h4m-4 8h4m14-8h4m-4 8h4"/><rect x="9" y="9" width="6" height="6"/>',
  '<path d="M12 2C9 6 4 10 4 15a8 8 0 0016 0c0-5-5-9-8-13Z"/>',
  '<path d="M3 22C5 14 8 11 16 7M4 16C2 6 13 2 22 2c-1 12-8 20-17 16M8 13l6 1"/>',
];

export function buildProductPosterSvg(copy: ProductAdCopy, uid = "product-poster"): string {
  uid = uid.replace(/[^a-z\d_-]/gi, "");
  const [w, h] = dimensions[copy.posterRatio] ?? dimensions.portrait;
  const theme = Object.hasOwn(posterPalettes, copy.posterTheme) ? copy.posterTheme : "zhihu-blue";
  const paint = posterPalettes[theme];
  const layout = copy.posterLayout ?? "split-visual";
  const land = w > h;
  const p = land ? 44 : 46;
  const width = w - 2 * p;
  const top = p + 3;
  const footerH = copy.disclaimer ? (land ? 46 : 54) : 12;
  const footerY = h - p / 2 - footerH;
  const pillY = footerY - (land ? 48 : 60);
  const pillW = Math.min(width, land ? 330 : 380);
  const pillH = land ? 39 : 48;
  const pillX = (w - pillW) / 2;
  const ctaShape = theme === "cyber-neon"
    ? `<path d="M${pillX + 10} ${pillY}h${pillW - 10}v${pillH - 10}l-10 10H${pillX}v-${pillH - 10}Z" fill="${paint.pill}"/>`
    : `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="${Math.min(paint.ctaRadius, pillH / 2)}" fill="${paint.pill}" stroke="${theme === "warm-luxury" ? paint.border : paint.pill}"/>`;
  const titleY = top + 37;
  const titleH = land ? 95 : layout === "editorial" ? 192 : 156;
  const captionH = land ? 51 : 82;
  const captionY = titleY + titleH + 5;
  const contentY = captionY + captionH + 10;
  const contentH = pillY - contentY - 13;
  const imageW = layout === "split-visual" ? width * 0.45 : width * 0.30;
  const specCardW = (width - 24) / 3;
  const filled = copy.bullets.slice(0, 3).filter((bullet) => bullet.trim());
  const textW = width - imageW - 24;
  const titleW = layout === "minimal-spec" ? width - imageW - 24 : width;
  const imageBox = layout === "minimal-spec"
    ? { x: w - p - imageW, y: titleY, w: imageW, h: titleH + captionH }
    : { x: w - p - imageW, y: contentY, w: imageW, h: contentH };
  const numberRail = theme === "swiss-grid";
  const numberLabel = (i: number, x: number, y: number) => textIn(String(i + 1).padStart(2, "0"),
    { x, y, w: 24, h: 16 }, 12, paint.accent, 700, false, "'Courier New', monospace");
  const card = ({ x, y, w, h }: Box) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${paint.cardRadius}"
    fill="${paint.card}" fill-opacity="${paint.cardOpacity}" stroke="${paint.border}" stroke-opacity=".65"/>`;
  const bullets = filled.map((bullet, i) => {
    if (layout === "minimal-spec") {
      const x = p + i * (specCardW + 12);
      const inset = numberRail ? 39 : 13;
      return card({ x, y: contentY, w: specCardW, h: contentH }) +
        (numberRail ? numberLabel(i, x + 8, contentY + 16) : "") +
        textIn(bullet, { x: x + inset, y: contentY + 16, w: specCardW - inset - 13, h: contentH - 27 }, land ? 21 : 24, paint.ink, 700);
    }
    const rowH = contentH / Math.max(1, filled.length);
    const y = contentY + i * rowH;
    const offset = numberRail || layout === "split-visual" ? 41 : 12;
    const mark = numberRail ? numberLabel(i, p + 10, y + 8)
      : layout === "split-visual"
        ? `<g transform="translate(${p + 10} ${y + 8})" fill="none" stroke="${paint.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${marks[i]}</g>`
        : "";
    return card({ x: p, y, w: textW, h: rowH - 4 }) + mark +
      textIn(bullet, { x: p + offset, y: y + 6, w: textW - offset - 10, h: rowH - 13 }, land ? 19 : 23, paint.ink, 700);
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${font}" role="img" aria-label="${escapeXml(copy.brand)} product poster">
    <defs><linearGradient id="${uid}-bg" x2="100%" y2="100%"><stop stop-color="${paint.bg}"/><stop offset="1" stop-color="${paint.end}"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#${uid}-bg)"/>
    ${posterDecoration(theme, uid, w, h)}
    ${layout === "editorial" ? `<path d="M${p} ${top + 27}h${width}" stroke="${paint.border}"/>` : ""}
    ${textIn([copy.brand, copy.eyebrow].filter(Boolean).join(" · "), { x: p, y: top, w: width, h: 25 }, 16, paint.soft, 700)}
    ${textIn(copy.headline, { x: p, y: titleY, w: titleW, h: titleH }, land ? 47 : layout === "editorial" ? 68 : 53, paint.ink, paint.displayWeight, false, paint.displayFont)}
    ${textIn(copy.subheadline, { x: p, y: captionY, w: titleW, h: captionH }, land ? 16 : 19, paint.soft)}
    ${bullets}
    ${illustration(imageBox, copy, paint, uid)}
    ${copy.cta ? `${ctaShape}
    ${textIn(copy.cta, { x: pillX + 13, y: pillY + 8, w: pillW - 26, h: pillH - 15 }, land ? 18 : 22, paint.pillInk, 700, true)}` : ""}
    ${textIn(copy.disclaimer ?? "", { x: p, y: footerY + 5, w: width, h: footerH - 5 }, land ? 13 : 15, paint.soft, 400, true)}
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
