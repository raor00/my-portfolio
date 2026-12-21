import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PROFILE } from "@/content/profile";
import { getProject } from "@/content/projects";
import type { Lang } from "@/content/types";
import { TOKENMAXXING_UI } from "@/i18n/tokenmaxxing";
import { getUi } from "@/i18n/ui";
import type { StaticRouteKey } from "./routes";
import { BRAND } from "./site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

// Satori cannot read CSS variables: these mirror the tokens in globals.css.
const PAPER = "#ffffff";
const INK = "#14231f";
const INK_2 = "#4d5f59";
const PETROL = "#0f3d36";
const AMBER = "#f2a20c";

const font = (file: string) => readFile(join(process.cwd(), "src/assets/fonts", file));

interface OgText {
  title: string;
  subtitle: string;
}

export async function renderOg({ title, subtitle }: OgText) {
  const [display, body] = await Promise.all([
    font("archivo-semiexpanded-600.ttf"),
    font("archivo-regular-400.ttf"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: PAPER,
          color: INK,
          fontFamily: "Archivo",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", padding: "72px 80px 0" }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Archivo Display",
              fontSize: title.length > 45 ? 60 : 80,
              lineHeight: 1.04,
              letterSpacing: "-0.025em",
              maxWidth: 1000,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 30, lineHeight: 1.4, color: INK_2, maxWidth: 920 }}>
            {subtitle}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 128,
            padding: "0 80px",
            background: PETROL,
            color: PAPER,
            fontSize: 30,
          }}
        >
          <div style={{ display: "flex", fontFamily: "Archivo Display" }}>{BRAND}</div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", width: 20, height: 20, marginRight: 16, background: AMBER }} />
            {PROFILE.name}
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Archivo Display", data: display, weight: 600, style: "normal" },
        { name: "Archivo", data: body, weight: 400, style: "normal" },
      ],
    },
  );
}

const PAGE_TEXT: Record<StaticRouteKey, (lang: Lang) => OgText> = {
  home: (lang) => ({ title: getUi(lang).home.heroTitle, subtitle: PROFILE.jobTitle[lang] }),
  projects: (lang) => ({ title: getUi(lang).projects.title, subtitle: getUi(lang).projects.intro }),
  about: (lang) => ({ title: PROFILE.name, subtitle: PROFILE.jobTitle[lang] }),
  contact: (lang) => ({ title: getUi(lang).contact.title, subtitle: getUi(lang).contact.intro }),
  tokenmaxxing: (lang) => ({ title: TOKENMAXXING_UI[lang].title, subtitle: TOKENMAXXING_UI[lang].subtitle }),
};

export const renderPageOg = (lang: Lang, key: StaticRouteKey) => renderOg(PAGE_TEXT[key](lang));

export function renderProjectOg(lang: Lang, slug: string) {
  const project = getProject(slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return renderOg({ title: project.title[lang], subtitle: project.headline[lang] });
}
