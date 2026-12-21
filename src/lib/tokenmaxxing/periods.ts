import type { DayEntry, Period } from "./types";

const DAY_MS = 86_400_000;
/** Guards against a typo in a date input producing a runaway range. */
const MAX_SPAN_DAYS = 3650;

const isoFromMs = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
const msFromIso = (iso: string): number => Date.parse(`${iso}T00:00:00.000Z`);

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  return isoFromMs(msFromIso(isoDate) + deltaDays * DAY_MS);
}

/** Periods are anchored to the last day with data, never to the visitor's clock. */
export const latestDate = (days: readonly DayEntry[]): string => days.at(-1)?.date ?? "";

export interface PeriodInput {
  period: Period;
  customFrom: string;
  customTo: string;
  firstUsageDate: string;
  days: readonly DayEntry[];
}

/** Every calendar day of the period, including days without usage. */
export function periodDates({ period, customFrom, customTo, firstUsageDate, days }: PeriodInput): string[] {
  const last = latestDate(days);
  if (!last) return [];
  const first = firstUsageDate || days[0].date;

  let start = last;
  let end = last;
  if (period === "yesterday") {
    start = end = shiftIsoDate(last, -1);
  } else if (period === "custom") {
    const from = customFrom || last;
    const to = customTo || last;
    [start, end] = from <= to ? [from, to] : [to, from];
  } else if (period === "all") {
    start = first;
  } else if (period !== "today") {
    start = shiftIsoDate(last, -(Number(period) - 1));
  }

  const startMs = msFromIso(start);
  const endMs = msFromIso(end);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) return [];

  const span = Math.min(MAX_SPAN_DAYS, Math.round((endMs - startMs) / DAY_MS) + 1);
  return Array.from({ length: span }, (_, offset) => isoFromMs(startMs + offset * DAY_MS));
}
