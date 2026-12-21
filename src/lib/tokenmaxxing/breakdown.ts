import { periodDates } from "./periods";
import type {
  BreakdownModel,
  BreakdownProvider,
  BreakdownWindow,
  DashboardData,
  DayEntry,
  FixedWindow,
  Period,
  UsageTotals,
} from "./types";

const emptyUsage = (): UsageTotals => ({ tokens: 0, cachedInput: 0, uncachedInput: 0, output: 0, costUsd: 0 });

function add(target: UsageTotals, entry: UsageTotals): void {
  target.tokens += entry.tokens;
  target.cachedInput += entry.cachedInput;
  target.uncachedInput += entry.uncachedInput;
  target.output += entry.output;
  target.costUsd += entry.costUsd;
}

export function sumUsage(entries: readonly UsageTotals[]): UsageTotals {
  const total = emptyUsage();
  for (const entry of entries) add(total, entry);
  return total;
}

export const providerLabels = (data: DashboardData): Map<string, string> =>
  new Map(data.breakdowns.all.providers.map((entry) => [entry.provider, entry.label]));

/** Windows without a precomputed breakdown are summed from the day rows, which carry no sessions. */
export function buildBreakdown(
  days: readonly DayEntry[],
  dates: readonly string[],
  labels: ReadonlyMap<string, string>,
): BreakdownWindow {
  if (dates.length === 0) return { providers: [], models: [] };
  const start = dates[0];
  const end = dates[dates.length - 1];
  const providers = new Map<string, BreakdownProvider>();
  const models = new Map<string, BreakdownModel>();

  for (const day of days) {
    if (day.date < start || day.date > end) continue;

    for (const [provider, entry] of Object.entries(day.providers)) {
      const current = providers.get(provider) ?? {
        provider,
        label: labels.get(provider) ?? provider,
        sessions: 0,
        ...emptyUsage(),
      };
      add(current, entry);
      providers.set(provider, current);
    }

    for (const entry of day.models) {
      const key = `${entry.provider}/${entry.model}`;
      const current = models.get(key) ?? {
        provider: entry.provider,
        label: labels.get(entry.provider) ?? entry.provider,
        model: entry.model,
        sessions: 0,
        lastUsed: day.date,
        ...emptyUsage(),
      };
      add(current, entry);
      if (day.date > current.lastUsed) current.lastUsed = day.date;
      models.set(key, current);
    }
  }

  const byTokens = (a: UsageTotals, b: UsageTotals) => b.tokens - a.tokens;
  return { providers: [...providers.values()].sort(byTokens), models: [...models.values()].sort(byTokens) };
}

export const isFixedWindow = (period: Period): period is FixedWindow =>
  period !== "today" && period !== "yesterday" && period !== "custom";

export function periodBreakdown(data: DashboardData, period: Period, dates: readonly string[]): BreakdownWindow {
  return isFixedWindow(period) ? data.breakdowns[period] : buildBreakdown(data.days, dates, providerLabels(data));
}

/* ── Devin and DeepSeek Flash focus ─────────────────────── */

export function isDeepseekFlashModel(model: string): boolean {
  const normalized = model.toLowerCase();
  return normalized.includes("deepseek") && normalized.includes("flash");
}

export const deepseekFlashModels = (window: BreakdownWindow): BreakdownModel[] =>
  window.models.filter((entry) => isDeepseekFlashModel(entry.model));

export function devinFamily(model: string): string {
  if (model.startsWith("swe-2-1")) return "SWE-2.1";
  if (model.startsWith("swe-2")) return "SWE-2";
  return model;
}

export function devinFamilies(window: BreakdownWindow): (UsageTotals & { label: string })[] {
  const families = new Map<string, UsageTotals>();
  for (const entry of window.models) {
    if (entry.provider !== "devin") continue;
    const label = devinFamily(entry.model);
    const total = families.get(label) ?? emptyUsage();
    add(total, entry);
    families.set(label, total);
  }
  return [...families].map(([label, total]) => ({ label, ...total })).sort((a, b) => b.tokens - a.tokens);
}

export function devinUsage(window: BreakdownWindow): UsageTotals {
  const provider = window.providers.find((entry) => entry.provider === "devin");
  return sumUsage(provider ? [provider] : window.models.filter((entry) => entry.provider === "devin"));
}

/** Both agents over the same dates, starting at the first Devin record. */
export function devinEra(data: DashboardData): { start: string; devin: UsageTotals; deepseek: UsageTotals } | null {
  const start = data.days.find((day) => day.providers.devin)?.date;
  if (!start) return null;
  const dates = periodDates({
    period: "custom",
    customFrom: start,
    customTo: data.days[data.days.length - 1].date,
    firstUsageDate: data.firstUsageDate,
    days: data.days,
  });
  const window = buildBreakdown(data.days, dates, providerLabels(data));
  return { start, devin: devinUsage(window), deepseek: sumUsage(deepseekFlashModels(window)) };
}

/* ── Day table ──────────────────────────────────────────── */

export interface DayRow extends UsageTotals {
  date: string;
  topModel: string;
}

/** Newest first; only days that have a record. */
export function dayRows(days: readonly DayEntry[], dates: readonly string[]): DayRow[] {
  if (dates.length === 0) return [];
  const start = dates[0];
  const end = dates[dates.length - 1];
  return days
    .filter((day) => day.date >= start && day.date <= end)
    .map((day) => {
      let top = day.models[0];
      for (const entry of day.models) if (entry.tokens > top.tokens) top = entry;
      return {
        date: day.date,
        tokens: day.cachedInput + day.uncachedInput + day.output,
        cachedInput: day.cachedInput,
        uncachedInput: day.uncachedInput,
        output: day.output,
        costUsd: sumUsage(Object.values(day.providers)).costUsd,
        topModel: top && top.tokens > 0 ? top.model : "",
      };
    })
    .reverse();
}
