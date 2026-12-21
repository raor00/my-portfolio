import type { Localized } from "./types";

export interface Experience {
  id: "cops" | "freelance" | "meta-ads" | "iphone";
  role: Localized;
  company: Localized;
  period: Localized;
  summary: Localized;
  impacts: Localized<string[]>;
  technologies: string[];
}

export const EXPERIENCE: readonly Experience[] = [
  {
    id: "cops",
    role: { es: "Coordinador de Desarrollo Tecnológico", en: "Technology Development Coordinator" },
    company: { es: "COP'S Electronics, S.A.", en: "COP'S Electronics, S.A." },
    period: { es: "2025 a 2026", en: "2025 to 2026" },
    summary: {
      es: "Lideré el sistema de tickets interno que hoy opera la empresa y coordiné proyectos de seguridad electrónica para clientes bancarios, industriales y de gobierno.",
      en: "Led the internal ticketing system the company still runs today, and coordinated electronic security projects for banking, industrial and government clients.",
    },
    impacts: {
      es: [
        "Sistema de tickets en producción con RBAC de 5 niveles, defendido además como tesis universitaria.",
        "Reducción del 30% en el tiempo de seguimiento de incidencias, reportada por el equipo operativo.",
        "Coordinación de 10+ proyectos de seguridad electrónica: CCTV, control de acceso Hikvision y Milestone VMS.",
      ],
      en: [
        "Ticketing system in production with 5-level RBAC, also defended as a university thesis.",
        "30% reduction in incident tracking time, reported by the operations team.",
        "Coordinated 10+ electronic security projects: CCTV, Hikvision access control and Milestone VMS.",
      ],
    },
    technologies: ["Next.js", "Supabase", "TypeScript", "RBAC", "Hikvision", "Milestone VMS"],
  },
  {
    id: "freelance",
    role: { es: "Full Stack Developer freelance", en: "Freelance Full Stack Developer" },
    company: { es: "Estudios independientes", en: "Independent studio work" },
    period: { es: "2022 al presente", en: "2022 to present" },
    summary: {
      es: "Construyo plataformas a medida que ya operan en producción: ERPs, comercio, catálogos, cotizadores y agentes de IA.",
      en: "I build custom platforms that already run in production: ERPs, commerce, catalogs, quoting tools and AI agents.",
    },
    impacts: {
      es: [
        "Alquadre, un ERP white-label multi-tenant, en producción.",
        "ERPs privados en operación diaria: inventario, soporte, control financiero y facturación.",
        "#1 de Venezuela, Top 9 LATAM y #28 de 386 proyectos en el Dev3pack Global Hackathon 2026.",
        "Agentes de IA en producto real con Claude API y Codex, sobre Next.js y Supabase.",
      ],
      en: [
        "Alquadre, a white-label multi-tenant ERP, running in production.",
        "Private ERPs running daily: inventory, support, financial control and invoicing.",
        "#1 in Venezuela, Top 9 LATAM and #28 of 386 projects at the Dev3pack Global Hackathon 2026.",
        "AI agents in real products with Claude API and Codex, on Next.js and Supabase.",
      ],
    },
    technologies: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Claude API", "Solana", "Vercel"],
  },
  {
    id: "meta-ads",
    role: { es: "Trafficker de pauta paga en Meta Ads", en: "Paid Traffic Specialist, Meta Ads" },
    company: { es: "Cartera de clientes independientes", en: "Independent client portfolio" },
    period: { es: "2022 al presente", en: "2022 to present" },
    summary: {
      es: "Gestiono campañas de rendimiento en Meta Ads para clientes de tecnología, reparación de dispositivos y retail.",
      en: "I run Meta Ads performance campaigns for clients in tech, device repair and retail.",
    },
    impacts: {
      es: [
        "Auditorías de CPA, ROAS y CTR con audiencias personalizadas y lookalike mediante Meta Pixel.",
        "Medición con GA4 y pruebas A/B sobre el embudo completo.",
      ],
      en: [
        "CPA, ROAS and CTR audits with custom and lookalike audiences via Meta Pixel.",
        "GA4 measurement and A/B testing across the full funnel.",
      ],
    },
    technologies: ["Meta Ads", "Facebook Business", "Meta Pixel", "GA4", "A/B Testing"],
  },
  {
    id: "iphone",
    role: { es: "Técnico iPhone y especialista en pauta", en: "iPhone Technician and Paid Media Specialist" },
    company: { es: "Servicio técnico independiente", en: "Independent repair service" },
    period: { es: "2022 a 2024", en: "2022 to 2024" },
    summary: {
      es: "Reparación de iPhone a nivel de componentes y captación local de clientes con campañas de Meta Ads.",
      en: "Component-level iPhone repair plus local customer acquisition with Meta Ads campaigns.",
    },
    impacts: {
      es: [
        "Diagnóstico y reparación de pantalla, batería, puerto de carga y placa.",
        "Campañas de captación local diseñadas y gestionadas de punta a punta.",
      ],
      en: [
        "Screen, battery, charging port and logic board diagnostics and repair.",
        "Local acquisition campaigns designed and managed end to end.",
      ],
    },
    technologies: ["Meta Ads", "Facebook Business", "iPhone Repair"],
  },
];
