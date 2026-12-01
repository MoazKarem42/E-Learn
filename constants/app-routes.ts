import { PATHS } from "./paths";

// =================== ROUTE ACCESS CONTROL =====================
export const PUBLIC_ROUTES: readonly string[] = [PATHS.home];

export const PROTECTED_ROUTES: readonly string[] = [];

export const GUEST_ROUTES: readonly string[] = [PATHS.auth.login];

/**
 * Checks whether a locale-stripped pathname matches any route prefix in the given list.
 */
export const isRouteMatch = (pathname: string, routes: readonly string[]): boolean => {
  return routes.some((route) => {
    if (route === "/") {
      return pathname === "/";
    }
    return pathname === route || pathname.startsWith(`${route}/`);
  });
};
