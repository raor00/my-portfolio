import ContactPage from "@/components/legacy/ContactPage";
import { PageShell } from "@/components/PageShell";
import type { Lang } from "@/content/types";

export function ContactView({ lang }: { lang: Lang }) {
  return (
    <PageShell lang={lang} current={{ key: "contact" }}>
      <ContactPage lang={lang} />
    </PageShell>
  );
}
