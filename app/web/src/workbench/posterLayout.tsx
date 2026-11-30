import satori from "satori";
import interRegular from "@fontsource/inter/files/inter-latin-400-normal.woff?url";
import interBold from "@fontsource/inter/files/inter-latin-700-normal.woff?url";
import { FORMAT_META, type PosterFormat, type PosterTheme, type PromoData } from "./exportAssets";

const colors = {
  nebula: ["#081631", "#eaf3ff", "#40d9f5", "#153154"],
  titanium: ["#f5f8fd", "#172642", "#225bcc", "#e4ebf7"],
  obsidian: ["#151414", "#fff9e7", "#e0bb69", "#32291e"],
};
let fonts: Promise<ArrayBuffer[]> | undefined;

export async function renderTypesetPoster(data: PromoData, format: PosterFormat, theme: PosterTheme): Promise<string> {
  const { w, h } = FORMAT_META[format];
  const [bg, ink, accent, card] = colors[theme];
  // Satori's Latin font cannot serve a missing glyph. Keep such posters in the browser renderer.
  const core = [data.shortBrand, data.headline, data.tagline, ...data.features, ...data.specs.flatMap((s) => [s.label, s.value])];
  if (core.some((s) => /[\u3000-\u9fff]/u.test(s.replaceAll("[待确认]", "")))) {
    throw new Error("Poster uses characters outside the bundled font");
  }
  fonts ??= Promise.all([interRegular, interBold].map(async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Poster font is unavailable");
    return res.arrayBuffer();
  }));
  const [regular, bold] = await fonts;
  const landscape = format === "landscape";
  const scale = Math.min(w, h) / 1080;
  const pending = !data.reviewed || data.hasUnresolved;
  const text = (value: string) => value.replaceAll("[待确认]", "[Pending verification]");
  const rows = data.features.slice(0, landscape ? 2 : 3);
  const specs = data.specs.slice(0, 3);
  return satori(
    <div style={{ width: w, height: h, display: "flex", flexDirection: "column", padding: 64 * scale,
      background: bg, color: ink, fontFamily: "Inter", justifyContent: "space-between", overflow: "hidden" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 * scale }}>
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "4px solid " + accent,
          paddingTop: 22 * scale, fontSize: 25 * scale, color: accent, fontWeight: 700 }}>
          <span>{data.shortBrand}</span>
          <span>{pending ? "DRAFT" : data.channelBadge}</span>
        </div>
        <div style={{ display: "flex", fontSize: (landscape ? 60 : 73) * scale, fontWeight: 700, lineHeight: 1.06,
          lineClamp: landscape ? 2 : 3 }}>{text(data.headline)}</div>
        <div style={{ display: "flex", fontSize: 29 * scale, lineHeight: 1.35, lineClamp: 2 }}>{text(data.tagline)}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 15 * scale }}>
        {rows.map((line, index) => <div key={index} style={{ display: "flex", padding: 20 * scale, fontSize: 26 * scale,
          borderRadius: 14 * scale, backgroundColor: card, lineHeight: 1.23, lineClamp: 2 }}>{text(line)}</div>)}
        {specs.length > 0 && <div style={{ display: "flex", gap: 14 * scale }}>
          {specs.map((s, index) => <div key={index} style={{ display: "flex", flexDirection: "column", flex: 1,
            color: ink, padding: 16 * scale, borderRadius: 14 * scale, backgroundColor: card, fontSize: 23 * scale, gap: 8 * scale }}>
            <div style={{ display: "flex", lineClamp: 1, color: accent }}>{s.label}</div>
            <div style={{ display: "flex", lineClamp: 2 }}>{text(s.value)}</div>
          </div>)}
        </div>}
      </div>
      <div style={{ display: "flex", fontSize: 21 * scale, color: accent }}>{pending ? "Draft · Pending verification" : data.disclaimer}</div>
    </div>,
    { width: w, height: h, fonts: [{ name: "Inter", data: regular, weight: 400 }, { name: "Inter", data: bold, weight: 700 }] },
  );
}

let renderer: Promise<typeof import("@resvg/resvg-wasm")> | undefined;

export async function rasterizeTypesetPoster(svg: string): Promise<Blob> {
  renderer ??= Promise.all([import("@resvg/resvg-wasm"), import("@resvg/resvg-wasm/index_bg.wasm?url")]).then(async ([resvg, asset]) => {
    await resvg.initWasm(fetch(asset.default));
    return resvg;
  });
  const { Resvg } = await renderer;
  const svgRenderer = new Resvg(svg);
  try {
    const image = svgRenderer.render();
    try {
      const bytes = new Uint8Array(image.asPng());
      return new Blob([bytes], { type: "image/png" });
    } finally {
      image.free();
    }
  } finally {
    svgRenderer.free();
  }
}
