import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { GUEST_ROUTES, isRouteMatch, PROTECTED_ROUTES } from "@/constants/app-routes";
import { PATHS } from "@/constants/paths";
import { ACCESS_TOKEN } from "@/constants/storage-keys";
import { routing } from "@/i18n/routing";
import { DEFAULT_LOCALE, isValidLocale, removeLocales } from "@/utils/locales";

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;

  const locale = isValidLocale(firstSegment)
    ? firstSegment
    : isValidLocale(cookieLocale)
      ? cookieLocale
      : DEFAULT_LOCALE;

  const pathWithoutLocale = removeLocales(pathname);
  const accessToken = request.cookies.get(ACCESS_TOKEN)?.value;

  if (accessToken && isRouteMatch(pathWithoutLocale, GUEST_ROUTES)) {
    return NextResponse.redirect(new URL(`/${locale}${PATHS.home}`, request.url));
  }

  if (!accessToken && isRouteMatch(pathWithoutLocale, PROTECTED_ROUTES)) {
    return NextResponse.redirect(new URL(`/${locale}${PATHS.auth.login}`, request.url));
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
