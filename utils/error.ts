import type { AppError } from "@/types/api";
import type { TLocale } from "@/types/common";

export const isAppError = (error: unknown): error is AppError => {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const candidate = error as Partial<AppError>;
  return (
    typeof candidate.message === "object" &&
    candidate.message !== null &&
    typeof candidate.message.en === "string" &&
    typeof candidate.message.ar === "string" &&
    "status" in candidate
  );
};

export const getErrorMessage = (error: unknown, locale: TLocale, fallback: string = ""): string => {
  if (isAppError(error)) {
    return error.message[locale] || error.message.en || fallback;
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
};
