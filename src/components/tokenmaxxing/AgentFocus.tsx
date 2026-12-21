import type { Lang } from "@/content/types";
import type { TokenmaxxingUi } from "@/i18n/tokenmaxxing";
import {
  deepseekFlashModels,
  devinFamilies,
  devinUsage,
  sumUsage,
  type devinEra,
} from "@/lib/tokenmaxxing/breakdown";
import { providerColor } from "@/lib/tokenmaxxing/colors";
import { compact, dayLabel, percent, share, usd } from "@/lib/tokenmaxxing/format";
import type { BreakdownWindow, UsageTotals } from "@/lib/tokenmaxxing/types";
import { COMPOSITION_COLORS } from "./PeriodFigures";
import { ShareBar } from "./ShareBar";
import { Swatch } from "./Swatch";

interface AgentProps {
  title: string;
  help: string;
  color: string;
  usage: UsageTotals;
  cost: string;
  rowsTitle: string;
  rows: readonly { label: string; detail: string; tokens: number }[];
  copy: TokenmaxxingUi;
}

function Agent({ title, help, color, usage, cost, rowsTitle, rows, copy }: AgentProps) {
  const parts = [
    { key: "cachedInput", label: copy.cached },
    { key: "uncachedInput", label: copy.uncached },
    { key: "output", label: copy.output },
  ] as const;

  return (
    <div className="min-w-0">
      <h3 className="display-1">
        <Swatch color={color} /> {title}
      </h3>
      <p className="meta mt-2">{help}</p>
      <p className="figure mt-4">{compact(usage.tokens)}</p>
      <p className="meta">{cost}</p>
      <div className="mt-3">
        <ShareBar
          segments={parts.map((part) => ({
            key: part.key,
            percent: share(usage[part.key], usage.tokens),
            color: COMPOSITION_COLORS[part.key],
          }))}
        />
      </div>
      <ul className="meta mt-2">
        {parts.map((part) => (
          <li key={part.key}>
            <Swatch color={COMPOSITION_COLORS[part.key]} /> {part.label}: {compact(usage[part.key])} (
            {percent(usage[part.key], usage.tokens)})
          </li>
        ))}
      </ul>
      <h4 className="mt-5 font-semibold">{rowsTitle}</h4>
      {rows.length === 0 ? (
        <p className="meta mt-2">{copy.empty}</p>
      ) : (
        <ul className="ruled mt-1">
          {rows.map((row) => (
            <li key={`${row.label} ${row.detail}`} className="flex items-baseline justify-between gap-3 py-2">
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {row.label}
                <span className="meta block">{row.detail}</span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{compact(row.tokens)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface AgentFocusProps {
  breakdown: BreakdownWindow;
  allTime: BreakdownWindow;
  era: ReturnType<typeof devinEra>;
  periodLabel: string;
  lang: Lang;
  copy: TokenmaxxingUi;
}

export function AgentFocus({ breakdown, allTime, era, periodLabel, lang, copy }: AgentFocusProps) {
  const flash = deepseekFlashModels(breakdown);
  const flashUsage = sumUsage(flash);
  const flashAllTime = sumUsage(deepseekFlashModels(allTime));

  return (
    <section className="tm-section" aria-labelledby="tm-agents">
      <h2 id="tm-agents" className="display-2">
        {copy.devinDeepseekTitle}
      </h2>
      <p className="meta mt-1">{periodLabel}</p>
      <p className="prose muted mt-3">{copy.devinDeepseekHelp}</p>

      {era && era.devin.tokens > 0 && (
        <div className="mt-8">
          <h3 className="display-1">
            {copy.sinceFirstDevin}: {dayLabel(era.start, lang)}
          </h3>
          <p className="meta mt-1">{copy.sinceFirstDevinHelp}</p>
          <dl className="figures mt-4 sm:grid-cols-3">
            <div>
              <dt>Devin</dt>
              <dd className="figure">{compact(era.devin.tokens)}</dd>
              <dd className="meta">{copy.costUnavailable}</dd>
            </div>
            <div>
              <dt>DeepSeek Flash</dt>
              <dd className="figure">{compact(era.deepseek.tokens)}</dd>
              <dd className="meta">{usd(era.deepseek.costUsd)}</dd>
            </div>
            <div>
              <dt>{copy.deepseekPerDevin}</dt>
              <dd className="figure">{(era.deepseek.tokens / era.devin.tokens).toFixed(2)}×</dd>
              <dd className="meta">{copy.tokensCompared}</dd>
            </div>
          </dl>
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-12">
        <Agent
          title={copy.devinCardTitle}
          help={copy.devinCardHelp}
          color={providerColor("devin")}
          usage={devinUsage(breakdown)}
          cost={copy.costUnavailable}
          rowsTitle={copy.modelFamilies}
          rows={devinFamilies(breakdown)
            .slice(0, 4)
            .map((family) => ({ label: family.label, detail: `${copy.output}: ${compact(family.output)}`, tokens: family.tokens }))}
          copy={copy}
        />
        <div className="min-w-0">
          <Agent
            title={copy.deepseekCardTitle}
            help={copy.deepseekCardHelp}
            color={providerColor("deepseek")}
            usage={flashUsage}
            cost={`${copy.costEstimated}: ${usd(flashUsage.costUsd)}`}
            rowsTitle={copy.topVariants}
            rows={flash.slice(0, 4).map((entry) => ({
              label: entry.model,
              detail: entry.costUsd > 0 ? `${entry.label}, ${usd(entry.costUsd)}` : entry.label,
              tokens: entry.tokens,
            }))}
            copy={copy}
          />
          <p className="meta mt-3">
            {copy.allTimeDeepseek}: {compact(flashAllTime.tokens)}, {usd(flashAllTime.costUsd)}
          </p>
        </div>
      </div>
    </section>
  );
}
