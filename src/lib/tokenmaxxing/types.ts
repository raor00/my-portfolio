/** Shapes mirrored from src/data/tokenmaxxing.json, narrowed to what the page reads. */

export interface UsageTotals {
  tokens: number;
  cachedInput: number;
  uncachedInput: number;
  output: number;
  costUsd: number;
}

export interface DayModel extends UsageTotals {
  provider: string;
  model: string;
}

export interface DayEntry {
  date: string;
  cachedInput: number;
  uncachedInput: number;
  output: number;
  providers: Record<string, UsageTotals>;
  models: DayModel[];
}

export interface BreakdownProvider extends UsageTotals {
  provider: string;
  label: string;
  sessions: number;
}

export interface BreakdownModel extends BreakdownProvider {
  model: string;
  lastUsed: string;
}

export interface BreakdownWindow {
  providers: BreakdownProvider[];
  models: BreakdownModel[];
}

export type FixedWindow = "7" | "30" | "90" | "all";
export type Period = "today" | "yesterday" | "custom" | FixedWindow;
export type Metric = "tokens" | "cost";
export type ChartMode = "provider" | "model";

/** Everything the client dashboard downloads. */
export interface DashboardData {
  firstUsageDate: string;
  days: DayEntry[];
  breakdowns: Record<FixedWindow, BreakdownWindow>;
}

export interface QuotaProvider {
  id: string;
  plan: string;
  status: "ok" | "stale" | "error";
  windows: { label: string; usedPercent: number; resetsAt: string | null; windowSeconds: number }[];
  error: string | null;
}

export interface Snapshot extends DashboardData {
  generatedAt: string;
  timezone: string;
  totals: {
    processedTokens: number;
    costUsd: number;
    cacheSavingsUsd: number;
    sessions: number;
    undatedTokens: number;
    undatedCostUsd: number;
  };
  quotas: QuotaProvider[];
  unpricedModels: string[];
}
