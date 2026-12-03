import type { WavePoint } from "@/components/section-waves";

/**
 * Wave centre line at each /team section boundary (1440 units, slope = dx/dy). Same rules as home-waves.ts:
 * each point is the bottom of one section and the top of the next; slopes solved as one natural cubic spline
 * for section heights 790 / 591 / 1117 / 438 / 386 px at 1440 wide;
 * re-solve if a section height changes (see CLAUDE.md, "Waves").
 */
export const TEAM_WAVES = {
  start: { x: 1160, slope: 0.029 },           // top of header (under the nav)
  headerEnd: { x: 900, slope: -1.046 },       // header → what we believe
  believeEnd: { x: 300, slope: -0.15 },       // what we believe → the team
  teamEnd: { x: 1020, slope: -0.981 },        // the team → final CTA
  ctaEnd: { x: 440, slope: -0.429 },          // final CTA → footer
  footerEnd: { x: 760, slope: 1.457 },        // footer bottom (page end)
} satisfies Record<string, WavePoint>;
