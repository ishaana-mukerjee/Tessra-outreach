import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { ProgrammeSupport } from "@/components/programme-support";
import { IMPRESSUM_WAVES as W } from "@/lib/impressum-waves";
import { TEAM } from "@/lib/team";
import { tones } from "@/lib/tones";
import { trackAttrs } from "@/lib/track";

export const metadata: Metadata = { title: "Legal notice (Impressum) · Tessra" };

const CONTACT_EMAIL = "h2bridge.team@gmail.com";

/* Figma frame 1:414, in English with the team's content. [Bracketed] fields are placeholders to fill in before launch. */
export default function ImpressumPage() {
  return (
    <LegalPage
      title="Legal notice (Impressum)"
      intro="Information pursuant to § 5 DDG (German Digital Services Act). Please complete the [bracketed] fields before the site goes public."
      waves={[W.start, W.headerEnd, W.bodyEnd, W.footerEnd]}
      sections={[
        { heading: "Provider", lines: ["Tessra team", "[Postal address — to be added]"] },
        {
          heading: "Legal form",
          lines: ["Tessra is a student founding project and not yet a registered company.", "[Legal entity / registration — to be added]"],
        },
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
        {
          heading: "Responsible for content",
          lines: ["Jan-Lukas Conzelmann (team lead), on behalf of the Tessra team", "Address as above (pursuant to § 18(2) MStV)"],
        },
        { heading: "Team", lines: TEAM.map((p) => `${p.name}, ${p.role}`) },
        { heading: "Note", lines: ["Tessra is a prototype. All data on this website is sample data."] },
      ]}
    >
      {/* The partner-logo band lives only on this page. */}
      <ProgrammeSupport tone="light" />
    </LegalPage>
  );
}
