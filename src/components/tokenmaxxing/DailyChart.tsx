import { useState } from "react";
import type { Lang } from "@/content/types";
import type { TokenmaxxingUi } from "@/i18n/tokenmaxxing";
import { axisLabel, dayLabel, endStop, metricValue, percent } from "@/lib/tokenmaxxing/format";
import { PLOT_HEIGHT, PLOT_WIDTH, areaPath, stackSeries } from "@/lib/tokenmaxxing/geometry";
import type { Series } from "@/lib/tokenmaxxing/series";
import type { ChartMode, Metric } from "@/lib/tokenmaxxing/types";
import { Choice } from "./Choice";
import { Swatch } from "./Swatch";

const GRID = [0, 0.25, 0.5, 0.75, 1];
/** Width of the single column drawn when the period is one day, in viewBox units. */
const BAR_WIDTH = 120;

interface PlotProps {
  series: readonly Series[];
  dates: readonly string[];
  metric: Metric;
  lang: Lang;
  copy: TokenmaxxingUi;
}

/** Shapes stretch with the container; every label is HTML so it keeps its size on phones. */
function Plot({ series, dates, metric, lang, copy }: PlotProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const count = dates.length;
  const index = Math.min(picked ?? count - 1, count - 1);
  const { bands, totals, max } = stackSeries(
    series.map((entry) => entry.values),
    count,
  );

  if (max === 0) return <p className="meta py-16">{copy.empty}</p>;

  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || count < 2) return;
    const ratio = (event.clientX - rect.left) / rect.width;
    setPicked(Math.max(0, Math.min(count - 1, Math.round(ratio * (count - 1)))));
  };
  const xPercent = count <= 1 ? 50 : (index / (count - 1)) * 100;
  const axisDates = [...new Set([0, Math.floor((count - 1) / 2), count - 1])];

  return (
    <>
      <div className="chart">
        <div className="chart-y" aria-hidden="true">
          {GRID.map((ratio) => (
            <span key={ratio} style={{ bottom: `${ratio * 100}%` }}>
              {axisLabel(max * ratio, max, metric)}
            </span>
          ))}
        </div>
        <div className="chart-plot" onPointerDown={pick} onPointerMove={pick}>
          <svg
            viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={metric === "tokens" ? copy.tokensPerDay : copy.costPerDay}
          >
            {GRID.map((ratio) => (
              <line key={ratio} className="chart-grid" x1={0} x2={PLOT_WIDTH} y1={PLOT_HEIGHT * ratio} y2={PLOT_HEIGHT * ratio} />
            ))}
            {series.map((entry, position) =>
              count === 1 ? (
                <rect
                  key={entry.key}
                  x={(PLOT_WIDTH - BAR_WIDTH) / 2}
                  y={bands[position].top[0][1]}
                  width={BAR_WIDTH}
                  height={bands[position].bottom[0][1] - bands[position].top[0][1]}
                  fill={entry.color}
                />
              ) : (
                <path key={entry.key} className="chart-area" d={areaPath(bands[position])} fill={entry.color} />
              ),
            )}
          </svg>
          <span className="chart-cursor" style={{ left: `${xPercent}%` }} aria-hidden="true" />
        </div>
      </div>
      <div className="chart-x meta" aria-hidden="true">
        {axisDates.map((position) => (
          <span key={position}>{dayLabel(dates[position], lang)}</span>
        ))}
      </div>

      {count > 1 && (
        <input
          type="range"
          className="chart-range"
          min={0}
          max={count - 1}
          value={index}
          aria-label={copy.daySlider}
          aria-valuetext={`${dayLabel(dates[index], lang)}, ${metricValue(totals[index], metric)}`}
          onChange={(event) => setPicked(Number(event.target.value))}
        />
      )}
      <p className="mt-2 font-semibold">
        {endStop(dayLabel(dates[index], lang))} {copy.total}: {metricValue(totals[index], metric)}
      </p>
      <ul className="meta">
        {series.map((entry) => (
          <li key={entry.key}>
            <Swatch color={entry.color} /> {entry.label}: {metricValue(entry.values[index], metric)} (
            {percent(entry.values[index], totals[index])})
          </li>
        ))}
      </ul>
    </>
  );
}

interface DailyChartProps {
  series: readonly Series[];
  dates: readonly string[];
  mode: ChartMode;
  metric: Metric;
  onMode: (mode: ChartMode) => void;
  onMetric: (metric: Metric) => void;
  isolated: string | null;
  onIsolate: (key: string | null) => void;
  lang: Lang;
  copy: TokenmaxxingUi;
}

export function DailyChart({ series, dates, mode, metric, onMode, onMetric, isolated, onIsolate, lang, copy }: DailyChartProps) {
  const total = series.reduce((sum, entry) => sum + entry.total, 0);
  const visible = series.filter((entry) => isolated === null || entry.key === isolated);

  return (
    <section className="tm-section" aria-labelledby="tm-daily">
      <h2 id="tm-daily" className="display-2">
        {copy.dailyUsage}
      </h2>
      <p className="meta mt-1">{metric === "tokens" ? copy.tokensPerDay : copy.costPerDay}</p>
      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
        <Choice
          legend={copy.groupBy}
          value={mode}
          onChange={onMode}
          options={[
            { value: "provider", label: copy.byProvider },
            { value: "model", label: copy.byModel },
          ]}
        />
        <Choice
          legend={copy.measure}
          value={metric}
          onChange={onMetric}
          options={[
            { value: "tokens", label: copy.metricTokens },
            { value: "cost", label: copy.metricCost },
          ]}
        />
      </div>
      <div className="mt-6">
        <Plot key={`${dates[0]}:${dates.length}`} series={visible} dates={dates} metric={metric} lang={lang} copy={copy} />
      </div>
      <p className="meta mt-6">{copy.legendHint}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {series.map((entry) => (
          <button
            key={entry.key}
            type="button"
            className="legend-button"
            aria-pressed={isolated === entry.key}
            onClick={() => onIsolate(isolated === entry.key ? null : entry.key)}
          >
            <Swatch color={entry.color} />
            <span className="[overflow-wrap:anywhere]">{entry.label}</span>
            <span className="muted tabular-nums">
              {metricValue(entry.total, metric)}, {percent(entry.total, total)}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
