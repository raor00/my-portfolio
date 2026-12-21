import type { TokenmaxxingUi } from "@/i18n/tokenmaxxing";
import { compact, endStop, percent, share, usd } from "@/lib/tokenmaxxing/format";
import type { Slice } from "@/lib/tokenmaxxing/series";
import { ShareBar } from "./ShareBar";
import { Swatch } from "./Swatch";

interface ProviderBarsProps {
  slices: readonly Slice[];
  periodLabel: string;
  copy: TokenmaxxingUi;
}

export function ProviderBars({ slices, periodLabel, copy }: ProviderBarsProps) {
  const total = slices.reduce((sum, slice) => sum + slice.tokens, 0);

  return (
    <section className="tm-section" aria-labelledby="tm-providers">
      <h2 id="tm-providers" className="display-2">
        {copy.usageByProvider}
      </h2>
      <p className="meta mt-1">
        {endStop(periodLabel)} {copy.total}: {compact(total)}
      </p>
      <p className="prose muted mt-3">{copy.usageByProviderHelp}</p>
      {slices.length === 0 ? (
        <p className="meta mt-6">{copy.empty}</p>
      ) : (
        <ul className="ruled mt-4">
          {slices.map((slice) => (
            <li key={slice.key} className="py-3">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="font-semibold">
                  <Swatch color={slice.color} /> {slice.label}
                </span>
                <span className="meta tabular-nums">
                  {compact(slice.tokens)}, {percent(slice.tokens, total)}, {slice.costUsd > 0 ? usd(slice.costUsd) : "—"}
                </span>
              </p>
              <ShareBar segments={[{ key: slice.key, percent: share(slice.tokens, total), color: slice.color }]} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
