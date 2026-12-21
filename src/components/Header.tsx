import Link from "next/link";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { eventAttrs } from "@/lib/analytics";
import { path, type StaticRouteKey } from "@/lib/routes";
import { BRAND } from "@/lib/site";
import { MobileMenu } from "./MobileMenu";
import type { CurrentPage } from "./PageShell";

const NAV: StaticRouteKey[] = ["projects", "about", "tokenmaxxing", "contact"];

export function Header({ lang, current }: { lang: Lang; current?: CurrentPage }) {
  const ui = getUi(lang);
  const other: Lang = lang === "es" ? "en" : "es";
  const links = NAV.map((key) => ({
    href: path(lang, key),
    label: ui.nav[key],
    current:
      current?.key === key
        ? ("page" as const)
        : current?.key === "project" && key === "projects"
          ? ("true" as const)
          : undefined,
  }));

  // A plain anchor: the other language has its own root layout, so this is a full page load.
  const languageLink = (
    <a
      className="nav-link"
      href={path(other, current?.key ?? "home", current?.slug)}
      hrefLang={other}
      lang={other}
      {...eventAttrs("language_switch", "header")}
    >
      {ui.nav.languageLink}
    </a>
  );
  const cta = (
    <Link className="btn" href={path(lang, "contact")} {...eventAttrs("cta_hire_click", "header")}>
      {ui.nav.cta}
    </Link>
  );

  return (
    <header className="site-header">
      <div className="container-page flex min-h-[4.25rem] items-center justify-between gap-4">
        <Link className="wordmark" href={path(lang, "home")}>
          {BRAND}
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label={ui.nav.mainLabel}>
          {links.map((link) => (
            <Link key={link.href} className="nav-link" href={link.href} aria-current={link.current}>
              {link.label}
            </Link>
          ))}
          {languageLink}
          {cta}
        </nav>
        <div className="lg:hidden">
          <MobileMenu label={ui.nav.menu}>
            <nav aria-label={ui.nav.mainLabel} className="flex flex-col items-start gap-1">
              {links.map((link) => (
                <Link key={link.href} className="nav-link w-full" href={link.href} aria-current={link.current}>
                  {link.label}
                </Link>
              ))}
              {languageLink}
              <div className="mt-3 w-full [&>a]:w-full">{cta}</div>
            </nav>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
