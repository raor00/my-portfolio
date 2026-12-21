/** Renders /llms.txt (Spanish, short) and /llms-full.txt (English, everything) from src/content. */
import { CLAIMS, confirmedClaimTexts, type Claim } from "@/content/claims";
import { EXPERIENCE } from "@/content/experience";
import { FAQS } from "@/content/faqs";
import { PROCESS_STEPS } from "@/content/process";
import { PROFILE } from "@/content/profile";
import { PROJECTS, STATUS_LABELS } from "@/content/projects";
import { RECOGNITIONS } from "@/content/recognitions";
import { SERVICES } from "@/content/services";
import { STACK } from "@/content/stack";
import { scopeSentence } from "./format";
import type { Lang } from "@/content/types";
import { path, type StaticRouteKey } from "./routes";
import { SITE_URL, absoluteUrl } from "./site";

const link = (label: string, url: string) => `[${label}](${url})`;
const pageLink = (lang: Lang, key: StaticRouteKey, label: string) => link(label, absoluteUrl(path(lang, key)));
const projectLink = (lang: Lang, slug: string, label: string) => link(label, absoluteUrl(path(lang, "project", slug)));

export function renderLlmsTxt(claims: readonly Claim[] = CLAIMS): string {
  const services = SERVICES.map((service) => {
    const extra = confirmedClaimTexts(`service:${service.id}`, "es", claims);
    return `- ${link(service.title.es, `${absoluteUrl(path("es", "contact"))}?servicio=${service.id}`)}: ${[service.promise.es, ...extra].join(" ")}`;
  });
  const featured = PROJECTS.filter((project) => project.featured).map((project) => {
    const line = [
      `- ${projectLink("es", project.slug, project.title.es)}: ${project.summary.es}`,
      ...confirmedClaimTexts(`project:${project.slug}`, "es", claims),
      `Stack: ${project.stack.join(", ")}.`,
      project.liveUrl && link("En vivo", project.liveUrl),
    ];
    return line.filter(Boolean).join(" ");
  });
  const others = PROJECTS.filter((project) => !project.featured).map((project) =>
    [projectLink("es", project.slug, project.title.es), ...confirmedClaimTexts(`project:${project.slug}`, "es", claims)].join(" "),
  );
  // Experience claims repeat the project and service ones, which already appear above.
  const experience = EXPERIENCE.map(
    (entry) => `- ${entry.period.es}: ${entry.role.es}, ${entry.company.es.replace(/\.$/, "")}.`,
  );

  return [
    `# ${PROFILE.name} (${PROFILE.alternateNames[0]})`,
    `> ${PROFILE.positioning.es}`,
    `English summary: ${PROFILE.positioning.en}`,
    PROFILE.shortBio.es,
    "## Servicios",
    services.join("\n"),
    "## Proyectos destacados",
    featured.join("\n"),
    "## Otros proyectos",
    `- ${others.join(", ")}`,
    "## Experiencia",
    experience.join("\n"),
    "## Reconocimientos",
    RECOGNITIONS.map((item) => {
      const title = item.project ? projectLink("es", item.project, item.title.es) : item.title.es;
      return `- ${title}: ${item.detail.es}`;
    }).join("\n"),
    "## Contacto",
    [
      `- Correo: ${PROFILE.email}`,
      `- ${pageLink("es", "contact", "Formulario de contacto")}: respuesta en menos de 24 horas.`,
      ...PROFILE.profiles.map((profile) => `- ${link(profile.label, profile.url)}`),
    ].join("\n"),
    "## Páginas",
    [
      `- ${pageLink("es", "home", "Inicio")}, ${pageLink("es", "projects", "Proyectos")}, ${pageLink("es", "about", "Sobre mí")}`,
      `- ${pageLink("es", "tokenmaxxing", "Tokenmaxxing")}: consumo diario de tokens de IA.`,
      `- ${pageLink("en", "home", "English version")}`,
    ].join("\n"),
    "## Optional",
    `- ${link("llms-full.txt", `${SITE_URL}/llms-full.txt`)}: preguntas frecuentes y el detalle de cada proyecto (en inglés).`,
  ].join("\n\n") + "\n";
}

export function renderLlmsFullTxt(claims: readonly Claim[] = CLAIMS): string {
  const services = SERVICES.map((service) =>
    [
      `### ${service.title.en}`,
      [service.promise.en, ...confirmedClaimTexts(`service:${service.id}`, "en", claims)].join(" "),
      `Includes: ${scopeSentence(service.scope.en, "en")}`,
    ].join("\n\n"),
  );

  const projects = PROJECTS.map((project) => {
    const results = [...project.results.en, ...confirmedClaimTexts(`project:${project.slug}`, "en", claims)];
    const links = [
      `- Case study: ${absoluteUrl(path("en", "project", project.slug))}`,
      project.liveUrl && `- Live: ${project.liveUrl}`,
      project.repoUrl && `- Repository: ${project.repoUrl}`,
    ].filter(Boolean);

    return [
      `### ${project.title.en}`,
      `${project.headline.en}. ${project.description.en}`,
      `Status: ${STATUS_LABELS[project.status].en}. Role: ${project.role.en}. Stack: ${project.stack.join(", ")}.`,
      `Problem: ${project.problem.en}`,
      `Solution: ${project.solution.en}`,
      `Results:\n${results.map((result) => `- ${result}`).join("\n")}`,
      links.join("\n"),
    ].join("\n\n");
  });

  const experience = EXPERIENCE.map((entry) =>
    [
      `### ${entry.role.en}`,
      `${entry.company.en}, ${entry.period.en}.`,
      [entry.summary.en, ...confirmedClaimTexts(`experience:${entry.id}`, "en", claims)].join(" "),
    ].join("\n\n"),
  );

  return [
    `# ${PROFILE.name} (${PROFILE.alternateNames[0]})`,
    `> ${PROFILE.positioning.en}`,
    PROFILE.bio.en,
    "## Services",
    ...services,
    "## Projects",
    ...projects,
    "## Experience",
    ...experience,
    "## Recognition",
    RECOGNITIONS.map((item) => `- ${item.title.en}: ${item.detail.en}`).join("\n"),
    "## Stack",
    STACK.map((group) => `- ${group.label.en}: ${group.items.join(", ")}`).join("\n"),
    "## How we work",
    PROCESS_STEPS.map((step, index) => `${index + 1}. ${step.title.en}: ${step.description.en}`).join("\n"),
    "## Frequently asked questions",
    ...FAQS.map((faq) => `### ${faq.question.en}\n\n${faq.answer.en}`),
    "## Contact",
    [
      `- Email: ${PROFILE.email}`,
      `- Contact form: ${absoluteUrl(path("en", "contact"))}`,
      ...PROFILE.profiles.map((profile) => `- ${profile.label}: ${profile.url}`),
    ].join("\n"),
  ].join("\n\n") + "\n";
}

export const markdownResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
