/**
 * Reads the prerendered pages in `.next/server/app` and checks what crawlers receive.
 * Run `pnpm build` first, then `pnpm check:html [app-directory]`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { FAQS } from "@/content/faqs";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { SERVICES } from "@/content/services";
import { LANGS, type Lang } from "@/content/types";
import { TOKENMAXXING_UI } from "@/i18n/tokenmaxxing";
import { getUi } from "@/i18n/ui";
import { STATIC_ROUTE_KEYS, path, type RouteKey } from "@/lib/routes";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { findDeadRepository, findUnconfirmedFigure, findVoseo } from "./guards";

export interface PageSpec {
  lang: Lang;
  key: RouteKey;
  slug?: string;
  path: string;
  /** Strings from the content source that must be visible inside <main>. */
  mainText: string[];
}

export interface Page {
  lang: string;
  title: string;
  description: string;
  canonical: string;
  alternates: Record<string, string>;
  llmsLink: boolean;
  ogImage: string;
  h1Count: number;
  mainText: string;
  /** Visible text, metadata and JSON-LD without the subtrees marked `data-live`. */
  stableText: string;
  links: string[];
  jsonLd: unknown[];
  jsonLdErrors: number;
  faqs: { question: string; answer: string }[];
  markup: string;
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const INLINE = new Set(["a", "abbr", "b", "code", "em", "i", "small", "span", "strong", "sup", "sub", "time"]);
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export const decodeEntities = (text: string): string =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code[0] !== "#") return NAMED[code] ?? entity;
    const point = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return String.fromCodePoint(point);
  });

const squash = (text: string): string => text.replace(/\s+/g, " ").trim();

function attributes(source: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const match of source.matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    result[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return result;
}

export function parsePage(html: string): Page {
  const jsonLd: unknown[] = [];
  let jsonLdErrors = 0;
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      jsonLd.push(JSON.parse(match[1]));
    } catch {
      jsonLdErrors += 1;
    }
  }
  // React separates adjacent text nodes with comments; scripts carry the framework payload.
  const markup = html.replace(/<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/g, "");

  const page: Page = {
    lang: "",
    title: "",
    description: "",
    canonical: "",
    alternates: {},
    llmsLink: false,
    ogImage: "",
    h1Count: 0,
    mainText: "",
    stableText: "",
    links: [],
    jsonLd,
    jsonLdErrors,
    faqs: [],
    markup,
  };

  const stack: { tag: string; live: boolean }[] = [];
  const stable: string[] = [];
  let main = "";
  let faq: { question: string; answer: string } | null = null;
  let token: RegExpExecArray | null;
  const tags = /<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+)/g;

  const inside = (tag: string) => stack.some((entry) => entry.tag === tag);
  const append = (text: string) => {
    if (inside("title") && !inside("svg")) page.title += text;
    if (inside("head")) return;
    if (inside("main")) main += text;
    if (!stack.some((entry) => entry.live)) stable.push(text);
    if (faq) faq[inside("summary") ? "question" : "answer"] += text;
  };

  while ((token = tags.exec(markup))) {
    const [, closing, name, source, text] = token;
    if (text !== undefined) {
      append(decodeEntities(text));
      continue;
    }
    const tag = name.toLowerCase();
    if (!INLINE.has(tag)) append(" ");

    if (closing) {
      const open = stack.map((entry) => entry.tag).lastIndexOf(tag);
      if (open >= 0) stack.length = open;
      if (tag === "details" && faq) {
        page.faqs.push({ question: squash(faq.question), answer: squash(faq.answer) });
        faq = null;
      }
      continue;
    }

    const attrs = attributes(source);
    const live = stack.some((entry) => entry.live) || "data-live" in attrs;
    if (tag === "html") page.lang = attrs.lang ?? "";
    if (tag === "h1") page.h1Count += 1;
    if (tag === "details" && attrs.name === "faq") faq = { question: "", answer: "" };
    if (tag === "a" && attrs.href) page.links.push(attrs.href);
    if (tag === "img" && attrs.src) page.links.push(attrs.src);
    if (tag === "link" && attrs.href) {
      if (attrs.rel === "canonical") page.canonical = attrs.href;
      else if (attrs.rel === "alternate" && attrs.hreflang) page.alternates[attrs.hreflang] = attrs.href;
      else page.links.push(attrs.href);
      if (attrs.rel === "alternate" && attrs.type === "text/markdown") page.llmsLink = attrs.href.endsWith("/llms.txt");
    }
    if (tag === "meta") {
      if (attrs.name === "description") page.description = attrs.content ?? "";
      if (attrs.property === "og:image") page.ogImage = attrs.content ?? "";
      // URLs carry build hashes that can spell a banned figure by chance.
      if (attrs.content && !/^https?:/.test(attrs.content)) stable.push(` ${attrs.content} `);
    }
    if (!live) {
      for (const key of ["alt", "aria-label", "placeholder", "title"]) if (attrs[key]) stable.push(` ${attrs[key]} `);
    }
    if (!VOID.has(tag) && !source.trimEnd().endsWith("/")) stack.push({ tag, live });
  }

  page.title = squash(page.title);
  page.mainText = squash(main);
  page.stableText = squash(`${page.title} ${stable.join("")} ${JSON.stringify(jsonLd)}`);
  return page;
}

type Node = Record<string, unknown>;

function collectNodes(value: unknown, nodes: Node[] = []): Node[] {
  if (Array.isArray(value)) for (const item of value) collectNodes(item, nodes);
  else if (value && typeof value === "object") {
    nodes.push(value as Node);
    for (const item of Object.values(value)) collectNodes(item, nodes);
  }
  return nodes;
}

function conflictingIds(nodes: readonly Node[]): string[] {
  const seen = new Map<string, Node>();
  const conflicts: string[] = [];
  for (const node of nodes) {
    const id = node["@id"];
    if (typeof id !== "string") continue;
    const known = seen.get(id) ?? {};
    if (Object.keys(node).some((key) => key in known && JSON.stringify(known[key]) !== JSON.stringify(node[key]))) {
      conflicts.push(id);
    }
    seen.set(id, { ...known, ...node });
  }
  return conflicts;
}

/** Checks that need only one page. */
export function checkPage(spec: PageSpec, page: Page): string[] {
  const errors: string[] = [];
  const fail = (message: string) => errors.push(`${spec.path}: ${message}`);
  const url = (lang: Lang) => absoluteUrl(path(lang, spec.key, spec.slug));

  if (page.lang !== spec.lang) fail(`<html lang> is "${page.lang}", expected "${spec.lang}"`);
  if (!page.title) fail("missing <title>");
  if (!page.description) fail("missing meta description");
  if (page.canonical !== url(spec.lang)) fail(`canonical is "${page.canonical}", expected "${url(spec.lang)}"`);
  const expected = { es: url("es"), en: url("en"), "x-default": url("es") };
  for (const [hreflang, href] of Object.entries(expected)) {
    if (page.alternates[hreflang] !== href) fail(`hreflang ${hreflang} is "${page.alternates[hreflang] ?? ""}", expected "${href}"`);
  }
  if (!page.llmsLink) fail("no link to /llms.txt in the head");
  if (!page.ogImage) fail("missing og:image");
  if (page.h1Count !== 1) fail(`${page.h1Count} H1 elements, expected 1`);
  for (const text of spec.mainText) {
    if (!page.mainText.includes(squash(text))) fail(`main text missing: "${text.slice(0, 70)}"`);
  }
  if (/opacity:\s*0(?![.\d])/i.test(page.markup)) fail("markup hides content with opacity:0");

  if (page.jsonLdErrors) fail(`${page.jsonLdErrors} JSON-LD blocks do not parse`);
  if (!page.jsonLd.length) fail("no JSON-LD");
  const nodes = collectNodes(page.jsonLd);
  for (const id of conflictingIds(nodes)) fail(`JSON-LD @id ${id} is defined twice with different content`);

  const questions = nodes.filter((node) => node["@type"] === "Question");
  if (spec.key === "home" && !questions.length) fail("home has no FAQPage JSON-LD");
  if (questions.length) {
    const structured = questions.map((node) => ({
      question: squash(String(node.name)),
      answer: squash(String((node.acceptedAnswer as Node | undefined)?.text)),
    }));
    if (JSON.stringify(structured) !== JSON.stringify(page.faqs)) fail("FAQ JSON-LD differs from the visible FAQ");
  }

  const published = `${page.stableText} ${page.links.join(" ")}`;
  const figure = findUnconfirmedFigure(page.stableText);
  if (figure) fail(`unconfirmed figure "${figure}"`);
  const repository = findDeadRepository(published);
  if (repository) fail(`dead repository ${repository}`);
  const voseo = findVoseo(page.stableText);
  if (voseo) fail(`voseo "${voseo}"`);
  return errors;
}

function expectedPages(): PageSpec[] {
  return LANGS.flatMap((lang) => {
    const ui = getUi(lang);
    const main: Record<Exclude<RouteKey, "project">, string[]> = {
      home: [
        ui.home.heroTitle,
        ui.home.heroLead,
        ...SERVICES.map((service) => service.title[lang]),
        ...FAQS.flatMap((faq) => [faq.question[lang], faq.answer[lang]]),
      ],
      projects: [ui.projects.title, ui.projects.intro, ...PROJECTS.map((project) => project.title[lang])],
      about: [ui.about.title, PROFILE.bio[lang]],
      contact: [ui.contact.title, ui.contact.intro],
      tokenmaxxing: [TOKENMAXXING_UI[lang].title, TOKENMAXXING_UI[lang].subtitle],
    };
    return [
      ...STATIC_ROUTE_KEYS.map((key) => ({ lang, key, path: path(lang, key), mainText: main[key] })),
      ...PROJECTS.map((project) => ({
        lang,
        key: "project" as const,
        slug: project.slug,
        path: path(lang, "project", project.slug),
        mainText: [project.title[lang], project.headline[lang], project.problem[lang], project.solution[lang], ...project.results[lang]],
      })),
    ];
  });
}

const htmlFile = (route: string): string => (route === "/" ? "index.html" : `${route.slice(1)}.html`);

/** Whether a same-site URL answers with a prerendered page, a route handler body or a file. */
export function resolvesInternally(href: string, appDir: string, publicDir: string): boolean {
  let url = href.startsWith(SITE_URL) ? href.slice(SITE_URL.length) || "/" : href;
  if (url.startsWith("#") || !url.startsWith("/") || url.startsWith("//")) return true;
  url = url.split("#")[0];
  if (url.startsWith("/_next/image?")) url = new URLSearchParams(url.slice(url.indexOf("?"))).get("url") ?? "";
  const route = decodeURIComponent(url.split("?")[0]).replace(/(?<=.)\/+$/, "");
  if (route.startsWith("/_next/")) return existsSync(join(appDir, "../..", route.slice("/_next/".length)));
  if (!route) return false;
  return [join(appDir, htmlFile(route)), join(appDir, `${route}.body`), join(publicDir, route)].some(
    (file) => existsSync(file) && statSync(file).isFile(),
  );
}

function htmlFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(full) : entry.name.endsWith(".html") ? [full] : [];
  });
}

export function checkSite(appDir: string, publicDir: string): { pages: number; errors: string[] } {
  if (!existsSync(appDir)) return { pages: 0, errors: [`${appDir} does not exist: run pnpm build first`] };
  const errors: string[] = [];
  const specs = expectedPages();
  const pages = new Map<PageSpec, Page>();

  for (const spec of specs) {
    const file = join(appDir, htmlFile(spec.path));
    if (!existsSync(file)) errors.push(`${spec.path}: not prerendered (${htmlFile(spec.path)} is missing)`);
    else pages.set(spec, parsePage(readFileSync(file, "utf8")));
  }

  const known = new Set([...specs.map((spec) => htmlFile(spec.path)), "_not-found.html"]);
  for (const file of htmlFiles(appDir)) {
    if (!known.has(relative(appDir, file))) errors.push(`${relative(appDir, file)}: page missing from the checked routes`);
  }

  const byUrl = new Map([...pages].map(([, page]) => [page.canonical, page]));
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();

  for (const [spec, page] of pages) {
    errors.push(...checkPage(spec, page));
    for (const [seen, value, label] of [
      [titles, page.title, "title"],
      [descriptions, page.description, "description"],
    ] as const) {
      const other = seen.get(value);
      if (other) errors.push(`${spec.path}: same ${label} as ${other}`);
      seen.set(value, spec.path);
    }
    for (const href of Object.values(page.alternates)) {
      if (!Object.values(byUrl.get(href)?.alternates ?? {}).includes(page.canonical)) {
        errors.push(`${spec.path}: hreflang to ${href} is not reciprocated`);
      }
    }
    for (const href of new Set([...page.links, page.ogImage, ...Object.values(page.alternates)])) {
      if (href && !resolvesInternally(href, appDir, publicDir)) errors.push(`${spec.path}: broken internal link ${href}`);
    }
  }

  return { pages: pages.size, errors };
}

if (process.argv[1]?.endsWith("check-html.ts")) {
  const root = resolve(__dirname, "../..");
  const appDir = resolve(process.argv[2] ?? join(root, ".next/server/app"));
  const { pages, errors } = checkSite(appDir, join(root, "public"));
  if (errors.length) {
    console.error(errors.join("\n"));
    console.error(`check:html failed: ${errors.length} problems in ${pages} pages`);
    process.exit(1);
  }
  console.log(`check:html passed: ${pages} pages`);
}
