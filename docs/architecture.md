# Project Infrastructure & Architecture Guide

This document describes the Phase 1 foundation implemented in this repository based on [`docs/engineering-reference.md`](engineering-reference.md).

---

## 1. Layer Responsibilities

| Directory             | Responsibility                                                                                                                                                                                                                   |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`                | Next.js App Router entry points (`globals.css`, `global-error.tsx`) and `app/[locale]/` routing, route groups `(auth)` and `(main)`, loading/error/not-found boundaries. Pages must remain thin wrappers rendering `sections/*`. |
| `config/`             | Validated, typed environment configuration (`config/env.ts`).                                                                                                                                                                    |
| `constants/`          | Centralized application constants: `paths.ts`, `app-routes.ts`, `query-keys.ts`, `storage-keys.ts`, `regex.ts`.                                                                                                                  |
| `i18n/` & `messages/` | `next-intl` routing (`en`, `ar`, `localePrefix: "always"`), server request config, navigation helpers (`@/i18n/navigation`), and translation dictionaries (`messages/en.json`, `messages/ar.json`).                              |
| `lib/`                | Core technical singletons & adapters: `lib/utils.ts` (`cn`), `lib/auth/tokens.ts` (`js-cookie` token helpers), `lib/axios/` (HTTP client, interceptors, `AppError` normalization), `lib/react-query/query-client.ts`.            |
| `providers/`          | Client provider composition: `AppProvider` -> `ToastProvider` (`notistack`) -> `QueryProvider` (`@tanstack/react-query` + devtools).                                                                                             |
| `services/`           | Domain API endpoint objects (`services/<domain>/<domain>.api.ts`) using `AxiosInstant`.                                                                                                                                          |
| `hooks/`              | `hooks/api/<domain>/` (pure React Query hooks), `hooks/<domain>/` (domain/form orchestration + side effects), and `hooks/ui/use-toast.ts`.                                                                                       |
| `sections/`           | Feature-level UI compositions grouped by domain (`sections/<feature>/`).                                                                                                                                                         |
| `components/`         | Shared primitives and foundations: `ui/` (Radix/Tailwind primitives), `form/` (RHF field wrappers), `feedback/` (loading/error/empty/404), `common/` (`LoadingButton`, `Required`).                                              |
| `types/`              | Shared TypeScript contracts: `types/api.ts`, `types/common.ts`, `types/i18n.ts`.                                                                                                                                                 |
| `utils/`              | Pure stateless helpers: `locales.ts`, `error.ts`, `set-server-error.ts`, `format.ts`, `validation.ts`.                                                                                                                           |

---

## 2. How Core Flows Work

### API Requests & Error Normalization

1. Import `AxiosInstant` from `@/lib/axios` (the barrel file side-effect imports `./interceptor`).
2. Every outgoing request automatically reads `ACCESS_TOKEN` via `getToken()` and attaches `Authorization: Bearer <token>` if present.
3. On `401 Unauthorized`, the response interceptor clears `ACCESS_TOKEN` and redirects (client-side) to `/${locale}${PATHS.auth.login}` unless already on a guest route.
4. All failed requests are normalized by `normalizeAxiosError` into `AppError`:
   ```ts
   interface AppError {
     message: { en: string; ar: string };
     status: number | null;
     code?: string;
     errors?: Record<string, string[]>;
   }
   ```
5. Service methods in `services/<domain>/<domain>.api.ts` call `AxiosInstant` and return `response?.data`.

### React Query & SSR Prefetching

- `lib/react-query/query-client.ts` configures `makeQueryClient()` with `staleTime: 5 minutes`, `retry: 1`, `refetchOnWindowFocus: false`, and pending-query dehydration support.
- `hooks/api/<domain>/` defines thin `useQuery<TResponse, AppError>` and `useMutation<TResponse, AppError, TRequest>` wrappers with **no** UI side effects.
- `hooks/<domain>/` consumes API hooks, runs `queryClient.invalidateQueries()`, displays `ToastSuccess`/`ToastError`, calls `SetServerError`, and navigates via `@/i18n/navigation`.
- Server Components in `app/[locale]/**` can call `getQueryClient()` / `makeQueryClient()`, `await queryClient.prefetchQuery(...)`, and wrap the section in `<HydrationBoundary state={dehydrate(queryClient)}>`.

### Providers & Global Layout

- `app/[locale]/layout.tsx` validates `locale`, loads server messages (`getMessages()`), sets `<html lang={locale} dir={dir}>`, configures `Cairo` (`--font-ar`) and `Poppins` (`--font-heading`) fonts, and wraps children in `<NextIntlClientProvider>` -> `<AppProvider>`.
- `AppProvider` composes `<ToastProvider>` around `<QueryProvider>` so every client hook and component has toast and React Query context.

### Routing, Locale & Auth Guards

- `middleware.ts` extracts `ACCESS_TOKEN` from cookies and inspects the locale-stripped pathname against `GUEST_ROUTES` and `PROTECTED_ROUTES` (`constants/app-routes.ts`), redirecting authenticated users out of guest routes and unauthenticated users out of protected routes before delegating to `next-intl` middleware.
- Use `@/i18n/navigation` (`Link`, `useRouter`, `usePathname`, `redirect`) everywhere to preserve the active locale prefix (`en` or `ar`).

### Forms & Validation

- Domain hooks initialize `useForm<TRequest>()` and return `{ methods, onSubmit, isPending }`.
- Sections render `<FormProvider methods={methods} onSubmit={onSubmit}>` with `<RhfTextField>`, `<RhfPasswordField>`, `<RhfTextareaField>`, `<RhfCheckBox>`, `<RhfRadioGroup>`, `<RhfSelect>`, and `<LoadingButton isLoading={isPending}>`.
- Client rules use `Controller` rules + localized validation messages (`messages/{en,ar}.json` under `"validation"`), and backend validation errors (`AppError.errors`) are mapped onto fields via `SetServerError(error?.errors, setError, locale)`.

---

## 3. Environment Variables

Copy `.env.example` to `.env.local` and configure:

| Variable              | Required                                 | Description                                                           |
| :-------------------- | :--------------------------------------- | :-------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | Yes (when calling API)                   | Base URL for the backend REST API (e.g. `http://localhost:8000/api`). |
| `NEXT_PUBLIC_APP_URL` | No (defaults to `http://localhost:3000`) | Public origin of the Next.js application.                             |
