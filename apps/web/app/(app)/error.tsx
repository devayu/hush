"use client";

import { ApiErrorPanel } from "@/components/q/api-error-panel";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ApiErrorPanel error={error} reset={reset} />;
}
