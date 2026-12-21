import Image from "next/image";
import Link from "next/link";
import { CaseRow } from "@/components/CaseRow";
import { JsonLdScript } from "@/components/JsonLdScript";
import { ButtonLink, TextLink } from "@/components/links";
import { PageShell } from "@/components/PageShell";
import { Section } from "@/components/Section";
import { confirmedClaimTexts } from "@/content/claims";
import { FAQS } from "@/content/faqs";
import { PROCESS_STEPS } from "@/content/process";
import { PROFILE } from "@/content/profile";
import { HOME_CASE_STUDY_SLUGS, PROJECTS, getProject, type Project } from "@/content/projects";
import { RECOGNITIONS } from "@/content/recognitions";
import { SERVICES } from "@/content/services";
import type { Lang } from "@/content/types";
import tokenmaxxing from "@/data/tokenmaxxing.json";
import { getUi } from "@/i18n/ui";
import { eventAttrs } from "@/lib/analytics";
import { homeGraph } from "@/lib/jsonld";
import { contactHref, path } from "@/lib/routes";
import { SERVICE_IDS, whatsappUrl } from "@/lib/site";

const LOCALES: Record<Lang, string> = { es: "es-VE", en: "en-US" };

/** Content slugs are checked by the test suite, so a miss is a programming error. */
function requireProject(slug: string): Project {
  const project = getProject(slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return project;
}

function aiUsageSentence(lang: Lang): string {
  const number = new Intl.NumberFormat(LOCALES[lang]);
  const since = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${tokenmaxxing.firstUsageDate}T00:00:00Z`),
  );
  return getUi(lang)
    .home.aiUsageSentence.replace("{tokens}", number.format(tokenmaxxing.totals.processedTokens))
    .replace("{sessions}", number.format(tokenmaxxing.totals.sessions))
    .replace("{date}", since);
}

function Hero({ lang }: { lang: Lang }) {
  const ui = getUi(lang);
  const tropico = requireProject("tropico-wallet");
  const fiapact = requireProject("fiapact");
  const [wide] = tropico.shots;
  const [phone] = fiapact.shots;
  const href = (project: Project) => path(lang, "project", project.slug);
  const track = (project: Project) => eventAttrs("project_card_open", "hero", project.slug);

  return (
    <section className="pt-8 pb-16 sm:pt-16 lg:pb-24" aria-labelledby="hero-title" data-track-section="hero">
      <div className="container-page grid items-center gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h1 id="hero-title" className="display-hero">
            {ui.home.heroTitle}
          </h1>
          <p className="lead mt-4 sm:mt-6">{ui.home.heroLead}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <ButtonLink href={path(lang, "contact")} {...eventAttrs("cta_hire_click", "hero")}>
              {ui.actions.startProject}
            </ButtonLink>
            <TextLink href={path(lang, "projects")}>{ui.actions.seeProjects}</TextLink>
          </div>
        </div>
        <figure className="min-w-0 lg:col-span-5">
          <div className="hero-media">
            <Link className="shot-link" href={href(tropico)} {...track(tropico)}>
              <Image
                src={wide.src}
                alt={wide.alt[lang]}
                width={wide.width}
                height={wide.height}
                sizes="(min-width: 1024px) 380px, 80vw"
                priority
              />
            </Link>
            <Link className="shot-link hero-phone" href={href(fiapact)} {...track(fiapact)}>
              <Image
                src={phone.src}
                alt={phone.alt[lang]}
                width={phone.width}
                height={phone.height}
                sizes="(min-width: 1024px) 120px, 24vw"
              />
            </Link>
          </div>
          <figcaption className="meta mt-3">
            <Link className="inline-link" href={href(tropico)} {...track(tropico)}>
              {tropico.title[lang]}
            </Link>{" "}
            {ui.home.heroCaptionJoin}{" "}
            <Link className="inline-link" href={href(fiapact)} {...track(fiapact)}>
              {fiapact.title[lang]}
            </Link>
            {ui.home.heroCaptionTail}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Recognitions({ lang }: { lang: Lang }) {
  return (
    <Section track="recognitions" labelledBy="recognitions-title" tone="mist">
      <h2 id="recognitions-title" className="display-3">
        {getUi(lang).home.recognitionsTitle}
      </h2>
      <ul className="ruled mt-8 md:grid md:grid-cols-3 md:gap-8 md:[&>*+*]:border-t-0">
        {RECOGNITIONS.filter((item) => item.home).map((item) => (
          <li key={item.id} className="min-w-0 py-4 md:py-0">
            <h3 className="text-[length:var(--step-0)]">
              {item.project ? (
                <TextLink
                  href={path(lang, "project", item.project)}
                  {...eventAttrs("project_card_open", "recognitions", item.project)}
                >
                  {item.title[lang]}
                </TextLink>
              ) : (
                item.title[lang]
              )}
            </h3>
            <p className="muted mt-1">{item.detail[lang]}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Services({ lang }: { lang: Lang }) {
  const ui = getUi(lang);
  return (
    <Section track="services" labelledBy="services-title">
      <h2 id="services-title" className="display-3">
        {ui.home.servicesTitle}
      </h2>
      <ul className="ruled mt-10">
        {SERVICES.map((service) => {
          const related = service.relatedProject ? requireProject(service.relatedProject) : null;
          return (
            <li key={service.id} className="grid gap-3 py-8 lg:grid-cols-12 lg:gap-8 lg:py-10">
              <h3 className="display-2 min-w-0 lg:col-span-5">{service.title[lang]}</h3>
              <div className="min-w-0 lg:col-span-7">
                <p className="prose">
                  {[service.promise[lang], ...confirmedClaimTexts(`service:${service.id}`, lang)].join(" ")}
                </p>
                <div className="prose muted mt-3">
                  <strong className="text-ink">{ui.home.serviceIncludes}: </strong>
                  <ul className="inline-list">
                    {service.scope[lang].map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-6">
                  <TextLink
                    href={contactHref(lang, { servicio: service.id })}
                    {...eventAttrs("cta_contact_click", "services", service.id)}
                  >
                    {service.quoteLabel[lang]}
                  </TextLink>
                  {related && (
                    <TextLink
                      href={path(lang, "project", related.slug)}
                      {...eventAttrs("project_card_open", "services", related.slug)}
                    >
                      {ui.actions.seeRelatedProject}: {related.title[lang]}
                    </TextLink>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function CaseStudies({ lang }: { lang: Lang }) {
  const ui = getUi(lang);
  return (
    <Section track="cases" labelledBy="cases-title" tone="mist">
      <h2 id="cases-title" className="display-3">
        {ui.home.caseStudiesTitle}
      </h2>
      <div className="mt-10 grid gap-16 lg:gap-24">
        {HOME_CASE_STUDY_SLUGS.map((slug, index) => (
          <CaseRow key={slug} project={requireProject(slug)} lang={lang} mediaFirst={index % 2 === 0} placement="home_cases" />
        ))}
      </div>
      <p className="mt-12">
        <TextLink href={path(lang, "projects")}>
          {ui.actions.seeAllProjects.replace("{count}", String(PROJECTS.length))}
        </TextLink>
      </p>
    </Section>
  );
}

function Process({ lang }: { lang: Lang }) {
  return (
    <Section track="process" labelledBy="process-title">
      <h2 id="process-title" className="display-3">
        {getUi(lang).home.processTitle}
      </h2>
      <ol className="mt-10 grid list-decimal gap-6 pl-6 md:grid-cols-2 md:gap-x-12 lg:grid-cols-4">
        {PROCESS_STEPS.map((step) => (
          <li key={step.title.en} className="min-w-0 marker:font-semibold">
            <h3 className="display-1">{step.title[lang]}</h3>
            <p className="muted mt-2">{step.description[lang]}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function AiUsage({ lang }: { lang: Lang }) {
  const ui = getUi(lang);
  return (
    <Section track="ai" labelledBy="ai-title" tone="mist">
      <h2 id="ai-title" className="display-3">
        {ui.home.aiUsageTitle}
      </h2>
      <p className="prose display-1 mt-6">{aiUsageSentence(lang)}</p>
      <TextLink className="mt-3" href={path(lang, "tokenmaxxing")}>
        {ui.home.aiUsageLink}
      </TextLink>
    </Section>
  );
}

function Faq({ lang }: { lang: Lang }) {
  return (
    <Section track="faq" labelledBy="faq-title">
      <h2 id="faq-title" className="display-3">
        {getUi(lang).home.faqTitle}
      </h2>
      <div className="faq ruled mt-8 max-w-3xl">
        {FAQS.map((faq, index) => (
          <details key={faq.question.en} name="faq" open={index === 0}>
            <summary>{faq.question[lang]}</summary>
            <p className="prose muted pb-5">{faq.answer[lang]}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

function Closing({ lang }: { lang: Lang }) {
  const ui = getUi(lang);
  const whatsapp = whatsappUrl();
  return (
    <Section track="closing" labelledBy="closing-title" tone="petrol">
      <h2 id="closing-title" className="display-4">
        {ui.home.closingTitle}
      </h2>
      <ul className="mt-10 grid md:grid-cols-2 md:gap-x-12">
        {SERVICE_IDS.map((id) => (
          <li key={id} className="min-w-0">
            <Link
              className="closing-link"
              href={contactHref(lang, { servicio: id })}
              {...eventAttrs("cta_contact_click", "closing", id)}
            >
              {ui.serviceOptions[id]}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-x-8">
        <TextLink href={`mailto:${PROFILE.email}`} {...eventAttrs("email_click", "closing")}>
          {ui.actions.sendEmail}
        </TextLink>
        {whatsapp && (
          <TextLink href={whatsapp} {...eventAttrs("whatsapp_click", "closing")}>
            {ui.actions.whatsapp}
          </TextLink>
        )}
      </div>
    </Section>
  );
}

export function HomeView({ lang }: { lang: Lang }) {
  return (
    <PageShell lang={lang} current={{ key: "home" }}>
      <JsonLdScript data={homeGraph(lang)} />
      <Hero lang={lang} />
      <Recognitions lang={lang} />
      <Services lang={lang} />
      <CaseStudies lang={lang} />
      <Process lang={lang} />
      <AiUsage lang={lang} />
      <Faq lang={lang} />
      <Closing lang={lang} />
    </PageShell>
  );
}
