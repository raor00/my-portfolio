import type { Metadata, Viewport } from "next";
import { PROFILE } from "@/content/profile";
import { BRAND, CONTACT_EMAIL, SITE_URL } from "./site";

/** Site-wide metadata for both root layouts; per page values come from `pageMetadata`. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  authors: [{ name: PROFILE.name, url: SITE_URL }],
  creator: PROFILE.name,
  publisher: BRAND,
  category: "technology",
  robots: { googleBot: { "max-image-preview": "large" } },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  other: { "contact:email": CONTACT_EMAIL },
};

export const rootViewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };
