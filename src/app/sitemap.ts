import type { MetadataRoute } from "next";
import { FAQS_UPDATED_AT } from "@/content/faqs";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { SERVICES_UPDATED_AT } from "@/content/services";
import { LANGS, type Lang } from "@/content/types";
import tokenmaxxing from "@/data/tokenmaxxing.json";
import { STATIC_ROUTE_KEYS, path, type StaticRouteKey } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";
import { validTimestamp } from "@/lib/tokenmaxxing/summary";

const latest = (...dates: string[]) => dates.reduce((newest, date) => (date > newest ? date : newest));

const PAGE_UPDATED_AT: Record<StaticRouteKey, string | undefined> = {
  home: latest(PROFILE.updatedAt, SERVICES_UPDATED_AT, FAQS_UPDATED_AT),
  projects: latest(...PROJECTS.map((project) => project.updatedAt)),
  about: PROFILE.updatedAt,
  contact: PROFILE.updatedAt,
  tokenmaxxing: validTimestamp(tokenmaxxing.generatedAt),
};

/** One entry per language, each pointing at both twins. */
function localized(urlFor: (lang: Lang) => string, lastModified: string | undefined): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LANGS.map((lang) => [lang, urlFor(lang)]));
  return LANGS.map((lang) => ({ url: urlFor(lang), lastModified, alternates: { languages } }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...STATIC_ROUTE_KEYS.flatMap((key) => localized((lang) => absoluteUrl(path(lang, key)), PAGE_UPDATED_AT[key])),
    ...PROJECTS.flatMap((project) =>
      localized((lang) => absoluteUrl(path(lang, "project", project.slug)), project.updatedAt),
    ),
  ];
}
