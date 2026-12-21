import type { Lang } from "@/content/types";

export type RouteKey = "home" | "projects" | "project" | "about" | "contact" | "tokenmaxxing";
export type StaticRouteKey = Exclude<RouteKey, "project">;

const SEGMENTS: Record<Lang, Record<StaticRouteKey, string>> = {
  es: { home: "/", projects: "/proyectos", about: "/sobre-mi", contact: "/contacto", tokenmaxxing: "/tokenmaxxing" },
  en: { home: "/en", projects: "/en/projects", about: "/en/about", contact: "/en/contact", tokenmaxxing: "/en/tokenmaxxing" },
};

export const STATIC_ROUTE_KEYS = Object.keys(SEGMENTS.es) as StaticRouteKey[];

export function path(lang: Lang, key: RouteKey, slug?: string): string {
  if (key !== "project") return SEGMENTS[lang][key];
  if (!slug) throw new Error("The project route needs a slug");
  return `${SEGMENTS[lang].projects}/${slug}`;
}

/** The contact page with the service or the reference project preselected. */
export function contactHref(lang: Lang, query: { servicio?: string; proyecto?: string }): string {
  const search = new URLSearchParams(query).toString();
  return search ? `${path(lang, "contact")}?${search}` : path(lang, "contact");
}

/** The same page in the other language; unknown paths fall back to its home. */
export function alternatePath(pathname: string): string {
  const clean = pathname.replace(/(?<=.)\/+$/, "");
  const lang: Lang = clean === "/en" || clean.startsWith("/en/") ? "en" : "es";
  const other: Lang = lang === "es" ? "en" : "es";

  const key = STATIC_ROUTE_KEYS.find((candidate) => SEGMENTS[lang][candidate] === clean);
  if (key) return path(other, key);

  const prefix = `${SEGMENTS[lang].projects}/`;
  const slug = clean.startsWith(prefix) ? clean.slice(prefix.length) : "";
  if (slug && !slug.includes("/")) return path(other, "project", slug);

  return path(other, "home");
}
