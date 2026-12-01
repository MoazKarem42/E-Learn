import { routing } from "@/i18n/routing";
import type { TDirection, TLocale } from "@/types/common";

export const SUPPORTED_LOCALES = routing.locales;
export const DEFAULT_LOCALE: TLocale = routing.defaultLocale;

export const isValidLocale = (value: string | undefined): value is TLocale => {
  return Boolean(value && SUPPORTED_LOCALES.includes(value as TLocale));
};

export const getLocale = (pathname: string): TLocale => {
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  return isValidLocale(firstSegment) ? firstSegment : DEFAULT_LOCALE;
};

export const removeLocales = (pathname: string): string => {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 0 && isValidLocale(segments[0])) {
    const stripped = `/${segments.slice(1).join("/")}`;
    return stripped === "" ? "/" : stripped;
  }
  return pathname || "/";
};

export const getDirection = (locale: TLocale): TDirection => {
  return locale === "ar" ? "rtl" : "ltr";
};
