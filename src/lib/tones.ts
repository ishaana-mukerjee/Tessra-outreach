/**
 * Dark / light section variants (approved design change, overrides Figma).
 * Sections alternate dark → light → dark. Pick the set matching the section's background
 * and use its classes for every element inside, so text, cards, borders and icons read correctly.
 * Orange buttons (PrimaryButton) and verdict chips look the same on both.
 */
export const tones = {
  dark: {
    section: { base: "bg-navy-900", alt: "bg-navy-800" }, // #0D1129 / #151A3A
    heading: "text-white",
    body: "text-navy-100",
    muted: "text-navy-100/60",
    eyebrow: "text-orange-300",
    data: "text-navy-300",
    border: "border-navy-700",
    divider: "bg-navy-700",
    /** Card on a navy-900 section. On a navy-800 section use cardOnAlt. */
    card: "bg-navy-800 border border-navy-700 shadow-[0px_6px_18px_0px_rgba(0,0,0,0.35),inset_0px_1px_0px_0px_rgba(255,255,255,0.06)]",
    cardOnAlt: "bg-navy-900 border border-navy-700 shadow-[0px_6px_18px_0px_rgba(0,0,0,0.35),inset_0px_1px_0px_0px_rgba(255,255,255,0.06)]",
    cardHeading: "text-white",
    cardBody: "text-navy-100",
    link: "text-white underline",
  },
  light: {
    section: { base: "bg-white", alt: "bg-page" }, // #FFFFFF / #F4F5F8
    heading: "text-navy-800",
    body: "text-text-secondary",
    muted: "text-[#606877]", // solid, 5.15:1 on #F4F5F8
    eyebrow: "text-accent",
    data: "text-text-secondary",
    border: "border-border",
    divider: "bg-border",
    card: "bg-white border border-border shadow-[0px_6px_18px_0px_rgba(19,33,60,0.12),inset_0px_1px_0px_0px_rgba(255,255,255,0.8)]",
    cardOnAlt: "bg-white border border-border shadow-[0px_6px_18px_0px_rgba(19,33,60,0.12),inset_0px_1px_0px_0px_rgba(255,255,255,0.8)]",
    cardHeading: "text-navy-800",
    cardBody: "text-text-secondary",
    link: "text-navy-800 underline",
  },
} as const;

export type Tone = keyof typeof tones;
