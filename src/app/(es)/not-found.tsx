import type { Metadata } from "next";
import { NotFoundView } from "@/views/NotFoundView";

export const metadata: Metadata = { title: "Esta página no existe" };

export default function NotFound() {
  return <NotFoundView lang="es" />;
}
