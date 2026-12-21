import type { Localized } from "./types";

export interface Recognition {
  id: string;
  title: Localized;
  detail: Localized;
  project: string | null;
  /** Listed on the home page. */
  home: boolean;
}

export const RECOGNITIONS: readonly Recognition[] = [
  {
    id: "dev3pack-global",
    title: { es: "Dev3pack Global Hackathon 2026", en: "Dev3pack Global Hackathon 2026" },
    detail: {
      es: "#1 Venezuela, Top 9 LATAM y #28 de 386 proyectos, con Tropico Wallet.",
      en: "#1 Venezuela, Top 9 LATAM and #28 of 386 projects, with Tropico Wallet.",
    },
    project: "tropico-wallet",
    home: true,
  },
  {
    id: "dev3pack-solana",
    title: { es: "Dev3Pack Solana, 2ª edición 2026", en: "Dev3Pack Solana, 2nd edition 2026" },
    detail: { es: "#2 con Fiapact.", en: "#2 with Fiapact." },
    project: "fiapact",
    home: true,
  },
  {
    id: "platanus-anthropic",
    title: { es: "Platanus · Anthropic Hackathon 2026", en: "Platanus · Anthropic Hackathon 2026" },
    detail: {
      es: "Con Llave, un marketplace de alquiler con agente de IA sobre Claude API.",
      en: "With Llave, a rental marketplace with an AI agent on Claude API.",
    },
    project: "llave",
    home: true,
  },
  {
    id: "copilot-dev-days",
    title: { es: "GitHub Copilot Dev Days", en: "GitHub Copilot Dev Days" },
    detail: {
      es: "Ganador del primer evento competitivo de prompt engineering de GitHub.",
      en: "Winner of GitHub's first competitive prompt engineering event.",
    },
    project: null,
    home: false,
  },
  {
    id: "thesis",
    title: { es: "Tesis universitaria defendida", en: "University thesis defended" },
    detail: {
      es: "COPS Platform, un sistema de tickets con RBAC de 5 niveles, en uso real como herramienta interna.",
      en: "COPS Platform, a ticketing system with 5-level RBAC, in real use as an internal tool.",
    },
    project: "cops-platform",
    home: false,
  },
];
