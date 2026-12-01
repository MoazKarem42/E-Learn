"use client";

import { AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export default function ErrorState({ title, description, onRetry, className }: ErrorStateProps) {
  const tErrors = useTranslations("errors");
  const tActions = useTranslations("common.actions");

  return (
    <div
      role="alert"
      className={cn(
        "flex w-full flex-col items-center justify-center gap-3 rounded-md border p-8 text-center",
        className
      )}
    >
      <AlertCircle className="h-8 w-8 text-destructive" aria-hidden="true" />
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-foreground">
          {title ?? tErrors("serverErrorTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">{description ?? tErrors("unexpected")}</p>
      </div>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          {tActions("retry")}
        </Button>
      )}
    </div>
  );
}
