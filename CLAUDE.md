# Tessra website

Next.js (App Router) + TypeScript + Tailwind site for Tessra. English only.

## Rules

- **Phase 1: recreate the Figma frames exactly.** Don't restyle, "improve" or add anything unless asked. The exception is the approved design changes below: **where they conflict with Figma, they win.**
- **Never modify the logic in `src/components/hero.tsx` or `src/components/waves.tsx`.** In hero.tsx that means the truck drawing (`timeline`, `buildScene`). How it's driven (scroll from 768px up; no animation below 768px) and its presentation were changed with approval; see 7.
- **Build one page per task.** Check it on localhost before moving on.
- **Design skills may guide layout, spacing, motion and polish, but the brand rules in this file (colours, fonts, type scale, buttons, dark/light variants) always win.** Never change brand colours or fonts because a skill suggests it.
  - Installed: Emil Kowalski's skills, as project skills in `.claude/skills/` (see `skills-lock.json`).
  - Known conflicts:
    - **`apple-design`, section 15:** it says to default to the system font, sets body text to `system-ui`, and gives its own tracking and leading rules. Ignore all of that. Use Archivo / Inter / IBM Plex Mono and the type scale below.
    - **`mobile-native`:** its `theme-color` example values (`#ffffff` / `#0a0a0a`) are placeholders. Use the nav colour, `#151A3A`.
    - **`apple-design`, `rem` spacing:** its advice to size spacing in `rem` doesn't apply while Phase 1 rebuilds Figma in px.

## Approved design changes (override Figma)

Approved 2026-12-02. Apply them to every page, including ones whose Figma frame shows otherwise.

### 1. Nav

- `src/components/nav.tsx` is rendered once in `src/app/layout.tsx`, so every page gets it. Don't add it to individual pages.
- It is sticky, 80px tall from 768px up (64px on mobile). The logo is Figma's lockup (Tessra-prototype, node 12-286; changed 2026-12-03): the capital T is as tall as the mark, its baseline on the mark's bottom edge, 3px apart. Mark 27px from 768px up, 24px on mobile (so it fits beside "Book a demo" at 375). The footer uses the same lockup. On the right: **"Our team"** (`GhostButton`, links to `/team`) and **"Book a demo"** (`PrimaryButton`, links to `/demo`), 16px apart. Both use `size="s"` (38px tall, 8px radius). The logo and both buttons are vertically centred on 40px.
- `GhostButton` (`src/components/button.tsx`): transparent background, 1px white/30% border, white text, same sizes and radius as `PrimaryButton`. Use it on dark backgrounds only.
- The bottom rule is an inset shadow, not a border, so it doesn't shift the centre.
- hero.tsx's `navOffset` (80) depends on that height (it only matters from 768px up, where the hero is pinned).
- **Below 768px:** "Our team" moves into a hamburger menu (`src/components/nav-menu.tsx`; closes on Escape, link tap or navigation). The menu holds only "Our team", as a full-width, centred ghost button (`ghostButtonClass("m")`, 44px; changed 2026-12-03). "Book a demo" is not repeated in the menu; it stays in the bar next to the hamburger, 44px tall. Side padding is 24 / 40 / 80px (mobile / tablet / desktop).

### 2. Sections alternate dark / light

Home order: Hero (dark) → Product video (light) → How it works (dark) → Neutral by design (light) → Who it's for (dark) → Proof (light) → Final CTA (dark) → Footer (dark). New pages keep alternating, and the footer is always dark (it may follow a dark section, as on Home).

Other pages:
- `/team`: Header (dark) → What we believe (light) → The team (dark) → Final CTA (light, "Book a demo" → `/demo`) → Footer. Figma draws the team section white and the CTA dark; alternation wins.
- `/contact`: Contact (light, `section.alt`) → Footer. Figma draws it dark; it is light (approved 2026-12-02) because the Tally form has navy text on a transparent background and can't be restyled from the site.
- `/demo` (new design, not in Figma): Hero (dark) → "You're early." form (light) → Footer. In the form section the heading and line are centred, with the form card stacked under them (not side by side), at every width.
- `/impressum`, `/datenschutz`: Header (dark) → Body (light) → Footer. Both use `LegalPage` (`src/components/legal-page.tsx`).
- `FinalCta` (`src/components/final-cta.tsx`) is shared by Home (dark) and `/team` (light).

Use the variants in `src/lib/tones.ts` (`tones.dark` / `tones.light`) for every element inside a section. Don't hand-pick colours.

| Role | Dark section | Light section |
|---|---|---|
| Section background | `#0D1129` (`section.base`) or `#151A3A` (`section.alt`) | `#FFFFFF` (`section.base`) or `#F4F5F8` (`section.alt`) |
| Heading | white | navy-800 `#151A3A` |
| Body | navy-100 `#E4E6F2` | `#4A5261` |
| Muted body | navy-100 at 60% | `#606877` |
| Eyebrow / accent text | orange-300 `#FFB07A` | `#D24A00` |
| Data / secondary labels (mono, column heads) | navy-300 `#8E94BE` | `#4A5261` |
| Borders and dividers | navy-700 `#232A54` | `#DADDE3` |
| Card | navy-800 card, navy-700 border, dark shadow (`card`). On a `#151A3A` section use `cardOnAlt` (navy-900 card). | white card, `#DADDE3` border, soft navy shadow |
| Card heading / body | white / navy-100 | navy-800 / `#4A5261` |
| Text link | white, underlined | navy-800, underlined |

These look the same on both tones:
- **Orange primary button** (`PrimaryButton`).
- **Verdict chips:** they carry their own background.
- **Partner-logo strip:** stays white, because the logos are drawn for white. It is no longer on Home or in the footer; it lives in `ProgrammeSupport` (`src/components/programme-support.tsx`), with the heading "Programme support" and the programme line, and is rendered **only** at the bottom of `/impressum`.

Contrast:
- Every text colour above passes WCAG AA (4.5:1) on both backgrounds of its tone, except light-tone eyebrow `#D24A00`. That is Figma's `text/accent` colour: it gives 4.45:1 on white and 4.08:1 on `#F4F5F8`, and Figma uses it for 12px eyebrows.

### 3. Waves: one continuous line down the page

- Every section uses `<SectionWaves top={…} bottom={…} />` (`src/components/section-waves.tsx`). It wraps waves.tsx unchanged.
- Each point is `{ x, slope }`:
  - `x`: where the line's centre crosses that section edge, in 1440-wide units.
  - `slope`: its angle, given as dx/dy.
- **The `bottom` of one section must be the same object as the `top` of the next.** For Home they all live in `src/lib/home-waves.ts`; the other pages have `team-waves.ts`, `contact-waves.ts`, `impressum-waves.ts`, `datenschutz-waves.ts` and `demo-waves.ts` in `src/lib/`. A new page gets its own file in the same shape, starting from the hero's end if it has the hero, or from any `x` / `slope` if it doesn't.
- Colours are orange `#FF6B1A` and lavender `#8E94BE` on both tones.
- **Below 768px the waves are at 35% opacity** (approved 2026-12-03), so text that crosses them stays readable: `max-md:opacity-35` on SectionWaves, and `MOBILE_WAVE_OPACITY` for MobileHero's wave in hero.tsx. Keep the two in step. From 768px up they are fully opaque.
- **How it works:**
  - The wrapper extends waves.tsx 32px past both section edges, and the section's `overflow-hidden` clips it.
  - It solves waves.tsx's props so the centre line passes exactly through `top` at the top edge and `bottom` at the bottom edge.
  - Without the overhang, waves.tsx's two offset lines would start a few px inside the section and leave a gap at each boundary.
- **Choosing slopes:** pick the `x` values where you want the line to cross. Then solve the slopes as one cubic spline, using the boundary positions and section heights at 1440px, so the curve also bends equally on both sides of each boundary. A mismatched slope with matching `x` shows as a visible kink.
- **Narrow screens:** SectionWaves scales everything by `k = width / 1440`, slopes included (px slope = `slope × k`), so the line keeps a similar sway instead of swinging off-screen. Every section uses the same `k`, so x and angle still match at every boundary at any width. hero.tsx's own wave is drawn the same way (`wavePath(…, sx = width / 1440)`). The spline is solved for 1440 only, so below 1440 the bend can differ slightly either side of a boundary; position and angle still match.
- **Verifying:** after changing a section's height or wave points, check every boundary in the browser at 1440, 768 and 375px wide. The `x` and angle above and below each boundary should agree within about 1px and 1°.

### 4. Who it's for photos

- Every role photo fills its frame with `object-fit: cover`. Pick the visible part with `objectPosition` in the `roles` list in `src/app/page.tsx`. Never stretch or offset-crop.
- Fleet managers and dispatchers use free photos, Pexels License (commercial use, credit not required, no model or property releases):
  - `role-fleet-managers.jpg`: Scott Barber, https://www.pexels.com/photo/38404178/. Row of black Scania trucks; Scania and Bischoff+Scheck branding visible.
  - `role-dispatchers.jpg`: Sergey Sergeev, https://www.pexels.com/photo/32845700/. Operator at a wall of monitoring screens, from behind; Cyrillic company logo on the jacket.
- Drivers and station operators keep the photos exported from Figma, by the user's choice. Their licence is unknown: the user thinks they came from Unsplash, but the photographer and page aren't known (checked 2026-12-03). They are not credited in `/datenschutz`. If the source turns up, add the credit there; if it's Unsplash+ (paid), replace the photo.
- The other candidate photos (and their `SOURCES.md`) were deleted on 2026-12-03. No free hydrogen-station photo was found; the only real one on Unsplash is Unsplash+ (paid).

### 5. Favicon

- `src/app/favicon.ico` (16/32/48), `src/app/icon.svg`, `src/app/apple-icon.png` (180px, on `#151A3A`) and `src/app/manifest.ts` (192/512 PNGs in `public/icons/`).
- All are made from the Figma logo mark (`public/img/tessra-mark.svg`).

### 6. Motion: How it works timeline

`src/components/how-it-works-timeline.tsx`, driven by `useScrollFill` in `src/lib/use-scroll-fill.ts`, a small scroll hook with no animation library.

- **Line:** the orange line fills top to bottom, linked to scroll position rather than time. Its length is how far the timeline has scrolled past a line 60% down the viewport. The value is smoothed over about 0.2s, so it eases rather than jumps. The unfilled part is the faint navy-700 track.
- **Dots and cards:** when the line reaches a dot's centre:
  - the dot changes from grey (navy-500 fill, navy-300 ring) to Figma's orange dot with its glow, and scales up from 0.6;
  - that dot's card fades in and rises 24px.
- **Scrolling back up:** both reverse.
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)`, 400–700ms.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, everything is shown filled and static, with no transitions. The server render does the same, so without JavaScript the content is still visible.
- **Reuse:** use `useScrollFill` for other scroll-linked reveals, so all motion on the site feels the same.

### 7. Hero presentation tweaks

Approved 2026-12-02. Presentation only; the animation values and logic in hero.tsx are unchanged.
- The "01 / 03" step counter sits at the top right of the hero stage, 24px below the nav, its right edge 80px from the viewport edge (in line with "Book a demo"). IBM Plex Mono, white at 70%. It fades with the captions.
- A soft navy radial scrim (`#0D1129` at 85% → transparent) sits behind the bottom-left caption, so the text never sits directly on the truck lines. Its opacity follows the captions.
- **768px and up (tablet, desktop):** scroll-driven and pinned, as designed. On tablet the counter's right edge is 40px in, matching the nav.
- **Below 768px:** `MobileHero` in hero.tsx, a plain static section (not pinned, not scroll-driven, no animation; changed 2026-12-03). It shows only the headline, body, "Book a demo" / "See how it works" and the trust line, over the background wave (faded, see 3). No truck scenes, captions, "0N / 03" counter or progress dots.
  - Below 768px the scroll loop is stopped (`matchMedia`), and `MobileHero` is memoised so the scroll story's per-frame renders never re-render it.

### 8. Links and pages

- The Home hero's "See how it works" (hero.tsx's `secondaryHref` default) scrolls to `#product-video`, where the product video will be embedded.
- Buttons say **"Contact"** (→ `/contact`) or **"Book a demo"** (→ `/demo`). There are no "Talk to us" buttons any more; "Talk to us" is only the `/contact` page title.
  - "Book a demo": nav, Home hero (hero.tsx's `primaryLabel` / `primaryHref` defaults), Home product video (under the video), `/team` closing section.
  - "Contact": Home closing section.
- Footer Legal column: "Legal notice" → `/impressum`, "Privacy policy" → `/datenschutz`.
- The `/contact` and `/demo` forms are Tally embeds, rendered by `TallyForm` (`src/components/tally-form.tsx`): `/demo` = form `kb6WMj`, `/contact` = form `aOYDO2`, both with `alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`.
  - It loads Tally's `embed.js` once, which sizes the iframe to the form (dynamic height).
  - The form sits in an opaque light-tone card (`tones.light.card`, 16px radius, padding 20 / 32 / 40px), max 680px wide (approved 2026-12-02).
  - Tally's grey progress-bar track at the top of the form is clipped: the iframe is shifted up by `CROP` (40px) inside an `overflow-hidden` box. If the progress bar is switched off in Tally, set `CROP` to 0, or the first label gets clipped.
  - Hidden fields: `source=<demo|contact>`, plus `utm_source`, `utm_medium`, `utm_campaign` copied from the page URL when present. (embed.js also appends the page's query string, so UTMs appear twice in the iframe URL with the same values; harmless.)
  - Labels, colours, button text and the thank-you screen are set in Tally, not here. Both forms use a light theme (navy text), so they must sit on **light** sections.
  - The forms' height sets their section's height, so the waves on `/contact` and `/demo` are solved for the measured form height; re-solve if the form changes length.
- Team names, roles and emails live in `src/lib/team.ts`, shared by `/team` and the Impressum.
- The Impressum has the team's real content; its address is only "Munich, Germany" for now (also under Controller in `/datenschutz`; add the full postal address to both when there is one). `/datenschutz` started as a translation of the Figma frame and was rewritten on 2026-12-03 for the services the site actually uses: Vercel (hosting), Tally (forms), PostHog (EU, cookieless, incl. session recordings, kept on by the user's choice on 2026-12-03), Google Fonts, plus the photo credits from section 4. If a service is added or removed, update the matching section there.

### 9. Tracking

Every event goes through `track()` in `src/lib/track.ts`, which sends it to PostHog (`posthog-js`, set up 2026-12-03).
- **Project:** PostHog EU cloud. Key from the env var `NEXT_PUBLIC_POSTHOG_KEY` (the public `phc_…` project key): in Vercel → Settings → Environment Variables, and in `.env.local` for local runs (git-ignored). It is inlined at build time, so a change needs a redeploy. Without it nothing is sent (events still log in dev).
- **Start:** `initAnalytics()` runs once, from ClickTracker and from `track()` itself (page effects such as /demo's `early_access_view` run before the layout's). `defaults: "2026-08-30"`, so `$pageview` also fires on client-side navigation. Autocapture is on, so it picks up the `data-ph-capture-attribute-*` tags too.
- **Proxy:** the browser talks to `/ingest` on our own domain (rewrites in `next.config.ts` → `eu.i.posthog.com` / `eu-assets.i.posthog.com`), so ad blockers don't drop events. `skipTrailingSlashRedirect: true` is required: PostHog's paths end in `/`, and Next's 308 redirect would lose them.
- **Cookieless:** `persistence: "memory"`: no cookies, no local or session storage, no consent banner. A full page reload counts as a new visitor; in-app navigation keeps the same one. (PostHog's own `cookieless_mode` would count unique visitors better, but it must also be switched on in the PostHog project settings or every event is dropped.)
- **Bots:** PostHog drops events from browsers that look automated (headless Chrome, `navigator.webdriver`). To test with Puppeteer, use a normal user agent and hide `navigator.webdriver`; don't change the site's config.
- **Tags:** every interactive element (links, buttons, form submits, the video play control) gets `{...trackAttrs("<page>_<section>_<action>")}`, or the `track` prop on `PrimaryButton` / `GhostButton` / `FinalCta` / `TallyForm`. That sets `data-track`, `data-ph-capture-attribute-location` (`<page>_<section>`) and `data-ph-capture-attribute-cta` (`<action>`). Shared nav and footer use `nav_<action>` / `footer_<action>`. Tags are unique per page, lowercase, words joined with `-`.
- **Clicks:** `ClickTracker` (in layout.tsx) has one document click listener. Every click on a `[data-track]` element fires `click` with `{ tag, location, cta, href, page }`.
- **Named events:**
  - `demo_cta_click` `{ tag, location }`: any tag whose action is `book-demo`.
  - `contact_click` `{ tag, location }`: any tag whose action is `contact` (including the footer link).
  - `early_access_view`: once when `/demo` loads (`<TrackView event="early_access_view" />`).
  - `video_view` `{ location }`: once per page view, when the Home teaser is at least 50% visible.
  - `video_unmute` `{ location }`: "Sound on" pressed on the teaser.
  - `video_progress` `{ location, percent, sound }`: the teaser's playback crossed 25, 50 or 75% (`percent` is 25 / 50 / 75); each mark at most once muted and once with sound per page view. A seek that jumps past a mark doesn't count.
  - `video_complete` `{ location, sound }`: the teaser played to the end; at most once muted and once with sound per page view.
  - `form_submit` `{ form, tag, location, formId }`: when a Tally form posts its `Tally.FormSubmitted` message (`form` is `demo` or `contact`). Once per page view. The iframe carries the form's `data-track` tag; clicks inside the cross-origin iframe can't be seen, so this event is the submit signal.
- **Checking:** in dev every event is logged to the console as `[track]`, and `window.__tessraEvents` lists them all. In the browser's Network tab, events go out as POSTs to `/ingest/e/` or `/ingest/i/v0/e/` (status 200), a few seconds after they fire. Then PostHog → Activity.
- **New elements:** give each one a tag in the same pattern and add a row below.

#### Tracking map

| Tag | Page | Section | What it does |
|---|---|---|---|
| `nav_logo` | all | Nav | Logo → `/` |
| `nav_our-team` | all | Nav | "Our team" → `/team` |
| `nav_book-demo` | all | Nav | "Book a demo" → `/demo` (fires `demo_cta_click`) |
| `nav_menu` | all | Nav (mobile) | Hamburger: opens / closes the menu |
| `nav-menu_our-team` | all | Nav menu (mobile) | "Our team" → `/team` |
| `home_hero_book-demo` | Home | Hero | "Book a demo" → `/demo` (fires `demo_cta_click`) |
| `home_hero_how-it-works` | Home | Hero | "See how it works" → scrolls to Product video (`#product-video`) |
| `home_hero_skip-intro` | Home | Hero | "Skip intro ↓" → scrolls past the hero |
| `home_hero-mobile_book-demo` | Home | Hero (mobile) | "Book a demo" → `/demo` (fires `demo_cta_click`) |
| `home_hero-mobile_how-it-works` | Home | Hero (mobile) | "See how it works" → scrolls to Product video (`#product-video`) |
| `home_product-video_sound-on` | Home | Product video | "Sound on" pill: unmutes, restarts from 0:00 (fires `video_unmute`) |
| `home_product-video_mute` | Home | Product video | "Mute" pill: mutes, keeps playing |
| `home_product-video_play` | Home | Product video | Toolbar play button (also when paused by clicking the picture) |
| `home_product-video_pause` | Home | Product video | Toolbar pause button |
| `home_product-video_seek` | Home | Product video | Seek bar (click / drag) |
| `home_product-video_fullscreen` | Home | Product video | Full screen / exit full screen |
| `home_product-video_surface` | Home | Product video | The picture: mouse click plays / pauses, tap shows / hides the toolbar |
| (event) `video_progress` | Home | Product video | Teaser reached 25 / 50 / 75% (`percent`), with `location` and `sound`; once per mark per mode (muted / sound) per page view |
| `home_product-video_book-demo` | Home | Product video | "Book a demo" under the video → `/demo` (fires `demo_cta_click`) |
| `home_closing_contact` | Home | Closing CTA | "Contact" → `/contact` (fires `contact_click`) |
| `team_people_email-<name>` | /team | The team | Mailto link under each person (e.g. `team_people_email-jan-lukas-conzelmann`) |
| `team_closing_book-demo` | /team | Closing CTA | "Book a demo" → `/demo` (fires `demo_cta_click`) |
| `contact_form_submit` | /contact | Form | Tally contact form (`aOYDO2`): fires `form_submit` with `form: "contact"` |
| `demo_form_submit` | /demo | Form | Tally demo form (`kb6WMj`): fires `form_submit` with `form: "demo"` |
| `impressum_contact_email` | /impressum | Contact | Mailto h2bridge.team@gmail.com |
| `datenschutz_controller_email` | /datenschutz | 1. Controller | Mailto h2bridge.team@gmail.com |
| `datenschutz_rights_email` | /datenschutz | 6. Your rights | Mailto h2bridge.team@gmail.com |
| `datenschutz_credits_pexels-fleet` | /datenschutz | 7. Image credits | Pexels photo page (fleet managers), new tab |
| `datenschutz_credits_pexels-dispatch` | /datenschutz | 7. Image credits | Pexels photo page (dispatchers), new tab |
| `footer_how-it-works` | all | Footer | → `/#how-it-works` |
| `footer_who-its-for` | all | Footer | → `/#who-its-for` |
| `footer_product-video` | all | Footer | → `/#product-video` |
| `footer_our-team` | all | Footer | → `/team` |
| `footer_contact` | all | Footer | → `/contact` (fires `contact_click`) |
| `footer_impressum` | all | Footer | "Legal notice" → `/impressum` |
| `footer_datenschutz` | all | Footer | "Privacy policy" → `/datenschutz` |

### 10. Responsive

Approved 2026-12-02.
- **Breakpoints:** mobile < 768 (`md`) ≤ tablet < 1440 (`dt`, defined in globals.css) ≤ desktop. Checked at 375, 768 and 1440. Laptops between 1024 and 1439 get the tablet layout.
- **Desktop stays exactly as designed.** Write classes mobile-first, then pin every desktop value with `dt:` (e.g. `px-[24px] md:px-[40px] dt:px-[80px]`). After a layout change, compare 1440 against a before-screenshot pixel for pixel.
- **Spacing:** sections use px 24 / 40 / 80 and py 72 / 96 / 120 (mobile / tablet / desktop) unless the section has its own Figma values at desktop.
- **Layout:** multi-column rows stack below 1440 (Who it's for is 2 columns on tablet, 1 on mobile). Cards go full width. Fixed Figma widths become `w-full max-w-[…]` or move behind `dt:`.
- **Images** always fill their frames with `object-fit: cover` (or `contain` for logos); nothing is stretched.
- **Tap targets ≥ 44px** below 1440: buttons, nav, hero dots, footer links (12px vertical padding), team emails, form fields. Links inside running text are exempt.
- **No horizontal scrolling** at any width; check `document.documentElement.scrollWidth` equals the viewport width.
- **How it works timeline:** desktop keeps Figma's absolute layout. Below 1440 the cards stack in flow with the line on the left, and the line length and dot positions are measured.
- **Mobile baseline** (globals.css, base layer, from the `mobile-native` skill):
  - `-webkit-tap-highlight-color: transparent`: no grey flash on tap. Buttons get their own press state instead (`active:scale-[0.97]`, 100ms).
  - `-webkit-text-size-adjust: 100%`: no font inflation in landscape.
  - `touch-action: manipulation` on links and buttons: no 300ms double-tap wait.
  - `user-select: none` on buttons only: long-press doesn't select a label. Body text stays selectable.
  - Inputs are 16px: iOS zooms into anything smaller. Never use `maximum-scale` / `user-scalable=no`.
  - `theme-color` is the nav colour `#151A3A` for both colour schemes (`viewport` export in layout.tsx).
  - No hover-only styles exist. If you add any, gate them behind `@media (hover: hover) and (pointer: fine)` (Tailwind v4's `hover:` already does this).
  - Not used: `viewport-fit=cover` (pages letterbox safely inside the notch; covering would need safe-area padding on every section) and `overscroll-behavior: none` (it's a document; pull-to-refresh is fine).
- **Real hardware:** run the dev server with `npm run dev -- -H 0.0.0.0` and open the Network URL on a phone on the same Wi-Fi. `allowedDevOrigins` in next.config.ts lets LAN addresses load the dev scripts; without it the page shows but never hydrates.

### 11. Home teaser video

Approved 2026-12-03. `TeaserVideo` (`src/components/teaser-video.tsx`) in Home's Product video section, inside the 1120px card. Under it, stacked and centred at every width: "Want to see how it works for your fleet?" + "Book a demo". That made the section 1240px tall at 1440 (Figma: 1200); `home-waves.ts` is re-solved for it.
- **Files** (`public/video/`): `tessra-teaser.mp4`, `tessra-teaser-poster.jpg`, `tessra-teaser.vtt`. The source, `Tessra teaser (for website).mp4` (16.7 MB, HEVC), is not used by the site; remove it from `public/` before deploying, or it is served too.
- **Encoding:** 1920×1080 H.264 High (plays everywhere; HEVC doesn't in Firefox or many Windows Chromes), 1250 kbps two-pass, keyframe every 5s, AAC 128 kbps, fast-start; 4.7 MB. Made with macOS AVFoundation (no ffmpeg on this machine). Keep it under 5 MB.
- **Playback:** muted, inline (`playsInline`, iPhone), no browser controls. Plays while any part is on screen, pauses when it scrolls out (IntersectionObserver). If the visitor paused it, it stays paused when they scroll back. Loops by hand on `ended`.
- **Player toolbar** (our own, white on a navy scrim): play/pause, time (`0:12 / 0:29`, `text-mono-label`; current time only on mobile), seek bar (orange fill, drag or click; arrow keys ±5s, Home / End), full screen. It shows on mouse hover (hides 2.5s after the mouse stops, or when it leaves), on tap on touch screens (tap again to hide; also hides after 2.5s), on keyboard focus, and stays while paused. Clicking the picture with a mouse plays / pauses. Full screen takes the whole player (captions and toolbar come along); iPhone only allows the native video full screen, where the track is switched to `showing` so captions stay on. Icons: play, pause, full screen and exit full screen are Material Symbols paths inline in the component (the same set as `public/sound icons/`); swap them there.
- **No black flash:** the video opens with a fade from black (0–0.43s) and ends on the navy logo card; there are no black frames at the end. While `currentTime < 0.45` the video is hidden and the card's backdrop (`#0B132A`, renders as the video's navy, `#0C1128`) shows, on every loop and on the first play.
- **Captions:** from the `.vtt` track (mode `hidden`, so the browser draws nothing), drawn in our own overlay: white on navy-900 at 80%, 8px radius, bottom-centre (beside the sound pill; they move up above the toolbar while it shows); `text-body-lg` (Inter 18) from 768px up, `text-small` (14) on mobile, where the video is ~182px tall. Always on, with or without sound.
- **Sound pill** (bottom-right, 44px, always visible; the toolbar sits to its left): "Sound on" unmutes and restarts from 0:00, then reads "Mute". Icons are `public/sound icons/` (navy, so the pill is white). Below 768px it is icon-only (label kept for screen readers).
- **Reduced motion:** no autoplay; the poster shows with the toolbar's play button until play or "Sound on" is pressed.
- **Poster / link preview:** the last frame (29.4s), logo + "The neutral bridge for zero-emission trucks." fully in (at 0:27 the tagline is still animating). It is also the og:image / Twitter image (`metadata` in layout.tsx). Set `NEXT_PUBLIC_SITE_URL` to the live domain so its URL is absolute.

## Colours

| Token | Hex |
|---|---|
| Navy | `#0D1129` |
| Orange | `#FF6B1A` |
| Dark section background | `#151A3A` |
| Fuel: battery | `#2F7FCF` |
| Fuel: hydrogen | `#232A54` |
| Fuel: diesel | `#8A919E` |
| Verdict "fits" | bg `#DFF1E6` / text `#2E8B57` |
| Verdict unverified | bg `#FBF0D2` / text `#C98A00` |
| Verdict offline | `#C8402F` |

## Fonts

- Archivo: headings
- Inter: body
- IBM Plex Mono: labels and data

They are loaded via a Google Fonts `<link>` in `src/app/layout.tsx`, not `next/font`. hero.tsx refers to the plain family names, which `next/font` would hash.

## Type scale

Every text element uses one of these utilities, defined with `@utility` in `src/app/globals.css`. Sizes in the tables are desktop; some scale down on smaller screens (see "Responsive sizes" below), inside the utility, so the class names don't change. Don't use one-off `text-[Npx]`, `leading-*`, `tracking-*` or font-weight classes. Colour classes still go alongside them (e.g. `text-h1 text-navy-800`). `src/components/hero.tsx` is exempt: its sizes live inside its untouchable logic.

**Figma text styles:** the 14 styles defined in the Home frame. Figma's letter spacing is in %, so −1.5 becomes −0.015em.

| Utility | Figma style | Font | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|---|---|
| `text-display` | Display/L | Archivo | 48 | 700 | 1.12 | −0.015em |
| `text-h1` | Heading/H1 | Archivo | 36 | 600 | 1.2 | −0.01em |
| `text-h2` | Heading/H2 | Archivo | 28 | 600 | 1.25 | −0.005em |
| `text-h3` | Heading/H3 | Archivo | 22 | 600 | 1.3 | 0 |
| `text-h4` | Heading/H4 | Inter | 18 | 600 | 1.35 | 0 |
| `text-body-lg` | Body/L | Inter | 18 | 400 | 1.55 | 0 |
| `text-body` | Body/M | Inter | 16 | 400 | 1.5 | 0 |
| `text-small` | Body/S | Inter | 14 | 400 | 1.45 | 0 |
| `text-caption` | Caption | Inter | 12 | 400 | 1.4 | 0 |
| `text-label` | Label/M | Inter | 14 | 500 | 1.3 | 0 |
| `text-eyebrow` | Label/Overline | Inter, uppercase | 12 | 600 | 1.3 | 0.08em |
| `text-mono-label` | Data/S | IBM Plex Mono | 13 | 400 | 1.4 | 0 |
| `text-button` | Button/M | Inter | 16 | 600 | 1 | 0 |
| `text-button-sm` | Button/S | Inter | 14 | 600 | 1 | 0 |

**Used on Home but with no Figma style:** text the designer styled by hand, or that sits inside a code layer. Values were read or measured from the frame.

| Utility | Where | Font | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|---|---|
| `text-display-xl` | Product video heading (code layer) | Archivo | 52 | 700 | 1.08 | −0.02em |
| `text-eyebrow-wide` | Product video eyebrow (code layer) | Inter, uppercase | 12 | 600 | 1.3 | 0.22em |
| `text-eyebrow-xl` | "How it works" label (Label/Overline at 40px) | Inter, uppercase | 40 | 600 | 1.3 | 0.08em |
| `text-wordmark-lockup` | "Tessra" in the logo (`<Logo />`, nav and footer), from the Tessra-prototype logo frame (node 12-286): capital T as tall as the mark | Archivo | 39 (35 below 768) | 700 | 27px (24px) | 0 |

**Used on the other pages, with no Figma style:**

| Utility | Where | Font | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|---|---|
| `text-page-title` | `/team`, `/contact` page titles | Archivo | 72 | 700 | 1.05 | −0.02em |
| `text-page-title-sm` | Legal page titles | Archivo | 64 | 700 | 1.05 | −0.02em |
| `text-eyebrow-lg` | Page-header eyebrows (Label/Overline at 16px) | Inter, uppercase | 16 | 600 | 1.3 | 0.08em |
| `text-body-xl` | `/team`, `/contact` intros | Inter | 20 | 400 | 1.55 | 0 |
| `text-h3-lg` | Legal section headings | Archivo | 24 | 600 | 1.3 | 0 |
| `text-mono-number` | `/team` "What we believe" numbers | IBM Plex Mono | 28 | 500 | 1.2 | 0 |
| `text-label-lg` | `/contact` details ("Munich, Germany") | Inter | 18 | 500 | 1.3 | 0 |

The legal body text is 18/1.6 in Figma; it uses `text-body-lg` (18/1.55).

**Responsive sizes:** these utilities shrink below 1440 (tablet) and below 768 (mobile). Everything else keeps one size.

| Utility | Desktop | Tablet | Mobile |
|---|---|---|---|
| `text-display-xl` | 52 | 44 | 34 (line height 1.1) |
| `text-display` | 48 | 40 | 32 (line height 1.15) |
| `text-page-title` | 72 | 56 | 40 (line height 1.1) |
| `text-page-title-sm` | 64 | 52 | 36 (line height 1.1) |
| `text-h1` | 36 | 32 | 28 |
| `text-h2` | 28 | 26 | 24 |
| `text-h3-lg` | 24 | 24 | 22 |
| `text-eyebrow-xl` | 40 | 32 | 24 |
| `text-body-xl` | 20 | 20 | 18 |
| `text-mono-number` | 28 | 28 | 24 |

The mobile hero (inline styles in hero.tsx, exempt like the rest of the hero) uses 40px headline, 16px body, 12px trust line.

Before adding a style, check that none of these fits.

**Glyph fallback:** Google Fonts' Inter subsets leave out → and ₂. `globals.css` adds two ~1 KB Inter subsets (`public/fonts/inter-arrows-*.woff2`) with a `unicode-range` covering just those characters. If new copy uses another symbol, check it renders in Inter rather than Arial or Helvetica.

## Dev server

`npm run dev` doesn't pick up edits to `src/app/globals.css`; page and component edits hot-reload fine. Restart the dev server after changing globals.css. To test on a phone, start it with `-H 0.0.0.0` (see Responsive). `npm run build` writes to `.next` too, so restart the dev server after a build.

## Primary button

bg `#FF6B1A`, navy text, Inter SemiBold 16, radius 8px, height 44px, padding `0 24px`.

## Figma sources

- Page frames: https://www.figma.com/design/CL5gE1dFcvhNYGASLKzosr/tessra_outreach_export (Home = node 1-64)
- Fallback for missing assets: https://www.figma.com/design/Bg8tsokDpSqM1Tk4p6PNuv/Tessra-prototype (node 417-8122)
