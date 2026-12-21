import { ogContentType, ogSize, renderPageOg } from "@/lib/og";

export const alt = "Rafael Oviedo, roviedo.dev";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderPageOg("en", "tokenmaxxing");
}
