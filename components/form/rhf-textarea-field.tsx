"use client";

import {
  Controller,
  useFormContext,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import FieldWrapper from "./field-wrapper";

interface RhfTextareaFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label?: string;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  helperText?: string;
  rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
  disabled?: boolean;
  className?: string;
  textareaClassName?: string;
}

export default function RhfTextareaField<TFieldValues extends FieldValues>({
  name,
  label,
  placeholder,
  rows = 4,
  required = false,
  helperText,
  rules,
  disabled = false,
  className,
  textareaClassName,
}: RhfTextareaFieldProps<TFieldValues>) {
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
      render={({ field, fieldState: { error } }) => (
        <FieldWrapper
          htmlFor={name}
          label={label}
          required={required}
          error={error?.message}
          helperText={helperText}
          className={className}
        >
          <Textarea
            {...field}
            id={name}
            rows={rows}
            value={field.value ?? ""}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={textareaClassName}
          />
        </FieldWrapper>
      )}
    />
  );
}
