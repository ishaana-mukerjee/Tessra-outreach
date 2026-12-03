"use client";
import { useEffect, useRef, useState } from "react";
import Waves from "./waves";

/** Where the wave's centre line crosses a section edge, in 1440-wide design units. slope = dx/dy. */
export type WavePoint = { x: number; slope: number };

/**
 * The shared background waves for every section: waves.tsx, unchanged, plus the maths to place it.
 * waves.tsx draws its two lines 12px either side of the centre line and stops at its own box edge,
 * so a sloped line would start a few px inside the section and leave a gap at every boundary.
 * This wrapper extends the waves box OVERHANG px past both edges (the section's overflow-hidden
 * clips it) and solves waves.tsx's props so the centre line hits `top` exactly at the section's
 * top edge and `bottom` exactly at its bottom edge. Give the next section the same point as its
 * `top`, so position and angle carry across the boundary.
 */
const OVERHANG = 32;

/**
 * Below 768px the waves are faded so body text that crosses them stays readable. Keep the class in SectionWaves
 * (max-md:opacity-35) and hero.tsx's MobileHero (which reads this value) in step. 768px and up: full opacity.
 */
export const MOBILE_WAVE_OPACITY = 0.35;

const basis = (t: number) => [2 * t ** 3 - 3 * t ** 2 + 1, t ** 3 - 2 * t ** 2 + t, -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2];
const dbasis = (t: number) => [6 * t ** 2 - 6 * t, 3 * t ** 2 - 4 * t + 1, -6 * t ** 2 + 6 * t, 3 * t ** 2 - 2 * t];

function solveProps(H: number, P: number, a: WavePoint, b: WavePoint) {
  const t0 = P / H, t1 = 1 - t0;
  const row = (t: number) => { const h = basis(t); return [h[0], h[1] * H, h[2], h[3] * H]; };
  const drow = (t: number) => { const d = dbasis(t); return [d[0] / H, d[1], d[2] / H, d[3]]; };
  const A = [row(t0), drow(t0), row(t1), drow(t1)];
  const y = [a.x, a.slope, b.x, b.slope];
  for (let i = 0; i < 4; i++) {
    let m = i;
    for (let r = i + 1; r < 4; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]];
    [y[i], y[m]] = [y[m], y[i]];
    for (let r = 0; r < 4; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let c = i; c < 4; c++) A[r][c] -= f * A[i][c];
      y[r] -= f * y[i];
    }
  }
  const [entryX, entrySlope, exitX, exitSlope] = y.map((v, i) => v / A[i][i]);
  return { entryX, entrySlope, exitX, exitSlope };
}

export function SectionWaves({ top, bottom }: { top: WavePoint; bottom: WavePoint }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Next keeps the page you navigated away from mounted but hidden (cacheComponents → display: none). A 0×0 box
    // would divide by zero (NaN points, in our maths and in waves.tsx's own sizing), so while hidden waves.tsx isn't
    // rendered and the last real size is kept for when the page shows again.
    const ro = new ResizeObserver(() => {
      const w = el.offsetWidth, h = el.offsetHeight;
      setHidden(w === 0 || h === 0);
      if (w > 0 && h > 0) setBox({ w, h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = box ? box.w / 1440 : 1;
  // Slopes scale with width too (dx/dy in px = slope × k). At 1440 nothing changes; on narrow screens, where a
  // section is many design units tall, the line keeps a similar sway instead of swinging off-screen. Every section
  // uses the same k, so x and angle still match on both sides of each boundary. hero.tsx draws its wave the same way.
  const scaled = (w: WavePoint) => ({ x: w.x, slope: w.slope * k });
  const props = box ? solveProps(box.h / k, OVERHANG / k, scaled(top), scaled(bottom)) : null;
  return (
    <div
      ref={ref}
      aria-hidden
      data-wave-top={`${top.x},${top.slope}`}
      data-wave-bottom={`${bottom.x},${bottom.slope}`}
      className="pointer-events-none absolute inset-x-0 max-md:opacity-35"
      style={{ top: -OVERHANG, bottom: -OVERHANG }}
    >
      {props && !hidden && <Waves {...props} />}
    </div>
  );
}
