import { createCrashReporter } from "@hush/shared";

const site = (process.env.HUSH_SITE_ORIGIN ?? "").replace(/^https?:\/\//, "") || "website";

export const reportCrash = createCrashReporter(process.env.HUSH_ERRORS_DSN, site);
/** Has its own limit, so a visitor can't use up the server's. */
export const reportBrowserCrash = createCrashReporter(process.env.HUSH_ERRORS_DSN, site);
