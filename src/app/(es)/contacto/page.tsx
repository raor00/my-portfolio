import { pageMetadata } from "@/lib/metadata";
import { ContactView } from "@/views/ContactView";

export const metadata = pageMetadata({ lang: "es", key: "contact" });

export default function Page() {
  return <ContactView lang="es" />;
}
