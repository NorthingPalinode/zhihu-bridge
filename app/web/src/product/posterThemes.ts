export type PosterRatio = "portrait" | "square" | "landscape" | "story";
export type PosterTheme =
  | "zhihu-blue"
  | "clean-light"
  | "dark-editorial"
  | "warm-luxury"
  | "swiss-grid"
  | "cyber-neon"
  | "botanical-fresh"
  | "sunset-promo";

export const posterFont = "Arial, 'Microsoft YaHei', sans-serif";
export const posterMono = "'Courier New', 'Microsoft YaHei', monospace";

const heavy = "'Arial Black', Arial, 'Microsoft YaHei', sans-serif";
const condensed = "Impact, 'Arial Black', 'Microsoft YaHei', sans-serif";
const serif = "Georgia, 'Microsoft YaHei', serif";

export interface PosterPalette {
  name: string;
  paper: string;
  ink: string;
  field: string;
  accent: string;
  cta: string;
  ctaInk: string;
  displayFont: string;
  displayWeight: number;
}

export const posterPalettes = {
  "zhihu-blue": {
    name: "Kilian 科技蓝", paper: "#062458", ink: "#F5FAFF", field: "#056DE8", accent: "#F5FAFF",
    cta: "#F5FAFF", ctaInk: "#062458", displayFont: heavy, displayWeight: 900,
  },
  "clean-light": {
    name: "Dieter 极简白", paper: "#F8F7F3", ink: "#121418", field: "#056DE8", accent: "#121418",
    cta: "#121418", ctaInk: "#F8F7F3", displayFont: posterFont, displayWeight: 700,
  },
  "dark-editorial": {
    name: "黑曜旗舰版", paper: "#070A10", ink: "#F4F8FD", field: "#16325C", accent: "#7BE3E8",
    cta: "#F4F8FD", ctaInk: "#070A10", displayFont: heavy, displayWeight: 900,
  },
  "warm-luxury": {
    name: "Mucha 暖金", paper: "#F6EFE0", ink: "#281A10", field: "#B8863B", accent: "#B8863B",
    cta: "#281A10", ctaInk: "#F6EFE0", displayFont: serif, displayWeight: 700,
  },
  "swiss-grid": {
    name: "Bass 红黑", paper: "#F3EEE5", ink: "#111111", field: "#D9381E", accent: "#111111",
    cta: "#111111", ctaInk: "#F3EEE5", displayFont: condensed, displayWeight: 700,
  },
  "cyber-neon": {
    name: "赛博套印", paper: "#090518", ink: "#F5FAFF", field: "#FF2E93", accent: "#00F0FF",
    cta: "#00F0FF", ctaInk: "#090518", displayFont: heavy, displayWeight: 900,
  },
  "botanical-fresh": {
    name: "森系版画", paper: "#EAEFE6", ink: "#133A29", field: "#C96846", accent: "#133A29",
    cta: "#133A29", ctaInk: "#EAEFE6", displayFont: serif, displayWeight: 700,
  },
  "sunset-promo": {
    name: "Mondo 橙青", paper: "#0E3B49", ink: "#FBF3E4", field: "#E84A27", accent: "#FBF3E4",
    cta: "#FBF3E4", ctaInk: "#0E3B49", displayFont: condensed, displayWeight: 700,
  },
} satisfies Record<PosterTheme, PosterPalette>;

export const productPosterThemes = (Object.keys(posterPalettes) as PosterTheme[]).map((key) => {
  const paint = posterPalettes[key];
  return [key, paint.name, paint.paper, paint.field] as const;
});

export function pressMarks(theme: PosterTheme, w: number, h: number) {
  const { accent, ink } = posterPalettes[theme];
  const corners = [[16, 16, 1, 1], [w - 16, 16, -1, 1], [16, h - 16, 1, -1], [w - 16, h - 16, -1, -1]];
  return `<g fill="none" stroke="${ink}" stroke-opacity=".52">
    ${corners.map(([x, y, dx, dy]) => `<path d="M${x + dx * 12} ${y}h${-dx * 12}v${dy * 12}"/>`).join("")}
  </g>${theme === "warm-luxury" ? `<g fill="none" stroke="${accent}" stroke-opacity=".68">
    <rect x="19" y="19" width="${w - 38}" height="${h - 38}"/>
    <rect x="24" y="24" width="${w - 48}" height="${h - 48}"/>
  </g>` : ""}`;
}
