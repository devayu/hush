import { crashFrom } from "@hush/shared";

const told = new Set<string>();

/** Tells the server that something broke in this browser: the kind of error and where in our code, never its message. */
export function crashed(error: unknown): void {
  // The server has already reported the errors that carry a digest.
  if (!(error instanceof Error) || "digest" in error) return;
  const { kind, at } = crashFrom(error, "browser");
  const body = JSON.stringify({ kind, at });
  // Without a place in our code it came from a browser extension.
  if (!at.length || told.has(body) || told.size > 9) return;
  told.add(body);
  navigator.sendBeacon("/api/crash", body);
}
