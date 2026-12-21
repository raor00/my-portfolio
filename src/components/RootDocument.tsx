import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { archivo } from "@/app/fonts";
import type { Lang } from "@/content/types";
import { siteGraph } from "@/lib/jsonld";
import { AnalyticsListener } from "./AnalyticsListener";
import { JsonLdScript } from "./JsonLdScript";
import { MeasurementTags } from "./MeasurementTags";

/** The document shell shared by the two root layouts, one per language. */
export function RootDocument({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={archivo.variable}>
      <body className="antialiased">
        <JsonLdScript data={siteGraph(lang)} />
        {children}
        <AnalyticsListener />
        <MeasurementTags />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
