import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";
import { ClickTracker } from "@/components/click-tracker";

/* Link previews use the teaser's end card (logo + "The neutral bridge for zero-emission trucks.").
   Set NEXT_PUBLIC_SITE_URL to the live domain (e.g. https://example.com) so the image URL is absolute;
   without it Next.js falls back to the Vercel production URL, or localhost in dev. */
const site = process.env.NEXT_PUBLIC_SITE_URL;
const ogImage = { url: "/video/tessra-teaser-poster.jpg", width: 1920, height: 1080, alt: "Tessra: the neutral bridge for zero-emission trucks." };

export const metadata: Metadata = {
  ...(site ? { metadataBase: new URL(site) } : {}),
  title: "Tessra",
  description: "Route smarter. Drive cleaner.",
  openGraph: { type: "website", siteName: "Tessra", title: "Tessra", description: "Route smarter. Drive cleaner.", images: [ogImage] },
  twitter: { card: "summary_large_image", title: "Tessra", description: "Route smarter. Drive cleaner.", images: [ogImage.url] },
};

/* Status bar / browser chrome match the nav (#151A3A) in both colour schemes; the nav is dark in both. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#151A3A" },
    { media: "(prefers-color-scheme: dark)", color: "#151A3A" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Plain Google Fonts link (not next/font) so hero.tsx's literal "Inter"/"Archivo" family names resolve. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <ClickTracker />
        <Nav />
        {children}
      </body>
    </html>
  );
}
