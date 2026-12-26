import { after } from "next/server";
import { sendVisit, visitFrom } from "@/lib/visit";

/** Public: counts a visit to a public page. */
export async function POST(request: Request): Promise<Response> {
  const { HUSH_VISITS_URL: endpoint, HUSH_VISITS_SITE: website } = process.env;
  const visit = endpoint && website ? await visitFrom(request, website) : null;
  const agent = request.headers.get("user-agent") ?? "";
  if (endpoint && visit) after(() => sendVisit(endpoint, visit, agent));
  return new Response(null, { status: 204 });
}
