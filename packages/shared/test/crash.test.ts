import { describe, expect, test } from "bun:test";
import { type Crash, crashFrom, createCrashReporter, placesIn, readCrash } from "../src";

const collect = () => {
  const sent: { url: string; init: RequestInit }[] = [];
  const post = async (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return new Response("{}");
  };
  return { sent, post };
};

describe("crash reports", () => {
  test("a report names the error and our own code, never the message", async () => {
    const { sent, post } = collect();
    const error = new TypeError('can\'t parse "sk_live_supersecret"\n    at sk_live_supersecret (apps/x)');
    await createCrashReporter("https://key@errors.example/2", "hush.example", post)(crashFrom(error, "unhandled"));
    expect(sent[0]?.url).toBe("https://errors.example/api/2/envelope/");
    const body = String(sent[0]?.init.body);
    expect(body).not.toContain("supersecret");
    const event = JSON.parse(body.split("\n")[2] as string);
    expect(event.exception.values[0].type).toBe("TypeError");
    expect(event.exception.values[0].stacktrace.frames.at(-1).filename).toBe("packages/shared/test/crash.test.ts");
  });

  test("addresses with org and project names, and other people's code, are left out", () => {
    const stack = [
      "Error: x",
      "    at go (https://hush.example/_next/static/chunks/a1.js?dpl=1:4:5)",
      "    at go (https://hush.example/_next/static/chunks/a1.js:4:5)",
      "    at https://hush.example/acme/shop/prod:1:2",
      "    at chrome-extension://abc/inject.js:1:2",
      "go@https://hush.example/_next/static/chunks/b2.js:6:7",
    ].join("\n");
    expect(placesIn(stack)).toEqual(["/_next/static/chunks/a1.js:4:5", "/_next/static/chunks/b2.js:6:7"]);
  });

  test("what a browser sends is checked", () => {
    expect(readCrash(null)).toBe(null);
    expect(readCrash({ at: "x" })).toBe(null);
    expect(readCrash({ kind: "Error", at: ["https://hush.example/acme/shop"] })).toBe(null);
    expect(readCrash({ kind: "KEY=value of a secret", at: ["/_next/static/a.js:1:2 KEY=value"] })).toEqual({
      kind: "Error",
      where: "browser",
      at: ["/_next/static/a.js:1:2"],
    });
  });

  test("off without an address, quiet when the tracker is down, and at most 20 a minute", async () => {
    const crash: Crash = { kind: "Error", where: "x", at: [] };
    const { sent, post } = collect();
    await createCrashReporter(undefined, "x", post)(crash);
    expect(sent).toHaveLength(0);
    await createCrashReporter("https://key@errors.example/2", "x", async () => {
      throw new Error("down");
    })(crash);
    const report = createCrashReporter("https://key@errors.example/2", "x", post);
    for (let i = 0; i < 50; i++) await report(crash);
    expect(sent.length).toBeGreaterThanOrEqual(20);
    expect(sent.length).toBeLessThanOrEqual(40);
  });
});
