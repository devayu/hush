/** JSON sent by our own pages. Null for another site, too much of it, or anything that isn't an object. */
export async function smallBody(request: Request, limit: number): Promise<Record<string, unknown> | null> {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return null;
  const length = request.headers.get("content-length");
  if (!length || !(Number(length) <= limit)) return null;
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
}
