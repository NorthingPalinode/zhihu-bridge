import { useEffect, useMemo, useRef, useState } from "react";
import kanshanLeft from "./assets/kanshan-frame-left.png";
import kanshanCenter from "./assets/kanshan-frame-center.png";
import kanshanRight from "./assets/kanshan-frame-right.png";

type HeroAct = "left" | "center" | "right";

const COLS = [1, 121, 243, 365, 489, 613, 737, 861, 985, 1107, 1229, 1349];
const ROWS = [
  { cy: 96, bend: -76 },
  { cy: 184, bend: -38 },
  { cy: 270, bend: -8 },
  { cy: 356, bend: 7 },
  { cy: 440, bend: 12 },
  { cy: 524, bend: 6 },
];
const ROW_RANGES: [number, number][] = [
  [1, 10], // 9 tiles
  [2, 9],  // 7 tiles
  [3, 8],  // 5 tiles
  [4, 7],  // 3 tiles
  [5, 6],  // 1 tile
];
const LINE_SPANS: [number, number][] = [
  [0, 11],
  [1, 10],
  [2, 9],
  [3, 8],
  [4, 7],
  [5, 6],
];
const COL_MAX_ROW = [0, 1, 2, 3, 4, 5, 5, 4, 3, 2, 1, 0];

const HERO_STORY_SEQUENCE: { act: HeroAct; duration: number }[] = [
  { act: "left", duration: 3400 },
  { act: "center", duration: 850 },
  { act: "right", duration: 3400 },
  { act: "center", duration: 850 },
];

const prefersReducedMotion = () =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

function yAt(rowIdx: number, x: number): number {
  const u = (x - 675) / 674;
  return +(ROWS[rowIdx].cy + ROWS[rowIdx].bend * u * u).toFixed(1);
}

function buildArcGeometry() {
  const tiles: { idx: number; d: string; cx: number; cy: number; outer: boolean; delay: number }[] = [];
  let idx = 0;
  ROW_RANGES.forEach(([cStart, cEnd], r) => {
    for (let c = cStart; c < cEnd; c++) {
      const x0 = COLS[c];
      const x1 = COLS[c + 1];
      const xm = (x0 + x1) / 2;
      const yt0 = yAt(r, x0);
      const ytm = yAt(r, xm);
      const yt1 = yAt(r, x1);
      const yb0 = yAt(r + 1, x0);
      const ybm = yAt(r + 1, xm);
      const yb1 = yAt(r + 1, x1);
      const cty = +(2 * ytm - 0.5 * (yt0 + yt1)).toFixed(1);
      const cby = +(2 * ybm - 0.5 * (yb0 + yb1)).toFixed(1);
      const d = `M${x0} ${yt0} Q${xm} ${cty} ${x1} ${yt1} L${x1} ${yb1} Q${xm} ${cby} ${x0} ${yb0} Z`;
      const outer = c === cStart || c === cEnd - 1 || r === 0;
      tiles.push({
        idx,
        d,
        cx: Math.round(xm),
        cy: Math.round((ytm + ybm) / 2),
        outer,
        delay: ((idx * 137) % 900) % 180,
      });
      idx++;
    }
  });

  const hLines = LINE_SPANS.map(([cStart, cEnd], r) => {
    const x0 = COLS[cStart];
    const x1 = COLS[cEnd];
    const xm = (x0 + x1) / 2;
    const y0 = yAt(r, x0);
    const ym = yAt(r, xm);
    const y1 = yAt(r, x1);
    const cyCtrl = +(2 * ym - 0.5 * (y0 + y1)).toFixed(1);
    return `M${x0} ${y0} Q${xm} ${cyCtrl} ${x1} ${y1}`;
  });

  const vLines: { x: number; y1: number; y2: number }[] = [];
  for (let c = 1; c <= 10; c++) {
    const x = COLS[c];
    vLines.push({ x, y1: yAt(0, x), y2: yAt(COL_MAX_ROW[c], x) });
  }

  const topCtrl = +(2 * yAt(0, 675) - 0.5 * (yAt(0, COLS[1]) + yAt(0, COLS[10]))).toFixed(1);
  const silhouettePath = [
    `M${COLS[1]} ${yAt(0, COLS[1])} Q675 ${topCtrl} ${COLS[10]} ${yAt(0, COLS[10])}`,
    `L${COLS[10]} ${yAt(1, COLS[10])}`,
    `L${COLS[9]} ${yAt(1, COLS[9])}`,
    `L${COLS[9]} ${yAt(2, COLS[9])}`,
    `L${COLS[8]} ${yAt(2, COLS[8])}`,
    `L${COLS[8]} ${yAt(3, COLS[8])}`,
    `L${COLS[7]} ${yAt(3, COLS[7])}`,
    `L${COLS[7]} ${yAt(4, COLS[7])}`,
    `L${COLS[6]} ${yAt(4, COLS[6])}`,
    `L${COLS[6]} ${yAt(5, COLS[6])}`,
    `L${COLS[5]} ${yAt(5, COLS[5])}`,
    `L${COLS[5]} ${yAt(4, COLS[5])}`,
    `L${COLS[4]} ${yAt(4, COLS[4])}`,
    `L${COLS[4]} ${yAt(3, COLS[4])}`,
    `L${COLS[3]} ${yAt(3, COLS[3])}`,
    `L${COLS[3]} ${yAt(2, COLS[3])}`,
    `L${COLS[2]} ${yAt(2, COLS[2])}`,
    `L${COLS[2]} ${yAt(1, COLS[2])}`,
    `L${COLS[1]} ${yAt(1, COLS[1])}`,
    "Z",
  ].join(" ");

  return { tiles, hLines, vLines, silhouettePath };
}

/**
 * Tars.pro-inspired 1350x560 barrel-curved panoramic arc grid with live shutter
 * tile motion + 60fps mouse-tracking 3D Liu Kanshan 2-act choreography stage.
 */
export function HeroShowcase({
  zoneRef,
}: {
  zoneRef: React.RefObject<HTMLElement | null>;
}) {
  const geo = useMemo(() => buildArcGeometry(), []);
  const reduced = prefersReducedMotion();
  const [act, setAct] = useState<HeroAct>(reduced ? "center" : "left");

  const svgRef = useRef<SVGSVGElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const leftPropRef = useRef<HTMLDivElement>(null);
  const rightPropRef = useRef<HTMLDivElement>(null);
  const pointerActiveRef = useRef(false);

  // 1. Ambient 2-act Liu Kanshan choreography when pointer is not steering
  useEffect(() => {
    if (reduced) return;
    let step = 0;
    let timer = 0;
    const tick = () => {
      const cur = HERO_STORY_SEQUENCE[step % HERO_STORY_SEQUENCE.length];
      if (!pointerActiveRef.current) setAct(cur.act);
      step = (step + 1) % HERO_STORY_SEQUENCE.length;
      timer = window.setTimeout(tick, cur.duration);
    };
    timer = window.setTimeout(tick, 350);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  // 2. Ambient staggered shutter tile ripple
  useEffect(() => {
    if (reduced) return;
    let loopTimer = 0;
    const pendingTimers: number[] = [];

    const tickTiles = () => {
      const svg = svgRef.current;
      if (svg) {
        const tiles = Array.from(svg.querySelectorAll<SVGPathElement>(".zb-grid-tile"));
        if (tiles.length > 0) {
          const chosen = new Set<number>();
          while (chosen.size < Math.min(7, tiles.length)) {
            chosen.add(Math.floor(Math.random() * tiles.length));
          }
          tiles.forEach((tile, i) => {
            const shouldOpen = chosen.has(i);
            const delay = Math.floor(Math.random() * 480);
            const t = window.setTimeout(() => {
              tile.dataset.ambient = shouldOpen ? "1" : "0";
              if (!pointerActiveRef.current) {
                if (shouldOpen) {
                  tile.classList.add(i % 3 === 0 ? "is-lit" : "is-open");
                  tile.classList.remove(i % 3 === 0 ? "is-open" : "is-lit");
                } else {
                  tile.classList.remove("is-open", "is-lit");
                }
              }
            }, delay);
            pendingTimers.push(t);
          });
        }
      }
      loopTimer = window.setTimeout(tickTiles, 1650);
    };
    loopTimer = window.setTimeout(tickTiles, 260);
    return () => {
      window.clearTimeout(loopTimer);
      pendingTimers.forEach((t) => window.clearTimeout(t));
    };
  }, [reduced]);

  // 3. Smooth 60fps pointer-tracking 3D tilt + curved grid proximity wave
  useEffect(() => {
    if (reduced) return;
    let targetNx = 0;
    let targetNy = 0;
    let curNx = 0;
    let curNy = 0;
    let rafId = 0;

    const updateGrid = (clientX: number | null, clientY: number | null) => {
      const svg = svgRef.current;
      if (!svg) return;
      const tiles = svg.querySelectorAll<SVGPathElement>(".zb-grid-tile");
      if (!tiles.length) return;

      if (clientX === null || clientY === null) {
        tiles.forEach((tile) => {
          tile.classList.remove("is-lit");
          if (tile.dataset.outer === "1" && tile.dataset.ambient !== "1") {
            tile.classList.remove("is-open");
          }
        });
        return;
      }

      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const svgX = ((clientX - rect.left) / rect.width) * 1350;
      const svgY = ((clientY - rect.top) / rect.height) * 560;

      tiles.forEach((tile) => {
        const cx = Number(tile.dataset.cx || 675);
        const cy = Number(tile.dataset.cy || 260);
        const dist = Math.hypot(svgX - cx, svgY - cy);
        if (dist < 135) {
          tile.classList.add("is-lit");
          tile.classList.remove("is-open");
        } else if (dist < 270 || tile.dataset.outer === "1") {
          tile.classList.remove("is-lit");
          tile.classList.add("is-open");
        } else if (tile.dataset.ambient !== "1") {
          tile.classList.remove("is-lit", "is-open");
        }
      });
    };

    const onMove = (e: PointerEvent) => {
      const zone = zoneRef.current;
      if (!zone) {
        pointerActiveRef.current = false;
        return;
      }
      const rect = zone.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) {
        if (pointerActiveRef.current) updateGrid(null, null);
        pointerActiveRef.current = false;
        targetNx = 0;
        targetNy = 0;
        return;
      }
      pointerActiveRef.current = true;
      targetNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      targetNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

      if (targetNx < -0.22) setAct("left");
      else if (targetNx > 0.22) setAct("right");
      else setAct("center");

      updateGrid(e.clientX, e.clientY);
    };

    const animate = () => {
      curNx += (targetNx - curNx) * 0.12;
      curNy += (targetNy - curNy) * 0.12;

      const rig = rigRef.current;
      if (rig) {
        const rotY = +(curNx * 16).toFixed(2);
        const rotX = +(-curNy * 10).toFixed(2);
        const tx = +(curNx * 16).toFixed(2);
        const ty = +(curNy * 9).toFixed(2);
        rig.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg)`;

        if (leftPropRef.current) {
          leftPropRef.current.style.transform = `translate3d(${(curNx * 6).toFixed(1)}px, calc(-50% + ${(curNy * 5).toFixed(1)}px), 24px)`;
        }
        if (rightPropRef.current) {
          rightPropRef.current.style.transform = `translate3d(${(curNx * 6).toFixed(1)}px, calc(-50% + ${(curNy * 5).toFixed(1)}px), 24px)`;
        }
      }
      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafId = window.requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [reduced, zoneRef]);

  return (
    <>
      <svg
        ref={svgRef}
        className="zb-curved-grid"
        viewBox="0 0 1350 560"
        fill="none"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="zbArcGrad" x1="675" y1="60" x2="675" y2="525" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--arc-primary)" stopOpacity="0.08" />
            <stop offset="50%" stopColor="var(--arc-primary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--arc-primary)" stopOpacity="0.40" />
          </linearGradient>
          <radialGradient id="zbFlowOrb1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--arc-orb-1)" stopOpacity="0.42" />
            <stop offset="65%" stopColor="var(--arc-orb-2)" stopOpacity="0.14" />
            <stop offset="100%" stopColor="var(--arc-primary)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="zbFlowOrb2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--arc-orb-2)" stopOpacity="0.34" />
            <stop offset="70%" stopColor="var(--arc-primary)" stopOpacity="0.10" />
            <stop offset="100%" stopColor="var(--arc-primary)" stopOpacity="0" />
          </radialGradient>
          <clipPath id="zbSteppedClip">
            <path d={geo.silhouettePath} />
          </clipPath>
        </defs>

        <g clipPath="url(#zbSteppedClip)">
          <rect x="0" y="0" width="1350" height="560" fill="url(#zbArcGrad)" />
          <ellipse className="zb-flow-orb-1" cx="460" cy="240" rx="340" ry="180" fill="url(#zbFlowOrb1)" />
          <ellipse className="zb-flow-orb-2" cx="890" cy="310" rx="320" ry="190" fill="url(#zbFlowOrb2)" />
        </g>

        <g>
          {geo.tiles.map((t) => (
            <path
              key={t.idx}
              d={t.d}
              data-cx={t.cx}
              data-cy={t.cy}
              data-outer={t.outer ? "1" : "0"}
              className={`zb-grid-tile${t.outer ? " zb-grid-tile-outer" : ""}`}
              style={{ transitionDelay: `${t.delay}ms` }}
            />
          ))}
        </g>

        <g className="zb-grid-lines" strokeWidth="1">
          {geo.hLines.map((d, i) => (
            <path key={`h-${i}`} d={d} />
          ))}
          {geo.vLines.map((l, i) => (
            <line key={`v-${i}`} x1={l.x} y1={l.y1} x2={l.x} y2={l.y2} />
          ))}
        </g>
      </svg>

      <div className="zb-story-stage" data-hero-act={act} aria-hidden="true">
        <div ref={rigRef} className="zb-hero-3d-stage">
          {/* LEFT: Handheld bilingual copy/subtitle screen right at Liu Kanshan's left paw */}
          <div ref={leftPropRef} className="zb-hero-prop-left">
            <div className="zb-left-screen">
              <div className="zb-prop-bar" />
              <div className="zb-sub-lines">
                <div className="zb-sub-line zb-sub-line-1" />
                <div className="zb-sub-line zb-sub-line-2" />
                <div className="zb-sub-line zb-sub-line-3" />
              </div>
              <div className="zb-prop-bar sm" />
            </div>
          </div>

          <span className="zb-tap-ripple" style={{ display: act === "left" && !reduced ? "block" : "none" }} />

          {/* CENTER: 3-Keyframe Alpha-Keyed Liu Kanshan */}
          <div className="zb-kanshan-wrap">
            <img
              src={kanshanLeft}
              alt=""
              className="zb-kanshan-frame zb-kanshan-left"
              style={{ opacity: act === "left" ? 1 : 0 }}
            />
            <img
              src={kanshanCenter}
              alt=""
              className="zb-kanshan-frame"
              style={{ opacity: act === "center" ? 1 : 0 }}
            />
            <img
              src={kanshanRight}
              alt=""
              className="zb-kanshan-frame zb-kanshan-right"
              style={{ opacity: act === "right" ? 1 : 0 }}
            />
          </div>

          {/* RIGHT: Cuboid hardware product box with snapping localized Zhihu-Blue label */}
          <div ref={rightPropRef} className="zb-hero-prop-right">
            <div className="zb-box-lid" />
            <div className="zb-right-box">
              <div className="zb-prop-bar" />
              <div className="zb-magic-label">
                <div className="zb-label-sheen" />
                <span className="zb-label-line" />
                <span className="zb-label-dot" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
