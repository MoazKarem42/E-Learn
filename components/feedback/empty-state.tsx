"use client";

import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export default function EmptyState({ title, description, action, className }: EmptyStateProps) {
  const t = useTranslations("common.states");

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center gap-3 rounded-md border border-dashed p-8 text-center",
        className
      )}
    >
      <Inbox className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-foreground">{title ?? t("empty")}</h2>
        <p className="text-sm text-muted-foreground">{description ?? t("noData")}</p>
      </div>
      {action}
    </div>
  );
}
