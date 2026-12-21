import type { Localized } from "./types";

export interface Faq {
  question: Localized;
  /** Plain text only: the visible answer and the FAQPage JSON-LD must match. */
  answer: Localized;
}

export const FAQS_UPDATED_AT = "2026-12-21";

export const FAQS: readonly Faq[] = [
  {
    question: { es: "¿Quién es Rafael Oviedo?", en: "Who is Rafael Oviedo?" },
    answer: {
      es: "Soy Rafael Oviedo, ingeniero en informática en Venezuela, full stack developer y AI agent engineer. Construyo plataformas a medida (ERPs, comercio y SaaS) y agentes de IA, y quedé #1 de Venezuela y #28 de 386 proyectos en el Dev3pack Global Hackathon 2026.",
      en: "I'm Rafael Oviedo, a software engineer in Venezuela, full stack developer and AI agent engineer. I build custom platforms (ERPs, commerce and SaaS) and AI agents, and I placed #1 in Venezuela and #28 of 386 projects at the Dev3pack Global Hackathon 2026.",
    },
  },
  {
    question: { es: "¿Qué tipo de proyectos construyes?", en: "What kind of projects do you build?" },
    answer: {
      es: "Páginas web y landing pages de conversión, SaaS y web apps, ERPs y sistemas internos, agentes de IA y campañas de Meta Ads. Código a medida, no plantillas.",
      en: "Conversion websites and landing pages, SaaS and web apps, ERPs and internal systems, AI agents and Meta Ads campaigns. Custom code, not templates.",
    },
  },
  {
    question: { es: "¿Qué stack usas?", en: "What stack do you use?" },
    answer: {
      es: "Next.js, TypeScript, React, Tailwind CSS, Node.js, NestJS, Supabase y PostgreSQL, desplegado en Vercel. En IA trabajo con Claude API y Codex, y en blockchain con Solana.",
      en: "Next.js, TypeScript, React, Tailwind CSS, Node.js, NestJS, Supabase and PostgreSQL, deployed on Vercel. For AI I work with Claude API and Codex, and for blockchain with Solana.",
    },
  },
  {
    question: { es: "¿Trabajas con clientes fuera de Venezuela?", en: "Do you work with clients outside Venezuela?" },
    answer: {
      es: "Sí. Trabajo remoto en español e inglés. La mayoría de los sistemas que construyo se despliegan en Vercel y quedan listos para operar desde cualquier país.",
      en: "Yes. I work remotely in Spanish and English. Most systems I ship go live on Vercel and can be operated from any country.",
    },
  },
  {
    question: { es: "¿Haces software a medida o solo sitios?", en: "Do you build custom software or just websites?" },
    answer: {
      es: "Las dos cosas. He construido ERPs de inventario, plataformas de tickets, wallets en Solana, marketplaces con agentes de IA y e-commerce.",
      en: "Both. I have built inventory ERPs, ticketing platforms, Solana wallets, AI agent marketplaces and e-commerce.",
    },
  },
  {
    question: { es: "¿Cómo empezamos si tengo una idea?", en: "How do we start if I have an idea?" },
    answer: {
      es: "Escríbeme a devraor00@gmail.com o usa el formulario de contacto. Cuéntame qué necesitas (web, SaaS, ERP, IA o ads). Respondo en menos de 24 horas con alcance y próximos pasos.",
      en: "Email devraor00@gmail.com or use the contact form. Tell me what you need (web, SaaS, ERP, AI or ads). I reply in under 24 hours with scope and next steps.",
    },
  },
  {
    question: { es: "¿Estás disponible para proyectos nuevos?", en: "Are you available for new projects?" },
    answer: {
      es: "Sí. Tomo proyectos freelance y colaboraciones remotas en español e inglés, con dedicación parcial o por proyecto.",
      en: "Yes. I take freelance projects and remote collaborations in Spanish and English, part-time or per project.",
    },
  },
];
