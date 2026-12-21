import { pageMetadata } from "@/lib/metadata";
import { TokenmaxxingView } from "@/views/TokenmaxxingView";

export const metadata = pageMetadata({ lang: "en", key: "tokenmaxxing" });

export default function Page() {
  return <TokenmaxxingView lang="en" />;
}
