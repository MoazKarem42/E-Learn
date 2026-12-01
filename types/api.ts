// =================== LOCALIZED & ERROR TYPES =====================
export interface LocalizedMessage {
  en: string;
  ar: string;
}

export type ApiValidationErrors = Record<string, string[]>;

export interface AppError {
  message: LocalizedMessage;
  status: number | null;
  code?: string;
  errors?: ApiValidationErrors;
}

// =================== GENERIC API RESPONSES =====================
export interface ApiResponse<TData = unknown> {
  data: TData;
  message?: LocalizedMessage | string;
  status?: boolean | number;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResponse<TItem> {
  data: TItem[];
  meta?: PaginationMeta;
  message?: LocalizedMessage | string;
}
