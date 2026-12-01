import { GUEST_ROUTES, isRouteMatch } from "@/constants/app-routes";
import { PATHS } from "@/constants/paths";
import { getToken, removeToken } from "@/lib/auth/tokens";
import { getLocale, removeLocales } from "@/utils/locales";
import { normalizeAxiosError } from "./helper";
import { AxiosInstant } from "./instance";

AxiosInstant.interceptors.request.use(
  (config) => {
    const accessToken = getToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeAxiosError(error))
);

AxiosInstant.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401) {
      removeToken();

      if (typeof window !== "undefined") {
        const currentPath = window.location.pathname;
        const locale = getLocale(currentPath);
        const pathWithoutLocale = removeLocales(currentPath);

        if (!isRouteMatch(pathWithoutLocale, GUEST_ROUTES)) {
          window.location.href = `/${locale}${PATHS.auth.login}`;
        }
      }
    }

    return Promise.reject(normalizeAxiosError(error));
  }
);
