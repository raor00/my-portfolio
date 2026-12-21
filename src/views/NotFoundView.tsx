import { ButtonLink, TextLink } from "@/components/links";
import { PageShell } from "@/components/PageShell";
import { Container } from "@/components/Section";
import { getUi } from "@/i18n/ui";
import { path } from "@/lib/routes";

export function NotFoundView() {
  const es = getUi("es").notFound;
  const en = getUi("en").notFound;
  return (
    <PageShell lang="es">
      <Container className="section">
        <h1 className="display-4">{es.title}</h1>
        <p className="lead mt-5">{es.description}</p>
        <ButtonLink className="mt-8" href={path("es", "home")}>
          {es.backHome}
        </ButtonLink>
        <div lang="en" className="mt-16 border-t border-line pt-8">
          <h2 className="display-2">{en.title}</h2>
          <p className="lead mt-3">{en.description}</p>
          {/* A plain anchor: the English tree has its own root layout. */}
          <TextLink className="mt-4" href={path("en", "home")} hrefLang="en">
            {en.backHome}
          </TextLink>
        </div>
      </Container>
    </PageShell>
  );
}
