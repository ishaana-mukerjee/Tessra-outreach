import type { WavePoint } from "@/components/section-waves";

/**
 * Wave centre line at each Home section boundary (1440 design units, slope = dx/dy).
 * Each point is both the bottom of the section above and the top of the section below, so
 * position and angle carry across every boundary.
 *
 * x: hero.tsx's own wave fixes heroEnd; the rest are where Figma's wave vector crossed that boundary.
 * slope: solved as one cubic spline so the curve also bends the same amount on both sides of each
 * boundary (no visible kink in the two offset lines). The exception is hero → product video, where the
 * hero's curvature can't be matched without the curve leaving the screen; there x and angle still match.
 * Solved for section heights 1240 / 1174 / 585 / 899 / 810 / 438 / 386 px (footer without the logo band).
 * proofEnd and finalCtaEnd keep their earlier values (-0.877 / 0.67, vs -0.865 / 0.667 solved): they measure
 * closer in the browser (≤0.44° at both boundaries). If a section's height changes, re-solve the slopes (see CLAUDE.md, "Waves").
 */
export const HOME_WAVES = {
  heroEnd: { x: 1357.9, slope: 0.884 }, //         hero → product video
  productVideoEnd: { x: 627, slope: -0.209 }, //   product video → how it works
  howItWorksEnd: { x: 1091, slope: -0.513 }, //    how it works → neutral by design
  neutralEnd: { x: 598, slope: -0.294 }, //        neutral by design → who it's for
  whoItsForEnd: { x: 1068, slope: -0.031 }, //     who it's for → proof
  proofEnd: { x: 349, slope: -0.877 }, //          proof → final CTA
  finalCtaEnd: { x: 265, slope: 0.67 }, //        final CTA → footer
  footerEnd: { x: 760, slope: 1.589 }, //          footer bottom (page end)
} satisfies Record<string, WavePoint>;
