"use client";

import { useMemo, useState } from "react";
import type { Lang } from "@/content/types";
import { TOKENMAXXING_UI, type TokenmaxxingUi } from "@/i18n/tokenmaxxing";
import { dayRows, devinEra, periodBreakdown, sumUsage, isFixedWindow } from "@/lib/tokenmaxxing/breakdown";
import { dayLabel } from "@/lib/tokenmaxxing/format";
import { latestDate, periodDates, shiftIsoDate } from "@/lib/tokenmaxxing/periods";
import { chartSeries, providerSlices } from "@/lib/tokenmaxxing/series";
import type { ChartMode, DashboardData, Metric, Period } from "@/lib/tokenmaxxing/types";
import { AgentFocus } from "./AgentFocus";
import { BreakdownTable } from "./BreakdownTable";
import { Choice } from "./Choice";
import { DailyChart } from "./DailyChart";
import { PeriodFigures } from "./PeriodFigures";
import { ProviderBars } from "./ProviderBars";

function periodName(period: Period, dates: readonly string[], lang: Lang, copy: TokenmaxxingUi): string {
  const first = dates[0];
  const last = dates[dates.length - 1];
  switch (period) {
    case "today":
    case "yesterday": {
      const name = period === "today" ? copy.today : copy.yesterday;
      return first ? `${name} (${dayLabel(first, lang)})` : name;
    }
    case "custom":
      if (!first) return copy.periodCustom;
      return first === last ? dayLabel(first, lang) : `${dayLabel(first, lang)} — ${dayLabel(last, lang)}`;
    case "7":
      return copy.last7;
    case "30":
      return copy.last30;
    case "90":
      return copy.last90;
    case "all":
      return copy.allTime;
  }
}

export default function Dashboard({ lang, data }: { lang: Lang; data: DashboardData }) {
  const copy = TOKENMAXXING_UI[lang];
  const latest = latestDate(data.days);
  const earliest = data.firstUsageDate || data.days[0]?.date;

  const [period, setPeriod] = useState<Period>("30");
  const [customFrom, setCustomFrom] = useState(() => (latest ? shiftIsoDate(latest, -6) : ""));
  const [customTo, setCustomTo] = useState(latest);
  const [mode, setMode] = useState<ChartMode>("provider");
  const [metric, setMetric] = useState<Metric>("tokens");
  const [isolated, setIsolated] = useState<string | null>(null);

  const dates = useMemo(
    () => periodDates({ period, customFrom, customTo, firstUsageDate: data.firstUsageDate, days: data.days }),
    [period, customFrom, customTo, data],
  );
  const breakdown = useMemo(() => periodBreakdown(data, period, dates), [data, period, dates]);
  const series = useMemo(() => chartSeries(data, dates, mode, metric, copy.other), [data, dates, mode, metric, copy]);
  const era = useMemo(() => devinEra(data), [data]);
  const periodLabel = periodName(period, dates, lang, copy);

  const changePeriod = (next: Period) => {
    setPeriod(next);
    setIsolated(null);
  };
  const dateInputs = [
    { id: "tm-from", label: copy.customFrom, value: customFrom, set: setCustomFrom },
    { id: "tm-to", label: copy.customTo, value: customTo, set: setCustomTo },
  ];

  return (
    <>
      <section className="tm-section" aria-labelledby="tm-period">
        <h2 id="tm-period" className="display-2">
          {copy.periodUsage}
        </h2>
        <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-3">
          <Choice
            legend={copy.period}
            value={period}
            onChange={changePeriod}
            options={[
              { value: "today", label: copy.periodToday },
              { value: "yesterday", label: copy.periodYesterday },
              { value: "7", label: copy.period7 },
              { value: "30", label: copy.period30 },
              { value: "90", label: copy.period90 },
              { value: "all", label: copy.periodAll },
              { value: "custom", label: copy.periodCustom },
            ]}
          />
          {period === "custom" && (
            <div className="flex flex-wrap gap-3">
              {dateInputs.map((input) => (
                <div key={input.id}>
                  <label className="meta mb-1 block font-semibold" htmlFor={input.id}>
                    {input.label}
                  </label>
                  <input
                    id={input.id}
                    type="date"
                    className="control"
                    value={input.value}
                    min={earliest}
                    max={latest}
                    onChange={(event) => input.set(event.target.value)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="meta mt-4" role="status">
          {periodLabel}
        </p>
        <PeriodFigures usage={sumUsage(breakdown.providers)} copy={copy} />
      </section>

      <AgentFocus breakdown={breakdown} allTime={data.breakdowns.all} era={era} periodLabel={periodLabel} lang={lang} copy={copy} />
      <ProviderBars slices={providerSlices(breakdown, copy.other)} periodLabel={periodLabel} copy={copy} />
      <DailyChart
        series={series}
        dates={dates}
        mode={mode}
        metric={metric}
        onMode={(next) => {
          setMode(next);
          setIsolated(null);
        }}
        onMetric={setMetric}
        isolated={isolated}
        onIsolate={setIsolated}
        lang={lang}
        copy={copy}
      />
      <BreakdownTable
        breakdown={breakdown}
        days={dayRows(data.days, dates)}
        hasSessions={isFixedWindow(period)}
        periodLabel={periodLabel}
        lang={lang}
        copy={copy}
      />
    </>
  );
}
