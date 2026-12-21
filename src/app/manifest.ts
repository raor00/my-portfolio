import type { MetadataRoute } from "next";
import { PROFILE } from "@/content/profile";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${PROFILE.name} | ${PROFILE.brand}`,
    short_name: PROFILE.brand,
    description: PROFILE.positioning.es,
    lang: "es",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
