import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Dashboard from "@/components/tokenmaxxing/Dashboard";
import { LANGS } from "@/content/types";
import { endStop } from "./format";
import { aiUsageSentence, validTimestamp } from "./summary";
import type { DashboardData } from "./types";

const emptyWindow = () => ({ providers: [], models: [] });
const breakdowns = () => ({ "7": emptyWindow(), "30": emptyWindow(), "90": emptyWindow(), all: emptyWindow() });
const day = { date: "2026-01-02", cachedInput: 0, uncachedInput: 0, output: 0, providers: {}, models: [] };

const snapshots: Record<string, DashboardData> = {
  "nothing collected": { firstUsageDate: "", days: [], breakdowns: breakdowns() },
  "a first date but no dated days": { firstUsageDate: "2026-01-01", days: [], breakdowns: breakdowns() },
  "a day without providers or models": { firstUsageDate: "", days: [day], breakdowns: breakdowns() },
};

describe("degenerate usage snapshots", () => {
  test.each(Object.entries(snapshots))("renders the dashboard with %s", (_name, data) => {
    for (const lang of LANGS) expect(renderToStaticMarkup(createElement(Dashboard, { lang, data }))).toContain("tm-section");
  });

  test("says nothing about usage when the totals are zero", () => {
    expect(aiUsageSentence({ firstUsageDate: "", totals: { processedTokens: 0, sessions: 0 } }, "es")).toBeNull();
    expect(aiUsageSentence({ totals: { processedTokens: 10, sessions: 0 } }, "en")).toBeNull();
  });

  test("drops the date it cannot read and keeps the figures", () => {
    const totals = { processedTokens: 1200, sessions: 3 };
    for (const firstUsageDate of [undefined, "", "not-a-date", "2026-99-99"]) {
      expect(aiUsageSentence({ firstUsageDate, totals }, "en")).toBe("I have processed 1,200 AI tokens across 3 sessions.");
    }
    expect(aiUsageSentence({ firstUsageDate: "2026-01-02", totals }, "en")).toEndWith("since January 2, 2026.");
  });

  test("never doubles the period after an abbreviated month", () => {
    expect(endStop("20 dic.")).toBe("20 dic.");
    expect(endStop("Dec 20")).toBe("Dec 20.");
  });

  test("accepts only timestamps that parse", () => {
    expect(validTimestamp("2026-01-02T03:04:05.000Z")).toBe("2026-01-02T03:04:05.000Z");
    for (const value of [undefined, "", "soon"]) expect(validTimestamp(value)).toBeUndefined();
  });
});
