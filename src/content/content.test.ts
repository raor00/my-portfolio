import { describe, expect, test } from "bun:test";
import { TOKENMAXXING_UI } from "@/i18n/tokenmaxxing";
import { UI } from "@/i18n/ui";
import { findDeadRepository, findUnconfirmedFigure, findVoseo } from "@/testing/guards";
import { CLAIMS, confirmedClaimTexts } from "./claims";
import { EXPERIENCE } from "./experience";
import { FAQS } from "./faqs";
import { PROCESS_STEPS } from "./process";
import { PROFILE } from "./profile";
import { HOME_CASE_STUDY_SLUGS, PROJECTS, STATUS_LABELS, getProject } from "./projects";
import { RECOGNITIONS } from "./recognitions";
import { SERVICES } from "./services";
import { STACK } from "./stack";

const content = { EXPERIENCE, FAQS, PROCESS_STEPS, PROFILE, PROJECTS, STATUS_LABELS, RECOGNITIONS, SERVICES, STACK };

/** Every `{ es, en }` pair must be complete, with the same shape on both sides. */
function assertParity(es: unknown, en: unknown, path: string): void {
  if (typeof es === "string") {
    expect(typeof en, path).toBe("string");
    expect(es.trim(), path).not.toBe("");
    expect((en as string).trim(), path).not.toBe("");
    return;
  }
  expect(Object.keys(en as object), path).toEqual(Object.keys(es as object));
  for (const [key, value] of Object.entries(es as object)) {
    assertParity(value, (en as Record<string, unknown>)[key], `${path}.${key}`);
  }
}

function walk(value: unknown, path: string): void {
  if (value === null || typeof value !== "object") return;
  if ("es" in value || "en" in value) {
    const { es, en } = value as { es?: unknown; en?: unknown };
    expect(es, path).toBeDefined();
    expect(en, path).toBeDefined();
    assertParity(es, en, path);
    return;
  }
  for (const [key, child] of Object.entries(value)) walk(child, `${path}.${key}`);
}

describe("content", () => {
  test("has complete ES and EN keys", () => {
    walk(content, "content");
    walk(CLAIMS, "claims");
    assertParity(UI.es, UI.en, "ui");
    assertParity(TOKENMAXXING_UI.es, TOKENMAXXING_UI.en, "tokenmaxxing");
  });

  test("uses tuteo, never voseo", () => {
    expect(findVoseo(JSON.stringify([content, CLAIMS, UI, TOKENMAXXING_UI]))).toBeNull();
  });

  test("carries no unconfirmed figure outside claims.ts and no dead repository", () => {
    const serialized = JSON.stringify([content, UI, TOKENMAXXING_UI]);
    expect(findUnconfirmedFigure(serialized)).toBeNull();
    expect(findDeadRepository(serialized)).toBeNull();
  });

  test("keeps the positioning sentences verbatim", () => {
    expect(PROFILE.positioning.es).toBe(
      "Rafael Oviedo, ingeniero en informática (Universidad Alejandro de Humboldt) en Venezuela, desarrolla software a medida, SaaS, ERPs, agentes de IA y gestiona pauta paga en Meta Ads.",
    );
    expect(PROFILE.positioning.en).toBe(
      "Rafael Oviedo is a software engineer (Universidad Alejandro de Humboldt) in Venezuela who builds custom software, SaaS, ERPs and AI agents, and runs paid campaigns on Meta Ads.",
    );
  });

  test("references only projects that exist", () => {
    const references = [
      ...HOME_CASE_STUDY_SLUGS,
      ...SERVICES.flatMap((service) => (service.relatedProject ? [service.relatedProject] : [])),
      ...RECOGNITIONS.flatMap((item) => (item.project ? [item.project] : [])),
    ];
    for (const slug of references) expect(getProject(slug), slug).toBeDefined();
    expect(new Set(PROJECTS.map((project) => project.slug)).size).toBe(PROJECTS.length);
    expect(FAQS).toHaveLength(7);
  });

  test("keeps meta summaries within 160 characters and dates in ISO form", () => {
    for (const project of PROJECTS) {
      expect(project.summary.es.length, project.slug).toBeLessThanOrEqual(160);
      expect(project.summary.en.length, project.slug).toBeLessThanOrEqual(160);
      expect(project.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  test("references shots that exist and never the two left unused", async () => {
    for (const shot of PROJECTS.flatMap((project) => project.shots)) {
      expect(shot.src).not.toMatch(/invictus-erp\/0[12]\.webp/);
      expect(await Bun.file(`${import.meta.dir}/../../public${shot.src}`).exists(), shot.src).toBe(true);
    }
  });

  test("publishes a claim only once confirmed", () => {
    for (const claim of CLAIMS) {
      for (const owner of claim.owners) {
        expect(confirmedClaimTexts(owner, "es", [{ ...claim, confirmed: false }])).toEqual([]);
        expect(confirmedClaimTexts(owner, "es", [{ ...claim, confirmed: true }])).toEqual([claim.text.es]);
      }
    }
  });
});
