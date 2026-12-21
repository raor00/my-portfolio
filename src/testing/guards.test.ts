import { describe, expect, test } from "bun:test";
import { CLAIMS } from "@/content/claims";
import { findDeadRepository, findUnconfirmedFigure, findVoseo } from "./guards";

// Positive controls: a guard that cannot fail proves nothing.
describe("guards", () => {
  test("catches voseo, including accented endings", () => {
    for (const text of ["Tocá una serie", "Pasá el cursor", "Elegí lo que necesitás", "¿Vos sos?"]) {
      expect(findVoseo(text)).not.toBeNull();
    }
    for (const text of ["Toca una serie", "Pasa el cursor", "Elige lo que necesitas", "Escríbeme", "avoso"]) {
      expect(findVoseo(text)).toBeNull();
    }
  });

  test("catches the unconfirmed figures and releases confirmed ones", () => {
    const unconfirmed = CLAIMS.map((claim) => ({ ...claim, confirmed: false }));
    const confirmed = CLAIMS.map((claim) => ({ ...claim, confirmed: true }));
    for (const text of ["USD 800,000", "USD 800.000", "800k al mes", "$3,000/mes", "USD 3.000", "3k+"]) {
      expect(findUnconfirmedFigure(text, unconfirmed)).not.toBeNull();
      expect(findUnconfirmedFigure(text, confirmed)).toBeNull();
    }
    for (const text of ["23 instrucciones y 29 eventos", "13,000", "#28 de 386"]) {
      expect(findUnconfirmedFigure(text, unconfirmed)).toBeNull();
    }
  });

  test("catches the dead repositories and nothing with a similar name", () => {
    for (const repo of ["raor00/Tropico", "raor00/v0-ip-hone-store-erp", "raor00/alcuadre", "raor00/Heavenly", "churupitos/frontend-churupitos"]) {
      expect(findDeadRepository(`https://github.com/${repo}`)).not.toBeNull();
    }
    for (const text of ["https://tropico.vercel.app", "heavenly-store", "alquadre", "https://github.com/raor00/fiapact"]) {
      expect(findDeadRepository(text)).toBeNull();
    }
  });
});
