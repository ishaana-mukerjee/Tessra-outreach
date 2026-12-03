import type { MetadataRoute } from "next";

/** Web app manifest: gives Android / installed-app contexts the 192 and 512px icons. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tessra",
    short_name: "Tessra",
    description: "Route smarter. Drive cleaner.",
    start_url: "/",
    display: "browser",
    background_color: "#0D1129",
    theme_color: "#151A3A",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
