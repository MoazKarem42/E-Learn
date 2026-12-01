"use client";

import type { HTMLInputTypeAttribute } from "react";
import {
  Controller,
  useFormContext,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import FieldWrapper from "./field-wrapper";

interface RhfTextFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label?: string;
  placeholder?: string;
  type?: HTMLInputTypeAttribute;
  required?: boolean;
  helperText?: string;
  rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
  disabled?: boolean;
  autoComplete?: string;
  className?: string;
  inputClassName?: string;
}

export default function RhfTextField<TFieldValues extends FieldValues>({
  name,
  label,
  placeholder,
  type = "text",
  required = false,
  helperText,
  rules,
  disabled = false,
  autoComplete,
  className,
  inputClassName,
}: RhfTextFieldProps<TFieldValues>) {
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
          <Input
            {...field}
            id={name}
            type={type === "number" ? "text" : type}
            inputMode={type === "number" ? "numeric" : undefined}
            value={field.value ?? ""}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            className={inputClassName}
            onWheel={type === "number" ? (event) => event.currentTarget.blur() : undefined}
            onChange={(event) => {
              const nextValue =
                type === "number" ? event.target.value.replace(/[^0-9]/g, "") : event.target.value;
              field.onChange(nextValue);
            }}
          />
        </FieldWrapper>
      )}
    />
  );
}
