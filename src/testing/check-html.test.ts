import { describe, expect, test } from "bun:test";
import { path } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";
import { checkPage, decodeEntities, parsePage, type PageSpec } from "./check-html";

const spec: PageSpec = { lang: "es", key: "home", path: "/", mainText: ["Hola mundo"] };
const faqLd = (answer: string) =>
  JSON.stringify({ "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "¿Qué?", acceptedAnswer: { text: answer } }] });

const html = ({ lang = "es", body = "", answer = 'Un "sí"', ld = faqLd('Un "sí"') } = {}) => `<!DOCTYPE html><html lang="${lang}"><head>
<title>Título</title><meta name="description" content="Descripción"/>
<link rel="canonical" href="${absoluteUrl("/")}"/>
<link rel="alternate" hrefLang="es" href="${absoluteUrl("/")}"/>
<link rel="alternate" hrefLang="en" href="${absoluteUrl(path("en", "home"))}"/>
<link rel="alternate" hrefLang="x-default" href="${absoluteUrl("/")}"/>
<link rel="alternate" type="text/markdown" href="/llms.txt"/>
<meta property="og:image" content="${absoluteUrl("/og")}"/></head><body><main>
<h1>Hola <!-- -->mundo</h1><details name="faq" open=""><summary>¿Qué?</summary><p>${answer.replace(/"/g, "&quot;")}</p></details>
<div data-live=""><p>3,000 <span>tokens</span></p></div>${body}</main>
<script type="application/ld+json">${ld}</script></body></html>`;

const errorsFor = (source: string) => checkPage(spec, parsePage(source)).join("\n");

describe("check:html", () => {
  test("accepts a correct page and ignores live figures", () => {
    expect(errorsFor(html())).toBe("");
    expect(decodeEntities("&amp; &#x27; &#233;")).toBe("& ' é");
  });

  test("lets a live cost print an unconfirmed-looking figure, but not the copy around it", () => {
    expect(errorsFor(html({ body: '<section data-live="true"><dl><dd>$3,000</dd></dl></section>' }))).toBe("");
    expect(errorsFor(html({ body: '<section data-live="true"><dd>$1</dd></section><p>$3,000</p>' }))).toContain("unconfirmed figure");
  });

  test("reports each kind of breakage", () => {
    expect(errorsFor(html({ lang: "en" }))).toContain("<html lang>");
    expect(errorsFor(html({ body: "<h1>Otro</h1>" }))).toContain("2 H1");
    expect(errorsFor(html({ body: '<div style="opacity:0">x</div>' }))).toContain("opacity:0");
    expect(errorsFor(html({ body: '<div style="opacity:0.5">x</div>' }))).toBe("");
    expect(errorsFor(html({ answer: "Otra" }))).toContain("FAQ JSON-LD differs");
    expect(errorsFor(html({ ld: "{" }))).toContain("do not parse");
    expect(errorsFor(html({ body: "<p>USD 3,000</p>" }))).toContain("unconfirmed figure");
    expect(errorsFor(html({ body: "<p>Tocá aquí</p>" }))).toContain("voseo");
    expect(errorsFor(html({ body: '<a href="https://github.com/raor00/alcuadre">x</a>' }))).toContain("dead repository");
    const twice = JSON.stringify([{ "@id": "#a", name: "x" }, { "@id": "#a", name: "y" }]);
    expect(errorsFor(html({ ld: twice }))).toContain("defined twice");
    expect(errorsFor(html().replace("Hola <!-- -->mundo", "Adiós"))).toContain("main text missing");
  });
});
