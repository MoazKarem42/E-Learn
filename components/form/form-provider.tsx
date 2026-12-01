"use client";

import type { ReactNode } from "react";
import {
  FormProvider as RHFFormProvider,
  type FieldValues,
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";
import { cn } from "@/lib/utils";

interface FormProviderProps<TFieldValues extends FieldValues> {
  methods: UseFormReturn<TFieldValues>;
  onSubmit: SubmitHandler<TFieldValues>;
  children: ReactNode;
  className?: string;
}

export default function FormProvider<TFieldValues extends FieldValues>({
  methods,
  onSubmit,
  children,
  className,
}: FormProviderProps<TFieldValues>) {
  return (
    <RHFFormProvider {...methods}>
      <form noValidate onSubmit={methods.handleSubmit(onSubmit)} className={cn(className)}>
        {children}
      </form>
    </RHFFormProvider>
  );
}
