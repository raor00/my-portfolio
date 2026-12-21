import type { TokenmaxxingUi } from "@/i18n/tokenmaxxing";
import { compact, percent, share, usd } from "@/lib/tokenmaxxing/format";
import type { UsageTotals } from "@/lib/tokenmaxxing/types";
import { ShareBar } from "./ShareBar";

export const COMPOSITION_COLORS = {
  cachedInput: "var(--petrol)",
  uncachedInput: "var(--amber-ink)",
  output: "var(--chart-other)",
} as const;

export function PeriodFigures({ usage, copy }: { usage: UsageTotals; copy: TokenmaxxingUi }) {
  const tokens = usage.cachedInput + usage.uncachedInput + usage.output;
  const parts = [
    { key: "cachedInput", label: copy.cached, help: copy.cachedHelp },
    { key: "uncachedInput", label: copy.uncached, help: copy.uncachedHelp },
    { key: "output", label: copy.output, help: copy.outputHelp },
  ] as const;

  return (
    <>
      <dl className="figures mt-6 sm:grid-cols-2">
        <div>
          <dt>{copy.kpiTokens}</dt>
          <dd className="figure">{compact(tokens)}</dd>
          <dd className="meta">{copy.kpiTokensHelp}</dd>
        </div>
        <div>
          <dt>{copy.kpiCost}</dt>
          <dd className="figure">{usd(usage.costUsd)}</dd>
          <dd className="meta">{copy.kpiCostHelp}</dd>
        </div>
      </dl>
      <h3 className="display-1 mt-10">{copy.splitTitle}</h3>
      <dl className="figures mt-4 sm:grid-cols-3">
        {parts.map((part) => (
          <div key={part.key}>
            <dt>{part.label}</dt>
            <dd className="figure">{compact(usage[part.key])}</dd>
            <dd className="meta">
              {percent(usage[part.key], tokens)} {copy.ofTotal}
            </dd>
            <dd>
              <ShareBar
                segments={[{ key: part.key, percent: share(usage[part.key], tokens), color: COMPOSITION_COLORS[part.key] }]}
              />
            </dd>
            <dd className="meta mt-2">{part.help}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
