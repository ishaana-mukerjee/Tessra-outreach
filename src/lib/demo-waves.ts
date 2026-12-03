import type { WavePoint } from "@/components/section-waves";

/**
 * Wave centre line at each /demo section boundary (1440 units, slope = dx/dy). See home-waves.ts.
 * Slopes solved as one natural cubic spline for section heights 545 / 1578 / 386 px (form height includes the Tally form card) at 1440 wide;
 * re-solve if a section height changes (see CLAUDE.md, "Waves").
 */
export const DEMO_WAVES = {
  start: { x: 1200, slope: -0.326 },          // top of hero (under the nav)
  heroEnd: { x: 1000, slope: -0.448 },        // hero → form
  formEnd: { x: 540, slope: 0.377 },          // form → footer
  footerEnd: { x: 760, slope: 0.666 },        // footer bottom (page end)
} satisfies Record<string, WavePoint>;
