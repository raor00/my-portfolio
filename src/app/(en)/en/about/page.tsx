import { pageMetadata } from "@/lib/metadata";
import { AboutView } from "@/views/AboutView";

export const metadata = pageMetadata({ lang: "en", key: "about" });

export default function Page() {
  return <AboutView lang="en" />;
}
