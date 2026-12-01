"use client";

import { FileQuestion } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { PATHS } from "@/constants/paths";
import { Link } from "@/i18n/navigation";

export default function PageNotFound() {
  const tErrors = useTranslations("errors");
  const tActions = useTranslations("common.actions");

  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-4 p-6 text-center">
      <FileQuestion className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
      <div className="max-w-md space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">{tErrors("notFoundTitle")}</h1>
        <p className="text-sm text-muted-foreground">{tErrors("notFoundDescription")}</p>
      </div>
      <Button asChild>
        <Link href={PATHS.home}>{tActions("goHome")}</Link>
      </Button>
    </div>
  );
}
