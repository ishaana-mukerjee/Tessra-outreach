import posthog from "posthog-js";

/**
 * The one tracking helper for the site. Every tracked event goes through `track()`, which sends it to PostHog.
 * PostHog: EU cloud, reached through the /ingest proxy (next.config.ts), key from NEXT_PUBLIC_POSTHOG_KEY.
 * Cookieless: persistence "memory", so nothing is stored in cookies or local storage. See CLAUDE.md, "Tracking".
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

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
let posthogStarted = false;

/**
 * Starts PostHog once, in the browser. Called by ClickTracker on load and by track() itself, because page effects
 * (e.g. /demo's early_access_view) run before the layout's. Without the env var (e.g. local dev) nothing is sent.
 */
export function initAnalytics() {
  if (posthogStarted || typeof window === "undefined" || !POSTHOG_KEY) return;
  posthogStarted = true;
  posthog.init(POSTHOG_KEY, {
    api_host: "/ingest", // proxied to eu.i.posthog.com, so ad blockers don't drop events
    ui_host: "https://eu.posthog.com",
    defaults: "2026-08-30", // includes $pageview on client-side navigation (history_change)
    persistence: "memory", // cookieless: no cookies, no local storage; a full reload counts as a new visitor
  });
}

export function track(event: string, props: TrackProps = {}) {
  if (typeof window === "undefined") return;
  const payload = { ...props, page: window.location.pathname };
  (window.__tessraEvents ??= []).push({ event, props: payload });
  initAnalytics();
  if (posthogStarted) posthog.capture(event, payload);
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
