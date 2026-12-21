import type { Lang, Localized } from "./types";

/** Figures that stay unpublished until the owner confirms them. */
export interface Claim {
  id: string;
  text: Localized;
  confirmed: boolean;
  /** Regex source matching the figure in any spelling; banned from all output while unconfirmed. */
  figure: string;
  source: string;
  /** Entities whose copy gains the sentence once the claim is confirmed. */
  owners: readonly ClaimOwner[];
}

export type ClaimOwner = `project:${string}` | `service:${string}` | `experience:${string}`;

export const CLAIMS: readonly Claim[] = [
  {
    id: "alquadre-volume",
    text: {
      es: "Alquadre procesa más de USD 800,000 al mes en producción.",
      en: "Alquadre processes over USD 800,000 per month in production.",
    },
    confirmed: false,
    source: "Previous site copy (project, experience and achievement entries); owner figure, unverified.",
    owners: ["project:alquadre", "experience:freelance"],
    figure: String.raw`800[,.]000|(?<!\d)800\s?k(?![a-z])`,
  },
  {
    id: "ads-budget",
    text: {
      es: "Presupuestos gestionados de hasta USD 3,000 al mes por cliente.",
      en: "Managed budgets of up to USD 3,000 per month per client.",
    },
    confirmed: false,
    source: "Previous site copy (service and experience entries); owner figure, unverified.",
    owners: ["service:ads", "experience:meta-ads"],
    figure: String.raw`(?<!\d)3[,.]000(?!\d)|(?<!\d)3\s?k(?![a-z])`,
  },
];

/** The only way consumers read claims: unconfirmed ones never leave this file. */
export function confirmedClaimTexts(
  owner: ClaimOwner,
  lang: Lang,
  claims: readonly Claim[] = CLAIMS,
): string[] {
  return claims.filter((claim) => claim.confirmed && claim.owners.includes(owner)).map((claim) => claim.text[lang]);
}
