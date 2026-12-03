import Link from "next/link";
import { trackAttrs } from "@/lib/track";

/** "Depth/Primary" effect from Figma: two drop shadows + two inner highlights. */
const depthPrimary =
  "shadow-[0px_2px_4px_0px_rgba(11,22,38,0.25),0px_6px_16px_0px_rgba(184,94,18,0.35),inset_0px_-2px_0px_0px_rgba(184,94,18,0.35),inset_0px_1px_0px_0px_rgba(255,255,255,0.35)]";

/** track: the tracking tag, "<page>_<section>_<action>" (see CLAUDE.md, "Tracking map"). */
type Props = { href: string; children: React.ReactNode; size?: "m" | "s"; className?: string; track?: string };

/** Press feedback on :active (instant on touch, no hover state to stick). */
const base = "inline-flex items-center justify-center rounded-[8px] whitespace-nowrap transition-transform duration-100 ease-out active:scale-[0.97]";
const sizing = (size: "m" | "s") =>
  size === "m" ? "h-[44px] px-[24px] text-button" : "h-[38px] px-[24px] text-button-sm";

/** Primary button classes, for a real <button> (e.g. a form submit) that must look like PrimaryButton. */
export const primaryButtonClass = (size: "m" | "s" = "m") => `${base} bg-orange-500 text-navy-900 ${sizing(size)} ${depthPrimary}`;

/** Primary button. "m" = spec (Inter SemiBold 16, h 44, px 24, r 8). "s" = nav variant from Figma (14px, h 38). */
export function PrimaryButton({ href, children, size = "m", className = "", track }: Props) {
  return (
    <Link href={href} className={`${primaryButtonClass(size)} ${className}`} {...(track ? trackAttrs(track) : {})}>
      {children}
    </Link>
  );
}

/**
 * Ghost button for dark backgrounds (approved design change): transparent, 1px white/30% border, white text.
 * Same sizes and radius as PrimaryButton; the border sits inside the height (border-box).
 */
/** Ghost button classes, for links that need their own props (e.g. onClick in the mobile nav menu). */
export const ghostButtonClass = (size: "m" | "s" = "m") => `${base} border border-white/30 bg-transparent text-white ${sizing(size)}`;

export function GhostButton({ href, children, size = "m", className = "", track }: Props) {
  return (
    <Link href={href} className={`${ghostButtonClass(size)} ${className}`} {...(track ? trackAttrs(track) : {})}>
      {children}
    </Link>
  );
}
