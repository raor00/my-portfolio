import type { Lang } from "@/content/types";
import { LOCALES } from "@/lib/format";
import type { Metric } from "./types";

export function compact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1e9) return `${(value / 1e9).toFixed(abs >= 1e10 ? 0 : 1)}B`;
  if (abs >= 1e6) return `${(value / 1e6).toFixed(abs >= 1e7 ? 0 : 1)}M`;
  if (abs >= 1e3) return `${(value / 1e3).toFixed(abs >= 1e4 ? 0 : 1)}K`;
  return `${Math.round(value)}`;
}

export function usd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 1000 ? 0 : 2,
  }).format(value);
}

export const metricValue = (value: number, metric: Metric): string => (metric === "tokens" ? compact(value) : usd(value));

/** Axis ticks share one unit, chosen from the largest value on the chart. */
export function axisLabel(value: number, max: number, metric: Metric): string {
  if (metric === "cost") return `$${Math.round(value).toLocaleString("en-US")}`;
  if (value === 0) return "0";
  if (max >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
  if (max >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (max >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return `${Math.round(value)}`;
}

export const share = (value: number, total: number): number => (total > 0 ? (value / total) * 100 : 0);

export const percent = (value: number, total: number): string => `${share(value, total).toFixed(1)}%`;

/** Closes a sentence without doubling the period of an abbreviation such as "20 dic.". */
export const endStop = (text: string): string => (text.endsWith(".") ? text : `${text}.`);

/** `YYYY-MM-DD` of a timestamp, or a dash when it cannot be read. */
export function isoDay(timestamp: string): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? "—" : date.toISOString().slice(0, 10);
}

export function dayLabel(date: string, lang: Lang): string {
  const parsed = new Date(`${date}T12:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(LOCALES[lang], { day: "numeric", month: "short", timeZone: "UTC" }).format(parsed);
}
