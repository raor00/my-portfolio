import { useState } from "react";
import type { Lang } from "@/content/types";
import type { TokenmaxxingUi } from "@/i18n/tokenmaxxing";
import type { DayRow } from "@/lib/tokenmaxxing/breakdown";
import { providerColor } from "@/lib/tokenmaxxing/colors";
import { compact, dayLabel, percent, usd } from "@/lib/tokenmaxxing/format";
import type { BreakdownWindow, UsageTotals } from "@/lib/tokenmaxxing/types";
import { Choice } from "./Choice";
import { Swatch } from "./Swatch";

type Tab = "provider" | "model" | "day";

interface Row extends UsageTotals {
  key: string;
  name: string;
  color?: string;
  details: string[];
  sessions: number | null;
}

interface BreakdownTableProps {
  breakdown: BreakdownWindow;
  days: readonly DayRow[];
  /** Periods summed from day rows have no session counts. */
  hasSessions: boolean;
  periodLabel: string;
  lang: Lang;
  copy: TokenmaxxingUi;
}

export function BreakdownTable({ breakdown, days, hasSessions, periodLabel, lang, copy }: BreakdownTableProps) {
  const [tab, setTab] = useState<Tab>("provider");
  const total = breakdown.providers.reduce((sum, row) => sum + row.cachedInput + row.uncachedInput + row.output, 0);
  const sessions = (value: number) => (hasSessions ? value : null);

  const rows: Row[] =
    tab === "provider"
      ? breakdown.providers.map((row) => ({
          ...row,
          key: row.provider,
          name: row.label,
          color: providerColor(row.provider),
          details: [],
          sessions: sessions(row.sessions),
        }))
      : tab === "model"
        ? breakdown.models.map((row) => ({
            ...row,
            key: `${row.provider}/${row.model}`,
            name: row.model,
            color: providerColor(row.provider),
            details: [row.label, `${copy.lastUsed} ${row.lastUsed}`],
            sessions: sessions(row.sessions),
          }))
        : days.map((row) => ({
            ...row,
            key: row.date,
            name: dayLabel(row.date, lang),
            details: row.topModel ? [`${copy.topModel}: ${row.topModel}`] : [],
            sessions: null,
          }));

  const columns = [
    ...(tab === "day" ? [] : [copy.colSessions]),
    copy.colTokens,
    copy.colCached,
    copy.colUncached,
    copy.colOutput,
    copy.colCost,
    copy.colShare,
  ];
  const nameColumn = tab === "provider" ? copy.tabProvider : tab === "model" ? copy.tabModel : copy.tabDay;

  return (
    <section className="tm-section" aria-labelledby="tm-breakdown">
      <h2 id="tm-breakdown" className="display-2">
        {copy.breakdown}
      </h2>
      <p className="meta mt-1">{periodLabel}</p>
      <div className="mt-4">
        <Choice
          legend={copy.groupBy}
          value={tab}
          onChange={setTab}
          options={[
            { value: "provider", label: copy.tabProvider },
            { value: "model", label: copy.tabModel },
            { value: "day", label: copy.tabDay },
          ]}
        />
      </div>
      {rows.length === 0 ? (
        <p className="meta mt-6">{copy.empty}</p>
      ) : (
        <div className="table-scroll mt-4" data-scroll-x tabIndex={0} role="region" aria-labelledby="tm-breakdown">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{nameColumn}</th>
                {columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row">
                    {row.color && <Swatch color={row.color} />} {row.name}
                    {row.details.map((detail) => (
                      <span key={detail} className="meta block">
                        {detail}
                      </span>
                    ))}
                  </th>
                  {tab !== "day" && <td>{row.sessions ?? "—"}</td>}
                  <td>{compact(row.tokens)}</td>
                  <td>{compact(row.cachedInput)}</td>
                  <td>{compact(row.uncachedInput)}</td>
                  <td>{compact(row.output)}</td>
                  <td>{row.costUsd > 0 ? usd(row.costUsd) : "—"}</td>
                  <td>{percent(row.tokens, total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
