import { markdownResponse, renderLlmsFullTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return markdownResponse(renderLlmsFullTxt());
}
