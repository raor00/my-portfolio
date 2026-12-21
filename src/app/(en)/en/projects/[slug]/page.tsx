import type { Metadata } from "next";
import { PROJECTS } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { ProjectView } from "@/views/ProjectView";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata({ lang: "en", key: "project", slug });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <ProjectView lang="en" slug={slug} />;
}
