"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { visitUrl } from "@/lib/public-pages";

let last = "";

/**
 * Counts visits: no cookies, no names. Only for the layouts of public pages, never for the dashboard. It goes through
 * our own address, so the script policy stays as strict as it is.
 */
export function Visits() {
  const path = usePathname();
  useEffect(() => {
    const counted = visitUrl(new URL(path + location.search, location.origin).href);
    if (!counted || path === last) return;
    // Later pages were opened from here, so only the first one came from somewhere.
    const from = !last && document.referrer ? `${new URL(document.referrer).origin}/` : "";
    last = path;
    const page = counted.slice(location.origin.length);
    navigator.sendBeacon("/api/visit", JSON.stringify({ page, from: from === `${location.origin}/` ? "" : from }));
  }, [path]);
  return null;
}
