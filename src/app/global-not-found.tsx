import "./globals.css";
import type { Metadata, Viewport } from "next";
import { RootDocument } from "@/components/RootDocument";
import { rootMetadata, rootViewport } from "@/lib/root-metadata";
import { NotFoundView } from "@/views/NotFoundView";

export const metadata: Metadata = { ...rootMetadata, title: "Esta página no existe / This page doesn't exist" };
export const viewport: Viewport = rootViewport;

/** One static document for every unknown URL, so it cannot know the language and offers both. */
export default function GlobalNotFound() {
  return (
    <RootDocument lang="es">
      <NotFoundView />
    </RootDocument>
  );
}
