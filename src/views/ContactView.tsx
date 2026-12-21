import { ContactForm } from "@/components/ContactForm";
import { CopyEmail } from "@/components/CopyEmail";
import { TextLink } from "@/components/links";
import { PageShell } from "@/components/PageShell";
import { Container } from "@/components/Section";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { SERVICES } from "@/content/services";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { eventAttrs } from "@/lib/analytics";
import { whatsappUrl } from "@/lib/site";

export function ContactView({ lang }: { lang: Lang }) {
  const ui = getUi(lang);
  const whatsapp = whatsappUrl();
  const linkedin = PROFILE.profiles.find((profile) => profile.id === "linkedin");
  // Only the titles cross into the client bundle.
  const prefill = {
    projects: Object.fromEntries(PROJECTS.map((project) => [project.slug, project.title[lang]])),
    services: Object.fromEntries(SERVICES.map((service) => [service.id, service.title[lang]])),
  };

  return (
    <PageShell lang={lang} current={{ key: "contact" }}>
      <Container className="pt-12 pb-20 sm:pt-20">
        <h1 className="display-4">{ui.contact.title}</h1>
        <p className="lead mt-5">{ui.contact.intro}</p>

        <div className="mt-10 grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <ContactForm
              copy={ui.contact}
              serviceOptions={ui.serviceOptions}
              prefill={prefill}
              email={PROFILE.email}
              emailLinkLabel={ui.actions.sendEmail}
            />
          </div>
          <section className="lg:col-span-4 lg:col-start-9" aria-labelledby="direct-title" data-track-section="direct">
            <h2 id="direct-title" className="display-1">
              {ui.contact.directTitle}
            </h2>
            <ul className="ruled mt-4">
              <li className="py-3">
                <TextLink href={`mailto:${PROFILE.email}`} {...eventAttrs("email_click", "contact")}>
                  {PROFILE.email}
                </TextLink>
                <div>
                  <CopyEmail email={PROFILE.email} label={ui.actions.copyEmail} copiedLabel={ui.actions.emailCopied} />
                </div>
              </li>
              {whatsapp && (
                <li className="py-3">
                  <TextLink href={whatsapp} {...eventAttrs("whatsapp_click", "contact")}>
                    {ui.actions.whatsapp}
                  </TextLink>
                </li>
              )}
              {linkedin && (
                <li className="py-3">
                  <TextLink href={linkedin.url} {...eventAttrs("linkedin_click", "contact")}>
                    {linkedin.label}
                  </TextLink>
                </li>
              )}
            </ul>
          </section>
        </div>
      </Container>
    </PageShell>
  );
}
