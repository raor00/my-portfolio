import { describe, expect, test } from "bun:test";
import { getUi } from "@/i18n/ui";
import { contactPrefill, validateContact } from "./contact";

const copy = getUi("es").contact;
const options = {
  projects: { alquadre: "Alquadre" },
  services: { erp: "ERPs y sistemas internos" },
  projectTemplate: copy.projectPrefill,
  serviceTemplate: copy.servicePrefill,
};

describe("validateContact", () => {
  test("reports missing and short values in field order", () => {
    expect(Object.keys(validateContact({ nombre: "", email: "", mensaje: "" }, copy.errors))).toEqual([
      "nombre",
      "email",
      "mensaje",
    ]);
    expect(validateContact({ nombre: "A", email: "a@b", mensaje: "corto" }, copy.errors)).toEqual({
      nombre: copy.errors.nameMin,
      email: copy.errors.emailInvalid,
      mensaje: copy.errors.messageMin,
    });
  });

  test("accepts what the API accepts", () => {
    expect(validateContact({ nombre: " Ana ", email: "ana@example.com", mensaje: "Necesito un ERP" }, copy.errors)).toEqual(
      {},
    );
  });
});

describe("contactPrefill", () => {
  test("prefers the project message and selects the service", () => {
    expect(contactPrefill("?proyecto=alquadre&servicio=erp", options)).toEqual({
      servicio: "erp",
      mensaje: copy.projectPrefill.replace("{name}", "Alquadre"),
    });
    expect(contactPrefill("?servicio=erp", options).mensaje).toContain("ERPs y sistemas internos");
  });

  test("ignores unknown values instead of echoing the URL", () => {
    for (const search of ["", "?proyecto=buy-now&servicio=nope", "?proyecto=__proto__", "?proyecto=constructor"]) {
      expect(contactPrefill(search, options)).toEqual({});
    }
    expect(contactPrefill("?servicio=otro", options)).toEqual({ servicio: "otro" });
  });
});
