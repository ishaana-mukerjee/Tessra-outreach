import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { ProgrammeSupport } from "@/components/programme-support";
import { IMPRESSUM_WAVES as W } from "@/lib/impressum-waves";
import { TEAM } from "@/lib/team";
import { tones } from "@/lib/tones";
import { trackAttrs } from "@/lib/track";

export const metadata: Metadata = { title: "Legal notice (Impressum) · Tessra" };

const CONTACT_EMAIL = "h2bridge.team@gmail.com";

/* Figma frame 1:414, in English with the team's content. Only "Munich, Germany" for now: add the full postal address under "Provider" when there is one. */
export default function ImpressumPage() {
  return (
    <LegalPage
      title="Legal notice (Impressum)"
      intro="Information pursuant to § 5 DDG (German Digital Services Act)."
      waves={[W.start, W.headerEnd, W.bodyEnd, W.footerEnd]}
      sections={[
        { heading: "Provider", lines: ["Tessra team", "Munich, Germany"] },
        { heading: "Legal form", lines: ["Tessra is a student founding project and not yet a registered company."] },
        {
          heading: "Contact",
          lines: [
            <>
              Email:{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className={tones.light.link} {...trackAttrs("impressum_contact_email")}>
                {CONTACT_EMAIL}
              </a>
            </>,
          ],
        },
        { heading: "Responsible for content", lines: ["Jan-Lukas Conzelmann (team lead), on behalf of the Tessra team (pursuant to § 18(2) MStV)"] },
        { heading: "Team", lines: TEAM.map((p) => `${p.name}, ${p.role}`) },
        { heading: "Note", lines: ["Tessra is a prototype. All data on this website is sample data."] },
      ]}
    >
      <ProgrammeSupport tone="light" />
    </LegalPage>
  );
}
