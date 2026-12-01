export type TLocale = "en" | "ar";

export type TDirection = "ltr" | "rtl";

export interface SelectOption<TValue extends string = string> {
  label: string;
  value: TValue;
  disabled?: boolean;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

export type Nullable<T> = T | null;
