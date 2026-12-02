import type { PosterTheme } from "../engine/poster";

export const posterFont = "Arial, 'Microsoft YaHei', sans-serif";

export const posterPalettes = {
  "zhihu-blue": {
    name: "知乎蓝科技", bg: "#056DE8", end: "#0346AE", ink: "#fff", soft: "#E1EFFF", border: "#92C5FF", accent: "#D0EAFF",
    pill: "#fff", pillInk: "#0455B8", card: "#ECF6FF", cardOpacity: 0.14, cardRadius: 16, ctaRadius: 24,
    displayFont: "Arial, 'Microsoft YaHei', sans-serif", displayWeight: 700,
  },
  "clean-light": {
    name: "极简白画廊", bg: "#FFFFFF", end: "#FFFFFF", ink: "#101C2E", soft: "#49596F", border: "#B5BDC9", accent: "#056DE8",
    pill: "#056DE8", pillInk: "#fff", card: "#F2F5F8", cardOpacity: 1, cardRadius: 2, ctaRadius: 2,
    displayFont: "'Segoe UI', 'Microsoft YaHei', sans-serif", displayWeight: 600,
  },
  "dark-editorial": {
    name: "深空黑旗舰", bg: "#1C2534", end: "#070C16", ink: "#F3F7FC", soft: "#C2CEDD", border: "#788CA9", accent: "#8DBDFF",
    pill: "#A7CEFF", pillInk: "#0B253F", card: "#152236", cardOpacity: 0.94, cardRadius: 8, ctaRadius: 7,
    displayFont: "'Trebuchet MS', 'Microsoft YaHei', sans-serif", displayWeight: 700,
  },
  "warm-luxury": {
    name: "暖金轻奢", bg: "#FAF6F0", end: "#F2E6D6", ink: "#362618", soft: "#624729", border: "#B8863B", accent: "#B8863B",
    pill: "#6F471D", pillInk: "#fff", card: "#FFFDF8", cardOpacity: 0.88, cardRadius: 3, ctaRadius: 3,
    displayFont: "Georgia, serif", displayWeight: 700,
  },
  "swiss-grid": {
    name: "瑞士网格", bg: "#FFFFFF", end: "#FFFFFF", ink: "#111", soft: "#303030", border: "#3F3F3F", accent: "#E72C2A",
    pill: "#111", pillInk: "#fff", card: "#F3F3F3", cardOpacity: 0.98, cardRadius: 0, ctaRadius: 0,
    displayFont: "'Arial Black', Arial, 'Microsoft YaHei', sans-serif", displayWeight: 900,
  },
  "cyber-neon": {
    name: "赛博霓虹", bg: "#0B0719", end: "#1B103B", ink: "#EEF4FF", soft: "#D5D2FA", border: "#A186FF", accent: "#71FAF1",
    pill: "#71FAF1", pillInk: "#160E30", card: "#170E30", cardOpacity: 0.96, cardRadius: 0, ctaRadius: 0,
    displayFont: "'Courier New', monospace", displayWeight: 700,
  },
  "botanical-fresh": {
    name: "自然植萃", bg: "#EDF5F0", end: "#D7E9D8", ink: "#143D2B", soft: "#315743", border: "#739B80", accent: "#143D2B",
    pill: "#143D2B", pillInk: "#fff", card: "#F7FBF6", cardOpacity: 0.83, cardRadius: 26, ctaRadius: 24,
    displayFont: "'Palatino Linotype', Georgia, serif", displayWeight: 700,
  },
  "sunset-promo": {
    name: "活力暖阳", bg: "#E84A27", end: "#F59E0B", ink: "#27160E", soft: "#392315", border: "#682819", accent: "#64231C",
    pill: "#371913", pillInk: "#fff", card: "#fff", cardOpacity: 1, cardRadius: 12, ctaRadius: 12,
    displayFont: "Impact, 'Arial Black', 'Microsoft YaHei', sans-serif", displayWeight: 700,
  },
} satisfies Record<PosterTheme, {
  name: string; bg: string; end: string; ink: string; soft: string; border: string; accent: string;
  pill: string; pillInk: string; card: string; cardOpacity: number; cardRadius: number; ctaRadius: number;
  displayFont: string; displayWeight: number;
}>;

export const productPosterThemes = (Object.keys(posterPalettes) as PosterTheme[]).map((key) => {
  const paint = posterPalettes[key];
  return [key, paint.name, paint.bg, key === "sunset-promo" ? paint.end : paint.accent] as const;
});

export function posterDecoration(theme: PosterTheme, uid: string, w: number, h: number) {
  switch (theme) {
    case "zhihu-blue":
      return `<defs>
        <radialGradient id="${uid}-halo"><stop stop-color="#A9E2FF" stop-opacity=".34"/><stop offset="1" stop-color="#A9E2FF" stop-opacity="0"/></radialGradient>
        <pattern id="${uid}-dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#D0EAFF" opacity=".25"/></pattern>
      </defs>
      <ellipse cx="${w * .83}" cy="${h * .3}" rx="${w * .55}" ry="${h * .48}" fill="url(#${uid}-halo)"/>
      <rect x="${w * .58}" width="${w * .42}" height="${h * .44}" fill="url(#${uid}-dots)"/>`;
    case "clean-light":
      return `<path d="M20 ${h - 20}V20H${w - 20}V${h - 20}Z M${w * .78} 20v${h - 40}" fill="none" stroke="#DBE2E9"/>
      <path d="M20 92V20H92" fill="none" stroke="#056DE8" stroke-width="2"/>`;
    case "dark-editorial":
      return `<defs><radialGradient id="${uid}-beam" cx="80%" cy="38%" r="70%">
        <stop stop-color="#4D86CC" stop-opacity=".55"/><stop offset="1" stop-color="#0B101B" stop-opacity="0"/>
      </radialGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#${uid}-beam)"/>
      <rect x="17" y="17" width="${w - 34}" height="${h - 34}" fill="none" stroke="#6C84A1"/>
      <path d="M17 68V17h51 M${w - 68} ${h - 17}h51v-51" fill="none" stroke="#BBCDE3" stroke-width="2"/>`;
    case "warm-luxury":
      return `<g fill="none" stroke="#B8863B">
        <rect x="13" y="13" width="${w - 26}" height="${h - 26}"/>
        <rect x="20" y="20" width="${w - 40}" height="${h - 40}" stroke-opacity=".64"/>
        <path d="M${w - 69} 20l15 15 15-15 M20 ${h - 61}l14 14-14 14"/>
      </g>`;
    case "swiss-grid":
      return `<defs><pattern id="${uid}-rules" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0v40" fill="none" stroke="#E3E3E3"/>
      </pattern></defs>
      <rect width="${w}" height="${h}" fill="url(#${uid}-rules)"/>
      <rect width="16" height="${h * .49}" fill="#E72C2A"/>
      <rect y="${h * .49}" width="16" height="${h * .22}" fill="#111"/>
      <rect x="${w - 134}" y="18" width="90" height="8" fill="#E72C2A"/>`;
    case "cyber-neon":
      return `<defs><linearGradient id="${uid}-neon">
        <stop stop-color="#7454FF" stop-opacity="0"/><stop offset=".64" stop-color="#7454FF"/><stop offset="1" stop-color="#71FAF1"/>
      </linearGradient></defs>
      <path d="M${w * .45} 0H${w}v${h * .55}Z" fill="#4A297E" opacity=".24"/>
      <path d="M${w * .45} 3H${w} M${w} ${h * .55}L${w * .45} 3" fill="none" stroke="url(#${uid}-neon)" stroke-width="4"/>
      <path d="M20 61V20h41m-32 0v9m9-9v5m9-5v9 M${w - 20} ${h - 61}v41h-41m32 0v-9m-9 9v-5m-9 5v-9" fill="none" stroke="#71FAF1"/>`;
    case "botanical-fresh":
      return `<path d="M${w * .53} 0Q${w * .54} ${h * .21} ${w * .82} ${h * .25}Q${w} ${h * .27} ${w} ${h * .58}V0Z" fill="#BFD9C5"/>
      <path d="M${w * .77} 0Q${w * .92} ${h * .13} ${w} ${h * .34}m-68 -55q-34 -5 -54 8q45 27 71 13" fill="none" stroke="#5D8A6E" opacity=".52"/>
      <path d="M0 ${h * .88}Q${w * .18} ${h * .83} ${w * .37} ${h}H0Z" fill="#BFD9C5" opacity=".66"/>`;
    case "sunset-promo":
      return `<circle cx="${w * .91}" cy="${h * .11}" r="${h * .19}" fill="#FFDE64" opacity=".58"/>
      <path d="M${w * .68} 0L${w} ${h * .35}M${w * .74} 0L${w} ${h * .28}" stroke="#FFF2BD" stroke-width="3" opacity=".62"/>
      <path d="M0 ${h * .85}L${w} ${h * .72}V${h}H0Z" fill="#FFF4D7" opacity=".29"/>`;
  }
}
