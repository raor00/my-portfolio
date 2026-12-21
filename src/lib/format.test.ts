import { describe, expect, test } from "bun:test";
import { capitalizeFirst, formatTokens, scopeSentence } from "./format";

describe("format", () => {
  test("joins scope items into one sentence", () => {
    expect(scopeSentence(["diseño a medida", "SEO técnico", "carga rápida"], "es")).toBe(
      "Diseño a medida, SEO técnico y carga rápida.",
    );
    expect(scopeSentence(["custom design", "technical SEO", "fast load"], "en")).toBe(
      "Custom design, technical SEO, and fast load.",
    );
  });

  test("capitalizes only the first letter", () => {
    expect(capitalizeFirst("optimización de CPA")).toBe("Optimización de CPA");
    expect(capitalizeFirst("")).toBe("");
  });

  test("shortens large token counts to one decimal", () => {
    expect(formatTokens(78_551_852_023, "es")).toBe("78,6 mil millones de");
    expect(formatTokens(78_551_852_023, "en")).toBe("78.6 billion");
    expect(formatTokens(2_000_000_000, "en")).toBe("2.0 billion");
  });

  test("leaves counts under a billion written out", () => {
    expect(formatTokens(950_000, "en")).toBe("950,000");
  });
});
