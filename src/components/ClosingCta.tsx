import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { eventAttrs } from "@/lib/analytics";
import { ButtonLink } from "./links";
import { Container } from "./Section";

/** The "need something like this?" block that closes case and project pages. */
export function ClosingCta({ lang, href, placement, slug }: { lang: Lang; href: string; placement: string; slug?: string }) {
  const ui = getUi(lang);
  return (
    <section className="section tone-mist" aria-labelledby="closing-cta" data-track-section="case_cta">
      <Container>
        <h2 id="closing-cta" className="display-3">
          {ui.caseStudy.ctaTitle}
        </h2>
        <ButtonLink className="mt-8" href={href} {...eventAttrs("cta_hire_click", placement, slug)}>
          {ui.actions.startProject}
        </ButtonLink>
      </Container>
    </section>
  );
}
