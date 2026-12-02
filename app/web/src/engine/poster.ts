export type PosterRatio = "portrait" | "square" | "landscape";
export type PosterTheme = "zhihu-blue" | "clean-light" | "dark-editorial" | "warm-luxury"
  | "swiss-grid" | "cyber-neon" | "botanical-fresh" | "sunset-promo";

export interface PosterSpec {
  brand: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  bullets: string[];
  cta: string;
  marketLabel: string;
  ratio: PosterRatio;
  theme: PosterTheme;
}

const RATIO_DIMS: Record<PosterRatio, { w: number; h: number; label: string }> = {
  portrait: { w: 720, h: 900, label: "4:5 竖版海报" },
  square: { w: 800, h: 800, label: "1:1 社媒方图" },
  landscape: { w: 960, h: 540, label: "16:9 横版 Banner" },
};

export const POSTER_RATIOS: [PosterRatio, string][] = [
  ["portrait", RATIO_DIMS.portrait.label],
  ["square", RATIO_DIMS.square.label],
  ["landscape", RATIO_DIMS.landscape.label],
];

export const POSTER_THEMES: [PosterTheme, string][] = [
  ["zhihu-blue", "知乎蓝"],
  ["clean-light", "极简白"],
  ["dark-editorial", "深空灰"],
];

function escXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines.length ? lines : [text.slice(0, maxChars)];
}

export function buildPosterSvg(spec: PosterSpec): string {
  const { w, h } = RATIO_DIMS[spec.ratio];
  const isLand = spec.ratio === "landscape";

  const palette =
    spec.theme === "zhihu-blue"
      ? {
          bg: "#056DE8",
          card: "rgba(255,255,255,0.10)",
          border: "rgba(255,255,255,0.22)",
          fg: "#FFFFFF",
          muted: "rgba(255,255,255,0.82)",
          accent: "#FFFFFF",
          ctaBg: "#FFFFFF",
          ctaFg: "#056DE8",
        }
      : spec.theme === "dark-editorial"
        ? {
            bg: "#0B111E",
            card: "#141D2F",
            border: "#26334B",
            fg: "#F8FAFC",
            muted: "#94A3B8",
            accent: "#3B8BFF",
            ctaBg: "#3B8BFF",
            ctaFg: "#FFFFFF",
          }
        : {
            bg: "#FFFFFF",
            card: "#F5F8FD",
            border: "#DDE5F0",
            fg: "#111827",
            muted: "#5B6576",
            accent: "#056DE8",
            ctaBg: "#056DE8",
            ctaFg: "#FFFFFF",
          };

  const pad = isLand ? 56 : 54;
  const headLines = wrapText(spec.headline, isLand ? 34 : 24, 3);
  const subLines = wrapText(spec.subheadline, isLand ? 56 : 40, 2);
  const headSize = isLand ? 42 : 46;
  const headLineH = Math.round(headSize * 1.18);
  const headStartY = isLand ? 148 : 176;
  const subStartY = headStartY + headLines.length * headLineH + 18;
  const bulletStartY = subStartY + subLines.length * 28 + (isLand ? 24 : 40);
  const ctaY = h - (isLand ? 86 : 104);

  const bulletItems = spec.bullets.slice(0, 3).map((b, i) => {
    const y = bulletStartY + i * (isLand ? 38 : 50);
    const trimmed = b.length > (isLand ? 62 : 46) ? `${b.slice(0, isLand ? 60 : 44)}…` : b;
    return `
      <g transform="translate(${pad}, ${y})">
        <circle cx="8" cy="-5" r="4" fill="${palette.accent}" />
        <text x="24" y="0" fill="${palette.fg}" font-size="${isLand ? 17 : 19}" font-weight="500" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif">${escXml(trimmed)}</text>
      </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${palette.bg}" />
  <rect x="${pad - 18}" y="${pad - 18}" width="${w - (pad - 18) * 2}" height="${h - (pad - 18) * 2}" rx="20" fill="${palette.card}" stroke="${palette.border}" stroke-width="1.5" />

  <!-- Top Brand & Market Tag -->
  <text x="${pad}" y="${pad + 24}" fill="${palette.accent}" font-size="15" font-weight="700" letter-spacing="1.8" font-family="Inter, -apple-system, sans-serif">${escXml(spec.brand.toUpperCase())}</text>
  <text x="${w - pad}" y="${pad + 24}" text-anchor="end" fill="${palette.muted}" font-size="14" font-weight="500" font-family="Inter, -apple-system, sans-serif">${escXml(spec.marketLabel)}</text>
  <line x1="${pad}" y1="${pad + 44}" x2="${w - pad}" y2="${pad + 44}" stroke="${palette.border}" stroke-width="1" />

  <!-- Eyebrow -->
  <text x="${pad}" y="${headStartY - 42}" fill="${palette.muted}" font-size="14" font-weight="600" letter-spacing="1.2" font-family="Inter, -apple-system, sans-serif">${escXml(spec.eyebrow.toUpperCase())}</text>

  <!-- Main Headline -->
  ${headLines
    .map(
      (line, idx) =>
        `<text x="${pad}" y="${headStartY + idx * headLineH}" fill="${palette.fg}" font-size="${headSize}" font-weight="700" letter-spacing="-0.8" font-family="Inter, -apple-system, sans-serif">${escXml(line)}</text>`
    )
    .join("\n  ")}

  <!-- Subheadline -->
  ${subLines
    .map(
      (line, idx) =>
        `<text x="${pad}" y="${subStartY + idx * 28}" fill="${palette.muted}" font-size="19" font-weight="400" font-family="Inter, -apple-system, sans-serif">${escXml(line)}</text>`
    )
    .join("\n  ")}

  <!-- Key Value Bullets -->
  ${bulletItems.join("\n")}

  <!-- Bottom CTA Pill + Compliance Mark -->
  <rect x="${pad}" y="${ctaY - 34}" width="240" height="50" rx="10" fill="${palette.ctaBg}" />
  <text x="${pad + 120}" y="${ctaY - 3}" text-anchor="middle" fill="${palette.ctaFg}" font-size="16" font-weight="700" font-family="Inter, -apple-system, sans-serif">${escXml(spec.cta)}</text>
  <text x="${w - pad}" y="${ctaY - 4}" text-anchor="end" fill="${palette.muted}" font-size="12" font-family="Inter, -apple-system, sans-serif">Verified by Zhihu Bridge</text>
</svg>`;
}
