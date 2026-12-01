"use client";

import ErrorPage from "@/components/feedback/error-page";

interface MainErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function MainError({ reset }: MainErrorProps) {
  return <ErrorPage onRetry={reset} />;
}
