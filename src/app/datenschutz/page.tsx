import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { DATENSCHUTZ_WAVES as W } from "@/lib/datenschutz-waves";
import { tones } from "@/lib/tones";
import { trackAttrs } from "@/lib/track";

export const metadata: Metadata = { title: "Privacy policy (Datenschutz) · Tessra" };

const CONTACT_EMAIL = "h2bridge.team@gmail.com";
const link = tones.light.link;

/* Figma frame 1:488, rewritten for what the site actually uses: Vercel hosting, Tally forms, PostHog (EU, cookieless), Google Fonts.
   Keep it in step with the code: if a service is added or removed, update the matching section. */
export default function DatenschutzPage() {
  const email = (tag: string) => (
    <a href={`mailto:${CONTACT_EMAIL}`} className={link} {...trackAttrs(tag)}>
      {CONTACT_EMAIL}
    </a>
  );
  return (
    <LegalPage
      title="Privacy policy (Datenschutz)"
      intro="How this website handles personal data, and your rights under the GDPR."
      waves={[W.start, W.headerEnd, W.bodyEnd, W.footerEnd]}
      sections={[
        {
          heading: "1. Controller",
          lines: [
            "Tessra team, a student founding project (not yet a registered company), represented by Jan-Lukas Conzelmann (team lead).",
            "Munich, Germany",
            <>Email: {email("datenschutz_controller_email")}</>,
          ],
        },
        {
          heading: "2. Hosting",
          lines: [
            "This website is hosted by Vercel Inc., USA. When you visit it, Vercel’s servers process the data your browser sends automatically: your IP address, the date and time, the page requested, the referring page, and your browser and operating system. This is needed to deliver the website and keep it secure (Art. 6(1)(f) GDPR). Vercel keeps these logs only for a short time. Vercel is certified under the EU–U.S. Data Privacy Framework, and its data processing agreement covers this processing.",
          ],
        },
        {
          heading: "3. Contact and demo forms",
          lines: [
            "The forms on the “Contact” and “Book a demo” pages are provided by Tally BV, Belgium. What you enter (such as your name, email address, company and message) is sent to Tally, stored on servers in the EU, and used only to answer your enquiry or set up a demo (Art. 6(1)(b) GDPR). We also record which page the form was sent from and, if present, the campaign parameters in the page address. We delete your details when they are no longer needed for your enquiry.",
          ],
        },
        {
          heading: "4. Website analytics (PostHog)",
          lines: [
            "We use PostHog to understand how the website is used: which pages are visited, which buttons and links are clicked, and whether the product video is watched. PostHog is run by PostHog Inc.; we use its EU hosting in Frankfurt, Germany, and the data is sent through our own domain.",
            "We use PostHog without cookies: nothing is stored on your device, and a visit is no longer linked to you once you reload or leave the page. PostHog receives your IP address and uses it to estimate your approximate location (country and city). PostHog may also record anonymised sessions (page layout, clicks, scrolling, with form inputs masked) so we can see where the site is hard to use.",
            "The legal basis is our legitimate interest in improving the website (Art. 6(1)(f) GDPR). You can object at any time by email.",
          ],
        },
        {
          heading: "5. Fonts",
          lines: [
            "This website loads its fonts (Archivo, Inter, IBM Plex Mono) from Google Fonts, a service of Google Ireland Limited. Your browser connects to Google’s servers to fetch them, which sends your IP address to Google. We use them so the website looks the same everywhere (Art. 6(1)(f) GDPR).",
          ],
        },
        {
          heading: "6. Your rights",
          lines: [
            "You have the right to access, rectification, erasure, restriction of processing, data portability and objection (Art. 15–21 GDPR). To use them, email us.",
            <>Email: {email("datenschutz_rights_email")}</>,
            "You also have the right to complain to a data protection supervisory authority, for example the Bavarian State Office for Data Protection Supervision (BayLDA), Promenade 18, 91522 Ansbach, Germany.",
          ],
        },
        {
          heading: "7. Image credits and data sources",
          lines: [
            <>
              Fleet managers photo: Scott Barber,{" "}
              <a href="https://www.pexels.com/photo/38404178/" className={link} target="_blank" rel="noopener noreferrer" {...trackAttrs("datenschutz_credits_pexels-fleet")}>
                Pexels
              </a>{" "}
              (Pexels License).
            </>,
            <>
              Dispatchers photo: Sergey Sergeev,{" "}
              <a href="https://www.pexels.com/photo/32845700/" className={link} target="_blank" rel="noopener noreferrer" {...trackAttrs("datenschutz_credits_pexels-dispatch")}>
                Pexels
              </a>{" "}
              (Pexels License).
            </>,
            "Team photos: the Tessra team. Illustrations and the product video: Tessra. Partner and programme logos belong to their owners.",
            "Station data: EU H2-Stations platform and the Federal Network Agency’s charging station register (CC BY 4.0).",
          ],
        },
      ]}
    />
  );
}
