import Cookies from "js-cookie";
import { env } from "@/config/env";
import { ACCESS_TOKEN } from "@/constants/storage-keys";

type CookieAttributes = Cookies.CookieAttributes;

const DEFAULT_COOKIE_OPTIONS: CookieAttributes = {
  path: "/",
  sameSite: "lax",
  secure: env.isProduction,
};

export const getToken = (key: string = ACCESS_TOKEN): string | undefined => {
  if (typeof window === "undefined") {
    return undefined;
  }
  return Cookies.get(key);
};

export const setToken = (
  token: string,
  key: string = ACCESS_TOKEN,
  options?: CookieAttributes
): void => {
  if (typeof window === "undefined") {
    return;
  }
  Cookies.set(key, token, { ...DEFAULT_COOKIE_OPTIONS, ...options });
};

export const removeToken = (key: string = ACCESS_TOKEN, options?: CookieAttributes): void => {
  if (typeof window === "undefined") {
    return;
  }
  Cookies.remove(key, { path: "/", ...options });
};
