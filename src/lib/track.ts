/**
 * The one tracking helper for the site. Every tracked event goes through `track()`.
 * PostHog isn't installed yet: to switch it on, call `posthog.capture(event, props)` inside `track()`
 * (and init PostHog in ClickTracker). Nothing else needs to change. See CLAUDE.md, "Tracking map".
 *
 * Tags: every interactive element gets `{...trackAttrs("<page>_<section>_<action>")}`.
 * The last "_" splits the tag into location (`<page>_<section>`) and cta (`<action>`), e.g.
 * "home_hero_book-demo" → location "home_hero", cta "book-demo". Shared nav/footer use "nav_<action>" / "footer_<action>".
 */

export type TrackProps = Record<string, string | number | boolean | null | undefined>;

/** Clicks on these cta actions also fire a named event (with the button's location). */
const CTA_EVENTS: Record<string, string> = {
  "book-demo": "demo_cta_click",
  contact: "contact_click",
};

declare global {
  interface Window {
    /** Every event fired so far, newest last. Handy for checking tags in the browser console. */
    __tessraEvents?: { event: string; props: TrackProps }[];
  }
}

export function track(event: string, props: TrackProps = {}) {
  if (typeof window === "undefined") return;
  const payload = { ...props, page: window.location.pathname };
  (window.__tessraEvents ??= []).push({ event, props: payload });
  // PostHog goes here later: posthog.capture(event, payload);
  if (process.env.NODE_ENV !== "production") console.debug("[track]", event, payload);
}

/** Called by ClickTracker for every click on an element carrying data-track. */
export function trackClick(el: HTMLElement) {
  const tag = el.dataset.track!;
  const location = el.dataset.phCaptureAttributeLocation ?? "";
  const cta = el.dataset.phCaptureAttributeCta ?? "";
  const href = el.getAttribute("href") ?? undefined;
  track("click", { tag, location, cta, href });
  const named = CTA_EVENTS[cta];
  if (named) track(named, { tag, location });
}

/** The data attributes for a tag: data-track plus PostHog autocapture location / cta properties. */
export function trackAttrs(tag: string) {
  const i = tag.lastIndexOf("_");
  return {
    "data-track": tag,
    "data-ph-capture-attribute-location": tag.slice(0, i),
    "data-ph-capture-attribute-cta": tag.slice(i + 1),
  };
}
