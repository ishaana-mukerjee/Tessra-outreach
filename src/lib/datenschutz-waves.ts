import type { WavePoint } from "@/components/section-waves";

/**
 * Wave centre line at each /datenschutz section boundary (1440 units, slope = dx/dy). See home-waves.ts.
 * Slopes solved as one natural cubic spline for section heights 376 / 1928 / 386 px at 1440 wide;
 * re-solve if a section height changes (see CLAUDE.md, "Waves").
 */
export const DATENSCHUTZ_WAVES = {
  start: { x: 1200, slope: -0.439 },          // top of header (under the nav)
  headerEnd: { x: 1020, slope: -0.558 },      // header → body
  bodyEnd: { x: 380, slope: 0.73 },          // body → footer
  footerEnd: { x: 760, slope: 1.111 },        // footer bottom (page end)
} satisfies Record<string, WavePoint>;
