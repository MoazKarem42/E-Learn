import type { TLocale } from "@/types/common";

const resolveIntlLocale = (locale: TLocale): string => {
  return locale === "ar" ? "ar-EG" : "en-US";
};

export const formatDate = (
  value: Date | string | number,
  locale: TLocale = "en",
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  }
): string => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat(resolveIntlLocale(locale), options).format(date);
};

export const formatNumber = (
  value: number,
  locale: TLocale = "en",
  options?: Intl.NumberFormatOptions
): string => {
  if (!Number.isFinite(value)) {
    return "0";
  }
  return new Intl.NumberFormat(resolveIntlLocale(locale), options).format(value);
};

export const formatCurrency = (
  amount: number,
  currency: string = "USD",
  locale: TLocale = "en"
): string => {
  if (!Number.isFinite(amount)) {
    return "";
  }
  return new Intl.NumberFormat(resolveIntlLocale(locale), {
    style: "currency",
    currency,
  }).format(amount);
};

export const formatDuration = (totalSeconds: number): string => {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "0:00";
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  const paddedSeconds = seconds.toString().padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${paddedSeconds}`;
  }
  return `${minutes}:${paddedSeconds}`;
};
