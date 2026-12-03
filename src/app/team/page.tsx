/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { FinalCta } from "@/components/final-cta";
import { SectionWaves } from "@/components/section-waves";
import { tones } from "@/lib/tones";
import { TEAM_WAVES as W } from "@/lib/team-waves";
import { trackAttrs } from "@/lib/track";
import { TEAM } from "@/lib/team";

export const metadata: Metadata = { title: "Our team · Tessra" };

const dark = tones.dark;
const light = tones.light;

/* Figma frame 1:250. Tones alternate: header dark → beliefs light → team dark → CTA light → footer dark. */
export default function TeamPage() {
  return (
    <>
      <main>
        <Header />
        <Beliefs />
        <Team />
        <FinalCta tone="light" waveTop={W.teamEnd} waveBottom={W.ctaEnd} label="Book a demo" href="/demo" track="team_closing_book-demo" />
      </main>
      <Footer waveTop={W.ctaEnd} waveBottom={W.footerEnd} />
    </>
  );
}

function Header() {
  return (
    <header className={`relative flex flex-col items-start gap-[20px] overflow-hidden ${dark.section.alt} px-[24px] pb-[64px] pt-[64px] md:px-[40px] md:pb-[96px] md:pt-[112px] dt:px-[80px] dt:pb-[140px] dt:pt-[160px] md:gap-[28px]`}>
      <SectionWaves top={W.start} bottom={W.headerEnd} />
      <p className={`relative text-eyebrow-lg ${dark.eyebrow}`}>Our team</p>
      <h1 className={`relative w-full max-w-[980px] text-page-title ${dark.heading}`}>The missing piece between fleets and zero-emission trucks.</h1>
      <div className={`relative flex w-full max-w-[760px] flex-col gap-[28px] text-body-xl dt:gap-[31px] ${dark.body}`}>
        <p>
          Tessra is built by a six-person team in Munich, as part of the Deep Dive programme at the Strascheg Center for Entrepreneurship (Hochschule München).
        </p>
        <p>It started with one question we kept hearing from fleet managers: which of my routes can actually switch?</p>
      </div>
    </header>
  );
}

const beliefs = [
  { n: "01", title: "Route first", body: "Every answer starts from a real route: distance, stops, load and the stations along the way." },
  { n: "02", title: "Neutral by design", body: "We don’t sell trucks, fuel or chargers. Battery, hydrogen or diesel: the route decides." },
  { n: "03", title: "Built with fleets", body: "We test every step with fleet managers, dispatchers and station operators, and build from what they tell us." },
];

function Beliefs() {
  return (
    <section className={`relative flex flex-col gap-[40px] overflow-hidden ${light.section.alt} px-[24px] md:px-[40px] dt:px-[80px] py-[72px] md:py-[96px] dt:py-[120px] dt:gap-[56px]`}>
      <SectionWaves top={W.headerEnd} bottom={W.believeEnd} />
      <h2 className={`relative text-h1 ${light.heading}`}>What we believe</h2>
      <div className="relative flex w-full flex-col gap-[16px] md:gap-[24px] dt:flex-row dt:items-stretch">
        {beliefs.map((b) => (
          <div key={b.n} className={`flex flex-col gap-[14px] px-[24px] pb-[32px] pt-[28px] md:px-[32px] dt:min-w-px dt:flex-1 dt:pb-[40px] dt:pt-[36px] ${light.cardOnAlt}`}>
            <p className={`text-mono-number ${light.eyebrow}`}>{b.n}</p>
            <h3 className={`text-h3 ${light.cardHeading}`}>{b.title}</h3>
            <p className={`text-body-lg ${light.cardBody}`}>{b.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}


const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");

function Team() {
  return (
    <section className={`relative flex flex-col gap-[40px] overflow-hidden ${dark.section.base} px-[24px] md:px-[40px] dt:px-[80px] py-[72px] md:py-[96px] dt:py-[120px] dt:gap-[48px]`}>
      <SectionWaves top={W.believeEnd} bottom={W.teamEnd} />
      <h2 className={`relative text-h1 ${dark.heading}`}>The team</h2>
      <div className="relative flex w-full flex-wrap justify-center gap-x-[24px] gap-y-[48px] dt:gap-y-[78px]">
        {TEAM.map((p) => (
          <div key={p.name} className="flex w-full flex-col items-center gap-[16px] text-center md:w-[calc(50%-12px)] dt:w-[410px]">
            <img src={p.img} alt={p.name} className="size-[200px] rounded-full object-cover md:size-[245px]" />
            <h3 className={`text-h3 ${dark.heading}`}>{p.name}</h3>
            <div className="flex flex-col items-center gap-[4px]">
              <p className={`text-body ${dark.body}`}>{p.role}</p>
              <a href={`mailto:${p.email}`} className={`inline-flex min-h-[44px] items-center text-small dt:min-h-0 ${dark.link}`} {...trackAttrs(`team_people_email-${slug(p.name)}`)}>
                {p.email}
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
