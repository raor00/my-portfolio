/** Shared checks for the test suite: what must never reach a published output. */

const VOSEO_FORMS = [
  "vos", "sos", "tenés", "querés", "podés", "sabés", "necesitás", "buscás", "hacés", "mirá", "probá", "elegí", "pasá",
  "tocá", "contanos", "contame", "escribime", "escribinos", "contratá", "hacé", "vení", "decime", "andá", "usá",
  "entrá", "dejá", "mandá", "revisá", "descubrí", "conocé", "empezá", "seguí",
];

// `\b` is ASCII-only in JavaScript, so accented endings need explicit letter lookarounds.
const VOSEO = new RegExp(`(?<!\\p{L})(?:${VOSEO_FORMS.join("|")})(?!\\p{L})`, "iu");

export const findVoseo = (text: string): string | null => text.match(VOSEO)?.[0] ?? null;

const UNCONFIRMED_FIGURE = /800[,.]000|(?<!\d)800\s?k(?![a-z])|(?<!\d)3[,.]000(?!\d)|(?<!\d)3\s?k(?![a-z])/i;

export const findUnconfirmedFigure = (text: string): string | null => text.match(UNCONFIRMED_FIGURE)?.[0] ?? null;

/** Repositories that answer 404 to the public. */
const DEAD_REPOSITORIES = /github\.com\/(?:raor00\/(?:Tropico|v0-ip-hone-store-erp|alcuadre|Heavenly)|churupitos\/frontend-churupitos)(?![\w-])/i;

export const findDeadRepository = (text: string): string | null => text.match(DEAD_REPOSITORIES)?.[0] ?? null;
