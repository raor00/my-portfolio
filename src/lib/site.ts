export const CONTACT_EMAIL = process.env.CONTACT_EMAIL ?? "devraor00@gmail.com";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://roviedo.dev")
).replace(/\/$/, "");

export const BRAND = "roviedo.dev";
export const TWITTER_HANDLE = "@raor_00";

export const SERVICE_IDS = ["web", "webapp", "erp", "ai", "ads", "otro"] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

export function isServiceId(value: string): value is ServiceId {
  return (SERVICE_IDS as readonly string[]).includes(value);
}

export const absoluteUrl = (pathname: string): string => (pathname === "/" ? SITE_URL : `${SITE_URL}${pathname}`);

/** Undefined unless a plausible number is configured, so no broken link is ever rendered. */
export function whatsappUrl(number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER): string | undefined {
  const digits = number?.replace(/\D/g, "") ?? "";
  return digits.length >= 8 && digits.length <= 15 ? `https://wa.me/${digits}` : undefined;
}
