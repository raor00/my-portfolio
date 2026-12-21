import { pageMetadata } from "@/lib/metadata";
import { AboutView } from "@/views/AboutView";

export const metadata = pageMetadata({ lang: "es", key: "about" });

export default function Page() {
  return <AboutView lang="es" />;
}
