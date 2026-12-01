"use client";

import type { ReactNode } from "react";
import Required from "@/components/common/required";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldWrapperProps {
  htmlFor?: string;
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
  children: ReactNode;
}

export default function FieldWrapper({
  htmlFor,
  label,
  required,
  error,
  helperText,
  className,
  children,
}: FieldWrapperProps) {
  const message = error || helperText;

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {required && <Required />}
        </Label>
      )}
      {children}
      {message && (
        <p
          role={error ? "alert" : undefined}
          className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}
        >
          {message}
        </p>
      )}
    </div>
  );
}
