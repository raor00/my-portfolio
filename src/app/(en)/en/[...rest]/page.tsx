import { notFound } from "next/navigation";

/** Sends unknown paths to this tree's 404, so it renders inside the right root layout. */
export default function CatchAll(): never {
  notFound();
}
