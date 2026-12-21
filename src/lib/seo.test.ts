import { describe, expect, test } from "bun:test";
import { CLAIMS, type Claim } from "@/content/claims";
import { EXPERIENCE } from "@/content/experience";
import { FAQS } from "@/content/faqs";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { SERVICES } from "@/content/services";
import { LANGS } from "@/content/types";
import { findDeadRepository, findUnconfirmedFigure, findVoseo } from "@/testing/guards";
import { aboutGraph, homeGraph, projectGraph, projectsGraph, serializeJsonLd, siteGraph } from "./jsonld";
import { pageMetadata } from "./metadata";
import { STATIC_ROUTE_KEYS } from "./routes";

const allGraphs = (claims: readonly Claim[] = CLAIMS) =>
  LANGS.flatMap((lang) => [
    siteGraph(lang),
    homeGraph(lang, claims),
    projectsGraph(lang),
    aboutGraph(lang),
    ...PROJECTS.map((project) => projectGraph(lang, project.slug, claims)),
  ]);

const allMetadata = () =>
  LANGS.flatMap((lang) => [
    ...STATIC_ROUTE_KEYS.map((key) => pageMetadata({ lang, key })),
    ...PROJECTS.map((project) => pageMetadata({ lang, key: "project", slug: project.slug })),
  ]);

describe("JSON-LD", () => {
  test("covers services, projects, profiles, FAQs and the person in both languages", () => {
    for (const lang of LANGS) {
      const home = JSON.stringify(homeGraph(lang));
      for (const service of SERVICES) expect(home).toContain(JSON.stringify(service.title[lang]));
      for (const faq of FAQS) {
        expect(home).toContain(JSON.stringify(faq.question[lang]));
        expect(home).toContain(JSON.stringify(faq.answer[lang]));
      }
      const list = JSON.stringify(projectsGraph(lang));
      for (const project of PROJECTS) expect(list).toContain(JSON.stringify(project.title[lang]));
      const site = JSON.stringify(siteGraph(lang));
      for (const profile of PROFILE.profiles) expect(site).toContain(profile.url);
      expect(site).not.toContain("alumniOf");
    }
  });

  test("uses SoftwareApplication for apps and CreativeWork for websites", () => {
    expect(projectGraph("es", "alquadre")["@graph"][0]["@type"]).toBe("SoftwareApplication");
    expect(projectGraph("es", "ventas-en-usa")["@graph"][0]["@type"]).toBe("CreativeWork");
  });

  test("keeps screenshots with a client brand out of structured data", () => {
    for (const lang of LANGS) expect(JSON.stringify(projectGraph(lang, "alquadre"))).not.toContain("invictus");
    expect(JSON.stringify(projectGraph("es", "fiapact"))).toContain("/projects/fiapact/");
  });

  test("escapes markup", () => {
    expect(serializeJsonLd({ a: "</script>" })).not.toContain("<");
  });
});

describe("metadata", () => {
  test("has unique titles, short descriptions and full alternates", () => {
    for (const lang of LANGS) {
      const pages = [
        ...STATIC_ROUTE_KEYS.map((key) => pageMetadata({ lang, key })),
        ...PROJECTS.map((project) => pageMetadata({ lang, key: "project", slug: project.slug })),
      ];
      expect(new Set(pages.map((page) => JSON.stringify(page.title))).size).toBe(pages.length);
      expect(new Set(pages.map((page) => page.description)).size).toBe(pages.length);
      for (const page of pages) {
        expect(page.description!.length, page.description!).toBeLessThanOrEqual(160);
        expect(Object.keys(page.alternates!.languages!)).toEqual(["es", "en", "x-default"]);
        expect(page.alternates!.types).toEqual({ "text/markdown": "/llms.txt" });
      }
    }
  });
});

describe("published SEO output", () => {
  test("has no unconfirmed figure, dead repository or voseo", () => {
    const output = JSON.stringify([allGraphs(), allMetadata()]);
    expect(findUnconfirmedFigure(output)).toBeNull();
    expect(findDeadRepository(output)).toBeNull();
    expect(findVoseo(output)).toBeNull();
  });

  test("includes a claim once it is confirmed", () => {
    const confirmed = CLAIMS.map((claim) => ({ ...claim, confirmed: true }));
    const output = JSON.stringify(allGraphs(confirmed));
    for (const claim of confirmed) expect(output).toContain(claim.text.es);
    expect(EXPERIENCE.length).toBeGreaterThan(0);
  });
});
