export type PosterLayout = {
  background?: HTMLImageElement;
  title: string;
  titleRight: string;
  line: string;
  offer: string;
  /** Vertical focal point in [0, 1] when cover-cropping the image (0 = top, 0.5 = center, 1 = bottom). */
  focusY?: number;
  /** Horizontal focal point in [0, 1] when cover-cropping the image. */
  focusX?: number;
};

function tokenize(text: string): string[] {
  const out: string[] = [];
  let buf = "";
  const normalized = text.replace(/\r\n?/g, "\n").trim();
  for (const ch of normalized) {
    if (ch === "\n") {
      if (buf) {
        out.push(buf);
        buf = "";
      }
      out.push("\n");
      continue;
    }
    if (/\s/.test(ch)) {
      if (buf) {
        out.push(buf);
        buf = "";
      }
      continue;
    }
    // Treat CJK characters as individually wrappable tokens so mixed CN/EN lines wrap cleanly.
    if (/[\u3000-\u9fff\uf900-\ufaff]/.test(ch)) {
      if (buf) {
        out.push(buf);
        buf = "";
      }
      out.push(ch);
    } else {
      buf += ch;
    }
  }
  if (buf) out.push(buf);
  return out;
}

function joinTokens(prev: string, next: string): string {
  if (!prev) return next;
  const prevCjk = /[\u3000-\u9fff\uf900-\ufaff]$/.test(prev);
  const nextCjk = /^[\u3000-\u9fff\uf900-\ufaff]/.test(next);
  return prevCjk || nextCjk ? prev + next : prev + " " + next;
}

// This canvas is the exported file. If the entire claim won't fit, keep the
// review visible and disable export instead of silently clipping the promise.
export function drawRelease(canvas: HTMLCanvasElement, layout: PosterLayout): boolean {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;
  const { background, title, titleRight, line, offer, focusY = 0.28, focusX = 0.5 } = layout;

  const landscape = w > h * 1.15;
  const tall = h > w * 1.45;
  const unit = Math.min(w, h);
  const padX = Math.round(w * (landscape ? 0.055 : 0.06));
  const contentW = landscape ? Math.round(w * 0.64) : w - padX * 2;

  const font = (weight: number, size: number) => {
    ctx.font = weight + " " + Math.round(size) + 'px "Segoe UI", "PingFang SC", Arial, sans-serif';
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
    width = contentW,
    alignBottom = true
  ): boolean {
    const tokens = tokenize(s);
    if (!tokens.length) return true;
    for (let size = max; size >= min; size -= 2) {
      font(weight, size);
      const rows: string[] = [];
      let row = "";
      for (const tok of tokens) {
        if (tok === "\n") {
          rows.push(row);
          row = "";
          continue;
        }
        const trial = joinTokens(row, tok);
        if (ctx.measureText(trial).width > width && row) {
          rows.push(row);
          row = tok;
        } else {
          row = trial;
        }
      }
      if (row) rows.push(row);
      const lineHeight = size * 1.18;
      if (rows.length * lineHeight > bottom - top || rows.some((v) => ctx.measureText(v).width > width)) {
        continue;
      }
      ctx.fillStyle = color;
      if (alignBottom) {
        rows.forEach((r, j) => ctx.fillText(r, padX, bottom - size * 0.22 - (rows.length - 1 - j) * lineHeight));
      } else {
        rows.forEach((r, j) => ctx.fillText(r, padX, top + size * 0.92 + j * lineHeight));
      }
      return true;
    }
    return false;
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "#091530";
  ctx.fillRect(0, 0, w, h);

  if (background) {
    let scale = Math.max(w / background.naturalWidth, h / background.naturalHeight);
    if (background.naturalHeight * scale < h * 1.12) {
      scale = (h * 1.12) / background.naturalHeight;
    }
    const width = background.naturalWidth * scale;
    const height = background.naturalHeight * scale;
    const dx = (w - width) * Math.max(0, Math.min(1, focusX));
    const dy = (h - height) * Math.max(0, Math.min(1, focusY));
    ctx.drawImage(background, dx, dy, width, height);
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
    ctx.translate(w * 0.72, h * 0.28);
    ctx.rotate(-0.36);
    for (let j = 0; j < 18; j++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, unit * 0.52 - j * (unit * 0.017), unit * 0.21 - j * (unit * 0.008), 0, 0, 2 * Math.PI);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(161,221,255," + (0.18 + j * 0.024) + ")";
      ctx.stroke();
    }
    ctx.restore();
    text("“", padX - 16, h * 0.48, Math.round(unit * 0.27), "#bde9ff");
  }

  // Adaptive scrim for readability across vertical, square and widescreen ratios.
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  for (const [s, c] of [
    [0, "#020614c4"],
    [0.24, "#02061400"],
    [landscape ? 0.34 : 0.46, "#02061428"],
    [landscape ? 0.64 : 0.7, "#040c1cd9"],
    [1, "#030b1bf2"],
  ] as const) {
    shade.addColorStop(s, c);
  }
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  if (landscape) {
    const sideShade = ctx.createLinearGradient(0, 0, w * 0.78, 0);
    sideShade.addColorStop(0, "#030b1bcc");
    sideShade.addColorStop(0.55, "#030b1b66");
    sideShade.addColorStop(1, "#030b1b00");
    ctx.fillStyle = sideShade;
    ctx.fillRect(0, 0, w, h);
  }

  const topY = Math.round(h * (landscape ? 0.045 : 0.028));
  const headerBottom = topY + Math.round(unit * 0.068);
  const titleMax = Math.round(unit * 0.036);
  const titleMin = Math.round(unit * 0.022);
  const titleW = Math.round(w - padX * 2 - unit * 0.22);
  const titleFits = fit(title, topY, headerBottom, titleMax, titleMin, "#fff", 700, titleW, false);

  if (titleRight) {
    ctx.textAlign = "right";
    text(titleRight, w - padX, topY + Math.round(unit * 0.044), Math.round(unit * 0.025), "#d7eaff", 600);
    ctx.textAlign = "left";
  }

  const quoteTop = Math.round(h * (landscape ? 0.36 : tall ? 0.52 : 0.45));
  const quoteBottom = Math.round(h * (landscape ? 0.76 : tall ? 0.82 : 0.8));
  const barY = Math.round(h * (landscape ? 0.8 : tall ? 0.845 : 0.835));
  const offerTop = barY + Math.round(unit * 0.022);
  const offerBottom = Math.round(h * (landscape ? 0.94 : 0.955));

  const quoteMax = Math.round(unit * (landscape ? 0.076 : tall ? 0.088 : 0.084));
  const quoteMin = Math.round(unit * 0.034);
  const quoteFits = fit(background ? "“" + line + "”" : line, quoteTop, quoteBottom, quoteMax, quoteMin, "#fff", 700);

  ctx.fillStyle = "#88c9ff";
  ctx.fillRect(padX, barY, Math.round(unit * 0.095), Math.max(4, Math.round(unit * 0.0055)));

  const offerMax = Math.round(unit * 0.04);
  const offerMin = Math.round(unit * 0.024);
  const priceFits = fit(offer, offerTop, offerBottom, offerMax, offerMin, "#b4dcff", 600, contentW, false);

  return titleFits && quoteFits && priceFits;
}

export type ProductPosterSpec = {
  background: HTMLImageElement;
  brand: string;
  headline: string;
  hoursText: string;
  verifiedHours: string;
  passed: boolean;
  cta: string;
};

function roundBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const tokens = tokenize(text);
  const rows: string[] = [];
  let row = "";
  for (const tok of tokens) {
    if (tok === "\n") {
      rows.push(row);
      row = "";
      continue;
    }
    const trial = joinTokens(row, tok);
    if (ctx.measureText(trial).width > maxW && row) {
      rows.push(row);
      row = tok;
    } else {
      row = trial;
    }
  }
  if (row) rows.push(row);
  return rows;
}

export function drawProductRelease(canvas: HTMLCanvasElement, spec: ProductPosterSpec): void {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;
  const landscape = w > h;
  const { background, brand, headline, hoursText, verifiedHours, passed, cta } = spec;
  const displayHours = hoursText ? `${hoursText} h` : "-- h";
  const accent = passed ? "#10b981" : "#ef4444";
  const badgeBg = passed ? "rgba(6, 78, 59, 0.90)" : "rgba(127, 29, 29, 0.92)";
  const badgeStroke = passed ? "#34d399" : "#f87171";
  const badgeText = passed ? "#ecfdf5" : "#fef2f2";
  const badgeLabel = passed
    ? `✓ SPEC VERIFIED · ${verifiedHours}h`
    : `⚠ CLAIM BLOCKED · ${displayHours} ≠ ${verifiedHours}h`;

  const setFont = (weight: number, size: number) => {
    ctx.font = `${weight} ${Math.round(size)}px "Segoe UI", "PingFang SC", Arial, sans-serif`;
  };

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  if (!landscape) {
    // 4:5 Portrait (1080x1350): use full studio base art + live compliance badge & live spec panel.
    ctx.drawImage(background, 0, 0, w, h);

    // Top-right compliance badge pill in open dark margin.
    setFont(700, 24);
    const pillPadX = 24;
    const pillW = Math.min(w - 110, ctx.measureText(badgeLabel).width + pillPadX * 2);
    const pillH = 54;
    const pillX = w - 58 - pillW;
    const pillY = 58;
    roundBox(ctx, pillX, pillY, pillW, pillH, 27);
    ctx.fillStyle = badgeBg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = badgeStroke;
    ctx.stroke();
    ctx.fillStyle = badgeText;
    ctx.fillText(badgeLabel, pillX + pillPadX, pillY + 36);

    // Live-updated spec card cleanly replacing the baked-in "45 h / Continuous recording" block.
    const cardX = 56;
    const cardY = 472;
    const cardW = 372;
    const cardH = 186;
    roundBox(ctx, cardX, cardY, cardW, cardH, 18);
    ctx.fillStyle = passed ? "rgba(6, 12, 24, 0.96)" : "rgba(38, 10, 14, 0.96)";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = accent;
    ctx.stroke();

    setFont(800, 74);
    ctx.fillStyle = passed ? "#ffffff" : "#fecaca";
    ctx.fillText(displayHours, cardX + 24, cardY + 86);

    setFont(600, 26);
    ctx.fillStyle = "#dbeafe";
    ctx.fillText("Continuous recording", cardX + 24, cardY + 128);

    setFont(700, 21);
    ctx.fillStyle = passed ? "#6ee7b7" : "#fca5a5";
    ctx.fillText(
      passed ? `✓ Matches official spec (${verifiedHours} h)` : `✕ Exceeds official spec (${verifiedHours} h max)`,
      cardX + 24,
      cardY + 164
    );

    // If user customized headline in workbench, overlay clean dark band and render live headline.
    const defaultHeadline = "Every Meeting, Captured. With Everyone's Consent.";
    if (headline.trim() && headline.trim() !== defaultHeadline) {
      const topGrad = ctx.createLinearGradient(0, 128, 0, 410);
      topGrad.addColorStop(0, "#04070e");
      topGrad.addColorStop(0.82, "#060b16");
      topGrad.addColorStop(1, "rgba(6, 11, 22, 0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(48, 128, w - 96, 282);
      setFont(700, 56);
      ctx.fillStyle = "#ffffff";
      const rows = wrapLines(ctx, headline.trim(), w - 140).slice(0, 3);
      rows.forEach((r, idx) => ctx.fillText(r, 78, 198 + idx * 68));
    }

    // Bottom compliance footer bar.
    ctx.fillStyle = "rgba(4, 9, 20, 0.86)";
    ctx.fillRect(0, h - 76, w, 76);
    ctx.fillStyle = accent;
    ctx.fillRect(0, h - 76, w, 3);
    setFont(600, 22);
    ctx.fillStyle = passed ? "#a7f3d0" : "#fecaca";
    ctx.fillText(
      passed
        ? `US FTC Spec Gate · Verified ${verifiedHours} h · All-Party Consent Notice`
        : `US FTC Spec Gate · Export Blocked: Draft ${displayHours} ≠ Official ${verifiedHours} h`,
      58,
      h - 30
    );
    return;
  }

  // 16:9 Landscape (1920x1080): editorial widescreen ad with glowing hardware on right + live copy on left.
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, "#03060d");
  bgGrad.addColorStop(0.55, "#081428");
  bgGrad.addColorStop(1, "#040812");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Draw glowing hardware card from the right portion of the source artwork.
  const sx = background.naturalWidth * 0.37;
  const sy = background.naturalHeight * 0.25;
  const sw = background.naturalWidth * 0.62;
  const sh = background.naturalHeight * 0.72;
  const drawH = h * 0.88;
  const drawW = (sw / sh) * drawH;
  const drawX = w - drawW - 64;
  const drawY = (h - drawH) * 0.52;
  ctx.drawImage(background, sx, sy, sw, sh, drawX, drawY, drawW, drawH);

  // Soft left fade to seamlessly blend hardware backdrop into obsidian canvas.
  const seamGrad = ctx.createLinearGradient(drawX - 40, 0, drawX + 180, 0);
  seamGrad.addColorStop(0, "#060e1d");
  seamGrad.addColorStop(1, "rgba(6, 14, 29, 0)");
  ctx.fillStyle = seamGrad;
  ctx.fillRect(drawX - 40, 0, 220, h);

  const leftX = 96;
  const leftMaxW = Math.max(760, drawX - leftX - 48);

  // Top compliance badge pill
  setFont(700, 26);
  const pillW = ctx.measureText(badgeLabel).width + 52;
  roundBox(ctx, leftX, 76, pillW, 56, 28);
  ctx.fillStyle = badgeBg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = badgeStroke;
  ctx.stroke();
  ctx.fillStyle = badgeText;
  ctx.fillText(badgeLabel, leftX + 26, 113);

  // Brand eyebrow
  setFont(700, 30);
  ctx.fillStyle = "#93c5fd";
  ctx.fillText(`${brand || "DINGTALK A1"}  ·  AI VOICE RECORDER`, leftX, 198);

  // Live English headline
  setFont(800, 68);
  ctx.fillStyle = "#ffffff";
  const headRows = wrapLines(ctx, headline || "Every Meeting, Captured. With Everyone's Consent.", leftMaxW).slice(0, 3);
  headRows.forEach((r, idx) => ctx.fillText(r, leftX, 290 + idx * 84));

  // Live Spec Card
  const specY = 290 + headRows.length * 84 + 34;
  const specW = Math.min(leftMaxW, 820);
  const specH = 196;
  roundBox(ctx, leftX, specY, specW, specH, 22);
  ctx.fillStyle = passed ? "rgba(10, 24, 44, 0.92)" : "rgba(44, 12, 18, 0.92)";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = accent;
  ctx.stroke();

  setFont(800, 86);
  ctx.fillStyle = passed ? "#ffffff" : "#fecaca";
  ctx.fillText(displayHours, leftX + 36, specY + 104);

  const metricX = leftX + 36 + ctx.measureText(displayHours).width + 36;
  setFont(700, 32);
  ctx.fillStyle = "#f8fafc";
  ctx.fillText("Continuous Recording", metricX, specY + 74);
  setFont(600, 24);
  ctx.fillStyle = passed ? "#6ee7b7" : "#fca5a5";
  ctx.fillText(
    passed ? `✓ Official Spec Verified (${verifiedHours} h) · 60-Day Standby` : `✕ Exceeds Official Spec Limit (${verifiedHours} h max)`,
    metricX,
    specY + 118
  );
  setFont(500, 23);
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText("Two-way translation in 8 languages · Record only with everyone's consent", leftX + 36, specY + 164);

  // Bottom CTA + compliance notice
  const ctaY = Math.min(h - 148, specY + specH + 44);
  setFont(700, 28);
  const ctaLabel = cta || "Explore DingTalk A1";
  const ctaW = ctx.measureText(ctaLabel).width + 64;
  roundBox(ctx, leftX, ctaY, ctaW, 64, 32);
  ctx.fillStyle = passed ? "rgba(37, 99, 235, 0.25)" : "rgba(148, 163, 184, 0.14)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = passed ? "#60a5fa" : "#94a3b8";
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(ctaLabel, leftX + 32, ctaY + 42);

  setFont(500, 21);
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("US Market FTC Compliance · 64 GB Flagship / 32 GB Youth Edition", leftX, h - 38);
}
