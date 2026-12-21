import { ButtonLink } from "@/components/links";
import { PageShell } from "@/components/PageShell";
import { Container } from "@/components/Section";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { path } from "@/lib/routes";

export function NotFoundView({ lang }: { lang: Lang }) {
  const ui = getUi(lang);
  return (
    <PageShell lang={lang}>
      <Container className="section">
        <h1 className="display-4">{ui.notFound.title}</h1>
        <p className="lead mt-5">{ui.notFound.description}</p>
        <ButtonLink className="mt-8" href={path(lang, "home")}>
          {ui.notFound.backHome}
        </ButtonLink>
      </Container>
    </PageShell>
  );
}
