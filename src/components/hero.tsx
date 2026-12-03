"use client";
import { defineProperties } from "./figma-shim";
import * as React from "react";
import { trackAttrs } from "@/lib/track";

/**
 * Tessra – scroll-driven hero story for a Figma Sites code layer.
 * Draws the isometric line-art fleet live (SVG), so trucks rotate, the orange
 * truck drives to the station, and copy/captions animate – all scrubbed by scroll.
 * v2: time-based smoothing, continuous camera path, one calm caption slot.
 * v3: new truck model (cab-over with deflector, grille, marker lights, bumper), dark palette.
 */

type Props = {
  headline?: string;
  body?: string;
  trust?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  caption1?: string;
  caption2?: string;
  caption3?: string;
  skipHref?: string;
  scrollScreens?: number;
  navOffset?: number;
};

const C = {
  n900: "#0D1129", n800: "#151A3A", n700: "#232A54", n500: "#3E4675", n300: "#8E94BE", n100: "#E4E6F2",
  o700: "#D24A00", o600: "#F05A00", o500: "#FF6B1A", o300: "#FFB07A", v300: "#A9A5E6", glass: "#2A2F5E", white: "#FFFFFF",
  ink: "#FFFFFF", hair: "rgba(255,255,255,0.35)",
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
// smootherstep: zero velocity and acceleration at both ends, so phases blend without jolts
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: number[], b: number[], t: number) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const hex = (h: string) => h.startsWith("rgb") ? h.replace(/[^\d,]/g, "").split(",").map(Number) : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
};
const rotZ = (p: number[], th: number) => {
  const c = Math.cos(th), s = Math.sin(th);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};
const D = [1, 1, 1];
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// quadratic bezier through a control point: smooth path instead of two straight legs
const qb = (a: number[], c: number[], b: number[], t: number) => a.map((_, i) => (1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]);

const F0 = [90, 130, 20];
const FR = [400, 130, 20];
const FEND = [690, 80, 30];
function timeline(p: number) {
  // phase 1 (0.10–0.34): fleet rotates into view; phase 2 (0.40–0.92): orange truck drives to the station
  const r = ease(seg(p, 0.1, 0.34));
  const d = ease(seg(p, 0.4, 0.92));
  const th = lerp(-Math.PI / 2, 0, r);
  const s = lerp(4, 2, r);
  const art = lerp(0.2, 1, r);
  const truckX = lerp(0, 600, d);
  const f = qb(F0, FR, FEND, d);
  const ax = lerp(lerp(0.624, 0.362, r), 0.527, d);
  const ay = lerp(lerp(0.376, 0.541, r), 0.424, d);
  return {
    th, s, f, ax, ay, truckX, art,
    lit: ease(seg(p, 0.34, 0.42)),
    depot: ease(seg(p, 0.12, 0.34)),
    copy: 1 - ease(seg(p, 0.04, 0.18)),
    c1: ease(seg(p, 0.3, 0.38)) - ease(seg(p, 0.5, 0.56)),
    c2: ease(seg(p, 0.56, 0.62)) - ease(seg(p, 0.72, 0.78)),
    c3: ease(seg(p, 0.78, 0.84)),
    step: p < 0.53 ? 1 : p < 0.75 ? 2 : 3,
    bar: seg(p, 0, 0.92),
  };
}

// background waves: same curve as the "Waves (background)" layers in the sections below (y = 0 is the top of the next section)
const wcx = (y: number) => 720 + 520 * Math.sin((2 * Math.PI * (y + 420)) / 2300) + 170 * Math.sin((2 * Math.PI * y) / 950 + 1.3);
// sx scales the curve's x with the screen width (width / 1440), matching SectionWaves, so the hero's wave meets
// the next section's at every width. sx = 1 at 1440.
function wavePath(H: number, d: number, sx = 1) {
  const pts: string[] = [];
  for (let y = -H - 10; y <= 10; y += 5) {
    const k = sx * (wcx(y + 0.5) - wcx(y - 0.5)), n = Math.hypot(1, k);
    pts.push(`${(sx * wcx(y) + d / n).toFixed(1)},${(y - (d * k) / n + H).toFixed(1)}`);
  }
  return pts.join(" ");
}

type Shape = { d: number; pts: number[][]; fill?: string; stroke?: string; sw?: number; op?: number; closed?: boolean; dash?: string };

function buildScene(p: number, W: number, H: number): Shape[] {
  const T = timeline(p);
  const k = T.s * (W / 1440);
  const proj0 = (w: number[]) => [(w[0] - w[1]) * 0.866, (w[0] + w[1]) * 0.5 - w[2]];
  const fw = rotZ(T.f, T.th);
  const fp = proj0(fw);
  const ox = W * T.ax - fp[0] * k, oy = H * T.ay - fp[1] * k;
  const P = (local: number[]) => { const w = rotZ(local, T.th); const q = proj0(w); return [q[0] * k + ox, q[1] * k + oy]; };
  const depth = (local: number[]) => dot(rotZ(local, T.th), D);
  const vis = (n: number[]) => dot(rotZ(n, T.th), D) > 0.001;
  const out: Shape[] = [];
  type Item = { bb: number[]; shapes: Shape[] };
  const items: Item[] = [];
  let tgt: Shape[] = out;
  const item = (bb: number[]) => { const it: Item = { bb, shapes: [] }; items.push(it); return it; };
  const ground = (pts: number[][], fill: string, op: number) => out.push({ d: -1e9 + out.length, pts: pts.map((q) => P([q[0], q[1], 0])), fill, op, closed: true });
  const line = (a: number[], b: number[], stroke: string, op: number, sw = 1, dash?: string, d = -1e9 + out.length) =>
    out.push({ d, pts: [P(a), P(b)], stroke, op, sw, dash });

  for (const y of [-300, 560]) line([-500, y, 0], [1500, y, 0], C.white, 0.12);
  ground([[165, 95], [1400, 95], [1400, 185], [165, 185]], C.n900, 0.7);
  ground([[-30, -13], [165, -13], [165, 287], [-30, 287]], C.n900, 0.45);
  ground([[675, -75], [850, -75], [850, 70], [675, 70]], C.n900, 0.55 * T.depot);
  for (let i = 0; i < 6; i++) line([-30, -13 + 60 * i, 0], [160, -13 + 60 * i, 0], C.white, 0.25);
  line([165, 95, 0], [1400, 95, 0], C.white, 0.45, 1.2);
  line([165, 185, 0], [1400, 185, 0], C.white, 0.45, 1.2);
  for (let x = 175 - ((T.truckX * 0.6) % 26); x < 1400; x += 26) if (x > 170) line([x, 140, 0], [x + 14, 140, 0], C.white, 0.45, 1.4);

  const pal = (lit: number) => ({
    top: mix("#4A5388", C.o500, lit), mid: mix("#2E3566", C.o600, lit), dark: mix("#1E2449", C.o700, lit),
  });
  const shade = (n: number[], c: { top: string; mid: string; dark: string }) => {
    if (n[2] > 0.5) return c.top;
    const nw = rotZ(n, T.th);
    const t = (-nw[0] + nw[1]) / Math.SQRT2;
    return mix(c.dark, c.mid, (t + 1) / 2);
  };
  const NAVY = pal(0);
  const box = (b: number[], off: number[], c = NAVY, op = 1, extra?: (dd: number) => void) => {
    const [x0, x1, y0, y1, z0, z1] = b;
    const o = (u: number, v: number, z: number) => [u + off[0], v + off[1], z];
    const faces: [number[], number[][]][] = [
      [[1, 0, 0], [o(x1, y0, z0), o(x1, y1, z0), o(x1, y1, z1), o(x1, y0, z1)]],
      [[-1, 0, 0], [o(x0, y0, z0), o(x0, y1, z0), o(x0, y1, z1), o(x0, y0, z1)]],
      [[0, 1, 0], [o(x0, y1, z0), o(x1, y1, z0), o(x1, y1, z1), o(x0, y1, z1)]],
      [[0, -1, 0], [o(x0, y0, z0), o(x1, y0, z0), o(x1, y0, z1), o(x0, y0, z1)]],
      [[0, 0, 1], [o(x0, y0, z1), o(x1, y0, z1), o(x1, y1, z1), o(x0, y1, z1)]],
    ];
    const dd = depth(o((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
    const it = item([x0 + off[0], x1 + off[0], y0 + off[1], y1 + off[1], z0, z1]);
    tgt = it.shapes;
    faces.forEach(([n, pts], i) => {
      if (!vis(n)) return;
      tgt.push({ d: dd + i * 1e-4, pts: pts.map(P), fill: shade(n, c), stroke: C.ink, sw: 1, op, closed: true });
    });
    if (extra) extra(dd);
    tgt = out;
    return it;
  };

  box([-120, -34, -40, 300, 0, 82], [0, 0], NAVY, T.depot, (dd) => {
    if (!vis([1, 0, 0])) return;
    [17, 77, 137, 197, 257].forEach((yc) =>
      tgt.push({ d: dd + 0.01, pts: [[-34, yc - 20, 0], [-34, yc - 20, 44], [-34, yc + 20, 44], [-34, yc + 20, 0]].map(P), stroke: C.hair, op: T.depot, sw: 1 }));
  });

  const st = (b: number[], c = NAVY) => box(b, [0, 0], c, T.depot);
  [[700, -50], [816, -50], [700, 36], [816, 36]].forEach(([x, y]) => st([x, x + 4, y, y + 4, 0, 62]));
  [730, 780].forEach((x) => st([x, x + 12, -16, 6, 0, 28]));
  st([685, 835, -65, 55, 62, 70]);
  st([850, 854, 46, 50, 0, 96]);
  const lamp = st([844, 860, 34, 62, 96, 124], { top: C.n800, mid: C.n700, dark: C.n700 });
  if (vis([1, 0, 0])) lamp.shapes.push({ d: depth([860, 48, 110]) + 1, pts: [[860, 40, 104], [860, 56, 104], [860, 56, 116], [860, 40, 116]].map(P), fill: C.o500, op: T.depot, closed: true });

  const truck = (tx: number, ty: number, lit: number) => {
    const c = pal(lit);
    const off = [tx, ty];
    const L = (u: number, v: number, z: number) => [u + tx, v + ty, z];
    const sideV = vis([0, 1, 0]) ? 34.4 : -0.4;
    ground([[tx + 8, ty + 6], [tx + 170, ty + 6], [tx + 170, ty + 46], [tx + 8, ty + 46]], C.n900, 0.5);
    box([4, 150, 2, 32, 10, 14], off);
    [20, 38, 130].forEach((u) => {
      const pts: number[][] = [];
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push(L(u + 8 * Math.cos(a), sideV, 8 + 8 * Math.sin(a))); }
      item([u - 8 + tx, u + 8 + tx, sideV - 0.5 + ty, sideV + 0.5 + ty, 0, 16]).shapes.push({ d: depth(L(u, sideV, 8)) + 5, pts: pts.map(P), fill: C.n900, stroke: C.ink, sw: 1, closed: true });
      const hub: number[][] = [];
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; hub.push(L(u + 3 * Math.cos(a), sideV, 8 + 3 * Math.sin(a))); }
      items[items.length - 1].shapes.push({ d: depth(L(u, sideV, 8)) + 6, pts: hub.map(P), fill: C.n700, stroke: C.ink, sw: 1, closed: true });
    });
    const body = box([6, 118, 0, 34, 14, 50], off, c, 1, (dd) => {
      const v = vis([0, 1, 0]) ? 34 : 0;
      for (let u = 14; u <= 110; u += 8) tgt.push({ d: dd + 0.02, pts: [P(L(u, v, 16)), P(L(u, v, 48))], stroke: lit > 0.5 ? C.o700 : C.hair, op: 0.9, sw: 1 });
    });
    box([124, 152, 0, 34, 10, 48], off, NAVY, 1, (dd) => {
      if (vis([1, 0, 0])) {
        tgt.push({ d: dd + 0.02, pts: [L(152, 4, 30), L(152, 30, 30), L(152, 30, 44), L(152, 4, 44)].map(P), fill: C.glass, stroke: C.ink, sw: 1, closed: true });
        tgt.push({ d: dd + 0.025, pts: [P(L(152, 17, 30)), P(L(152, 15, 44))], stroke: C.hair, op: 1, sw: 1 });
        tgt.push({ d: dd + 0.02, pts: [L(152, 9, 13), L(152, 25, 13), L(152, 25, 26), L(152, 9, 26)].map(P), fill: C.n800, stroke: C.ink, sw: 1, closed: true });
        [16, 19, 22].forEach((z) => tgt.push({ d: dd + 0.03, pts: [P(L(152, 10, z)), P(L(152, 24, z))], stroke: C.hair, op: 1, sw: 1 }));
        [[2, 6], [28, 32]].forEach(([a, b]) => tgt.push({ d: dd + 0.03, pts: [L(152, a, 15), L(152, b, 15), L(152, b, 20), L(152, a, 20)].map(P), fill: C.o500, stroke: C.ink, sw: 1, closed: true }));
      }
      const v = vis([0, 1, 0]) ? 34 : 0;
      tgt.push({ d: dd + 0.02, pts: [L(132, v, 32), L(146, v, 32), L(146, v, 44), L(132, v, 44)].map(P), fill: C.glass, stroke: C.ink, sw: 1, closed: true });
    });
    box([128, 148, 4, 30, 48, 55], off, NAVY);
    box([152, 157, -1, 35, 8, 13], off, NAVY);
    if (lit > 0.01) {
      const ring = (r: number, sw: number, op: number) => {
        const pts: number[][] = [];
        for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; pts.push(L(62 + r * Math.cos(a), 17 + r * Math.sin(a), 50.5)); }
        body.shapes.push({ d: 1e9, pts: pts.map(P), stroke: C.v300, sw, op: op * lit, closed: true });
      };
      ring(20, 1.2, 0.45); ring(12, 1.8, 1);
      const [cx, cy] = P(L(62, 17, 50));
      const r = 8 * k / 1.2, cy0 = cy - 30 * k / 1.2, pts: number[][] = [];
      for (let a = -35; a <= 215; a += 10) { const t = (a * Math.PI) / 180; pts.push([cx + r * Math.cos(t), cy0 - r * Math.sin(t)]); }
      pts.push([cx, cy - 6 * k / 1.2]);
      body.shapes.push({ d: 1e9 + 1, pts, fill: C.o300, stroke: C.white, sw: 1.5, op: lit, closed: true });
    }
  };
  [0, 60, 180, 240].forEach((y) => truck(0, y, 0));
  truck(T.truckX, lerp(120, 123, seg(T.truckX, 0, 160)), T.lit);

  out.sort((a, b) => a.d - b.d);
  const dl = rotZ(D, -T.th);
  const n = items.length, after: number[][] = items.map(() => []), indeg = new Array(n).fill(0);
  const sb = items.map((it) => {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    it.shapes.forEach((sh) => sh.pts.forEach((q) => { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }));
    return [a, b, c, d];
  });
  const ctr = items.map((it) => depth([(it.bb[0] + it.bb[1]) / 2, (it.bb[2] + it.bb[3]) / 2, (it.bb[4] + it.bb[5]) / 2]));
  const front = (A: number[], B: number[]) => {
    for (let ax = 0; ax < 3; ax++) {
      const e = 0.01;
      if (A[ax * 2 + 1] <= B[ax * 2] + e) return dl[ax] > 0 ? -1 : 1;
      if (B[ax * 2 + 1] <= A[ax * 2] + e) return dl[ax] > 0 ? 1 : -1;
    }
    return 0;
  };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = sb[i], b = sb[j];
    if (a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1]) continue;
    let f = front(items[i].bb, items[j].bb);
    if (f === 0) f = ctr[i] >= ctr[j] ? 1 : -1;
    if (f > 0) { after[j].push(i); indeg[i]++; } else { after[i].push(j); indeg[j]++; }
  }
  const done = new Array(n).fill(false), order: number[] = [];
  while (order.length < n) {
    let pick = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (pick < 0 || ctr[i] < ctr[pick])) pick = i;
    if (pick < 0) for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || ctr[i] < ctr[pick])) pick = i;
    done[pick] = true; order.push(pick);
    after[pick].forEach((j) => indeg[j]--);
  }
  order.forEach((i) => out.push(...items[i].shapes));
  return out;
}

const MOBILE_QUERY = "(max-width: 767.98px)";
/** Mobile scenes: the progress values where caption 1, 2 and 3 are fully shown in the scroll story. */
const SCENES = [0.44, 0.67, 1];
const SCENE_MS = 4500;

/** The scene's solids (closed, ink-outlined: trucks, depot, station) frame each mobile scene; road lines are ignored. */
function sceneView(shapes: Shape[]) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  shapes.forEach((sh) => { if (!sh.closed || sh.stroke !== C.ink) return; sh.pts.forEach((q) => { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }); });
  const pad = 0.06 * (c - a);
  return `${(a - pad).toFixed(0)} ${(b - pad).toFixed(0)} ${(c - a + 2 * pad).toFixed(0)} ${(d - b + 2 * pad).toFixed(0)}`;
}

/**
 * Below 768px: a normal section (not pinned, not scroll-driven). Headline and "Book a demo" show at once; under them
 * the three scenes autoplay (4.5 s each, crossfade), with caption, "0N / 03" counter and dots. Tap the scene or a dot
 * to jump. prefers-reduced-motion: the first scene, static. Draws with the same buildScene as the scroll story.
 */
function MobileHero({ headline, body, trust, primaryLabel, primaryHref, secondaryLabel, secondaryHref, goTo, captions }: {
  headline: string; body: string; trust: string; primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string;
  goTo: (href: string) => (e: React.MouseEvent) => void; captions: string[];
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const [scene, setScene] = React.useState(0);
  const [play, setPlay] = React.useState(false); // false on the server and with reduced motion → static first scene
  const [size, setSize] = React.useState({ w: 375, h: 700 });
  const scenes = React.useMemo(() => SCENES.map((p) => { const sh = buildScene(p, 1440, 820); return { sh, view: sceneView(sh) }; }), []);

  React.useEffect(() => {
    const mobile = window.matchMedia(MOBILE_QUERY), reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setPlay(mobile.matches && !reduce.matches); if (reduce.matches) setScene(0); };
    update();
    mobile.addEventListener("change", update); reduce.addEventListener("change", update);
    const el = box.current, ro = new ResizeObserver(() => el && setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    if (el) ro.observe(el);
    return () => { mobile.removeEventListener("change", update); reduce.removeEventListener("change", update); ro.disconnect(); };
  }, []);
  React.useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => setScene((i) => (i + 1) % 3), SCENE_MS); // restarts whenever the scene changes, so a tap resets it
    return () => clearTimeout(t);
  }, [play, scene]);

  const font = "Inter, 'Helvetica Neue', Arial, sans-serif";
  const display = "Archivo, Inter, 'Helvetica Neue', Arial, sans-serif";
  const fadeT = play ? "opacity 700ms cubic-bezier(0.22, 1, 0.36, 1)" : "none";
  const btn: React.CSSProperties = { display: "inline-flex", alignItems: "center", height: 44, padding: "0 20px", borderRadius: 8, fontSize: 16, fontWeight: 600, textDecoration: "none" };

  return (
    <section ref={box} className="flex flex-col md:hidden" style={{ position: "relative", minHeight: "80svh", overflow: "hidden", padding: "40px 24px 32px", background: "linear-gradient(135deg, #0D1129 0%, #151A3A 55%, #2B2D5C 100%)", fontFamily: font, color: C.white }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${size.w} ${size.h}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} aria-hidden>
        <polyline points={wavePath(size.h, -12, size.w / 1440)} fill="none" stroke="#FF6B1A" strokeWidth={1.25} />
        <polyline points={wavePath(size.h, 12, size.w / 1440)} fill="none" stroke="#8E94BE" strokeWidth={1.25} />
      </svg>
      <div style={{ position: "relative" }}>
        <h1 style={{ fontFamily: display, fontWeight: 700, fontSize: 40, lineHeight: 1.05, letterSpacing: "-0.02em", margin: 0, whiteSpace: "pre-line" }}>{headline}</h1>
        <p style={{ fontSize: 16, lineHeight: 1.5, color: C.n100, margin: "16px 0 0" }}>{body}</p>
        <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
          <a href={primaryHref} {...trackAttrs("home_hero-mobile_book-demo")} className="active:scale-[0.97]" style={{ ...btn, background: C.o500, color: C.n900 }}>{primaryLabel}</a>
          <a href={secondaryHref} onClick={goTo(secondaryHref)} {...trackAttrs("home_hero-mobile_how-it-works")} className="active:scale-[0.97]" style={{ ...btn, background: "rgba(255,255,255,.08)", color: C.white, border: "1px solid rgba(255,255,255,.6)" }}>{secondaryLabel}</a>
        </div>
      </div>

      <button
        type="button"
        aria-label={`Scene ${scene + 1} of 3. Show the next scene`}
        disabled={!play}
        onClick={() => setScene((i) => (i + 1) % 3)}
        {...trackAttrs("home_hero-mobile_next-scene")}
        style={{ position: "relative", display: "block", width: "calc(100% + 48px)", height: 220, margin: "24px -24px 0", padding: 0, border: 0, background: "none", cursor: play ? "pointer" : "default",
          maskImage: "linear-gradient(to bottom, transparent 0, #000 14%, #000 80%, transparent 100%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 14%, #000 80%, transparent 100%)" }}
      >
        {scenes.map((sc, i) => (
          <svg key={i} viewBox={sc.view} preserveAspectRatio="xMidYMid meet" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: i === scene ? 1 : 0, transition: fadeT }}>
            {sc.sh.map((s, j) => {
              const pts = s.pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
              const common = { stroke: s.stroke || "none", strokeWidth: s.sw || 1, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, opacity: s.op ?? 1, strokeDasharray: s.dash, vectorEffect: "non-scaling-stroke" as const };
              return s.closed ? <polygon key={j} points={pts} fill={s.fill || "none"} {...common} /> : <polyline key={j} points={pts} fill="none" {...common} />;
            })}
          </svg>
        ))}
      </button>

      <div style={{ position: "relative", marginTop: 16 }}>
        <div aria-hidden style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)" }}>{`0${scene + 1} / 03`}</div>
        <div aria-live="polite" style={{ position: "relative", minHeight: 78, marginTop: 8 }}>
          {captions.map((c, i) => (
            <p key={i} aria-hidden={i !== scene} style={{ position: "absolute", left: 0, top: 0, margin: 0, fontFamily: display, fontWeight: 600, fontSize: 20, lineHeight: 1.3, opacity: i === scene ? 1 : 0, transition: fadeT }}>{c}</p>
          ))}
        </div>
        {play && (
          <div style={{ display: "flex", marginLeft: -16, marginTop: 4 }}>
            {[0, 1, 2].map((i) => (
              <button key={i} type="button" aria-label={`Show scene ${i + 1}`} aria-current={i === scene} onClick={() => setScene(i)} {...trackAttrs(`home_hero-mobile_scene-${i + 1}`)}
                style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", border: 0, background: "none", padding: 0, cursor: "pointer" }}>
                <span style={{ width: i === scene ? 20 : 8, height: 8, borderRadius: 4, background: i === scene ? C.o500 : "rgba(255,255,255,0.35)", transition: "width 300ms cubic-bezier(0.22, 1, 0.36, 1), background 300ms" }} />
              </button>
            ))}
          </div>
        )}
        <p style={{ fontSize: 12, lineHeight: 1.4, color: C.n300, margin: "16px 0 0" }}>{trust}</p>
      </div>
    </section>
  );
}

// The scroll story re-renders every frame; MobileHero's three scene SVGs must not re-render with it (goTo and the
// captions array are recreated each render, so compare by value and ignore goTo, which only reads navOffset).
const MobileHeroMemo = React.memo(MobileHero, (a, b) =>
  a.headline === b.headline && a.body === b.body && a.trust === b.trust && a.primaryLabel === b.primaryLabel && a.primaryHref === b.primaryHref &&
  a.secondaryLabel === b.secondaryLabel && a.secondaryHref === b.secondaryHref && a.captions.join("\n") === b.captions.join("\n"));

export default function TessraHeroStory({
  headline = "Route smarter.\nDrive cleaner.",
  body = "Tessra checks your routes against real stations, driving-break rules and costs, and shows whether battery, hydrogen or diesel fits each one. Neutral, not tied to any fuel.",
  trust = "Built with input from logistics, port and research interview partners in Hamburg and Munich. Prototype · sample data.",
  primaryLabel = "Book a demo",
  primaryHref = "/demo",
  secondaryLabel = "See how it works",
  secondaryHref = "#product-video",
  caption1 = "Your fleet, route by route. Tessra finds the trucks that are ready to switch.",
  caption2 = "Every trip is planned around driving-break rules and the stations along the way.",
  caption3 = "Know the station is open before your driver arrives, with a backup if it isn’t.",
  skipHref = "#problem",
  scrollScreens = 4,
  navOffset = 80,
}: Props) {
  const wrap = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState({ w: 1440, h: 820 });
  const [p, setP] = React.useState(0);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    // Below 768px the hero is the autoplaying MobileHero; the scroll-driven loop is paused there.
    const mq = window.matchMedia(MOBILE_QUERY);
    let raf = 0, cur = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const el = wrap.current;
      if (el) {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const target = clamp((navOffset - r.top) / Math.max(1, r.height - (vh - navOffset)));
        // time-based smoothing (same feel at 60 Hz and 120 Hz), ~0.25 s to settle
        cur += (target - cur) * (1 - Math.exp(-dt / 0.09));
        if (Math.abs(target - cur) < 0.0003) cur = target;
        setP((prev) => (Math.abs(prev - cur) > 0.0001 ? cur : prev));
      }
      if (stage.current) {
        const b = stage.current.getBoundingClientRect();
        setSize((s) => (Math.abs(s.w - b.width) > 1 || Math.abs(s.h - b.height) > 1 ? { w: b.width, h: b.height } : s));
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && !mq.matches) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onChange = () => (mq.matches ? stop() : start());
    mq.addEventListener("change", onChange);
    start();
    return () => { stop(); mq.removeEventListener("change", onChange); clearTimeout(t); };
  }, []);

  const T = timeline(p);
  const shapes = buildScene(p, size.w, size.h);
  const mobile = size.w < 768;
  const font = "Inter, 'Helvetica Neue', Arial, sans-serif";
  const display = "Archivo, Inter, 'Helvetica Neue', Arial, sans-serif";
  const fade = (o: number, y = 0): React.CSSProperties => ({ opacity: o, transform: `translate3d(0, ${y}px, 0)`, pointerEvents: o > 0.5 ? "auto" : "none", willChange: "opacity, transform" });
  const goTo = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) return;
    const id = href.slice(1), want = id.replace(/-/g, " ").toLowerCase();
    let el: Element | null = document.getElementById(id);
    if (!el) el = Array.from(document.querySelectorAll("h1,h2,h3,h4,p,span,div")).find((n) => n.children.length === 0 && (n.textContent || "").trim().toLowerCase() === want) || null;
    if (!el) return;
    e.preventDefault();
    // Land the section's top edge right under the sticky nav, like "Skip intro" (nav is 64px below 768, navOffset from 768 up).
    const nav = window.matchMedia(MOBILE_QUERY).matches ? 64 : navOffset;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - nav, behavior: "smooth" });
  };
  const skip = (e: React.MouseEvent) => {
    const el = wrap.current;
    if (!el) return;
    e.preventDefault();
    window.scrollTo({ top: el.getBoundingClientRect().bottom + window.scrollY - navOffset, behavior: "smooth" });
  };
  const caps = [caption1, caption2, caption3];
  const capO = [T.c1, T.c2, T.c3];

  return (
    <>
    <MobileHeroMemo
      headline={headline} body={body} trust={trust} primaryLabel={primaryLabel} primaryHref={primaryHref}
      secondaryLabel={secondaryLabel} secondaryHref={secondaryHref} goTo={goTo} captions={caps}
    />
    {/* 768px and up: the scroll-driven story */}
    <div ref={wrap} className="hidden md:block" style={{ position: "relative", width: "100%", height: "100%" }}>
      <div
        ref={stage}
        style={{
          position: "sticky", top: navOffset, height: `calc(100vh - ${navOffset}px)`, width: "100%", overflow: "hidden",
          background: "linear-gradient(135deg, #0D1129 0%, #151A3A 55%, #2B2D5C 100%)", fontFamily: font, color: C.white,
        }}
      >
        <svg width="100%" height="100%" viewBox={`0 0 ${size.w} ${size.h}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <polyline points={wavePath(size.h, -12, size.w / 1440)} fill="none" stroke="#FF6B1A" strokeWidth={1.25} />
          <polyline points={wavePath(size.h, 12, size.w / 1440)} fill="none" stroke="#8E94BE" strokeWidth={1.25} />
        </svg>
        <svg width="100%" height="100%" viewBox={`0 0 ${size.w} ${size.h}`} style={{ position: "absolute", inset: 0, opacity: mounted ? T.art : 0, transition: "opacity 900ms ease" }}>
          {shapes.map((s, i) => {
            const pts = s.pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
            const common = { stroke: s.stroke || "none", strokeWidth: s.sw || 1, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, opacity: s.op ?? 1, strokeDasharray: s.dash };
            return s.closed ? <polygon key={i} points={pts} fill={s.fill || "none"} {...common} /> : <polyline key={i} points={pts} fill="none" {...common} />;
          })}
        </svg>

        {/* intro copy: left, vertically centred, leaves upward as the scene starts */}
        <div style={{ position: "absolute", left: mobile ? 24 : "6vw", top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: mobile ? "88vw" : 620, ...fade(T.copy * (mounted ? 1 : 0), -32 * (1 - T.copy) + (mounted ? 0 : 32)), transition: "opacity 900ms ease, transform 900ms cubic-bezier(.2,.8,.2,1)" }}>
          <h1 style={{ fontFamily: display, fontWeight: 700, fontSize: mobile ? 44 : "clamp(48px, min(6vw, 11vh), 104px)", lineHeight: 1.04, letterSpacing: "-0.02em", margin: 0, whiteSpace: "pre-line" }}>{headline}</h1>
          <p style={{ fontSize: mobile ? 16 : 19, lineHeight: 1.55, color: C.n100, margin: "28px 0 0", maxWidth: 520 }}>{body}</p>
          <div style={{ display: "flex", gap: 16, marginTop: 32, flexWrap: "wrap" }}>
            <a href={primaryHref} {...trackAttrs("home_hero_book-demo")} style={{ background: C.o500, color: C.n900, padding: "12px 24px", borderRadius: 8, fontSize: 16, fontWeight: 600, textDecoration: "none" }}>{primaryLabel}</a>
            <a href={secondaryHref} onClick={goTo(secondaryHref)} {...trackAttrs("home_hero_how-it-works")} style={{ background: "rgba(255,255,255,.08)", color: C.white, padding: "11px 23px", borderRadius: 8, fontSize: 16, fontWeight: 600, textDecoration: "none", border: "1px solid rgba(255,255,255,.6)" }}>{secondaryLabel}</a>
          </div>
          <p style={{ fontSize: 12, color: C.n300, marginTop: 28, maxWidth: 520 }}>{trust}</p>
        </div>

        {/* one fixed caption slot, bottom-left, captions cross-fade in place */}
        {/* step counter: top right, right edge lines up with the nav's "Book a demo" (80px inset) */}
        <div style={{ position: "absolute", top: 24, right: size.w < 1440 ? 40 : 80, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)", ...fade(Math.max(...capO)) }}>
          {`0${T.step} / 03`}
        </div>

        {/* captions are text only: let clicks through, or on short windows this box covers the intro buttons */}
        <div style={{ position: "absolute", left: mobile ? 24 : "6vw", bottom: mobile ? 120 : "12vh", width: mobile ? "calc(100% - 48px)" : "min(520px, 38vw)", pointerEvents: "none" }}>
          {/* soft navy scrim so the caption never sits directly on the truck lines */}
          <div aria-hidden style={{ position: "absolute", inset: "-96px -140px -96px -140px", background: "radial-gradient(ellipse closest-side at 45% 50%, rgba(13,17,41,0.85) 62%, rgba(13,17,41,0) 100%)", pointerEvents: "none", opacity: Math.max(...capO) }} />
          <div style={{ position: "relative", minHeight: mobile ? 72 : 120 }}>
            {caps.map((c, i) => (
              <p key={i} style={{ position: "absolute", left: 0, top: 0, margin: 0, fontFamily: display, fontWeight: 600, fontSize: mobile ? 20 : "clamp(22px, 2.1vw, 34px)", lineHeight: 1.3, color: C.white, ...fade(capO[i], 14 * (1 - capO[i])) }}>{c}</p>
            ))}
          </div>
        </div>

        <div style={{ position: "absolute", right: mobile ? 24 : "6vw", bottom: 32, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14, opacity: mounted ? 1 : 0, transition: "opacity 900ms ease 300ms" }}>
          <a href={skipHref} onClick={skip} {...trackAttrs("home_hero_skip-intro")} style={{ color: C.white, fontSize: 14, fontWeight: 600, textDecoration: "none", border: "1px solid rgba(255,255,255,.35)", padding: "9px 16px", borderRadius: 8, width: "fit-content", background: "rgba(255,255,255,.06)", cursor: "pointer" }}>Skip intro ↓</a>
          <div style={{ width: 240, height: 3, background: C.n500 }}>
            <div style={{ width: `${T.bar * 100}%`, height: "100%", background: C.white }} />
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

defineProperties(TessraHeroStory, {
  headline: { label: "Headline", type: "string", defaultValue: "Route smarter.\nDrive cleaner." },
  body: { label: "Body text", type: "string", defaultValue: "Tessra checks your routes against real stations, driving-break rules and costs, and shows whether battery, hydrogen or diesel fits each one. Neutral, not tied to any fuel." },
  primaryLabel: { label: "Primary button", type: "string", defaultValue: "Book a demo" },
  primaryHref: { label: "Primary link", type: "string", defaultValue: "/demo" },
  secondaryLabel: { label: "Secondary button", type: "string", defaultValue: "See how it works" },
  secondaryHref: { label: "Secondary link", type: "string", defaultValue: "#product-video" },
  caption1: { label: "Caption 1", type: "string", defaultValue: "Your fleet, route by route. Tessra finds the trucks that are ready to switch." },
  caption2: { label: "Caption 2", type: "string", defaultValue: "Every trip is planned around driving-break rules and the stations along the way." },
  caption3: { label: "Caption 3", type: "string", defaultValue: "Know the station is open before your driver arrives, with a backup if it isn’t." },
  skipHref: { label: "Skip intro link", type: "string", defaultValue: "#problem" },
});
