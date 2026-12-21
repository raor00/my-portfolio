import Image from "next/image";
import { notFound } from "next/navigation";
import { JsonLdScript } from "@/components/JsonLdScript";
import { ButtonLink, SmartLink, TextLink } from "@/components/links";
import { PageShell } from "@/components/PageShell";
import { shotShape } from "@/components/ProjectMedia";
import { Container } from "@/components/Section";
import { confirmedClaimTexts } from "@/content/claims";
import { PROJECTS, STATUS_LABELS, type Project } from "@/content/projects";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { eventAttrs } from "@/lib/analytics";
import { projectGraph } from "@/lib/jsonld";
import { contactHref, path } from "@/lib/routes";

const SIZES = {
  wide: "(min-width: 820px) 760px, 100vw",
  small: "(min-width: 560px) 512px, 100vw",
  portrait: "280px",
} as const;

function Gallery({ project, lang }: { project: Project; lang: Lang }) {
  if (!project.shots.length) return null;
  return (
    // Focusable so keyboard users can scroll it.
    <div className="gallery" role="group" aria-label={getUi(lang).caseStudy.gallery} tabIndex={0}>
      {project.shots.map((shot) => {
        const shape = shotShape(shot);
        return (
          <figure key={shot.src} className={`gallery-${shape}`}>
            <Image src={shot.src} alt={shot.alt[lang]} width={shot.width} height={shot.height} sizes={SIZES[shape]} />
            <figcaption className="meta mt-2">{shot.caption[lang]}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 py-10 lg:grid-cols-12 lg:gap-8" aria-labelledby={id} data-track-section={id}>
      <h2 id={id} className="display-2 min-w-0 lg:col-span-4">
        {title}
      </h2>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </section>
  );
}

function Neighbour({ project, label, lang }: { project: Project; label: string; lang: Lang }) {
  return (
    <SmartLink
      className="group flex min-h-11 min-w-0 flex-col py-3"
      href={path(lang, "project", project.slug)}
      {...eventAttrs("project_card_open", "case_pager", project.slug)}
    >
      <span className="meta">{label}</span>
      <span className="font-semibold group-hover:underline">{project.title[lang]}</span>
    </SmartLink>
  );
}

export function ProjectView({ lang, slug }: { lang: Lang; slug: string }) {
  const index = PROJECTS.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();

  const project = PROJECTS[index];
  const previous = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const ui = getUi(lang);
  const results = [...project.results[lang], ...confirmedClaimTexts(`project:${slug}`, lang)];
  const facts = [
    [ui.caseStudy.status, STATUS_LABELS[project.status][lang]],
    [ui.caseStudy.role, project.role[lang]],
    [ui.caseStudy.stack, project.stack.join(", ")],
  ];

  return (
    <PageShell lang={lang} current={{ key: "project", slug }}>
      <JsonLdScript data={projectGraph(lang, slug)} />
      <article>
        <Container className="pt-6 sm:pt-10">
          <nav aria-label={ui.caseStudy.breadcrumbLabel}>
            <ol className="breadcrumb meta flex flex-wrap items-center">
              <li>
                <TextLink className="font-normal" href={path(lang, "home")}>
                  {ui.nav.home}
                </TextLink>
              </li>
              <li>
                <TextLink className="font-normal" href={path(lang, "projects")}>
                  {ui.nav.projects}
                </TextLink>
              </li>
              <li aria-current="page">{project.title[lang]}</li>
            </ol>
          </nav>

          <h1 className="display-4 mt-6">{project.title[lang]}</h1>
          <p className="display-1 prose mt-5">{project.headline[lang]}</p>

          <dl className="ruled mt-8 border-y border-line">
            {facts.map(([term, value]) => (
              <div key={term} className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-8">
                <dt className="font-semibold sm:col-span-3 lg:col-span-4">{term}</dt>
                <dd className="muted min-w-0 sm:col-span-9 lg:col-span-8">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10">
            <Gallery project={project} lang={lang} />
          </div>

          <div className="ruled mt-6">
            <Block id="overview" title={ui.caseStudy.overview}>
              <p className="prose">{project.description[lang]}</p>
            </Block>
            <Block id="problem" title={ui.caseStudy.problem}>
              <p className="prose">{project.problem[lang]}</p>
            </Block>
            <Block id="solution" title={ui.caseStudy.solution}>
              <p className="prose">{project.solution[lang]}</p>
            </Block>
            <Block id="results" title={ui.caseStudy.results}>
              <ul className="prose list-disc space-y-2 pl-5">
                {results.map((result) => (
                  <li key={result}>{result}</li>
                ))}
              </ul>
            </Block>
            {(project.liveUrl || project.repoUrl) && (
              <Block id="links" title={ui.caseStudy.links}>
                <div className="flex flex-wrap gap-x-8">
                  {project.liveUrl && (
                    <TextLink href={project.liveUrl} {...eventAttrs("project_live_click", "case", slug)}>
                      {ui.actions.liveSite}
                    </TextLink>
                  )}
                  {project.repoUrl && (
                    <TextLink href={project.repoUrl} {...eventAttrs("github_click", "case", slug)}>
                      {ui.actions.repository}
                    </TextLink>
                  )}
                </div>
              </Block>
            )}
          </div>

          <nav
            className="grid grid-cols-2 gap-6 border-t border-line pt-6 pb-16 [&>*:last-child]:items-end [&>*:last-child]:text-right"
            aria-label={ui.nav.projects}
          >
            <Neighbour project={previous} label={ui.caseStudy.previous} lang={lang} />
            <Neighbour project={next} label={ui.caseStudy.next} lang={lang} />
          </nav>
        </Container>

        <section className="section tone-mist" aria-labelledby="case-cta" data-track-section="case_cta">
          <Container>
            <h2 id="case-cta" className="display-3">
              {ui.caseStudy.ctaTitle}
            </h2>
            <ButtonLink
              className="mt-8"
              href={contactHref(lang, { proyecto: slug, servicio: project.service })}
              {...eventAttrs("cta_hire_click", "case", slug)}
            >
              {ui.actions.startProject}
            </ButtonLink>
          </Container>
        </section>
      </article>
    </PageShell>
  );
}
