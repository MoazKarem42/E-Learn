"use client";

import {
  Controller,
  useFormContext,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";
import { useTranslations } from "next-intl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SelectOption } from "@/types/common";
import FieldWrapper from "./field-wrapper";

interface RhfSelectProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label?: string;
  placeholder?: string;
  options: readonly SelectOption[];
  required?: boolean;
  helperText?: string;
  rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
  disabled?: boolean;
  className?: string;
}

export default function RhfSelect<TFieldValues extends FieldValues>({
  name,
  label,
  placeholder,
  options,
  required = false,
  helperText,
  rules,
  disabled = false,
  className,
}: RhfSelectProps<TFieldValues>) {
  const { control } = useFormContext<TFieldValues>();
  const tValidation = useTranslations("validation");
  const tFeedback = useTranslations("feedback");

  const mergedRules: RegisterOptions<TFieldValues, Path<TFieldValues>> = {
    required: required ? tValidation("required", { field: label || name }) : false,
    ...rules,
  };

  return (
    <Controller
      name={name}
      control={control}
      rules={mergedRules}
      render={({ field, fieldState: { error } }) => (
        <FieldWrapper
          htmlFor={name}
          label={label}
          required={required}
          error={error?.message}
          helperText={helperText}
          className={className}
        >
          <Select value={field.value ?? ""} onValueChange={field.onChange} disabled={disabled}>
            <SelectTrigger id={name} aria-invalid={Boolean(error)}>
              <SelectValue placeholder={placeholder ?? tFeedback("selectPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldWrapper>
      )}
    />
  );
}
