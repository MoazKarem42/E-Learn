import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiValidationErrors } from "@/types/api";
import type { TLocale } from "@/types/common";

/**
 * Maps backend field-level validation errors onto React Hook Form field state.
 */
export const SetServerError = <TFieldValues extends FieldValues>(
  errors: ApiValidationErrors | undefined,
  setError: UseFormSetError<TFieldValues>,
  _locale?: TLocale
): void => {
  if (!errors) {
    return;
  }

  Object.entries(errors).forEach(([field, messages]) => {
    const firstMessage = messages?.[0];
    if (firstMessage) {
      setError(field as Path<TFieldValues>, {
        type: "server",
        message: firstMessage,
      });
    }
  });
};
