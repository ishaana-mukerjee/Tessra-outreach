import type { WavePoint } from "@/components/section-waves";

/**
 * Wave centre line at each /contact section boundary (1440 units, slope = dx/dy). See home-waves.ts.
 * Slopes solved as one natural cubic spline for section heights 1093 / 386 px (contact height includes the Tally form card) at 1440 wide;
 * re-solve if a section height changes (see CLAUDE.md, "Waves").
 */
export const CONTACT_WAVES = {
  start: { x: 1340, slope: -1.17 },          // top of contact section (under the nav)
  contactEnd: { x: 620, slope: 0.364 },       // contact → footer
  footerEnd: { x: 900, slope: 0.906 },        // footer bottom (page end)
} satisfies Record<string, WavePoint>;
