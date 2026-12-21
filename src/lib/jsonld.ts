/** Pure schema.org builders. Every page serializes the result with `serializeJsonLd`. */
import { CLAIMS, confirmedClaimTexts, type Claim } from "@/content/claims";
import { FAQS } from "@/content/faqs";
import { PROFILE } from "@/content/profile";
import { PROJECTS, getProject, type Project } from "@/content/projects";
import { RECOGNITIONS } from "@/content/recognitions";
import { SERVICES } from "@/content/services";
import type { Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { path, type RouteKey } from "./routes";
import { BRAND, SITE_URL, absoluteUrl } from "./site";

type Node = Record<string, unknown>;

export interface JsonLdGraph {
  "@context": "https://schema.org";
  "@graph": Node[];
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const BUSINESS_ID = `${SITE_URL}/#service`;

const person = { "@id": PERSON_ID };
const graph = (...nodes: Node[]): JsonLdGraph => ({ "@context": "https://schema.org", "@graph": nodes });
const pageUrl = (lang: Lang, key: RouteKey, slug?: string) => absoluteUrl(path(lang, key, slug));

/** `<` is escaped so content can never close the surrounding script tag. */
export const serializeJsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, "\\u003c");

/** Emitted by both root layouts. */
export function siteGraph(lang: Lang): JsonLdGraph {
  return graph(
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: PROFILE.name,
      alternateName: PROFILE.alternateNames,
      url: SITE_URL,
      email: PROFILE.email,
      jobTitle: PROFILE.jobTitle[lang],
      description: PROFILE.positioning[lang],
      address: { "@type": "PostalAddress", addressCountry: PROFILE.location.countryCode },
      knowsLanguage: PROFILE.languages,
      knowsAbout: PROFILE.knowsAbout,
      sameAs: PROFILE.profiles.map((profile) => profile.url),
      award: RECOGNITIONS.map((item) => item.title[lang]),
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: BRAND,
      alternateName: PROFILE.name,
      inLanguage: lang,
      publisher: person,
    },
  );
}

export function homeGraph(lang: Lang, claims: readonly Claim[] = CLAIMS): JsonLdGraph {
  const services: Node[] = SERVICES.map((service) => ({
    "@type": "Service",
    "@id": `${SITE_URL}/#service-${service.id}`,
    name: service.title[lang],
    description: [service.promise[lang], ...confirmedClaimTexts(`service:${service.id}`, lang, claims)].join(" "),
    provider: { "@id": BUSINESS_ID },
  }));

  return graph(
    {
      "@type": "ProfessionalService",
      "@id": BUSINESS_ID,
      name: BRAND,
      url: pageUrl(lang, "home"),
      email: PROFILE.email,
      image: `${SITE_URL}/icons/icon-512.png`,
      areaServed: "Worldwide",
      availableLanguage: PROFILE.languages,
      founder: person,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: getUi(lang).home.servicesTitle,
        itemListElement: services.map((service) => ({ "@type": "Offer", itemOffered: { "@id": service["@id"] } })),
      },
    },
    ...services,
    {
      "@type": "FAQPage",
      "@id": `${pageUrl(lang, "home")}#faq`,
      inLanguage: lang,
      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question[lang],
        acceptedAnswer: { "@type": "Answer", text: faq.answer[lang] },
      })),
    },
  );
}

function breadcrumbs(lang: Lang, url: string, project?: Project): Node {
  const ui = getUi(lang);
  const trail = [
    { name: ui.nav.home, item: pageUrl(lang, "home") },
    { name: ui.nav.projects, item: pageUrl(lang, "projects") },
    ...(project ? [{ name: project.title[lang], item: url }] : []),
  ];
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: trail.map((entry, index) => ({ "@type": "ListItem", position: index + 1, ...entry })),
  };
}

export function projectsGraph(lang: Lang): JsonLdGraph {
  const url = pageUrl(lang, "projects");
  return graph(
    {
      "@type": "ItemList",
      "@id": `${url}#list`,
      name: getUi(lang).projects.title,
      itemListElement: PROJECTS.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title[lang],
        url: pageUrl(lang, "project", project.slug),
      })),
    },
    breadcrumbs(lang, url),
  );
}

export function projectGraph(lang: Lang, slug: string, claims: readonly Claim[] = CLAIMS): JsonLdGraph {
  const project = getProject(slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  const url = pageUrl(lang, "project", slug);

  return graph(
    {
      "@type": project.isApp ? "SoftwareApplication" : "CreativeWork",
      "@id": `${url}#work`,
      name: project.title[lang],
      headline: project.headline[lang],
      description: [project.description[lang], ...confirmedClaimTexts(`project:${slug}`, lang, claims)].join(" "),
      url,
      inLanguage: lang,
      author: person,
      creator: person,
      dateModified: project.updatedAt,
      keywords: project.stack.join(", "),
      ...(project.isApp ? { applicationCategory: "WebApplication" } : {}),
      ...(project.liveUrl ? { sameAs: [project.liveUrl] } : {}),
      ...(project.shots.length && !project.shotsShowClientBrand ? { image: project.shots.map((shot) => `${SITE_URL}${shot.src}`) } : {}),
    },
    breadcrumbs(lang, url, project),
  );
}

export function aboutGraph(lang: Lang): JsonLdGraph {
  const url = pageUrl(lang, "about");
  return graph({
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    inLanguage: lang,
    dateModified: PROFILE.updatedAt,
    mainEntity: person,
  });
}
