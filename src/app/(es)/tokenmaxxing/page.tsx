import { pageMetadata } from "@/lib/metadata";
import { TokenmaxxingView } from "@/views/TokenmaxxingView";

export const metadata = pageMetadata({ lang: "es", key: "tokenmaxxing" });

export default function Page() {
  return <TokenmaxxingView lang="es" />;
}
