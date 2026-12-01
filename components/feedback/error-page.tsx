"use client";

import { AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { PATHS } from "@/constants/paths";
import { Link } from "@/i18n/navigation";

interface ErrorPageProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export default function ErrorPage({ title, description, onRetry }: ErrorPageProps) {
  const tErrors = useTranslations("errors");
  const tActions = useTranslations("common.actions");

  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-4 p-6 text-center">
      <AlertTriangle className="h-10 w-10 text-destructive" aria-hidden="true" />
      <div className="max-w-md space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">
          {title ?? tErrors("serverErrorTitle")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {description ?? tErrors("serverErrorDescription")}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <Button type="button" onClick={onRetry}>
            {tActions("retry")}
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href={PATHS.home}>{tActions("goHome")}</Link>
        </Button>
      </div>
    </div>
  );
}
