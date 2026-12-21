import type { Localized } from "./types";

export const STACK: readonly { id: string; label: Localized; items: string[] }[] = [
  {
    id: "frontend",
    label: { es: "Frontend", en: "Frontend" },
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Framer Motion"],
  },
  {
    id: "backend",
    label: { es: "Backend", en: "Backend" },
    items: ["Node.js", "NestJS", "REST APIs", "Python", "Supabase Functions"],
  },
  { id: "database", label: { es: "Bases de datos", en: "Databases" }, items: ["Supabase", "PostgreSQL", "Prisma", "Convex"] },
  {
    id: "blockchain",
    label: { es: "Blockchain", en: "Blockchain" },
    items: ["Solana", "Anchor 0.30", "Jupiter v6", "Privy MPC"],
  },
  {
    id: "ai",
    label: { es: "IA y automatización", en: "AI and automation" },
    items: ["Claude API", "AI Agent Dev", "Codex", "OpenCode", "Prompt Engineering"],
  },
  { id: "marketing", label: { es: "Marketing", en: "Marketing" }, items: ["Meta Ads", "Google Ads", "Meta Pixel", "GA4"] },
  { id: "tools", label: { es: "Herramientas", en: "Tools" }, items: ["Git / GitHub", "Vercel", "Linux / SSH"] },
];
