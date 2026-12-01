"use client";

import ErrorPage from "@/components/feedback/error-page";

interface LocaleErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LocaleError({ reset }: LocaleErrorProps) {
  return <ErrorPage onRetry={reset} />;
}
