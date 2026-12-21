import { describe, expect, test } from "bun:test";
import { PROJECTS } from "@/content/projects";
import { alternatePath, path } from "./routes";

describe("routes", () => {
  test("keeps the Spanish URLs and mirrors them under /en", () => {
    expect(path("es", "home")).toBe("/");
    expect(path("es", "project", "fiapact")).toBe("/proyectos/fiapact");
    expect(path("en", "project", "fiapact")).toBe("/en/projects/fiapact");
    expect(path("en", "about")).toBe("/en/about");
  });

  test("maps every page to its twin and back", () => {
    const paths = [
      "/", "/proyectos", "/sobre-mi", "/contacto", "/tokenmaxxing",
      ...PROJECTS.map((project) => path("es", "project", project.slug)),
    ];
    for (const spanish of paths) {
      const english = alternatePath(spanish);
      expect(english.startsWith("/en")).toBe(true);
      expect(alternatePath(english)).toBe(spanish);
    }
  });

  test("handles trailing slashes and unknown paths", () => {
    expect(alternatePath("/sobre-mi/")).toBe("/en/about");
    expect(alternatePath("/nope")).toBe("/en");
    expect(alternatePath("/en/nope")).toBe("/");
    expect(alternatePath("/enlaces")).toBe("/en");
  });
});
