import { confirmedClaimTexts } from "@/content/claims";
import { STATUS_LABELS, type Project } from "@/content/projects";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { eventAttrs } from "@/lib/analytics";
import { path } from "@/lib/routes";
import { SmartLink, TextLink } from "./links";
import { ProjectMedia } from "./ProjectMedia";

interface CaseRowProps {
  project: Project;
  lang: Lang;
  /** Puts the media on the left on wide screens. */
  mediaFirst: boolean;
  placement: string;
  priority?: boolean;
}

export function CaseRow({ project, lang, mediaFirst, placement, priority }: CaseRowProps) {
  const ui = getUi(lang);
  const hasMedia = project.shots.length > 0 || Boolean(project.scope);
  const results = [...project.results[lang].slice(0, 2), ...confirmedClaimTexts(`project:${project.slug}`, lang)];
  const href = path(lang, "project", project.slug);
  const track = eventAttrs("project_card_open", placement, project.slug);

  return (
    <article className={`grid items-center gap-6 lg:gap-12 ${hasMedia ? "lg:grid-cols-2" : ""}`}>
      {hasMedia && (
        <div className={`min-w-0 ${mediaFirst ? "" : "lg:order-last [&>.shot-small]:lg:ml-auto"}`}>
          <ProjectMedia project={project} lang={lang} placement={placement} priority={priority} />
        </div>
      )}
      <div className="min-w-0">
        <h3 className="display-2">
          <SmartLink href={href} {...track} className="hover:underline">
            {project.title[lang]}
          </SmartLink>
        </h3>
        <p className="prose mt-2 font-semibold">{project.headline[lang]}</p>
        <p className="prose muted mt-3">
          <strong className="text-ink">{ui.caseStudy.problem}.</strong> {project.problem[lang]}
        </p>
        <p className="prose muted mt-2">
          <strong className="text-ink">{ui.caseStudy.results}.</strong> {results.join(" ")}
        </p>
        <p className="meta mt-3">
          {ui.caseStudy.status}: {STATUS_LABELS[project.status][lang]}. {ui.caseStudy.stack}: {project.stack.join(", ")}.
        </p>
        <TextLink href={href} {...track}>
          {ui.actions.seeCase}: {project.title[lang]}
        </TextLink>
      </div>
    </article>
  );
}
