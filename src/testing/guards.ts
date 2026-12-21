import { CLAIMS, type Claim } from "@/content/claims";

/** Shared checks for the test suite: what must never reach a published output. */

const VOSEO_FORMS = [
  "vos", "sos", "tenés", "querés", "podés", "sabés", "necesitás", "buscás", "hacés", "mirá", "probá", "elegí", "pasá",
  "tocá", "contanos", "contame", "escribime", "escribinos", "contratá", "hacé", "vení", "decime", "andá", "usá",
  "entrá", "dejá", "mandá", "revisá", "descubrí", "conocé", "empezá", "seguí",
];

// `\b` is ASCII-only in JavaScript, so accented endings need explicit letter lookarounds.
const VOSEO = new RegExp(`(?<!\\p{L})(?:${VOSEO_FORMS.join("|")})(?!\\p{L})`, "iu");

export const findVoseo = (text: string): string | null => text.match(VOSEO)?.[0] ?? null;

export function findUnconfirmedFigure(text: string, claims: readonly Claim[] = CLAIMS): string | null {
  const banned = claims.filter((claim) => !claim.confirmed).map((claim) => claim.figure);
  return banned.length ? (text.match(new RegExp(banned.join("|"), "i"))?.[0] ?? null) : null;
}

/** Repositories that answer 404 to the public. */
const DEAD_REPOSITORIES = /github\.com\/(?:raor00\/(?:Tropico|v0-ip-hone-store-erp|alcuadre|Heavenly)|churupitos\/frontend-churupitos)(?![\w-])/i;

export const findDeadRepository = (text: string): string | null => text.match(DEAD_REPOSITORIES)?.[0] ?? null;
