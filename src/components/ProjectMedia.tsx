import Image from "next/image";
import Link from "next/link";
import type { Project, Shot } from "@/content/projects";
import type { Lang } from "@/content/types";
import { eventAttrs } from "@/lib/analytics";
import { capitalizeFirst } from "@/lib/format";
import { path } from "@/lib/routes";

export const shotShape = (shot: Shot) =>
  shot.height > shot.width ? "portrait" : shot.width <= 512 ? "small" : "wide";

const SIZES = {
  wide: "(min-width: 1024px) 580px, 100vw",
  small: "(min-width: 560px) 512px, 100vw",
  portrait: "280px",
} as const;

/** The first screenshot of a case, or its module list when there is nothing real to show. */
interface ProjectMediaProps {
  project: Project;
  lang: Lang;
  placement: string;
  /** For the one image in view on load; every other one stays lazy. */
  priority?: boolean;
}

export function ProjectMedia({ project, lang, placement, priority = false }: ProjectMediaProps) {
  const shot = project.shots[0];

  if (shot) {
    const shape = shotShape(shot);
    const link = (
      <Link
        className={`shot-link shot-${shape}`}
        href={path(lang, "project", project.slug)}
        {...eventAttrs("project_card_open", placement, project.slug)}
      >
        <Image
          src={shot.src}
          alt={shot.alt[lang]}
          width={shot.width}
          height={shot.height}
          sizes={SIZES[shape]}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
        />
      </Link>
    );
    // Only portrait shots need a backdrop; landscape ones fill their column by themselves.
    return shape === "portrait" ? <div className="media">{link}</div> : link;
  }

  if (!project.scope) return null;
  return (
    <div className="media !items-start">
      <ul className="ruled display-2 w-full font-semibold [font-stretch:116%]">
        {project.scope[lang].map((item) => (
          <li key={item} className="py-3 leading-tight">
            {capitalizeFirst(item)}
          </li>
        ))}
      </ul>
    </div>
  );
}
