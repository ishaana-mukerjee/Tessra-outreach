import type { WavePoint } from "@/components/section-waves";

/**
 * Wave centre line at each /impressum section boundary (1440 units, slope = dx/dy). See home-waves.ts.
 * Slopes solved as one natural cubic spline for section heights 404 / 1400 / 386 px at 1440 wide;
 * re-solve if a section height changes (see CLAUDE.md, "Waves").
 */
export const IMPRESSUM_WAVES = {
  start: { x: 1200, slope: -0.375 },          // top of header (under the nav)
  headerEnd: { x: 1020, slope: -0.587 },      // header → body
  bodyEnd: { x: 400, slope: 0.582 },          // body → footer
  footerEnd: { x: 760, slope: 1.107 },        // footer bottom (page end)
} satisfies Record<string, WavePoint>;
