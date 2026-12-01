"use client";

import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LoadingButtonProps extends ButtonProps {
  isLoading?: boolean;
  loadingText?: string;
  children: ReactNode;
}

export default function LoadingButton({
  isLoading = false,
  loadingText,
  disabled,
  className,
  children,
  ...props
}: LoadingButtonProps) {
  const t = useTranslations("common.actions");

  return (
    <Button
      disabled={disabled || isLoading}
      className={cn("inline-flex items-center justify-center gap-2", className)}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{isLoading ? (loadingText ?? t("loading")) : children}</span>
    </Button>
  );
}
