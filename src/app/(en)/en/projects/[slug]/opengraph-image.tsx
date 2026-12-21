import { PROJECTS } from "@/content/projects";
import { ogContentType, ogSize, renderProjectOg } from "@/lib/og";

export const alt = "Rafael Oviedo, roviedo.dev";
export const size = ogSize;
export const contentType = ogContentType;
export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderProjectOg("en", slug);
}
