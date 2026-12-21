import type { Metadata } from "next";
import { NotFoundView } from "@/views/NotFoundView";

export const metadata: Metadata = { title: "This page doesn't exist" };

export default function NotFound() {
  return <NotFoundView lang="en" />;
}
