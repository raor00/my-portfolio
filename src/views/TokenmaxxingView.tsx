import { PageShell } from "@/components/PageShell";
import { Swatch } from "@/components/tokenmaxxing/Swatch";
import Dashboard from "@/components/tokenmaxxing/Dashboard";
import type { Lang } from "@/content/types";
import rawData from "@/data/tokenmaxxing.json";
import { TOKENMAXXING_UI, type TokenmaxxingUi } from "@/i18n/tokenmaxxing";
import { LOCALES } from "@/lib/format";
import { providerColor } from "@/lib/tokenmaxxing/colors";
import { compact, isoDay, usd } from "@/lib/tokenmaxxing/format";
import { toDashboardData } from "@/lib/tokenmaxxing/payload";
import type { QuotaProvider, Snapshot } from "@/lib/tokenmaxxing/types";

const data = rawData as unknown as Snapshot;

function errorLabel(code: string, copy: TokenmaxxingUi): string {
  const labels: Record<string, string> = {
    no_credential: copy.errNoCredential,
    expired: copy.errExpired,
    unauthorized: copy.errUnauthorized,
    rate_limited: copy.errRateLimited,
    cooldown: copy.errCooldown,
    blocked_credential: copy.errBlocked,
    network_error: copy.errNetwork,
    parse_error: copy.errParse,
  };
  return labels[code] ?? copy.errOther;
}

function Quota({ quota, copy }: { quota: QuotaProvider; copy: TokenmaxxingUi }) {
  const label = data.breakdowns.all.providers.find((entry) => entry.provider === quota.id)?.label ?? quota.id;
  const status = { ok: copy.statusOk, stale: copy.statusStale, error: copy.statusError }[quota.status];

  return (
    <li className="py-5">
      <h3 className="display-1">
        <Swatch color={providerColor(quota.id)} /> {label}
      </h3>
      <p className="meta mt-1">{quota.plan ? `${quota.plan}, ${status}` : status}</p>
      {quota.error && <p className="meta">{errorLabel(quota.error, copy)}</p>}
      {quota.windows.map((quotaWindow) => {
        const left = Math.max(0, Math.min(100, 100 - quotaWindow.usedPercent));
        return (
          <div key={quotaWindow.label} className="mt-3">
            <p>
              {quotaWindow.label}: <strong>{`${left.toFixed(0)}${copy.left}`}</strong>
            </p>
            <span className="share-bar" aria-hidden="true">
              <span style={{ width: `${left}%`, background: providerColor(quota.id) }} />
            </span>
            {quotaWindow.resetsAt && (
              <p className="meta">
                {copy.resets} {isoDay(quotaWindow.resetsAt)}
              </p>
            )}
          </div>
        );
      })}
    </li>
  );
}

function Summary({ lang }: { lang: Lang }) {
  const copy = TOKENMAXXING_UI[lang];
  const { totals } = data;
  const sessions = new Intl.NumberFormat(LOCALES[lang]).format(totals.sessions);
  const figures = [
    { label: copy.kpiTokens, value: compact(totals.processedTokens), help: copy.kpiTokensHelp },
    { label: copy.kpiCost, value: usd(totals.costUsd), help: copy.kpiCostHelp },
    { label: copy.kpiCache, value: usd(totals.cacheSavingsUsd), help: copy.kpiCacheHelp },
    { label: copy.kpiSessions, value: sessions, help: copy.kpiSessionsHelp },
  ];

  return (
    <section className="tm-section" aria-labelledby="tm-summary" data-live>
      <h2 id="tm-summary" className="display-2">
        {copy.allTime}
      </h2>
      <dl className="figures mt-6 sm:grid-cols-2 lg:grid-cols-4">
        {figures.map((figure) => (
          <div key={figure.label}>
            <dt>{figure.label}</dt>
            <dd className="figure">{figure.value}</dd>
            <dd className="meta">{figure.help}</dd>
          </div>
        ))}
      </dl>
      {totals.undatedTokens > 0 && (
        <p className="prose muted mt-6">
          <strong className="text-ink">
            {copy.undatedLead} {compact(totals.undatedTokens)}, {usd(totals.undatedCostUsd)}.
          </strong>{" "}
          {copy.undatedHelp}
        </p>
      )}
    </section>
  );
}

export function TokenmaxxingView({ lang }: { lang: Lang }) {
  const copy = TOKENMAXXING_UI[lang];

  return (
    <PageShell lang={lang} current={{ key: "tokenmaxxing" }}>
      <div className="container-page tm-page">
        <header>
          <h1 className="display-4">{copy.title}</h1>
          <p className="lead mt-4">{copy.subtitle}</p>
          <p className="meta mt-3" data-live>
            {copy.updatedAt} {isoDay(data.generatedAt)} ({data.timezone}).
            {data.firstUsageDate && ` ${copy.firstUsage}: ${data.firstUsageDate}.`}
          </p>
        </header>

        <Summary lang={lang} />

        <div data-live>
          <Dashboard lang={lang} data={toDashboardData(data)} />

          {data.quotas.length > 0 && (
            <section className="tm-section" aria-labelledby="tm-quotas">
              <h2 id="tm-quotas" className="display-2">
                {copy.quotas}
              </h2>
              <p className="meta mt-1">{copy.quotasHelp}</p>
              <ul className="ruled mt-4 grid sm:grid-cols-2 sm:gap-x-12">
                {data.quotas.map((quota) => (
                  <Quota key={quota.id} quota={quota} copy={copy} />
                ))}
              </ul>
            </section>
          )}

          <section className="tm-section" aria-labelledby={data.unpricedModels.length > 0 ? "tm-unpriced" : undefined}>
            {data.unpricedModels.length > 0 && (
              <>
                <h2 id="tm-unpriced" className="display-2">
                  {copy.unpriced}
                </h2>
                <p className="meta mt-1">{copy.unpricedHelp}</p>
                <ul className="meta mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                  {data.unpricedModels.map((model) => (
                    <li key={model} className="[overflow-wrap:anywhere]">
                      {model}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="prose muted mt-8">{copy.footnote}</p>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
