export interface AppEnv {
  readonly apiUrl: string;
  readonly appUrl: string;
  readonly isProduction: boolean;
  readonly isDevelopment: boolean;
}

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_LOCAL_API_URL ?? "";

const rawAppUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const env: AppEnv = {
  apiUrl: rawApiUrl.replace(/\/+$/, ""),
  appUrl: rawAppUrl.replace(/\/+$/, ""),
  isProduction: process.env.NODE_ENV === "production",
  isDevelopment: process.env.NODE_ENV === "development",
};

/**
 * Validates that required public environment variables are configured.
 * Intended for explicit runtime checks where an API URL is strictly required.
 */
export const assertRequiredEnv = (): void => {
  if (!env.apiUrl) {
    throw new Error(
      "Missing NEXT_PUBLIC_API_URL environment variable. Configure it in .env.local based on .env.example."
    );
  }
};
