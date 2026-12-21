import { CONTACT_EMAIL } from "@/lib/site";
import type { Lang, Localized } from "./types";

export const PROFILE = {
  name: "Rafael Oviedo",
  alternateNames: ["roviedo.dev", "raor00"],
  brand: "roviedo.dev",
  jobTitle: {
    es: "Full Stack Developer y AI Agent Engineer",
    en: "Full Stack Developer and AI Agent Engineer",
  } satisfies Localized,
  positioning: {
    es: "Rafael Oviedo, ingeniero en informática (Universidad Alejandro de Humboldt) en Venezuela, desarrolla software a medida, SaaS, ERPs, agentes de IA y gestiona pauta paga en Meta Ads.",
    en: "Rafael Oviedo is a software engineer (Universidad Alejandro de Humboldt) in Venezuela who builds custom software, SaaS, ERPs and AI agents, and runs paid campaigns on Meta Ads.",
  } satisfies Localized,
  bio: {
    es: "Soy Rafael Oviedo, ingeniero en informática. Desarrollo sistemas full-stack con Next.js, Supabase y TypeScript, construyo agentes de IA con Claude y Codex e integro blockchain en Solana. También gestiono campañas en Meta Ads. Quedé #1 de Venezuela y #28 de 386 proyectos en el Dev3pack Global Hackathon 2026.",
    en: "I'm Rafael Oviedo, a software engineer. I build full-stack systems with Next.js, Supabase and TypeScript, develop AI agents with Claude and Codex, and integrate blockchain on Solana. I also run Meta Ads campaigns. I placed #1 in Venezuela and #28 of 386 projects at the Dev3pack Global Hackathon 2026.",
  } satisfies Localized,
  shortBio: {
    es: "Trabajo en full stack con Next.js, Supabase y TypeScript, con agentes de IA sobre Claude y Codex, y con Solana.",
    en: "I work full stack with Next.js, Supabase and TypeScript, with AI agents on Claude and Codex, and with Solana.",
  } satisfies Localized,
  location: { country: "Venezuela", countryCode: "VE" },
  email: CONTACT_EMAIL,
  languages: ["es", "en"] satisfies Lang[],
  profiles: [
    { id: "github", label: "GitHub", handle: "raor00", url: "https://github.com/raor00" },
    { id: "linkedin", label: "LinkedIn", handle: "Rafael Oviedo", url: "https://www.linkedin.com/in/rafael-oviedo-ba876420a/" },
    { id: "x", label: "X", handle: "@raor_00", url: "https://x.com/raor_00" },
  ],
  knowsAbout: [
    "Next.js",
    "TypeScript",
    "React",
    "Node.js",
    "NestJS",
    "Supabase",
    "PostgreSQL",
    "SaaS",
    "ERP",
    "ticketing systems",
    "AI agents",
    "Claude API",
    "Solana",
    "Meta Ads",
    "technical SEO",
  ],
  updatedAt: "2026-12-21",
} as const;
