import { describe, expect, test } from "bun:test";
import { CLAIMS } from "@/content/claims";
import { EXPERIENCE } from "@/content/experience";
import { FAQS } from "@/content/faqs";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { RECOGNITIONS } from "@/content/recognitions";
import { SERVICES } from "@/content/services";
import { findDeadRepository, findUnconfirmedFigure, findVoseo } from "@/testing/guards";
import { renderLlmsFullTxt, renderLlmsTxt } from "./llms";
import { path } from "./routes";
import { absoluteUrl } from "./site";

const short = renderLlmsTxt();
const full = renderLlmsFullTxt();

describe("llms.txt", () => {
  test("follows the llmstxt.org shape within 400 to 600 words", () => {
    const lines = short.split("\n");
    expect(lines[0].startsWith("# ")).toBe(true);
    expect(lines[2].startsWith("> ")).toBe(true);
    expect(short).toContain("\n## ");
    const words = short.trim().split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(400);
    expect(words).toBeLessThanOrEqual(600);
  });

  // FAQs live only in the full file.
  test("lists the bio, every service, project, experience period, recognition and profile", () => {
    expect(short).toContain(PROFILE.shortBio.es);
    for (const entry of EXPERIENCE) expect(short).toContain(`- ${entry.period.es}: ${entry.role.es}`);
    for (const project of PROJECTS.filter((item) => item.featured)) {
      const line = short.split("\n").find((text) => text.startsWith(`- [${project.title.es}](`))!;
      expect(line, project.slug).toContain(`Stack: ${project.stack.join(", ")}.`);
      if (project.liveUrl) expect(line, project.slug).toContain(`(${project.liveUrl})`);
    }
    for (const service of SERVICES) expect(short).toContain(service.title.es);
    for (const project of PROJECTS) expect(short).toContain(`(${absoluteUrl(path("es", "project", project.slug))})`);
    for (const item of RECOGNITIONS) expect(short).toContain(item.title.es);
    for (const profile of PROFILE.profiles) expect(short).toContain(profile.url);
  });
});

describe("llms-full.txt", () => {
  test("has every service, project, FAQ, experience period and profile in English", () => {
    for (const service of SERVICES) expect(full).toContain(service.title.en);
    for (const project of PROJECTS) expect(full).toContain(project.description.en);
    for (const faq of FAQS) expect(full).toContain(`${faq.question.en}\n\n${faq.answer.en}`);
    for (const entry of EXPERIENCE) expect(full).toContain(`${entry.company.en}, ${entry.period.en}.`);
    for (const profile of PROFILE.profiles) expect(full).toContain(profile.url);
  });
});

describe("llms output", () => {
  test("has no unconfirmed figure or claim, dead repository, or voseo", () => {
    for (const output of [short, full]) {
      expect(findUnconfirmedFigure(output)).toBeNull();
      expect(findDeadRepository(output)).toBeNull();
      expect(findVoseo(output)).toBeNull();
      for (const claim of CLAIMS.filter((item) => !item.confirmed)) {
        expect(output).not.toContain(claim.text.es);
        expect(output).not.toContain(claim.text.en);
      }
    }
  });

  test("includes a claim once it is confirmed", () => {
    const confirmed = CLAIMS.map((claim) => ({ ...claim, confirmed: true }));
    for (const claim of confirmed) {
      expect(renderLlmsTxt(confirmed)).toContain(claim.text.es);
      expect(renderLlmsFullTxt(confirmed)).toContain(claim.text.en);
    }
    expect(renderLlmsTxt(confirmed).trim().split(/\s+/).length).toBeLessThanOrEqual(600);
  });

  test("is served by routes, not by static files", async () => {
    for (const file of ["llms.txt", "llms-full.txt"]) {
      expect(await Bun.file(`${import.meta.dir}/../../public/${file}`).exists()).toBe(false);
    }
  });
});
