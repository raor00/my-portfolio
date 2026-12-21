/** Readers of the usage snapshot for pages outside the dashboard; the daily data may have gaps. */
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { LOCALES, formatTokens } from "@/lib/format";
import type { Snapshot } from "./types";

export const validTimestamp = (value: string | undefined): string | undefined =>
  value && !Number.isNaN(Date.parse(value)) ? value : undefined;

type UsageSummary = {
  firstUsageDate?: string;
  totals: Pick<Snapshot["totals"], "processedTokens" | "sessions">;
};

/** The home page sentence, or null when there is no usage worth stating. */
export function aiUsageSentence({ firstUsageDate, totals }: UsageSummary, lang: Lang): string | null {
  if (!(totals.processedTokens > 0 && totals.sessions > 0)) return null;

  const { home } = getUi(lang);
  const since = validTimestamp(firstUsageDate && `${firstUsageDate}T00:00:00Z`);
  const sentence = (since ? home.aiUsageSentence : home.aiUsageSentenceUndated)
    .replace("{tokens}", formatTokens(totals.processedTokens, lang))
    .replace("{sessions}", new Intl.NumberFormat(LOCALES[lang]).format(totals.sessions));
  if (!since) return sentence;

  const date = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(since));
  return sentence.replace("{date}", date);
}
