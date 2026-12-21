import { CaseRow } from "@/components/CaseRow";
import { ClosingCta } from "@/components/ClosingCta";
import { JsonLdScript } from "@/components/JsonLdScript";
import { SmartLink } from "@/components/links";
import { PageShell } from "@/components/PageShell";
import { Container, Section } from "@/components/Section";
import { confirmedClaimTexts } from "@/content/claims";
import { PROJECTS, STATUS_LABELS } from "@/content/projects";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { eventAttrs } from "@/lib/analytics";
import { projectsGraph } from "@/lib/jsonld";
import { path } from "@/lib/routes";

export function ProjectsView({ lang }: { lang: Lang }) {
  const ui = getUi(lang);
  const featured = PROJECTS.filter((project) => project.featured);
  const rest = PROJECTS.filter((project) => !project.featured);
  const firstWithShot = featured.find((project) => project.shots.length);

  return (
    <PageShell lang={lang} current={{ key: "projects" }}>
      <JsonLdScript data={projectsGraph(lang)} />
      <Container className="pt-12 sm:pt-20">
        <h1 className="display-4">{ui.projects.title}</h1>
        <p className="lead mt-5">{ui.projects.intro}</p>
      </Container>

      <Section track="featured" labelledBy="featured-title">
        <h2 id="featured-title" className="display-3">
          {ui.projects.featuredTitle}
        </h2>
        <div className="mt-10 grid gap-16 lg:gap-24">
          {featured.map((project) => (
            <CaseRow
              key={project.slug}
              project={project}
              lang={lang}
              // Alternate only among rows that have media, so text rows do not break the rhythm.
              mediaFirst={featured.filter((item) => item.shots.length || item.scope).indexOf(project) % 2 === 0}
              placement="projects_featured"
              priority={project === firstWithShot}
            />
          ))}
        </div>
      </Section>

      <Section track="more" labelledBy="more-title">
        <h2 id="more-title" className="display-3">
          {ui.projects.moreTitle}
        </h2>
        <ul className="ruled mt-8">
          {rest.map((project) => (
            <li key={project.slug} className="grid gap-2 py-6 md:grid-cols-12 md:gap-8">
              <h3 className="display-1 min-w-0 md:col-span-4">
                <SmartLink
                  className="inline-link"
                  href={path(lang, "project", project.slug)}
                  {...eventAttrs("project_card_open", "projects_more", project.slug)}
                >
                  {project.title[lang]}
                </SmartLink>
              </h3>
              <div className="min-w-0 md:col-span-8">
                <p className="prose">
                  {[project.summary[lang], ...confirmedClaimTexts(`project:${project.slug}`, lang)].join(" ")}
                </p>
                <p className="meta mt-2">
                  {ui.caseStudy.status}: {STATUS_LABELS[project.status][lang]}. {ui.caseStudy.stack}:{" "}
                  {project.stack.join(", ")}.
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <ClosingCta lang={lang} href={path(lang, "contact")} placement="projects" />
    </PageShell>
  );
}
