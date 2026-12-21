import { describe, expect, test } from "bun:test";
import { buildBreakdown, dayRows, devinEra, devinFamilies, periodBreakdown, providerLabels, sumUsage } from "./breakdown";
import { OTHER_COLOR, PROVIDER_ORDER, hasSlot, modelColors, providerColor } from "./colors";
import { axisLabel, compact, isoDay, percent, usd } from "./format";
import { PLOT_HEIGHT, areaPath, stackSeries } from "./geometry";
import { toDashboardData } from "./payload";
import { periodDates, shiftIsoDate } from "./periods";
import { chartSeries, providerSlices } from "./series";
import type { BreakdownWindow, DayEntry, DayModel, Period, Snapshot } from "./types";

const model = (provider: string, name: string, tokens: number, costUsd = 0): DayModel => ({
  provider,
  model: name,
  tokens,
  cachedInput: tokens - 30,
  uncachedInput: 20,
  output: 10,
  costUsd,
});

const day = (date: string, models: DayModel[]): DayEntry => {
  const providers: DayEntry["providers"] = {};
  for (const entry of models) {
    providers[entry.provider] = sumUsage([
      ...(providers[entry.provider] ? [providers[entry.provider]] : []),
      entry,
    ]);
  }
  const total = sumUsage(models);
  return {
    date,
    cachedInput: total.cachedInput,
    uncachedInput: total.uncachedInput,
    output: total.output,
    providers,
    models,
  };
};

const days = [
  day("2026-01-01", [model("anthropic", "opus", 1000, 5)]),
  day("2026-01-03", [model("devin", "swe-2-1-high", 400), model("nan", "deepseek-v4-flash", 600, 1)]),
  day("2026-01-04", [
    model("anthropic", "opus", 200, 1),
    model("devin", "swe-2-max", 100),
    model("lyber", "deepseek-v4.1-flash", 300),
    model("google", "gemini", 50, 0.5),
  ]),
];

const empty: BreakdownWindow = { providers: [], models: [] };
const all = buildBreakdown(days, ["2026-01-01", "2026-01-04"], new Map([["anthropic", "Anthropic"]]));

const snapshot: Snapshot = {
  generatedAt: "2026-01-05T00:00:00.000Z",
  timezone: "America/Caracas",
  firstUsageDate: "2026-01-01",
  totals: { processedTokens: 0, costUsd: 0, cacheSavingsUsd: 0, sessions: 0, undatedTokens: 0, undatedCostUsd: 0 },
  quotas: [],
  unpricedModels: ["x"],
  days,
  breakdowns: { "7": all, "30": all, "90": empty, all },
};
const data = toDashboardData(snapshot);

const dates = (period: Period, customFrom = "", customTo = "") =>
  periodDates({ period, customFrom, customTo, firstUsageDate: "2026-01-01", days });

describe("period windows", () => {
  test("anchor on the last day with data and fill the gaps", () => {
    expect(dates("today")).toEqual(["2026-01-04"]);
    expect(dates("yesterday")).toEqual(["2026-01-03"]);
    expect(dates("all")).toEqual(["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04"]);
    expect(dates("7")).toHaveLength(7);
    expect(dates("7")[0]).toBe("2025-12-29");
    expect(dates("90")).toHaveLength(90);
  });

  test("custom ranges accept either order and default to the last day", () => {
    expect(dates("custom", "2026-01-03", "2026-01-02")).toEqual(["2026-01-02", "2026-01-03"]);
    expect(dates("custom")).toEqual(["2026-01-04"]);
    expect(dates("custom", "nonsense", "2026-01-02")).toEqual([]);
    expect(periodDates({ period: "all", customFrom: "", customTo: "", firstUsageDate: "", days: [] })).toEqual([]);
    expect(shiftIsoDate("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("breakdown", () => {
  test("sums providers and models inside the window, largest first, without sessions", () => {
    const window = periodBreakdown(data, "today", dates("today"));
    expect(window.providers.map((entry) => [entry.provider, entry.tokens])).toEqual([
      ["lyber", 300],
      ["anthropic", 200],
      ["devin", 100],
      ["google", 50],
    ]);
    expect(window.providers.every((entry) => entry.sessions === 0)).toBe(true);
    expect(all.providers[0]).toMatchObject({ provider: "anthropic", label: "Anthropic", tokens: 1200, costUsd: 6 });
    expect(all.models.find((entry) => entry.model === "opus")).toMatchObject({ tokens: 1200, lastUsed: "2026-01-04" });
    expect(providerLabels(data).get("anthropic")).toBe("Anthropic");
  });

  test("uses the precomputed window for fixed periods", () => {
    expect(periodBreakdown(data, "90", dates("90"))).toBe(empty);
    expect(periodBreakdown(data, "all", dates("all"))).toBe(all);
  });

  test("lists recorded days newest first with their top model", () => {
    const rows = dayRows(days, dates("all"));
    expect(rows.map((row) => row.date)).toEqual(["2026-01-04", "2026-01-03", "2026-01-01"]);
    expect(rows[1]).toMatchObject({ tokens: 1000, costUsd: 1, topModel: "deepseek-v4-flash" });
    expect(dayRows(days, [])).toEqual([]);
  });
});

describe("families", () => {
  test("group Devin models and compare DeepSeek Flash from the first Devin day", () => {
    expect(devinFamilies(all).map((family) => [family.label, family.tokens])).toEqual([
      ["SWE-2.1", 400],
      ["SWE-2", 100],
    ]);
    const era = devinEra(data);
    expect(era?.start).toBe("2026-01-03");
    expect(era?.devin.tokens).toBe(500);
    expect(era?.deepseek.tokens).toBe(900);
    expect(devinEra({ ...data, days: [days[0]] })).toBeNull();
  });
});

describe("series", () => {
  test("bar list keeps mapped providers and folds the rest into Other", () => {
    const slices = providerSlices(all, "Other");
    expect(slices.map((slice) => [slice.key, slice.tokens])).toEqual([
      ["anthropic", 1200],
      ["nan", 600],
      ["devin", 500],
      ["other", 350],
    ]);
  });

  test("daily series stack in slot order and Other follows the metric", () => {
    const tokens = chartSeries(data, dates("all"), "provider", "tokens", "Other");
    expect(tokens.map((series) => series.key)).toEqual(["anthropic", "nan", "devin", "other"]);
    expect(tokens[0].values).toEqual([1000, 0, 0, 200]);
    expect(tokens.at(-1)?.values).toEqual([0, 0, 0, 350]);

    const cost = chartSeries(data, dates("all"), "provider", "cost", "Other");
    expect(cost.at(-1)?.values).toEqual([0, 0, 0, 0.5]);
    expect(cost[0].total).toBe(6);
  });

  test("model series never share a colour", () => {
    const series = chartSeries(data, dates("all"), "model", "tokens", "Other");
    expect(series).toHaveLength(6);
    expect(new Set(series.map((entry) => entry.color)).size).toBe(6);
    expect(series.at(-1)?.color).toBe(OTHER_COLOR);
  });
});

describe("colours", () => {
  test("stay fixed per provider, seven at most", () => {
    expect(PROVIDER_ORDER).toHaveLength(7);
    expect(providerColor("grok")).toBe(providerColor("xai"));
    expect(providerColor("google")).toBe(OTHER_COLOR);
    expect(hasSlot("lyber")).toBe(false);
    const same = modelColors([{ key: "a", provider: "nan" }, { key: "b", provider: "nan" }]);
    expect(same.get("a")).toBe(providerColor("nan"));
    expect(same.get("b")).not.toBe(same.get("a"));
  });
});

describe("chart geometry", () => {
  test("a spiky series never dips below the baseline", () => {
    const { bands, max, totals } = stackSeries([[900, 0, 0, 900], [0, 0, 10, 0]], 4);
    expect(max).toBe(900);
    expect(totals).toEqual([900, 0, 10, 900]);
    for (const [, y] of bands.flatMap((band) => [...band.top, ...band.bottom])) {
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(PLOT_HEIGHT);
    }
    expect(areaPath(bands[0])).not.toContain("C");
  });
});

describe("formatting", () => {
  test("compact figures and money", () => {
    expect([950, 1500, 25_000, 2_500_000, 15_000_000, 4_700_000_000, 19_600_000_000].map(compact)).toEqual([
      "950",
      "1.5K",
      "25K",
      "2.5M",
      "15M",
      "4.7B",
      "20B",
    ]);
    expect(usd(118.136)).toBe("$118.14");
    expect(usd(2481.4)).toBe("$2,481");
    expect(percent(1, 3)).toBe("33.3%");
    expect(percent(1, 0)).toBe("0.0%");
    expect(axisLabel(5e8, 2e9, "tokens")).toBe("0.5B");
    expect(axisLabel(0, 2e9, "tokens")).toBe("0");
    expect(axisLabel(1500, 1500, "cost")).toBe("$1,500");
    expect(isoDay("2026-01-05T23:00:00.000Z")).toBe("2026-01-05");
    expect(isoDay("nope")).toBe("—");
  });
});

test("the client payload drops what the island does not read", () => {
  expect(Object.keys(data).sort()).toEqual(["breakdowns", "days", "firstUsageDate"]);
  expect(Object.keys(data.breakdowns).sort()).toEqual(["30", "7", "90", "all"]);
});
