"use client";
import { useEffect, useRef, useState } from "react";
import { defineProperties } from "./figma-shim";

// Background wave pair that joins the section above (entry) to the section below (exit).
// x values are in 1440-wide design units; slopes are dx/dy.
export default function Waves({ entryX = 1102, entrySlope = 0.6, exitX = 600, exitSlope = 0.5 }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setS({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = s.w / 1440, H = s.h / k;
  const cx = (t: number) => {
    const h00 = 2 * t ** 3 - 3 * t ** 2 + 1, h10 = t ** 3 - 2 * t ** 2 + t, h01 = -2 * t ** 3 + 3 * t ** 2, h11 = t ** 3 - t ** 2;
    return h00 * entryX + h10 * entrySlope * H + h01 * exitX + h11 * exitSlope * H;
  };
  const line = (d: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120, y = t * H;
      const sl = (cx(Math.min(1, t + 0.001)) - cx(Math.max(0, t - 0.001))) / (H * 0.002);
      const n = Math.hypot(1, sl);
      pts.push(`${((cx(t) + d / n) * k).toFixed(1)},${((y - (d * sl) / n) * k).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  return (
    <div ref={ref} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      <svg width={s.w} height={s.h} style={{ display: "block", overflow: "visible" }}>
        <polyline points={line(-12)} fill="none" stroke="#FF6B1A" strokeWidth={1.25} />
        <polyline points={line(12)} fill="none" stroke="#8E94BE" strokeWidth={1.25} />
      </svg>
    </div>
  );
}

defineProperties(Waves, {
  entryX: { type: "number", label: "Entry x", defaultValue: 1102 },
  entrySlope: { type: "number", label: "Entry slope", defaultValue: 0.6 },
  exitX: { type: "number", label: "Exit x", defaultValue: 600 },
  exitSlope: { type: "number", label: "Exit slope", defaultValue: 0.5 },
});
