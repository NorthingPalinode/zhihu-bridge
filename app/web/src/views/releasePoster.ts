type Layout = {
  background?: HTMLImageElement;
  title: string;
  titleRight: string;
  line: string;
  offer: string;
};

// This canvas is the exported file. If the entire claim won't fit, keep the
// review visible and disable export instead of silently clipping the promise.
export function drawRelease(canvas: HTMLCanvasElement, layout: Layout): boolean {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;
  const { background, title, titleRight, line, offer } = layout;

  const font = (weight: number, size: number) => {
    ctx.font = weight + " " + size + 'px "Segoe UI", Arial, sans-serif';
  };
  const text = (message: string, x: number, y: number, size: number, color = "#fff", weight = 700) => {
    font(weight, size);
    ctx.fillStyle = color;
    ctx.fillText(message, x, y);
  };

  function fit(
    s: string,
    top: number,
    bottom: number,
    max: number,
    min: number,
    color: string,
    weight = 700,
    width = w - 128
  ): boolean {
    for (let size = max; size >= min; size -= 2) {
      font(weight, size);
      const rows: string[] = [];
      let row = "";
      for (const word of s.trim().split(/\s+/)) {
        const trial = row ? row + " " + word : word;
        if (ctx.measureText(trial).width > width && row) {
          rows.push(row);
          row = word;
        } else {
          row = trial;
        }
      }
      rows.push(row);
      if (rows.length * size * 1.16 > bottom - top || rows.some((v) => ctx.measureText(v).width > width)) continue;
      ctx.fillStyle = color;
      rows.forEach((r, j) => ctx.fillText(r, 64, bottom - size * 0.22 - (rows.length - 1 - j) * size * 1.16));
      return true;
    }
    return false;
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "#091530";
  ctx.fillRect(0, 0, w, h);

  if (background) {
    const scale = Math.max(w / background.naturalWidth, h / background.naturalHeight);
    const width = background.naturalWidth * scale;
    const height = background.naturalHeight * scale;
    ctx.drawImage(background, (w - width) / 2, (h - height) * 0.29, width, height);
  } else {
    // Scripts without artwork get their own typographic treatment. Never
    // reuse the sample's characters or stills in a user's production.
    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, "#1749ba");
    sky.addColorStop(0.62, "#081c57");
    sky.addColorStop(1, "#0d1640");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.68, h * 0.28);
    ctx.rotate(-0.36);
    for (let j = 0; j < 18; j++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 560 - j * 18, 226 - j * 9, 0, 0, 2 * Math.PI);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(161,221,255," + (0.18 + j * 0.024) + ")";
      ctx.stroke();
    }
    ctx.restore();
    text("“", 48, h * 0.48, 296, "#bde9ff");
  }

  const shade = ctx.createLinearGradient(0, 0, 0, h);
  for (const [s, c] of [
    [0, "#020614bb"],
    [0.26, "#02061400"],
    [0.44, "#02061422"],
    [0.68, "#040c1cdb"],
    [1, "#030b1b"],
  ] as const) {
    shade.addColorStop(s, c);
  }
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  const titleFits = fit(title, 23, 93, 36, 24, "#fff", 700, 720);
  ctx.textAlign = "right";
  text(titleRight, w - 64, 83, 28, "#fff", 600);
  ctx.textAlign = "left";

  const quoteFits = fit(background ? "“" + line + "”" : line, 608, 1090, 94, 46, "#fff");
  ctx.fillStyle = "#88c9ff";
  ctx.fillRect(64, 1130, 102, 6);
  const priceFits = fit(offer, 1150, 1288, 44, 30, "#b4dcff", 600);

  return titleFits && quoteFits && priceFits;
}
