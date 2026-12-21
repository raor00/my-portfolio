import { PROFILE } from "@/content/profile";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { eventAttrs, type AnalyticsEvent } from "@/lib/analytics";
import { STATIC_ROUTE_KEYS, path } from "@/lib/routes";
import { TextLink } from "./links";

const PROFILE_EVENTS: Partial<Record<(typeof PROFILE.profiles)[number]["id"], AnalyticsEvent>> = {
  github: "github_click",
  linkedin: "linkedin_click",
};

export function Footer({ lang }: { lang: Lang }) {
  const ui = getUi(lang);

  return (
    <footer className="tone-petrol">
      <div className="container-page grid gap-10 py-16 md:grid-cols-[2fr_1fr_1fr]">
        <div className="min-w-0">
          <TextLink href={`mailto:${PROFILE.email}`} {...eventAttrs("email_click", "footer")}>
            {PROFILE.email}
          </TextLink>
          <p>
            <TextLink href="/llms.txt">{ui.footer.llms}</TextLink>
          </p>
          <p className="text-[var(--on-petrol-2)]">
            © {new Date().getFullYear()} {PROFILE.name}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6 md:col-span-2">
          <nav aria-labelledby="footer-pages" className="min-w-0">
            <h2 id="footer-pages" className="text-[length:var(--step-0)]">
              {ui.footer.pagesTitle}
            </h2>
            <ul className="mt-3">
              {STATIC_ROUTE_KEYS.map((key) => (
                <li key={key}>
                  <TextLink href={path(lang, key)}>{ui.nav[key]}</TextLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="min-w-0">
            <h2 className="text-[length:var(--step-0)]">{ui.footer.profilesTitle}</h2>
            <ul className="mt-3">
              {PROFILE.profiles.map((profile) => {
                const event = PROFILE_EVENTS[profile.id];
                return (
                  <li key={profile.id}>
                    <TextLink href={profile.url} {...(event ? eventAttrs(event, "footer") : {})}>
                      {profile.label}
                    </TextLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
