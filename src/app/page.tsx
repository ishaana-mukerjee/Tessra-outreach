/* eslint-disable @next/next/no-img-element */
import TessraHeroStory from "@/components/hero";
import { Footer } from "@/components/footer";
import { PrimaryButton } from "@/components/button";
import { SectionWaves } from "@/components/section-waves";
import { FinalCta } from "@/components/final-cta";
import { HowItWorksTimeline } from "@/components/how-it-works-timeline";
import { TeaserVideo } from "@/components/teaser-video";
import { tones } from "@/lib/tones";
import { HOME_WAVES as W } from "@/lib/home-waves";

const dark = tones.dark;
const light = tones.light;

export default function Home() {
  return (
    <>
      <main>
        {/* Hero: Figma "Code instance 1", 1440 × 3300 (768px+). Below 768px the hero is a normal section that autoplays. */}
        <div className="md:h-[3300px]">
          <TessraHeroStory />
        </div>
        <ProductVideo />
        <HowItWorks />
        <NeutralByDesign />
        <WhoItsFor />
        <Proof />
        <FinalCta tone="dark" waveTop={W.proofEnd} waveBottom={W.finalCtaEnd} track="home_closing_contact" />
      </main>
      <Footer waveTop={W.finalCtaEnd} waveBottom={W.footerEnd} />
    </>
  );
}

/* Figma "Product video" (code layer, rebuilt from its render) */
function ProductVideo() {
  return (
    <section id="product-video" className={`relative flex flex-col items-center overflow-hidden ${light.section.base} px-[24px] pb-[72px] pt-[72px] md:px-[40px] md:pb-[96px] md:pt-[96px] dt:h-[1240px] dt:px-0 dt:pb-0 dt:pt-[120px]`}>
      <SectionWaves top={W.heroEnd} bottom={W.productVideoEnd} />
      <p className={`relative text-eyebrow-wide ${light.eyebrow}`}>See it in action</p>
      <h2 className={`relative mt-[16px] text-center text-display-xl ${light.heading}`}>
        One plan for the office.
        <br />
        One for the cab.
      </h2>
      <p className={`relative mt-[18px] w-full max-w-[640px] text-center text-body-lg ${light.body}`}>
        Follow one truck through a real day: the fleet manager plans it, a station goes offline, dispatch replans, the station confirms and the driver gets the new stop.
      </p>
      <div className={`relative mt-[40px] aspect-video w-full max-w-[1120px] overflow-hidden rounded-[16px] dt:mt-[60px] ${light.card}`}>
        <TeaserVideo
          src="/video/tessra-teaser.mp4"
          poster="/video/tessra-teaser-poster.jpg"
          captions="/video/tessra-teaser.vtt"
          track="home_product-video"
        />
      </div>
      <div className="relative mt-[40px] flex flex-col items-center gap-[16px] text-center">
        <p className={`text-h4 ${light.heading}`}>Want to see how it works for your fleet?</p>
        <PrimaryButton href="/demo" track="home_product-video_book-demo">
          Book a demo
        </PrimaryButton>
      </div>
    </section>
  );
}

const steps = [
  {
    label: "Your routes",
    title: "Add your routes",
    body: "Enter from, to, stops, frequency and load, or import your routes as a CSV. Tessra reads them the way your dispatcher thinks about them.",
  },
  {
    label: "The answer",
    title: "Get a neutral answer",
    body: "For every route, Tessra compares battery, hydrogen and diesel: cost ranges, extra stops, time lost and CO₂. You get a recommendation and the reasons behind it.",
  },
  {
    label: "The plan",
    title: "Plan with confidence",
    body: "Stops are planned around the 4.5-hour driving rule, with live station status, a backup station and alerts for your drivers.",
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className={`relative flex flex-col items-center gap-[40px] overflow-hidden ${dark.section.base} px-[24px] md:px-[40px] dt:px-[80px] py-[72px] md:py-[96px] dt:py-[120px] md:gap-[56px] dt:gap-[64px]`}>
      <SectionWaves top={W.productVideoEnd} bottom={W.howItWorksEnd} />
      <div className="relative flex w-full max-w-[760px] flex-col gap-[16px] text-center">
        <p className={`text-eyebrow-xl ${dark.eyebrow}`}>How it works</p>
        <h2 className={`text-h1 ${dark.heading}`}>From route to decision in minutes</h2>
      </div>
      <HowItWorksTimeline steps={steps} />
    </section>
  );
}

const routes = [
  { name: "Hamburg → Munich", meta: "612 km · daily", verdict: "Hydrogen fits", tone: "fits" },
  { name: "Hamburg → Bremen", meta: "125 km · 3× a day", verdict: "Battery fits", tone: "fits" },
  { name: "Hamburg → Milan", meta: "1,180 km · weekly", verdict: "Diesel for now", tone: "unverified" },
] as const;

function NeutralByDesign() {
  return (
    <section className={`relative overflow-hidden ${light.section.alt} px-[24px] md:px-[40px] dt:px-[80px] py-[72px] md:py-[96px] dt:py-[120px]`}>
      <SectionWaves top={W.howItWorksEnd} bottom={W.neutralEnd} />
      <div className="relative flex w-full flex-col gap-[40px] md:gap-[56px] dt:flex-row dt:items-center dt:gap-[96px]">
        <div className="flex w-full flex-col gap-[20px] dt:w-auto dt:min-w-px dt:flex-1">
          <p className={`text-eyebrow ${light.eyebrow}`}>Neutral by design</p>
          <h2 className={`text-display ${light.heading}`}>We don’t sell fuel or trucks.</h2>
          <p className={`text-body-lg ${light.body}`}>
            Tessra isn’t tied to any fuel, truck maker or station operator. If a battery truck fits your route better, we’ll tell you. If diesel is still the honest answer, we’ll tell you that too.
          </p>
          <p className={`text-body-lg ${light.muted}`}>
            Public data from the EU’s H2-Stations platform and Germany’s charging register (CC BY 4.0), plus private stations through partnerships.
          </p>
        </div>
        <div className={`flex w-full flex-col dt:w-auto dt:min-w-px dt:flex-1 ${light.card}`}>
          <div className={`flex items-start justify-between border-b ${light.border} px-[20px] py-[20px] md:px-[28px] ${light.data} whitespace-nowrap`}>
            <p className="text-eyebrow">Your routes</p>
            <p className="text-caption">Sample data</p>
          </div>
          {routes.map((r, i) => (
            <div
              key={r.name}
              className={`flex items-center justify-between gap-[12px] px-[20px] py-[20px] md:px-[28px] md:py-[24px] ${i < routes.length - 1 ? `border-b ${light.border}` : ""}`}
            >
              <div className="flex flex-col gap-[4px] whitespace-nowrap">
                <p className={`text-h4 ${light.cardHeading}`}>{r.name}</p>
                <p className={`text-mono-label ${light.data}`}>{r.meta}</p>
              </div>
              <span
                className={`rounded-full border px-[12px] py-[6px] text-label whitespace-nowrap ${
                  r.tone === "fits" ? "border-fits bg-fits-bg text-fits" : "border-unverified bg-unverified-bg text-unverified"
                }`}
              >
                {r.verdict}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Every photo fills its 382px-tall frame with object-fit: cover (approved change: nothing stretched).
// objectPosition picks which part of the photo stays visible when it's cropped.
const roles = [
  { title: "Fleet managers", body: "Decide which trucks to buy and where to run them.", img: "/img/role-fleet-managers.jpg", objectPosition: "50% 50%" },
  { title: "Dispatchers", body: "Plan the week’s routes and backup stations.", img: "/img/role-dispatchers.jpg", objectPosition: "50% 50%" },
  { title: "Drivers", body: "Today’s plan, breaks and live station alerts on the phone.", img: "/img/role-drivers.png", objectPosition: "50% 50%" },
  { title: "Station operators", body: "See where truck demand is coming before you invest.", img: "/img/role-station-operators.jpg", objectPosition: "50% 50%", dark: true },
];

function WhoItsFor() {
  return (
    <section id="who-its-for" className={`relative flex flex-col items-center gap-[40px] overflow-hidden ${dark.section.alt} px-[24px] md:px-[40px] dt:px-[80px] py-[72px] md:py-[96px] dt:py-[120px] md:gap-[56px] dt:gap-[64px]`}>
      <SectionWaves top={W.neutralEnd} bottom={W.whoItsForEnd} />
      <div className="relative flex w-full flex-col items-center gap-[16px] text-center">
        <p className={`text-eyebrow w-full ${dark.eyebrow}`}>Who it’s for</p>
        <h2 className={`text-h1 w-full ${dark.heading}`}>Built for the people who plan the routes</h2>
      </div>
      <div className="relative grid w-full grid-cols-1 gap-[16px] md:grid-cols-2 md:gap-[24px] dt:flex dt:items-start dt:justify-center">
        {roles.map((r) => (
          <div key={r.title} className={`relative h-[440px] overflow-hidden border md:h-[520px] dt:min-w-px dt:flex-1 ${dark.border} ${r.dark ? "bg-[#030413]" : "bg-navy-800"}`}>
            {!r.dark && <div className="absolute inset-0 bg-navy-700" />}
            <div className={`absolute inset-0 mix-blend-multiply ${r.dark ? "" : "bg-navy-800"}`} />
            <div className="absolute inset-[0_0_138px_0] overflow-hidden">
              <img src={r.img} alt="" className="pointer-events-none absolute inset-0 size-full object-cover" style={{ objectPosition: r.objectPosition }} />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-[10px] px-[24px] pb-[28px] md:px-[32px] md:pb-[32px]">
              <h3 className={`text-h2 ${dark.cardHeading}`}>{r.title}</h3>
              <p className={`h-[48px] text-body ${dark.cardBody}`}>{r.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const quotes = [
  { text: "“Companies are stuck in this decision-making process.”", who: "Business development agency, Hamburg" },
  { text: "“There are no stations because there are no vehicles…”", who: "University researcher, Munich (translated)" },
  { text: "“It’s always about the money.”", who: "Business development agency, Hamburg" },
];

function Proof() {
  return (
    <section className={`relative flex flex-col gap-[40px] overflow-hidden ${light.section.base} px-[24px] md:px-[40px] dt:px-[80px] py-[72px] md:py-[96px] dt:py-[120px] md:gap-[56px] dt:gap-[64px]`}>
      <SectionWaves top={W.whoItsForEnd} bottom={W.proofEnd} />
      <div className="relative flex w-full flex-col items-center gap-[16px] text-center">
        <p className={`text-eyebrow w-full ${light.eyebrow}`}>What we heard</p>
        <h2 className={`text-h1 w-full ${light.heading}`}>The market told us the same story</h2>
      </div>
      <figure className={`relative flex w-full flex-col items-center gap-[20px] px-[24px] py-[32px] text-center md:px-[48px] md:py-[40px] dt:px-[64px] dt:py-[48px] ${light.card}`}>
        <blockquote className={`text-h2 w-full ${light.cardHeading}`}>
          “It’s not just having those hydrogen fueling stations, it’s also important that they actually have hydrogen available when a truck is coming in.”
        </blockquote>
        <figcaption className={`w-full text-label ${light.eyebrow}`}>Business development agency, Hamburg</figcaption>
      </figure>
      <div className="relative flex w-full flex-col gap-[16px] md:gap-[24px] dt:flex-row dt:items-stretch">
        {quotes.map((q) => (
          <figure key={q.text} className={`flex min-h-[142px] flex-col items-center justify-between gap-[20px] px-[24px] text-center py-[28px] md:px-[28px] md:py-[32px] dt:min-w-px dt:flex-1 ${light.card}`}>
            <blockquote className={`text-h3 ${light.cardHeading}`}>{q.text}</blockquote>
            <figcaption className={`text-label ${light.eyebrow}`}>{q.who}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
