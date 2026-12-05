export type PosterRatio = "portrait" | "square" | "landscape" | "story";
/**
 * Palette keys are kept from the first poster generation so saved projects still resolve;
 * each key now names a tech palette (see `name`).
 */
export type PosterTheme =
  | "clean-light"
  | "warm-luxury"
  | "botanical-fresh"
  | "swiss-grid"
  | "dark-editorial"
  | "zhihu-blue"
  | "cyber-neon"
  | "sunset-promo";

// Local system faces only: an SVG rasterized as an image cannot fetch web fonts.
export const posterFont = "'Segoe UI Variable Display', 'Segoe UI', 'SF Pro Display', -apple-system, 'Helvetica Neue', Arial, 'Microsoft YaHei', sans-serif";
export const posterNumeric = "Bahnschrift, 'DIN Alternate', 'DIN Condensed', 'Segoe UI Variable Display', 'Segoe UI', 'Microsoft YaHei', sans-serif";
export const posterMono = "'Cascadia Mono', Consolas, 'SF Mono', Menlo, 'Microsoft YaHei', monospace";

export interface PosterPalette {
  name: string;
  mode: "light" | "dark";
  /** Canvas base and the lighter centre used for studio light. */
  bg: string;
  bgLift: string;
  ink: string;
  muted: string;
  accent: string;
  /** Second accent for gradients and aurora glow. */
  accent2: string;
  /** Three soft glow colours for the aurora layout. */
  glow: [string, string, string];
}

export const posterPalettes = {
  "clean-light": {
    name: "冰川白", mode: "light", bg: "#ECEEF2", bgLift: "#FFFFFF", ink: "#0E1116", muted: "#5A616D",
    accent: "#FF4F00", accent2: "#FF8A3D", glow: ["#BFD7FF", "#FFD9C2", "#E1E6F5"],
  },
  "warm-luxury": {
    name: "香槟钛", mode: "light", bg: "#F1ECE3", bgLift: "#FFFDF8", ink: "#1C1813", muted: "#6B6255",
    accent: "#A8813F", accent2: "#D2B47A", glow: ["#F4DDB5", "#E9D3C2", "#F7EEDD"],
  },
  "botanical-fresh": {
    name: "薄荷青", mode: "light", bg: "#E6F0EE", bgLift: "#FAFFFE", ink: "#0C2420", muted: "#4C615C",
    accent: "#00A386", accent2: "#3CC9B0", glow: ["#B9EDE2", "#CFE6FF", "#E1F4EE"],
  },
  "swiss-grid": {
    name: "石墨红", mode: "light", bg: "#DDE0E5", bgLift: "#F7F8FA", ink: "#101215", muted: "#535965",
    accent: "#E5322D", accent2: "#FF6B5E", glow: ["#F3C9C7", "#D2D8E2", "#EEF0F3"],
  },
  "dark-editorial": {
    name: "曜石黑", mode: "dark", bg: "#07090D", bgLift: "#262B35", ink: "#F5F7FA", muted: "#98A1B1",
    accent: "#7FD1FF", accent2: "#3B82F6", glow: ["#1E3A8A", "#0E7490", "#334155"],
  },
  "zhihu-blue": {
    name: "知乎蓝", mode: "dark", bg: "#040C24", bgLift: "#123A7A", ink: "#F4F8FF", muted: "#9FB3D9",
    accent: "#56C8FF", accent2: "#1772F6", glow: ["#1D4ED8", "#06B6D4", "#7C3AED"],
  },
  "cyber-neon": {
    name: "极光紫", mode: "dark", bg: "#0A0618", bgLift: "#2B1A55", ink: "#F7F3FF", muted: "#B3A8CF",
    accent: "#C084FC", accent2: "#22D3EE", glow: ["#7C3AED", "#DB2777", "#0891B2"],
  },
  "sunset-promo": {
    name: "熔岩橙", mode: "dark", bg: "#0D0A08", bgLift: "#33251C", ink: "#FBF5EF", muted: "#B6A899",
    accent: "#FF7A1A", accent2: "#FFB347", glow: ["#9A3412", "#B45309", "#57534E"],
  },
} satisfies Record<PosterTheme, PosterPalette>;

export const defaultPosterTheme: PosterTheme = "clean-light";

/** [key, label, swatch base, swatch accent] for the palette picker. */
export const productPosterThemes = (Object.keys(posterPalettes) as PosterTheme[]).map((key) => {
  const paint: PosterPalette = posterPalettes[key];
  return [key, paint.name, paint.bg, paint.accent] as const;
});
