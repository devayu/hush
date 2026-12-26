"use client";

import { ApiErrorPanel } from "@/components/q/api-error-panel";

export default function AuditError({ error, reset }: { error: Error; reset: () => void }) {
  return <ApiErrorPanel error={error} reset={reset} />;
}
