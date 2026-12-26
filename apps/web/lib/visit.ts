import { visitUrl } from "./public-pages";
import { smallBody } from "./small-body";

type Send = (url: string, init: RequestInit) => Promise<Response>;

/**
 * The visit to count for this request, or null. The address is checked again here, because anyone can send one. Umami
 * works out the place and the device, then drops the IP address.
 */
export async function visitFrom(request: Request, website: string) {
  const body = await smallBody(request, 2000);
  const host = request.headers.get("host");
  if (typeof body?.page !== "string" || !body.page.startsWith("/") || !host) return null;
  const address = URL.canParse(body.page, "https://hush.invalid") ? new URL(body.page, "https://hush.invalid") : null;
  const counted = address?.host === "hush.invalid" ? visitUrl(address.href) : null;
  if (!counted) return null;
  const from = typeof body.from === "string" && /^https?:\/\/[\w.-]+\/$/.test(body.from) ? body.from : undefined;
  return {
    type: "event",
    payload: {
      website,
      hostname: host,
      url: counted.slice("https://hush.invalid".length),
      referrer: from,
      ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    },
  };
}

export async function sendVisit(endpoint: string, visit: object, agent: string, send: Send = fetch): Promise<void> {
  try {
    const res = await send(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": agent },
      body: JSON.stringify(visit),
      signal: AbortSignal.timeout(5000),
    });
    await res.body?.cancel();
  } catch {
    // A visit that isn't counted is no problem.
  }
}
