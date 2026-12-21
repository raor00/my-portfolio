import { pageMetadata } from "@/lib/metadata";
import { ContactView } from "@/views/ContactView";

export const metadata = pageMetadata({ lang: "en", key: "contact" });

export default function Page() {
  return <ContactView lang="en" />;
}
