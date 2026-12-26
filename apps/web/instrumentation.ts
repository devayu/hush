import type { Instrumentation } from "next";

/** Crashes while a page or action is made. Sends the route's pattern: the address holds org and project names. */
export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const [{ crashFrom }, { reportCrash }] = await Promise.all([import("@hush/shared"), import("./lib/report")]);
  await reportCrash(crashFrom(error, `${context.routeType} ${context.routePath}`));
};
