import { JsonLdScript } from "@/components/JsonLdScript";
import { TextLink } from "@/components/links";
import { PageShell } from "@/components/PageShell";
import { Container, Section } from "@/components/Section";
import { confirmedClaimTexts } from "@/content/claims";
import { EXPERIENCE } from "@/content/experience";
import { PROFILE } from "@/content/profile";
import { RECOGNITIONS } from "@/content/recognitions";
import { STACK } from "@/content/stack";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { eventAttrs } from "@/lib/analytics";
import { aboutGraph } from "@/lib/jsonld";
import { contactHref, path } from "@/lib/routes";

const PROFILE_EVENTS = { github: "github_click", linkedin: "linkedin_click", x: null } as const;

export function AboutView({ lang }: { lang: Lang }) {
  const ui = getUi(lang);

  return (
    <PageShell lang={lang} current={{ key: "about" }}>
      <JsonLdScript data={aboutGraph(lang)} />
      <Container className="pt-12 sm:pt-20">
        <h1 className="display-4">{ui.about.title}</h1>
        <p className="prose display-1 mt-6">{PROFILE.bio[lang]}</p>
        <TextLink className="mt-4" href={contactHref(lang, {})} {...eventAttrs("cta_contact_click", "about")}>
          {ui.actions.startProject}
        </TextLink>
      </Container>

      <Section track="experience" labelledBy="experience-title">
        <h2 id="experience-title" className="display-3">
          {ui.about.experienceTitle}
        </h2>
        <ol className="ruled mt-8">
          {EXPERIENCE.map((entry) => (
            <li key={entry.id} className="grid gap-3 py-8 lg:grid-cols-12 lg:gap-8">
              <p className="min-w-0 font-semibold lg:col-span-3">{entry.period[lang]}</p>
              <div className="min-w-0 lg:col-span-9">
                <h3 className="display-1">{entry.role[lang]}</h3>
                <p className="muted mt-1">{entry.company[lang]}</p>
                <p className="prose mt-4">
                  {[entry.summary[lang], ...confirmedClaimTexts(`experience:${entry.id}`, lang)].join(" ")}
                </p>
                <ul className="prose mt-3 list-disc space-y-1 pl-5">
                  {entry.impacts[lang].map((impact) => (
                    <li key={impact}>{impact}</li>
                  ))}
                </ul>
                <p className="meta mt-3">{entry.technologies.join(", ")}.</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section track="recognitions" labelledBy="about-recognitions-title" tone="mist">
        <h2 id="about-recognitions-title" className="display-3">
          {ui.about.recognitionsTitle}
        </h2>
        <ul className="ruled mt-8">
          {RECOGNITIONS.map((item) => (
            <li key={item.id} className="py-5">
              <h3 className="text-[length:var(--step-0)]">
                {item.project ? (
                  <TextLink
                    href={path(lang, "project", item.project)}
                    {...eventAttrs("project_card_open", "about", item.project)}
                  >
                    {item.title[lang]}
                  </TextLink>
                ) : (
                  item.title[lang]
                )}
              </h3>
              <p className="prose muted mt-1">{item.detail[lang]}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section track="stack" labelledBy="stack-title">
        <h2 id="stack-title" className="display-3">
          {ui.about.stackTitle}
        </h2>
        <dl className="ruled mt-8">
          {STACK.map((group) => (
            <div key={group.id} className="grid gap-1 py-4 lg:grid-cols-12 lg:gap-8">
              <dt className="font-semibold lg:col-span-3">{group.label[lang]}</dt>
              <dd className="muted min-w-0 lg:col-span-9">{group.items.join(", ")}.</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section track="profiles" labelledBy="profiles-title" tone="mist">
        <h2 id="profiles-title" className="display-3">
          {ui.about.profilesTitle}
        </h2>
        <ul className="mt-6 flex flex-wrap gap-x-8">
          {PROFILE.profiles.map((profile) => {
            const event = PROFILE_EVENTS[profile.id];
            return (
              <li key={profile.id} className="min-w-0">
                <TextLink href={profile.url} {...(event ? eventAttrs(event, "about") : {})}>
                  {profile.label}: {profile.handle}
                </TextLink>
              </li>
            );
          })}
        </ul>
      </Section>
    </PageShell>
  );
}
