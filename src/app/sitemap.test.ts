import { describe, expect, test } from "bun:test";
import { PROJECTS } from "@/content/projects";
import { findDeadRepository, findUnconfirmedFigure } from "@/testing/guards";
import manifest from "./manifest";
import sitemap from "./sitemap";

describe("sitemap and manifest", () => {
  test("lists every page in both languages with alternates and a fixed date", () => {
    const entries = sitemap();
    expect(entries).toHaveLength((5 + PROJECTS.length) * 2);
    expect(new Set(entries.map((entry) => entry.url)).size).toBe(entries.length);
    for (const entry of entries) {
      expect(Object.keys(entry.alternates!.languages!)).toEqual(["es", "en"]);
      expect(entry.lastModified).toBeTruthy();
    }
    expect(sitemap()).toEqual(entries);
  });

  test("carries no unconfirmed figure or dead repository", () => {
    // Dates and the tokenmaxxing snapshot are data; only the URLs and the manifest are copy.
    const output = JSON.stringify([sitemap().map((entry) => entry.url), manifest()]);
    expect(findUnconfirmedFigure(output)).toBeNull();
    expect(findDeadRepository(output)).toBeNull();
  });

  test("points only at icons that exist", async () => {
    for (const icon of manifest().icons!) {
      expect(await Bun.file(`${import.meta.dir}/../../public${icon.src}`).exists()).toBe(true);
    }
  });
});
