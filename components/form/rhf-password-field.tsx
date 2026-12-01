"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  Controller,
  useFormContext,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import FieldWrapper from "./field-wrapper";

interface RhfPasswordFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  compareWith?: Path<TFieldValues>;
  helperText?: string;
  rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
  disabled?: boolean;
  autoComplete?: string;
  className?: string;
  inputClassName?: string;
}

export default function RhfPasswordField<TFieldValues extends FieldValues>({
  name,
  label,
  placeholder,
  required = false,
  minLength = 3,
  maxLength,
  compareWith,
  helperText,
  rules,
  disabled = false,
  autoComplete = "current-password",
  className,
  inputClassName,
}: RhfPasswordFieldProps<TFieldValues>) {
  const [isVisible, setIsVisible] = useState(false);
  const { control, getValues } = useFormContext<TFieldValues>();
  const tValidation = useTranslations("validation");
  const tFeedback = useTranslations("feedback");

  const mergedRules: RegisterOptions<TFieldValues, Path<TFieldValues>> = {
    required: required ? tValidation("required", { field: label || name }) : false,
    ...(minLength > 0
      ? {
          minLength: {
            value: minLength,
            message: tValidation("minLength", { min: minLength }),
          },
        }
      : {}),
    ...(maxLength
      ? {
          maxLength: {
            value: maxLength,
            message: tValidation("maxLength", { max: maxLength }),
          },
        }
      : {}),
    ...(compareWith
      ? {
          validate: (value) => value === getValues(compareWith) || tValidation("passwordMismatch"),
        }
      : {}),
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
          <div className="relative">
            <Input
              {...field}
              id={name}
              type={isVisible ? "text" : "password"}
              value={field.value ?? ""}
              placeholder={placeholder}
              disabled={disabled}
              autoComplete={autoComplete}
              aria-invalid={Boolean(error)}
              className={cn("pe-10", inputClassName)}
            />
            <button
              type="button"
              onClick={() => setIsVisible((prev) => !prev)}
              aria-label={isVisible ? tFeedback("hidePassword") : tFeedback("showPassword")}
              className="absolute inset-y-0 end-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
            >
              {isVisible ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </FieldWrapper>
      )}
    />
  );
}
