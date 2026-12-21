import type { ServiceId } from "@/lib/site";
import type { Localized } from "./types";

export interface Service {
  id: Exclude<ServiceId, "otro">;
  title: Localized;
  promise: Localized;
  scope: Localized<string[]>;
  quoteLabel: Localized;
  relatedProject: string | null;
  tags: string[];
}

export const SERVICES_UPDATED_AT = "2026-12-21";

export const SERVICES: readonly Service[] = [
  {
    id: "web",
    title: { es: "Páginas web y landing pages", en: "Websites and landing pages" },
    promise: {
      es: "Sitios comerciales a medida, pensados para convertir visitas en conversaciones.",
      en: "Custom commercial sites built to turn visits into conversations.",
    },
    scope: {
      es: ["Diseño a medida", "SEO técnico", "Carga rápida", "Estructura pensada para vender"],
      en: ["Custom design", "Technical SEO", "Fast load", "Structure designed to sell"],
    },
    quoteLabel: { es: "Cotizar una web", en: "Get a quote for a website" },
    relatedProject: "ventas-en-usa",
    tags: ["Next.js", "Tailwind CSS", "SEO", "Vercel"],
  },
  {
    id: "webapp",
    title: { es: "Web apps y SaaS", en: "Web apps and SaaS" },
    promise: {
      es: "Plataformas completas, desde la arquitectura hasta el despliegue en producción.",
      en: "Full platforms, from architecture to production deploy.",
    },
    scope: {
      es: ["Autenticación", "Base de datos", "Paneles de control", "Lógica de negocio", "Despliegue en producción"],
      en: ["Authentication", "Database", "Dashboards", "Business logic", "Production deploy"],
    },
    quoteLabel: { es: "Cotizar un SaaS", en: "Get a quote for a SaaS" },
    relatedProject: "churupitos-finanzas",
    tags: ["Next.js", "Supabase", "TypeScript", "PostgreSQL"],
  },
  {
    id: "erp",
    title: { es: "ERPs y sistemas internos", en: "ERPs and internal systems" },
    promise: {
      es: "Sistemas de gestión a medida para la operación diaria de tu negocio.",
      en: "Custom management systems for your daily operation.",
    },
    scope: {
      es: ["Inventario", "Facturación", "Tickets", "Reportes", "Control de acceso por roles"],
      en: ["Inventory", "Invoicing", "Tickets", "Reports", "Role-based access control"],
    },
    quoteLabel: { es: "Cotizar un ERP", en: "Get a quote for an ERP" },
    relatedProject: "alquadre",
    tags: ["Full-stack", "RBAC", "PostgreSQL", "Workflows"],
  },
  {
    id: "ai",
    title: { es: "Agentes de IA y automatización", en: "AI agents and automation" },
    promise: {
      es: "Agentes de IA integrados en productos reales, con Claude API y Codex.",
      en: "AI agents inside real products, with Claude API and Codex.",
    },
    scope: {
      es: ["Agentes dentro de tu producto", "Automatización de flujos operativos", "Bots conversacionales", "Asistentes especializados"],
      en: ["Agents inside your product", "Operational workflow automation", "Conversational bots", "Specialized assistants"],
    },
    quoteLabel: { es: "Cotizar un agente de IA", en: "Get a quote for an AI agent" },
    relatedProject: "tropico-wallet",
    tags: ["Claude API", "Codex", "Next.js", "Automation"],
  },
  {
    id: "ads",
    title: { es: "Meta Ads y marketing de resultados", en: "Meta Ads and performance marketing" },
    promise: {
      es: "Gestión de campañas en Meta Ads con reportes de métricas reales.",
      en: "Meta Ads campaign management with real metrics reporting.",
    },
    scope: {
      es: ["Audiencias personalizadas", "Audiencias lookalike con Meta Pixel", "Optimización de CPA y ROAS", "Reportes de métricas"],
      en: ["Custom audiences", "Lookalike audiences via Meta Pixel", "CPA and ROAS optimization", "Metrics reporting"],
    },
    quoteLabel: { es: "Cotizar una campaña", en: "Get a quote for a campaign" },
    relatedProject: null,
    tags: ["Meta Ads", "Meta Pixel", "GA4", "ROAS"],
  },
];
