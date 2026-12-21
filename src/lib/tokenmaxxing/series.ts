import { buildBreakdown, providerLabels, sumUsage } from "./breakdown";
import { OTHER_COLOR, hasSlot, modelColors, providerColor, providerRank } from "./colors";
import type { BreakdownWindow, ChartMode, DashboardData, DayEntry, Metric } from "./types";

export const OTHER_KEY = "other";
/** Series drawn on the daily chart before the rest is folded into "Other". */
const CHART_SERIES = 5;

export interface Slice {
  key: string;
  label: string;
  color: string;
  tokens: number;
  costUsd: number;
}

/** Period usage per provider for the bar list: mapped providers by volume, then "Other". */
export function providerSlices(window: BreakdownWindow, otherLabel: string): Slice[] {
  const ranked = [...window.providers].sort((a, b) => b.tokens - a.tokens);
  const slices: Slice[] = ranked
    .filter((entry) => hasSlot(entry.provider))
    .map((entry) => ({
      key: entry.provider,
      label: entry.label,
      color: providerColor(entry.provider),
      tokens: entry.tokens,
      costUsd: entry.costUsd,
    }));
  const rest = sumUsage(ranked.filter((entry) => !hasSlot(entry.provider)));
  if (rest.tokens > 0) {
    slices.push({ key: OTHER_KEY, label: otherLabel, color: OTHER_COLOR, tokens: rest.tokens, costUsd: rest.costUsd });
  }
  return slices;
}

export interface Series {
  key: string;
  label: string;
  color: string;
  values: number[];
  total: number;
}

const modelKey = (entry: { provider: string; model: string }) => `${entry.provider}/${entry.model}`;

/** Values of one day, keyed by provider id or by "provider/model". */
function dayValues(day: DayEntry | undefined, mode: ChartMode, metric: Metric): Map<string, number> {
  const values = new Map<string, number>();
  if (!day) return values;
  const entries =
    mode === "provider"
      ? Object.entries(day.providers)
      : day.models.map((entry) => [modelKey(entry), entry] as const);
  for (const [key, entry] of entries) {
    values.set(key, (values.get(key) ?? 0) + (metric === "tokens" ? entry.tokens : entry.costUsd));
  }
  return values;
}

/** The top series of the period by tokens, plus "Other" for everything else, in the same metric. */
export function chartSeries(
  data: DashboardData,
  dates: readonly string[],
  mode: ChartMode,
  metric: Metric,
  otherLabel: string,
): Series[] {
  const window = buildBreakdown(data.days, dates, providerLabels(data));
  const ranked =
    mode === "provider"
      ? window.providers
          .filter((entry) => hasSlot(entry.provider))
          .map((entry) => ({ key: entry.provider, label: entry.label, provider: entry.provider }))
      : window.models.map((entry) => ({ key: modelKey(entry), label: entry.model, provider: entry.provider }));
  const kept = ranked.slice(0, CHART_SERIES);

  const allTime = data.breakdowns.all.models.map(modelKey);
  const colors = modelColors([...kept].sort((a, b) => allTime.indexOf(a.key) - allTime.indexOf(b.key)));

  const series: Series[] = kept.map(({ key, label, provider }) => ({
    key,
    label,
    color: mode === "provider" ? providerColor(provider) : (colors.get(key) ?? OTHER_COLOR),
    values: [],
    total: 0,
  }));
  // Stacking follows the slot order the palette was validated in, not the ranking.
  if (mode === "provider") series.sort((a, b) => providerRank(a.key) - providerRank(b.key));

  const rest: Series = { key: OTHER_KEY, label: otherLabel, color: OTHER_COLOR, values: [], total: 0 };
  const keptKeys = new Set(kept.map((entry) => entry.key));
  const byDate = new Map(data.days.map((day) => [day.date, day]));
  let hasRest = false;

  for (const date of dates) {
    const values = dayValues(byDate.get(date), mode, metric);
    for (const entry of series) {
      const value = values.get(entry.key) ?? 0;
      entry.values.push(value);
      entry.total += value;
    }
    let other = 0;
    for (const [key, value] of values) {
      if (keptKeys.has(key)) continue;
      other += value;
      hasRest = true;
    }
    rest.values.push(other);
    rest.total += other;
  }

  return hasRest ? [...series, rest] : series;
}
