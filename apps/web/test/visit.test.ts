import { describe, expect, test } from "bun:test";
import { sendVisit, visitFrom } from "../lib/visit";

const ask = (body: unknown, headers: Record<string, string> = {}) => {
  const text = JSON.stringify(body);
  return new Request("https://hush.example/api/visit", {
    method: "POST",
    body: text,
    headers: {
      host: "hush.example",
      "content-length": String(text.length),
      "sec-fetch-site": "same-origin",
      "x-forwarded-for": "203.0.113.7, 10.0.0.1",
      ...headers,
    },
  });
};

describe("sending a visit", () => {
  test("a public page counts, with where the visitor came from", async () => {
    const visit = await visitFrom(ask({ page: "/?utm_source=x&ref=y", from: "https://news.example/" }), "site");
    expect(visit?.payload).toEqual({
      website: "site",
      hostname: "hush.example",
      url: "/?utm_source=x",
      referrer: "https://news.example/",
      ip: "203.0.113.7",
    });
  });

  test("dashboard addresses, other sites and junk are not passed on", async () => {
    for (const page of ["/acme/shop", "/send#x", "//evil.example/", "/\\evil.example", "login", 4, undefined]) {
      expect(await visitFrom(ask({ page }), "site")).toBe(null);
    }
    expect(await visitFrom(ask({ page: "/" }, { "sec-fetch-site": "cross-site" }), "site")).toBe(null);
    expect(await visitFrom(ask({ page: "/", x: "x".repeat(3000) }), "site")).toBe(null);
    const odd = await visitFrom(ask({ page: "/", from: "https://news.example/acme/secret" }), "site");
    expect(odd?.payload.referrer).toBeUndefined();
  });

  test("nothing breaks while the counter is down", async () => {
    await sendVisit("https://in.example", {}, "", async () => {
      throw new Error("down");
    });
  });
});
