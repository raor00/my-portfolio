import { pageMetadata } from "@/lib/metadata";
import { ProjectsView } from "@/views/ProjectsView";

export const metadata = pageMetadata({ lang: "es", key: "projects" });

export default function Page() {
  return <ProjectsView lang="es" />;
}
