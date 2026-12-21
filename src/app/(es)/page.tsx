import { pageMetadata } from "@/lib/metadata";
import { HomeView } from "@/views/HomeView";

export const metadata = pageMetadata({ lang: "es", key: "home" });

export default function Page() {
  return <HomeView lang="es" />;
}
