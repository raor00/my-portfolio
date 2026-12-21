import type { DashboardData, Snapshot } from "./types";

/** Drops every field the island does not read, so it is not serialized into the page. */
export function toDashboardData({ firstUsageDate, days, breakdowns }: Snapshot): DashboardData {
  return {
    firstUsageDate,
    days,
    breakdowns: { "7": breakdowns["7"], "30": breakdowns["30"], "90": breakdowns["90"], all: breakdowns.all },
  };
}
