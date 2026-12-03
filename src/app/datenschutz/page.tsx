import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { DATENSCHUTZ_WAVES as W } from "@/lib/datenschutz-waves";

export const metadata: Metadata = { title: "Privacy policy (Datenschutz) · Tessra" };

/*
 * Figma frame 1:488, translated to English. [Bracketed] fields are placeholders to fill in before launch.
 * Sections 2 and 3 are translated as written in Figma but are out of date: the site is no longer on
 * Figma Sites, and the contact form will be a Tally embed (data does get stored). Update with your legal advisor.
 */
export default function DatenschutzPage() {
  return (
    <LegalPage
      title="Privacy policy (Datenschutz)"
      intro="Privacy statement. Please complete with your legal advisor before the site goes public."
      waves={[W.start, W.headerEnd, W.bodyEnd, W.footerEnd]}
      sections={[
        { heading: "1. Controller", lines: ["[Name / Company, address, email]"] },
        { heading: "2. Hosting", lines: ["This website is provided via Figma Sites. [Add details of the hosting provider and data processing.]"] },
        {
          heading: "3. Contact form",
          lines: ["When you use the contact form, your email program opens. No data is stored on this website. We process your email only to answer your enquiry."],
        },
        {
          heading: "4. Your rights",
          lines: ["Access, rectification, erasure, restriction, data portability and objection (Art. 15–21 GDPR). [Add contact.]"],
        },
        {
          heading: "5. Image credits and data sources",
          lines: [
            "[Add licences for the photos used.] Station data: EU H2-Stations platform and the Federal Network Agency’s charging station register (CC BY 4.0).",
          ],
        },
      ]}
    />
  );
}
