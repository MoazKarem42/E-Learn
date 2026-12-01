"use client";

import {
  Controller,
  useFormContext,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";
import { useTranslations } from "next-intl";
import Required from "@/components/common/required";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface RhfCheckBoxProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label: string;
  required?: boolean;
  helperText?: string;
  rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
  disabled?: boolean;
  className?: string;
}

export default function RhfCheckBox<TFieldValues extends FieldValues>({
  name,
  label,
  required = false,
  helperText,
  rules,
  disabled = false,
  className,
}: RhfCheckBoxProps<TFieldValues>) {
  const { control } = useFormContext<TFieldValues>();
  const tValidation = useTranslations("validation");

  const mergedRules: RegisterOptions<TFieldValues, Path<TFieldValues>> = {
    required: required ? tValidation("required", { field: label || name }) : false,
    ...rules,
  };

  return (
    <Controller
      name={name}
      control={control}
      rules={mergedRules}
      render={({ field, fieldState: { error } }) => {
        const message = error?.message || helperText;
        return (
          <div className={cn("space-y-1.5", className)}>
            <div className="flex items-center gap-2">
              <Checkbox
                id={name}
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                disabled={disabled}
                aria-invalid={Boolean(error)}
              />
              <Label htmlFor={name} className="cursor-pointer">
                {label}
                {required && <Required />}
              </Label>
            </div>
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
      }}
    />
  );
}
