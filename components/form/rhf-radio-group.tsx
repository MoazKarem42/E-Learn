"use client";

import {
  Controller,
  useFormContext,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";
import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { SelectOption } from "@/types/common";
import FieldWrapper from "./field-wrapper";

interface RhfRadioGroupProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label?: string;
  options: readonly SelectOption[];
  required?: boolean;
  helperText?: string;
  rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
  disabled?: boolean;
  className?: string;
  groupClassName?: string;
}

export default function RhfRadioGroup<TFieldValues extends FieldValues>({
  name,
  label,
  options,
  required = false,
  helperText,
  rules,
  disabled = false,
  className,
  groupClassName,
}: RhfRadioGroupProps<TFieldValues>) {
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
          label={label}
          required={required}
          error={error?.message}
          helperText={helperText}
          className={className}
        >
          <RadioGroup
            value={field.value ?? ""}
            onValueChange={field.onChange}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={groupClassName}
          >
            {options.map((option) => {
              const optionId = `${name}-${option.value}`;
              return (
                <div key={option.value} className="flex items-center gap-2">
                  <RadioGroupItem id={optionId} value={option.value} disabled={option.disabled} />
                  <Label htmlFor={optionId} className="cursor-pointer font-normal">
                    {option.label}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        </FieldWrapper>
      )}
    />
  );
}
