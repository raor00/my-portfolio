import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import type { RouteKey } from "@/lib/routes";
import { Footer } from "./Footer";
import { Header } from "./Header";

export interface CurrentPage {
  key: RouteKey;
  slug?: string;
}

interface PageShellProps {
  lang: Lang;
  /** Omitted on the 404 page, where the language link goes to the other home. */
  current?: CurrentPage;
  children: React.ReactNode;
}

export function PageShell({ lang, current, children }: PageShellProps) {
  return (
    <>
      <a href="#content" className="btn skip-link">
        {getUi(lang).nav.skipToContent}
      </a>
      <Header lang={lang} current={current} />
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <Footer lang={lang} />
    </>
  );
}
