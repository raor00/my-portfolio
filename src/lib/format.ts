import type { Lang } from "@/content/types";

export const LOCALES: Record<Lang, string> = { es: "es-VE", en: "en-US" };

const BILLION = 1_000_000_000;
const BILLION_UNIT: Record<Lang, string> = { es: "mil millones de", en: "billion" };

/** Token counts read as words past a billion; the Spanish unit already carries its "de". */
export function formatTokens(value: number, lang: Lang): string {
  if (value < BILLION) return new Intl.NumberFormat(LOCALES[lang]).format(value);
  const short = new Intl.NumberFormat(LOCALES[lang], { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${short.format(value / BILLION)} ${BILLION_UNIT[lang]}`;
}

export const capitalizeFirst = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** Scope items are stored in mid-sentence case, so lists capitalize and sentences join them. */
export function scopeSentence(items: readonly string[], lang: Lang): string {
  return `${capitalizeFirst(new Intl.ListFormat(LOCALES[lang], { type: "conjunction" }).format(items))}.`;
}
