import TokenmaxxingDashboard from "@/components/legacy/TokenmaxxingDashboard";
import { PageShell } from "@/components/PageShell";
import type { Lang } from "@/content/types";

export function TokenmaxxingView({ lang }: { lang: Lang }) {
  return (
    <PageShell lang={lang} current={{ key: "tokenmaxxing" }}>
      <TokenmaxxingDashboard lang={lang} />
    </PageShell>
  );
}
