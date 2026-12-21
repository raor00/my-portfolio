/** Where a lead came from. Shared by the browser capture and the API, which trusts none of it. */
export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "referrer",
  "landing",
] as const;

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];
export type Attribution = Partial<Record<AttributionKey, string>>;

const MAX_LENGTH = 100;
const STORAGE_KEY = "attribution";
const HOST = /^[a-z0-9.-]+(?::\d+)?$/i;
/** Control, invisible formatting and line separator characters. */
const UNSAFE = /[\p{Cc}\p{Cf}\u2028\u2029]/gu;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function clean(key: AttributionKey, value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  let text = value.replace(UNSAFE, "").trim();
  if (key === "referrer" && !HOST.test(text)) return undefined;
  if (key === "landing") {
    if (!text.startsWith("/")) return undefined;
    // A query or fragment could carry personal data.
    text = text.split(/[?#]/)[0];
  }
  return text.slice(0, MAX_LENGTH) || undefined;
}

/** Known keys only, read by name so nothing else in the input is ever walked. */
export function sanitizeAttribution(input: unknown): Attribution {
  const result: Attribution = {};
  if (!isPlainObject(input)) return result;
  for (const key of ATTRIBUTION_KEYS) {
    const value = Object.hasOwn(input, key) ? clean(key, input[key]) : undefined;
    if (value) result[key] = value;
  }
  return result;
}

export function readAttribution(href: string, referrer: string): Attribution {
  const url = new URL(href);
  let host = "";
  try {
    host = new URL(referrer).host;
  } catch {
    // No referrer, or one that is not a URL.
  }
  return sanitizeAttribution({
    ...Object.fromEntries(ATTRIBUTION_KEYS.map((key) => [key, url.searchParams.get(key)])),
    referrer: host === url.host ? "" : host,
    landing: url.pathname,
  });
}

/** Keeps the first landing of the session; storage may be blocked. */
export function captureAttribution(): void {
  try {
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(readAttribution(window.location.href, document.referrer)));
  } catch {
    // Attribution is optional.
  }
}

export function getAttribution(): Attribution {
  try {
    return sanitizeAttribution(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return {};
  }
}

export const attributionLines = (attribution: Attribution): string[] =>
  ATTRIBUTION_KEYS.flatMap((key) => (attribution[key] ? [`${key}: ${attribution[key]}`] : []));

/** `utm_source` is visitor controlled, so only short slugs reach analytics. */
export function utmSlug(value: string | undefined): string {
  if (!value) return "none";
  return /^[a-z0-9_.-]{1,40}$/i.test(value) ? value.toLowerCase() : "other";
}
