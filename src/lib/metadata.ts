import type { Metadata } from "next";
import { getProject } from "@/content/projects";
import { LANGS, type Lang } from "@/content/types";
import { getUi } from "@/i18n/ui";
import { path, type RouteKey, type StaticRouteKey } from "./routes";
import { BRAND, TWITTER_HANDLE, absoluteUrl } from "./site";

const OG_LOCALES: Record<Lang, string> = { es: "es_VE", en: "en_US" };

const PAGES: Record<StaticRouteKey, Record<Lang, { title: string; description: string }>> = {
  home: {
    es: {
      title: "Rafael Oviedo: software a medida, SaaS, ERPs y agentes de IA",
      description: getUi("es").home.heroLead,
    },
    en: {
      title: "Rafael Oviedo: custom software, SaaS, ERPs and AI agents",
      description: getUi("en").home.heroLead,
    },
  },
  projects: {
    es: {
      title: "Proyectos y casos de estudio de Rafael Oviedo",
      description: "Casos de Rafael Oviedo con problema, solución, resultado y stack: ERPs, SaaS, wallets en Solana, webs y agentes de IA.",
    },
    en: {
      title: "Projects and case studies by Rafael Oviedo",
      description: "Rafael Oviedo's case studies with problem, solution, result and stack: ERPs, SaaS, Solana wallets, websites and AI agents.",
    },
  },
  about: {
    es: {
      title: "Sobre Rafael Oviedo, ingeniero en informática",
      description: "Trayectoria, reconocimientos, stack y perfiles de Rafael Oviedo, ingeniero en informática y full stack developer en Venezuela.",
    },
    en: {
      title: "About Rafael Oviedo, software engineer",
      description: "Experience, recognition, stack and profiles of Rafael Oviedo, software engineer and full stack developer in Venezuela.",
    },
  },
  contact: {
    es: {
      title: "Cuéntale tu proyecto a Rafael Oviedo",
      description: "Pide una web, un SaaS, un ERP, un agente de IA o una campaña de Meta Ads. Respuesta en menos de 24 horas.",
    },
    en: {
      title: "Tell Rafael Oviedo about your project",
      description: "Ask for a website, a SaaS, an ERP, an AI agent or a Meta Ads campaign. Reply in under 24 hours.",
    },
  },
  tokenmaxxing: {
    es: {
      title: "Tokenmaxxing: mi consumo diario de tokens de IA",
      description: "Cuántos tokens de IA consumo por día, por proveedor y por modelo, con costo estimado a partir de precios públicos.",
    },
    en: {
      title: "Tokenmaxxing: my daily AI token usage",
      description: "How many AI tokens I use per day, by provider and model, with cost estimated from public prices.",
    },
  },
};

interface PageRef {
  lang: Lang;
  key: RouteKey;
  slug?: string;
}

function copyFor({ lang, key, slug }: PageRef): { title: string; description: string } {
  if (key !== "project") return PAGES[key][lang];
  const project = slug ? getProject(slug) : undefined;
  if (!project) throw new Error(`Unknown project: ${slug}`);
  const suffix = lang === "es" ? "caso de estudio" : "case study";
  return { title: `${project.title[lang]}, ${suffix} | ${BRAND}`, description: project.summary[lang] };
}

export function pageMetadata(ref: PageRef): Metadata {
  const { lang, key, slug } = ref;
  const { title, description } = copyFor(ref);
  const url = absoluteUrl(path(lang, key, slug));
  const languages = Object.fromEntries(LANGS.map((code) => [code, absoluteUrl(path(code, key, slug))]));

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { ...languages, "x-default": absoluteUrl(path("es", key, slug)) },
      types: { "text/markdown": "/llms.txt" },
    },
    openGraph: {
      type: key === "project" ? "article" : "website",
      locale: OG_LOCALES[lang],
      alternateLocale: OG_LOCALES[lang === "es" ? "en" : "es"],
      url,
      siteName: BRAND,
      title,
      description,
    },
    twitter: { card: "summary_large_image", site: TWITTER_HANDLE, creator: TWITTER_HANDLE, title, description },
  };
}
