import { readCrash } from "@hush/shared";
import { after } from "next/server";
import { reportBrowserCrash } from "@/lib/report";
import { smallBody } from "@/lib/small-body";

/** Public: takes a crash from a browser. Keeps only places in our own code. */
export async function POST(request: Request): Promise<Response> {
  const crash = readCrash(await smallBody(request, 10_000));
  if (crash) after(() => reportBrowserCrash(crash));
  return new Response(null, { status: 204 });
}
