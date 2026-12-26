/**
 * Crash reports for an error tracker that speaks Sentry's format, such as GlitchTip. A report holds the kind of error
 * and places in hush's own code, and nothing else. It never holds a message: that can quote what someone typed.
 */
export type Crash = { kind: string; where: string; at: string[] };

/** `apps/api/src/app.ts:12:3` on a server, `/_next/static/chunks/x.js:1:2` in a browser. No other address fits. */
const PLACE = /(?:(?:apps|packages)\/[\w@./()[\]~-]+|\/_next\/static\/[\w@./~-]+)\.[cm]?[jt]sx?:\d+:\d+/;
const NAME = /^[A-Za-z][\w.-]{0,60}$/;

export function placesIn(stack: unknown): string[] {
  if (typeof stack !== "string") return [];
  const lines = stack.split("\n").slice(0, 60);
  return lines.flatMap((line) => (/^\s*at |@/.test(line) ? (PLACE.exec(line)?.[0] ?? []) : [])).slice(0, 30);
}

const known = (name: unknown) => (typeof name === "string" && NAME.test(name) ? name : "Error");

export const crashFrom = (error: unknown, where: string): Crash => ({
  kind: known(error instanceof Error ? error.name : undefined),
  where,
  at: placesIn(error instanceof Error ? error.stack : undefined),
});

/** What a browser sent, or null when it isn't a crash report. Anyone can send one, so nothing in it is kept as is. */
export function readCrash(body: unknown): Crash | null {
  if (!body || typeof body !== "object" || !("at" in body) || !Array.isArray(body.at)) return null;
  const at = body.at.slice(0, 30).flatMap((place) => placesIn(`at ${place}`));
  return at.length ? { kind: known("kind" in body ? body.kind : undefined), where: "browser", at } : null;
}

type Post = (url: string, init: RequestInit) => Promise<Response>;

/** Never throws, and sends at most 20 a minute, so a loop of errors can't flood the tracker. */
export function createCrashReporter(dsn: string | undefined, environment: string, post: Post = fetch) {
  if (!dsn) return async (_: Crash) => {};
  const { origin, pathname, username } = new URL(dsn);
  let minute = 0;
  let sent = 0;
  return async (crash: Crash): Promise<void> => {
    const now = Math.floor(Date.now() / 60_000);
    if (now !== minute) {
      minute = now;
      sent = 0;
    }
    if (++sent > 20) return;
    const id = crypto.randomUUID().replaceAll("-", "");
    const time = new Date().toISOString();
    const frames = crash.at.map((place) => {
      const [, filename, line, column] = /^(.*):(\d+):(\d+)$/.exec(place) ?? [];
      return { filename, lineno: Number(line), colno: Number(column) };
    });
    const event = {
      event_id: id,
      timestamp: time,
      platform: crash.where === "browser" ? "javascript" : "node",
      level: "error",
      environment,
      transaction: crash.where,
      // The format wants the place it broke last.
      exception: { values: [{ type: crash.kind, value: crash.where, stacktrace: { frames: frames.reverse() } }] },
    };
    try {
      const res = await post(`${origin}/api${pathname}/envelope/`, {
        method: "POST",
        headers: {
          "content-type": "application/x-sentry-envelope",
          "x-sentry-auth": `Sentry sentry_version=7, sentry_client=hush/1, sentry_key=${username}`,
        },
        body: [{ event_id: id, sent_at: time }, { type: "event" }, event]
          .map((part) => JSON.stringify(part))
          .join("\n"),
        signal: AbortSignal.timeout(5000),
      });
      await res.body?.cancel();
    } catch {
      // Reporting a crash must never cause another one.
    }
  };
}
