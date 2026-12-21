import { pageMetadata } from "@/lib/metadata";
import { HomeView } from "@/views/HomeView";

export const metadata = pageMetadata({ lang: "en", key: "home" });

export default function Page() {
  return <HomeView lang="en" />;
}
