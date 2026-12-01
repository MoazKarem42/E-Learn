# Engineering Reference Document — `e-learn` Architecture & Developer Patterns

> **Scope & Verification**: Every rule, path, symbol, and code excerpt in this document was directly observed in `d:\Next js\e-learn` without modifying any repository files (`git status` clean). Where patterns vary across features or blueprint folders exist as empty placeholders, both the primary convention and the exact exceptions are documented.

---

## 1. Project Architecture Guide

### Technology Stack (Observed in [package.json](file:///d:/Next%20js/e-learn/package.json))
- **Framework**: Next.js `14.2.30` (App Router, `app/[locale]/...`) + React `18.2.0` + TypeScript `^5` (`strict: true`, `@/*` path alias in [tsconfig.json](file:///d:/Next%20js/e-learn/tsconfig.json))
- **Styling & UI Primitives**: Tailwind CSS `^3.4.0` + `shadcn` (`radix-nova` style in [components.json](file:///d:/Next%20js/e-learn/components.json)) + `radix-ui` + `class-variance-authority` + `clsx` + `tailwind-merge` + `lucide-react` + `swiper` + `react-player`
- **Data Fetching & Caching**: `@tanstack/react-query` `^5.101.0` + `axios` `^1.16.0`
- **Forms**: `react-hook-form` `^7.75.0` (no schema library like Zod/Yup installed)
- **Internationalization**: `next-intl` `^4.11.0` (`en` and `ar`, RTL/LTR)
- **Notifications**: `notistack` `^3.0.2`
- **Session / Auth Storage**: `js-cookie` `^3.0.8`

### How the Architectural Layers Communicate

```mermaid
flowchart TB
    MW["middleware.ts (Cookie Auth Guard + next-intl Locale Routing)"] --> RL["app/[locale]/layout.tsx (HTML lang/dir + Fonts + NextIntlClientProvider)"]
    RL --> AP["providers/app-provider.tsx (ToastProvider -> QueryProvider)"]
    AP --> GL["Route Group Layouts: (auth)/layout.tsx | (main)/layout.tsx"]
    GL --> PG["app/[locale]/**/page.tsx (Thin Entry / Optional React Query Prefetch + HydrationBoundary)"]
    PG --> SEC["sections/<feature>/* (Feature UI Composition)"]
    SEC --> UI["components/{ui,form,common,feedback,layout}/*"]
    SEC --> DH["hooks/<domain>/use-*.ts (Form State, Side Effects, Toasts, Redirects, Invalidation)"]
    DH --> AH["hooks/api/<domain>/use-*.ts (Thin React Query useQuery / useMutation)"]
    AH --> SRV["services/<domain>/*.api.ts (AxiosInstant Endpoint Objects)"]
    SRV --> AX["lib/axios/{instance,interceptor,helper}.ts (Bearer Token + AppError Normalization)"]
    DH --> UTIL["utils/set-server-error.ts & lib/auth/tokens.ts"]
```

### Routing & Nested Layouts Architecture
1. **Locale Root Layout** ([app/[locale]/layout.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/layout.tsx)):
   - Reads `params` (`await params`), normalizes `locale`, loads server messages via `getMessages()`, sets `dir = locale === "ar" ? "rtl" : "ltr"` on `<html>`, applies `Cairo` (`--font-ar`) and `Poppins` (`--font-heading`) Google Fonts, and wraps children in `<NextIntlClientProvider>` -> `<AppProvider>`.
2. **Provider Composition** ([providers/app-provider.tsx](file:///d:/Next%20js/e-learn/providers/app-provider.tsx)):
   - Wraps `<ToastProvider>` ([toast-provider.tsx](file:///d:/Next%20js/e-learn/providers/toast-provider.tsx)) around `<QueryProvider>` ([query-provider.tsx](file:///d:/Next%20js/e-learn/providers/query-provider.tsx)).
   - *Note*: `providers/auth-provider.tsx`, `providers/redux-provider.tsx`, and `store/` exist as empty/commented blueprint files (`@reduxjs/toolkit` and `react-redux` are not installed).
3. **Route Groups**:
   - `(auth)` ([app/[locale]/(auth)/layout.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/(auth)/layout.tsx)): Minimal `<main className="bg-background min-h-screen">{children}</main>` without Header/Footer, hosting `/login`, `/register`, `/otp`, `/change-password`.
   - `(main)` ([app/[locale]/(main)/layout.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/(main)/layout.tsx)): Wraps pages with `<Header />` and `<Footer />`, plus route-level [loading.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/(main)/loading.tsx) -> `<LoadingScreen />` and [error.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/(main)/error.tsx) -> `<ErrorPage />`.
   - Catch-all 404: [app/[locale]/[...rest]/page.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/%5B...rest%5D/page.tsx) calls `notFound()`, rendering [app/[locale]/not-found.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/not-found.tsx) -> `<PageNotFound />`.

---

## 2. Folder Structure and Responsibilities

| Directory | Responsibility | Observed Contents & Conventions |
| :--- | :--- | :--- |
| `app/` | Next.js App Router entry points, global CSS, sitemap, layouts, loading/error/not-found boundaries. | Pages are thin wrappers importing from `@/sections/*` (with optional SSR `QueryClient.prefetchQuery` + `<HydrationBoundary>`). |
| `sections/` | **Feature UI layer** organized by domain (`auth/`, `cart/`, `checkout/`, `courses/`, `home/`, `shipping/`). | Contains page-level feature sections (`index.tsx` or `<feature>.tsx`) and feature-specific child components. |
| `components/` | **Reusable UI layer** split by role: `ui/` (shadcn/Radix primitives), `form/` (RHF field wrappers), `common/` (domain-agnostic widgets), `feedback/` (loading/error/empty/404), `layout/` (`header/`, `footer/`), `navigation/` (empty placeholder folders). | Only components shared across 2+ features or layout shells live here. |
| `hooks/` | Two-tier hook layer: `hooks/api/<domain>/` (React Query wrappers) and `hooks/<domain>/` (business logic, RHF, toasts, redirects, cache invalidation), plus `hooks/ui/use-toast.ts`. | `hooks/common/` and `hooks/layout/use-navbar.ts` exist as empty placeholders. |
| `services/` | Pure Axios API endpoint objects (`AuthApiEndpoints`, `CartApiEndpoints`, `CoursesApiEndpoints`, `CommentsApiEndpoints`). | Each file exports an object of `async` methods returning `response?.data` (except `logout` returning raw `response`). |
| `lib/` | Infrastructure singletons & helpers: `lib/axios/` (`instance.ts`, `interceptor.ts`, `helper.ts`, `index.ts`), `lib/auth/tokens.ts`, `lib/utils.ts` (`cn`). | `lib/axios/index.ts` side-effect imports `./interceptor` so importing `AxiosInstant` automatically wires interceptors. |
| `providers/` | Client provider wrappers (`app-provider.tsx`, `query-provider.tsx`, `toast-provider.tsx`; `auth-provider.tsx` & `redux-provider.tsx` are empty). | Composed in `app/[locale]/layout.tsx`. |
| `constants/` | Centralized config constants: `paths.ts`, `app-routes.ts`, `query-keys.ts`, `navigation.ts`, `footer.tsx`, `data.ts` (mock data). | `permissions.ts`, `regex.ts`, `storage-keys.ts` exist as empty placeholders. |
| `types/` | TypeScript interfaces & type maps (`api.ts` & `common.ts` empty; `cart.ts`, `course.ts`, `auth/{login,register,otp,reset-password}.ts`). | `I*` prefix for domain/component interfaces (`Icourse`, `ICartItem`) and bare PascalCase for Auth DTOs (`LoginRequest`, `LoginResponse`). |
| `utils/` | Pure stateless utilities (`locales.ts`, `set-server-error.ts`, `formate-time.ts`; `debounce.ts`, `format-date.ts`, `format-price.ts`, `truncate-text.ts` are empty). | Note `utils/set-server-error.ts` bridges Axios validation errors into RHF `setError`. |
| `i18n/` & `messages/` | `next-intl` routing, request loader, navigation helpers, and `en.json` / `ar.json` dictionaries. | Namespace-grouped JSON (`common`, `Login`, `Register`, `Otp`, `ResetPassword`, `Logout`, `courses`). |
| `icons/` | Custom inline SVG React components (`XIcon`, `LinkedinIcon`, `InstagramIcon`, `FacebookIcon`, `ErrorPageIcon`). | Used when Lucide lacks brand/custom illustrations. |
| `config/`, `store/`, `docs/` | `config/env.ts`, `store/index.ts`, `store/slices/auth.slice.ts` are empty; `store/hooks.ts` has commented Redux hooks; `docs/index.md` documents the API folder blueprint. | Blueprint scaffolding preserved for future expansion. |

---

## 3. Feature Development Workflow

Observed end-to-end workflow followed when implementing a feature in `e-learn`:

1. **Define Routes & Navigation Constants**: Add route builders to `PATHS` in [constants/paths.ts](file:///d:/Next%20js/e-learn/constants/paths.ts), classify in `PUBLIC_ROUTES` / `PROTECTED_ROUTES` / `GUEST_ROUTES` ([constants/app-routes.ts](file:///d:/Next%20js/e-learn/constants/app-routes.ts)), and add nav/footer entries if needed.
2. **Define Types**: Create request/response/entity interfaces in `types/<domain>.ts` or `types/<domain>/<action>.ts`.
3. **Add Query Keys**: Define string constants in [constants/query-keys.ts](file:///d:/Next%20js/e-learn/constants/query-keys.ts).
4. **Create Service Object**: Add endpoint methods using `AxiosInstant` in `services/<domain>/<domain>.api.ts`.
5. **Create Thin API Hook**: Add React Query `useQuery` / `useMutation` wrappers in `hooks/api/<domain>/use-*.ts`.
6. **Create Domain/Feature Hook**: Add form state (`useForm`), toast feedback (`useToast`), locale resolution (`useLocale`), cache invalidation (`useQueryClient`), navigation (`useRouter`), and `SetServerError` handling in `hooks/<domain>/use-*.ts`.
7. **Build Feature Sections & Child Components**: Create `sections/<feature>/index.tsx` (or `<feature>.tsx`) and decompose complex UI into sibling/subfolder components. When backend endpoints aren't ready yet, render mock data from [constants/data.ts](file:///d:/Next%20js/e-learn/constants/data.ts) while keeping the React Query hook + `<LoadingState />` / `<ErrorState />` / `<EmptyState />` guards commented in place (observed in [sections/cart/index.tsx](file:///d:/Next%20js/e-learn/sections/cart/index.tsx#L13-L19), [sections/checkout/index.tsx](file:///d:/Next%20js/e-learn/sections/checkout/index.tsx#L12-L18), and [sections/courses/index.tsx](file:///d:/Next%20js/e-learn/sections/courses/index.tsx#L14-L21)).
8. **Create Thin Route Page**: Add `app/[locale]/(<group>)/<route>/page.tsx` rendering `<FeatureSection />` (optionally prefetching with `QueryClient` + `<HydrationBoundary>`).
9. **Add Translations**: Add matching namespaces/keys in `messages/en.json` and `messages/ar.json`.

---

## 4. Coding Style and Syntax Guide

Every rule below is backed by direct repository evidence.

### Component Declaration Style
- **Rule**: Mixes `export default function ComponentName(...)` (most pages, layouts, sections, and shared components) and `const ComponentName = (...) => { ... }; export default ComponentName;` (auth hooks, some sections/common components like `CourseCard`, `CartItem`, `SearchField`, `Logo`). **Named exports** (`export function ...`) are consistently used in `components/ui/*` and `sections/courses/course-details/learning/*` (`VideoPlayer`, `VideoOverlay`, `VideoControls`, `Progress`, `CourseSyllabus`, `LessonContent`, `AIAssistant`).
- **Consistency**: Feature/author-dependent (both styles coexist cleanly; `export default function` is the majority in `sections/` and `components/common/`).
- **Evidence**: [sections/auth/login.tsx](file:///d:/Next%20js/e-learn/sections/auth/login.tsx#L12) (`export default function LoginForm()`), [sections/courses/course-card.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-card.tsx#L13) (`const CourseCard = ...`), [sections/courses/course-details/learning/video-player/video-player.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/learning/video-player/video-player.tsx#L10) (`export function VideoPlayer(...)`).

### Function & Arrow Function Usage
- **Rule**: Custom hooks (`hooks/**/*`) and utility helpers (`utils/*`, `lib/*`) almost exclusively use `const name = (...) => { ... }` arrow functions (exceptions: `formatTime` in [utils/formate-time.ts](file:///d:/Next%20js/e-learn/utils/formate-time.ts#L6), `cn` in [lib/utils.ts](file:///d:/Next%20js/e-learn/lib/utils.ts#L4), and `useVideoPlayer` in [hooks/courses/use-video-player.ts](file:///d:/Next%20js/e-learn/hooks/courses/use-video-player.ts#L6)). Service methods use object literal arrow properties (`login: async (...) => { ... }`).
- **Evidence**: [hooks/auth/use-login-form.ts](file:///d:/Next%20js/e-learn/hooks/auth/use-login-form.ts#L12-L53), [services/auth/auth.api.ts](file:///d:/Next%20js/e-learn/services/auth/auth.api.ts#L10-L37).

### Naming Conventions
- **Files & Folders**: `kebab-case` everywhere (`use-login-form.ts`, `course-purchase-card.tsx`, `rhf-text-field.tsx`, `loading-state.tsx`). *Single observed exception*: `components/common/CourseLevelBadgs/index.tsx` (PascalCase + typo).
- **Components & Hooks**: `PascalCase` for components (`CoursePurchaseCard`, `TotalSection`); `camelCase` prefixed with `use` for hooks (`useLoginForm`, `useAddToCart`, `useGetAllCourses`; *exception*: `UseGetCarListApi` in [hooks/api/cart/use-cart-api.ts](file:///d:/Next%20js/e-learn/hooks/api/cart/use-cart-api.ts#L18)).
- **Constants**: `UPPER_SNAKE_CASE` for route lists, query keys, token keys, default pagination, and static module data (`PUBLIC_ROUTES`, `LOGIN_QUERY_KEY`, `ACCESS_TOKEN`, `DEFAULT_PAGINATION`, `LESSON_CONTENT`); `camelCase` for UI option/link arrays (`navLinks`, `footerLinks`, `courses`, `categories`).
- **Event Handlers**: Named `on<Action>Clicked` for navigation/toggle callbacks (`onForgetPasswordClicked`, `onRegisterClicked`, `onHaveAccountClicked`, `onToggleIconClicked`) and `onSubmit` / `handleSubmit` for forms, or `<action>Handler` (`logoutHandler`).
- **Props Interfaces**: Inline `interface Props` or `interface IProps` / `interface Iprops` / `interface <ComponentName>Props` directly above the component, destructured in the function signature.

### Import Ordering & Grouping
- **Rule**: Imports generally follow: `"use client";` directive -> React / Next.js / third-party packages (`lucide-react`, `next-intl`, `react-hook-form`, `@tanstack/react-query`) -> `@/` internal aliases (`@/components/*`, `@/hooks/*`, `@/services/*`, `@/types/*`, `@/constants/*`, `@/utils/*`) -> relative `./` sibling imports.
- **Evidence**: [sections/courses/course-details/instructor/index.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/instructor/index.tsx#L1-L8), [sections/courses/course-details/learning/video-player/video-player.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/learning/video-player/video-player.tsx#L1-L7).

### Conditional Rendering, Mapping & Defensive Access
- **Conditional Rendering**: Short-circuit `&&` for optional blocks/badges/errors, early `return` in page sections for `isPending` / `error` / `!data` states, and ternary expressions for binary states (`isActive ? ... : ...`, `isPlaying ? ... : ...`).
- **Defensive Chaining**: Heavy use of optional chaining `?.` on API/props data (`course?.images`, `response?.data`, `error?.message[locale]`, `data?.courses.map(...)`).
- **Array Mapping**: `.map((item) => (...))` with immediate destructuring in callback params when concise:
  ```tsx
  // Observed in components/layout/header/header-nav.tsx & course-purchase-card.tsx
  {navLinks.map(({ label, href }) => (
    <Link prefetch key={label} href={href} ...>
      {label}
    </Link>
  ))}
  ```
- **Styling & Class Merging**: Template literals with ternary conditionals are standard for dynamic Tailwind classes in sections/components (e.g., `MobileNav`, `HeaderNav`, `CheckoutSteps`); `cn()` from `@/lib/utils` is used in `components/ui/*` and variant-driven shared components (`StatusBadge`, `Tag`, `Progress`, `Loader`, `UserAvatar`).

### Formatting & Visual Separators
- **Indentation & Quotes**: 2 spaces, double quotes `"` (occasional single quotes in older/copied snippets like `not-found.tsx` or `loading-screen.tsx`), semicolons included.
- **Section Comments**: `//=================== AUTH KEYS =====================` or `//=============================================` dividers appear in `constants/query-keys.ts`, `types/course.ts`, `types/cart.ts`, `mobile-nav.tsx`, and `instructor/index.tsx`.

---

## 5. API and Data Handling Patterns

### Axios Configuration & Interceptors
- **Base Instance** ([lib/axios/instance.ts](file:///d:/Next%20js/e-learn/lib/axios/instance.ts#L4-L7)):
  ```ts
  export const AxiosInstant: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_LOCAL_API_URL,
  });
  ```
- **Barrel Side-Effect** ([lib/axios/index.ts](file:///d:/Next%20js/e-learn/lib/axios/index.ts)): Exports `AxiosInstant` and imports `./interceptor` so callers always import `@/lib/axios`.
- **Request & Response Interceptors** ([lib/axios/interceptor.ts](file:///d:/Next%20js/e-learn/lib/axios/interceptor.ts)):
  - Request: Reads `getToken()` from cookie `ACCESS_TOKEN`; if present, sets `Authorization: Bearer ${accessToken}`.
  - Response: Passes `response` through; on `error?.response?.status === 401`, removes `ACCESS_TOKEN` cookie and redirects via `window.location.href = "/login"`; rejects all errors with `normalizeAxiosError(error)`.
- **Error Normalization** ([lib/axios/helper.ts](file:///d:/Next%20js/e-learn/lib/axios/helper.ts#L3-L48)):
  - Converts network failures and API responses into a uniform `AppError` shape:
    ```ts
    export interface AppError {
      message: { en: string; ar: string };
      status: number | null;
      code?: string;
      errors?: Record<string, string[]>;
    }
    ```

### Service Layer Pattern
- **Rule**: Each domain exposes a plain object (`<Domain>ApiEndpoints`) containing `async` arrow functions that call `AxiosInstant.<method>` and unwrap `response?.data`.
- **Evidence**:
  - `POST` payload: `AxiosInstant.post("/login", data)` ([services/auth/auth.api.ts](file:///d:/Next%20js/e-learn/services/auth/auth.api.ts#L16-L19))
  - `GET` with query params: `AxiosInstant.get("/courses", { params })` ([services/courses/courses.api.ts](file:///d:/Next%20js/e-learn/services/courses/courses.api.ts#L8-L11))
  - `DELETE` with body: `AxiosInstant.delete("/delete-course", { data })` ([services/cart/cart.api.ts](file:///d:/Next%20js/e-learn/services/cart/cart.api.ts#L24-L31))

---

## 6. React Query Patterns

### Global Defaults ([providers/query-provider.tsx](file:///d:/Next%20js/e-learn/providers/query-provider.tsx#L12-L23))
- `staleTime: 1000 * 60 * 5` (5 minutes), `retry: 1`, `refetchOnWindowFocus: false`, plus `<ReactQueryDevtools initialIsOpen={false} />`.

### Query Keys ([constants/query-keys.ts](file:///d:/Next%20js/e-learn/constants/query-keys.ts))
- Flat exported string constants (`ALL_COURSES_QUERY_KEYS`, `COURSE_DETAILS_QUERY_KEYS`, `ALL_CART_COURSES_QUERY_KEYS`, `LOGIN_QUERY_KEY`, etc.), wrapped in array keys inside hooks: `[ALL_COURSES_QUERY_KEYS, params]` or `[ALL_CART_COURSES_QUERY_KEYS, params]`.

### Two-Tier Hook Separation
1. **API Hooks (`hooks/api/<domain>/`)**: Pure React Query definitions with explicit generic types (`useMutation<TResponse, AppError, TRequest>` or `useQuery<TResponse, AppError>`) and **zero UI side effects**:
   ```ts
   // hooks/api/courses/use-courses-api.ts
   export const useGetAllCourses = ({
     params,
     enabled = true,
   }: IGetCourseRequest = {}) => {
     return useQuery<CoursesResponse, AppError>({
       queryKey: [ALL_COURSES_QUERY_KEYS, params],
       queryFn: () => CoursesApiEndpoints.getAllCourses(params ?? {}),
       enabled,
       staleTime: 1000 * 60 * 5,
     });
   };
   ```
2. **Feature Hooks (`hooks/<domain>/`)**: Consume the API hook, execute `mutate(payload, { onSuccess, onError })`, call `queryClient.invalidateQueries({ queryKey: [...] })`, show `ToastSuccess` / `ToastError`, map server validation errors, and navigate:
   ```ts
   // hooks/cart/use-add-to-cart.ts
   mutate(course, {
     onSuccess: (response) => {
       queryClient.invalidateQueries({ queryKey: [ALL_CART_COURSES_QUERY_KEYS] });
       ToastSuccess(response?.message[locale] || "Courses added to cart successfully ");
     },
     onError: (error) => {
       ToastError(error?.message[locale] || "Something went wrong");
     },
   });
   ```

### SSR Prefetching & UI Feedback States
- **SSR Prefetch** ([app/[locale]/(main)/courses/page.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/(main)/courses/page.tsx), [cart/page.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/(main)/cart/page.tsx), [checkout/page.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/(main)/checkout/page.tsx)): Instantiates `new QueryClient()`, calls `queryClient.prefetchQuery(...)` (note: currently unawaited in observed pages), and passes `dehydrate(queryClient)` into `<HydrationBoundary>`.
- **Client State Guards**: Standardized early returns in section roots using `<LoadingState />`, `<ErrorState />`, and `<EmptyState />` from `@/components/feedback/*`.

---

## 7. Forms and Validation Guide

### Architecture
- **Library**: `react-hook-form` (`useForm`, `FormProvider`, `Controller`, `useFormContext`). **No Zod/Yup/Valibot** is used anywhere in the repository.
- **Form Wrapper** ([components/form/form-provider.tsx](file:///d:/Next%20js/e-learn/components/form/form-provider.tsx)): Wraps `<Form {...methods}><form onSubmit={methods.handleSubmit(onSubmit)}>{children}</form></Form>`.
- **Field Components (`components/form/rhf-*.tsx`)**: Every input (`RhfTextField`, `RhfPasswordField`, `RhfCheckBox`, `RhfRadioGroup`, `RhfSelect`, `RhfTextareaField`) reads `control` via `useFormContext()`, binds with `<Controller>`, renders `<Label>` + `<Required />` when `required` is true, and displays `<FieldError>{error?.message || helperText}</FieldError>`.
- **Client Validation**: Built directly into each `Rhf*` component's `Controller` `rules`:
  - `required`: `required ? \`this field ( ${label || name} ) is required\` : false`
  - `RhfPasswordField` ([components/form/rhf-password-field.tsx](file:///d:/Next%20js/e-learn/components/form/rhf-password-field.tsx#L33-L70)): `minLength` (default `3`), `maxLength` (default `10`), `compareWith` cross-field `validate`, password visibility eye toggle, and optional `<PasswordStrength length={field.value.length} />`.
  - `RhfTextField` ([components/form/rhf-text-field.tsx](file:///d:/Next%20js/e-learn/components/form/rhf-text-field.tsx#L59-L71)): When `type="number"`, blurs on wheel and strips non-digits via `value.replace(/[^0-9]/g, "")`.
- **Default Values**: Auth forms and `AddComment` call `useForm<TRequest>()` with no `defaultValues`; `PaymentForm` ([sections/checkout/payment-form.tsx](file:///d:/Next%20js/e-learn/sections/checkout/payment-form.tsx#L17-L24)) explicitly supplies `defaultValues`.
- **Submission & Server Errors**: Domain hook passes `setError` to `SetServerError(error?.errors, setError, locale)` ([utils/set-server-error.ts](file:///d:/Next%20js/e-learn/utils/set-server-error.ts)) alongside `ToastError(error?.message[locale])`. Submit buttons use `<LoadingButton disabled={isPending} isLoading={isPending}>`.

---

## 8. Authentication Flow

1. **Token Persistence** ([lib/auth/tokens.ts](file:///d:/Next%20js/e-learn/lib/auth/tokens.ts)): Uses `js-cookie` under key `ACCESS_TOKEN = "ACCESS_TOKEN"`.
2. **Login** ([hooks/auth/use-login-form.ts](file:///d:/Next%20js/e-learn/hooks/auth/use-login-form.ts#L22-L34)): Submits `LoginRequest` (`{ phone, password }`) -> on success: `ToastSuccess(t("successMsg"))`, `setToken(ACCESS_TOKEN, response?.token)`, `router.push(PATHS.home)`.
3. **Register -> Login** ([hooks/auth/use-register-form.ts](file:///d:/Next%20js/e-learn/hooks/auth/use-register-form.ts#L21-L32)): Submits `RegisterRequest` -> toasts and redirects to `PATHS.auth.login`.
4. **Forgot Password (OTP -> Reset Password)** ([hooks/auth/use-otp-form.ts](file:///d:/Next%20js/e-learn/hooks/auth/use-otp-form.ts) -> [hooks/auth/use-reset-password.ts](file:///d:/Next%20js/e-learn/hooks/auth/use-reset-password.ts)): Sends email to `/send-verification-code` -> redirects to `PATHS.auth.changePassword` -> submits `{ code, email, password, password_confirmation }` to `/reset-password` -> redirects to `PATHS.auth.login`.
5. **Logout** ([hooks/auth/use-logout.ts](file:///d:/Next%20js/e-learn/hooks/auth/use-logout.ts)): Checks `getToken()`, calls `POST /logout`, removes cookie `removeToken(ACCESS_TOKEN)`, toasts, redirects to `PATHS.auth.login`.
6. **Edge Route Guard** ([middleware.ts](file:///d:/Next%20js/e-learn/middleware.ts)):
   - Extracts `ACCESS_TOKEN` cookie, strips locale prefix via `removeLocales(pathname)`, resolves `locale` via `getLocale(pathname)`.
   - If authenticated (`accessToken` present) on `GUEST_ROUTES` (`/login`, `/register`, `/change-password`, `/otp`) -> redirects to `/${locale}${PATHS.home}`.
   - If unauthenticated on `PROTECTED_ROUTES` -> redirects to `/${locale}${PATHS.auth.login}` (currently `PROTECTED_ROUTES = []` in [constants/app-routes.ts](file:///d:/Next%20js/e-learn/constants/app-routes.ts#L14-L15)).
   - Otherwise delegates to `intlMiddleware(request)`.
7. **Header UI Toggle** ([components/layout/header/index.tsx](file:///d:/Next%20js/e-learn/components/layout/header/index.tsx#L11)): Reads `getToken()` client-side and passes `token` to `HeaderActions` (shows `Login` button vs `Logout` `LoadingButton`) and `MobileNav`.

---

## 9. Internationalization Guide

- **Configuration**:
  - [next.config.mjs](file:///d:/Next%20js/e-learn/next.config.mjs): Wrapped with `createNextIntlPlugin()`.
  - [i18n/routing.ts](file:///d:/Next%20js/e-learn/i18n/routing.ts): `locales: ["en", "ar"]`, `defaultLocale: "en"`, `localePrefix: "always"`.
  - [i18n/request.ts](file:///d:/Next%20js/e-learn/i18n/request.ts): Dynamically imports `../messages/${locale}.json`.
  - [i18n/navigation.ts](file:///d:/Next%20js/e-learn/i18n/navigation.ts): Exports locale-aware `{ Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)`.
- **RTL/LTR**: Handled at `<html>` in [app/[locale]/layout.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/layout.tsx#L35-L42) (`const dir = locale === "ar" ? "rtl" : "ltr"`). Logical margin utilities (`ms-1`) are used in `Rhf*` errors and `<Required />`, while physical `left`/`right` positioning still appears in drawers and icons.
- **Dictionaries**: [messages/en.json](file:///d:/Next%20js/e-learn/messages/en.json) & [messages/ar.json](file:///d:/Next%20js/e-learn/messages/ar.json) organized by PascalCase page/feature namespaces (`Login`, `Register`, `Otp`, `ResetPassword`, `Logout`) plus lowercase `common` and `courses.comments`.
- **Component & Hook Access**:
  - UI text: `const t = useTranslations("Namespace");` -> `t("field.label")`, `t("successMsg")`.
  - Bilingual API messages (`{ en, ar }`): `const locale = useLocale() as TLocale;` -> `error?.message[locale]`, `response?.message[locale]`.
- **Observed Gaps**:
  - No language switcher UI component is implemented yet.
  - Most hooks/components use `useRouter` from `"next/navigation"` instead of `@/i18n/navigation` (only [header-nav.tsx](file:///d:/Next%20js/e-learn/components/layout/header/header-nav.tsx#L2) uses `@/i18n/navigation`).
  - Marketing/commerce sections (`home/*`, `courses/*`, `cart/*`, `checkout/*`, `shipping/*`, `header/*`, `footer/*`) currently use hardcoded strings rather than `useTranslations`.

---

## 10. Real Feature Implementation Examples

### Example A: Auth Login (Complete Vertical Slice)
- **Dependency Map**:
  - [app/[locale]/(auth)/login/page.tsx](file:///d:/Next%20js/e-learn/app/%5Blocale%5D/(auth)/login/page.tsx) -> [sections/auth/login.tsx](file:///d:/Next%20js/e-learn/sections/auth/login.tsx) (`LoginForm`)
  - `LoginForm` -> [hooks/auth/use-login-form.ts](file:///d:/Next%20js/e-learn/hooks/auth/use-login-form.ts) + [components/form/*](file:///d:/Next%20js/e-learn/components/form/form-provider.tsx) + [components/common/auth-form-header/index.tsx](file:///d:/Next%20js/e-learn/components/common/auth-form-header/index.tsx) + [components/common/loading-button/index.tsx](file:///d:/Next%20js/e-learn/components/common/loading-button/index.tsx)
  - `useLoginForm` -> [hooks/api/auth/use-login.ts](file:///d:/Next%20js/e-learn/hooks/api/auth/use-login.ts) + `useToast` + `SetServerError` + `setToken`
  - `useLogin` -> [services/auth/auth.api.ts](file:///d:/Next%20js/e-learn/services/auth/auth.api.ts) (`AuthApiEndpoints.login`) -> `AxiosInstant.post("/login", data)`

### Example B: Courses Catalog & Responsive Filter Sidebar
- **Dependency Map**:
  ```mermaid
  flowchart LR
      P["app/[locale]/(main)/courses/page.tsx (SSR prefetch + HydrationBoundary)"] --> S["sections/courses/index.tsx"]
      S --> SB["CoursesSidebar (Desktop)"]
      S --> MSB["MobileCoursesSidebar (Portal Drawer + FloatingBtn)"]
      SB --> SBC["CoursesSidebarContent (RHF + Radix Accordion)"]
      MSB --> SBC
      S --> CS["CoursesSection (3-col Grid)"]
      CS --> CC["CourseCard (Image + AddToCart + CourseLevelBadge + Rating)"]
      CC --> H1["hooks/cart/use-add-to-cart.ts -> useAddToCartApi -> CartApiEndpoints.addToCart"]
  ```
- **Notes**: `CoursesPage` currently uses `courses` from `constants/data.ts` with `useGetAllCourses` + `<LoadingState />`/`<ErrorState />`/`<EmptyState />` commented in place ready for live API switch-over.

### Example C: Course Details, Comments Mutation & Learning Player
- **Course Details** ([sections/courses/course-details/index.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/index.tsx)): Composes `<CourseHero>` (`ImageSlider` + `DetailsSide` + `CoursePurchaseCard` -> `CoursePurchaseActions`), `<CourseCurriculum>`, `<CourseInstructor>` (with `InstructorStat`), and `<CourseReviews>` (`AddComment` + `ReviewCard`).
- **Comments Mutation**: [add-review.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/reviews/add-review.tsx) -> [use-add-comment.ts](file:///d:/Next%20js/e-learn/hooks/courses/use-add-comment.ts) (invalidates `[COURSE_DETAILS_QUERY_KEYS]`) -> [use-comments.ts](file:///d:/Next%20js/e-learn/hooks/api/courses/use-comments.ts) -> [comments.ts](file:///d:/Next%20js/e-learn/services/courses/comments.ts).
- **Learning View** ([sections/courses/course-details/learning/index.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/learning/index.tsx)): 2-column grid (`lg:grid-cols-[minmax(0,1fr)_360px]`) combining `<VideoPlayer />`, `<LessonContent />`, `<CourseSyllabus />`, and `<AIAssistant />`.

### Example D: Cart, Checkout & Shipping
- **Cart** ([sections/cart/index.tsx](file:///d:/Next%20js/e-learn/sections/cart/index.tsx)): 12-column split (`7` `CartItems` -> `CartItem` calling `useDeleteFromCart`, `5` `CartSummary` -> shared `<TotalSection />`).
- **Checkout** ([sections/checkout/index.tsx](file:///d:/Next%20js/e-learn/sections/checkout/index.tsx)): 12-column split (`7` `PaymentForm` using `FormProvider` + `RhfTextField`, `5` `OrderSummary` -> `SummaryCard` + shared `<TotalSection />`).
- **Shipping/Success** ([sections/shipping/index.tsx](file:///d:/Next%20js/e-learn/sections/shipping/index.tsx)): Composes `SuccessHeader`, `OrderProgress`, `MainCourseCard`, inline order summary card, and `RecommendedCourses`.

---

## 11. Component Design Philosophy & Clean Code Principles

### 1. When You Split Components vs. Keep Them Unified
Your codebase follows a pragmatic **complexity-threshold philosophy**, explicitly documented in your own inline comments inside `learning/`:
- **Split when sub-parts have distinct layout zones, independent state/refs, or reuse**:
  - **Header** ([components/layout/header/index.tsx](file:///d:/Next%20js/e-learn/components/layout/header/index.tsx)): Split into 5 single-purpose siblings (`Logo`, `HeaderNav`, `SearchField`, `HeaderActions`, `MobileNav`) so the parent is a pure 28-line structural shell.
  - **Footer** ([components/layout/footer/index.tsx](file:///d:/Next%20js/e-learn/components/layout/footer/index.tsx)): Parameterized `<FooterLinks title="..." links={...} />` once for both Quick Links and Resources instead of duplicating list markup, while keeping `FooterSocials` separate.
  - **Responsive Filter Sidebar** ([courses-side-bar/](file:///d:/Next%20js/e-learn/sections/courses/courses-side-bar/courses-sidebar.tsx)): Extracted `CoursesSidebarContent` once and mounted it inside both desktop `<CoursesSidebar>` and portal-based `<MobileCoursesSidebar>`.
  - **Custom Video Player** ([video-player/](file:///d:/Next%20js/e-learn/sections/courses/course-details/learning/video-player/video-player.tsx)): Because it manages player refs, fullscreen, scrub state, and layered z-index surfaces, it is cleanly split into `useVideoPlayer` hook (state/refs/callbacks) + `VideoPlayer` (composition) + `VideoOverlay` (click/loading/badge layer) + `VideoControls` (scrubber/buttons) + `Progress` (reusable bar) + `icons.ts` + `types.ts`.
- **Keep unified when sub-parts share simple local state and aren't reused**:
  - In [course-layout.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/learning/course-layout.tsx#L19), [content.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/learning/content.tsx#L18-L22), and [assistant.tsx](file:///d:/Next%20js/e-learn/sections/courses/course-details/learning/assistant.tsx#L14), you deliberately kept each module as a **single file** (at most extracting a tiny local helper like `StatusIcon` inside `course-layout.tsx`), explicitly noting: *"كمبوننت واحد: هيدر التقدم + قايمة الدروس، من غير تقسيم لملفات فرعية"*.
  - Similarly, Home sections (`HeroSection`, `CategoriesSection`, `FeaturedCourses`, `WhyChooseUs`, `CommonQuestions`, `LearnerVoices`) are self-contained 70–120 line section files with co-located data arrays rather than tiny over-fragmented card files.

### 2. Shared `components/` vs. Feature `sections/` Placement Rule
- Move to `components/common/` when used across **multiple features** (`TotalSection` shared by Cart & Checkout; `SectionHeader` shared by Cart, Checkout, CourseDetails; `CourseLevelBadge` shared by CourseCard, CoursesSidebar, CartItem; `LoadingButton` shared by Auth, Header, Comments, Checkout).
- Keep inside `sections/<feature>/` when tied to one page/feature (`SummaryCard`, `InstructorStat`, `ReviewCard`, `VideoOverlay`).

### 3. UI vs. Logic Separation
- **Auth & Mutations**: Section JSX never imports `AxiosInstant` or `useMutation` directly; it calls a single domain hook (`useLoginForm`, `useAddToCart`, `useAddComment`) and receives `{ methods, onSubmit, isPending, ...actions }` or `{ action, isPending }`.
- **Presentational Leaves**: `ReviewCard`, `SummaryCard`, `InstructorStat`, `TotalSection`, `FooterLinks`, `DetailsSide`, `CourseCurriculum` are pure prop-driven renderers with zero hooks or side effects.

---

## 12. Common Patterns and Exceptions

| Area | Consistent Project-Wide Convention | Observed Exceptions / Nuances |
| :--- | :--- | :--- |
| **API Layer** | `services/<domain>/*.api.ts` object + `hooks/api/<domain>/*` React Query wrapper + `hooks/<domain>/*` side-effect hook. | `useLogin` / `useRegister` / `useOtp` / `useResetPassword` / `useLogOut` use `default` exports; `use-cart-api.ts` & `use-courses-api.ts` use named exports (`UseGetCarListApi` has leading capital `U`). |
| **Form Handling** | `FormProvider` + `Rhf*` components + `Controller` inline `rules` + `SetServerError`. | `PaymentForm` keeps `useForm` + `defaultValues` inline in the section; `AddComment` uses `name="comment"` in JSX while `IcommentReq` types `comment_msg`. |
| **Navigation** | `PATHS` constants + `Link` / `useRouter`. | `HeaderNav` uses `@/i18n/navigation`; `MobileNav`, `Logo`, `FooterLinks` use `next/link`; `HeaderActions`, `useLoginForm`, `CartSummary`, `CourseInstructor` use `next/navigation`'s `useRouter`. |
| **Data Mocking** | Commented `useQuery` + `LoadingState`/`ErrorState`/`EmptyState` above `constants/data.ts` fallback. | `CourseDetails` & `LearningView` index `courses[+id]` directly instead of `.find(c => c.id === +id)`. |
| **Unused Scaffolds** | Empty blueprint files preserved for planned features (`store/`, `auth-provider.tsx`, `redux-provider.tsx`, `config/env.ts`, `components/navigation/`, `utils/{debounce,format-date,format-price,truncate-text}.ts`). | `utils/set-server-error.ts` still imports `TLocale` from `@/hooks/common/use-locales` (now located in `utils/locales.ts`). |

---

## 13. Step-by-Step Checklist for Implementing Any New Feature

- [ ] **1. Constants & Routes**: Add route path(s) to `PATHS` in `constants/paths.ts`, register in `PUBLIC_ROUTES` / `PROTECTED_ROUTES` / `GUEST_ROUTES` (`constants/app-routes.ts`), and add query key string(s) to `constants/query-keys.ts`.
- [ ] **2. Types**: Add request/response/entity interfaces in `types/<domain>.ts` (or `types/<domain>/<action>.ts`) using `LocalizedMessage` (`{ en, ar }`) for API messages.
- [ ] **3. Service Endpoints**: Create `services/<domain>/<domain>.api.ts` exporting `<Domain>ApiEndpoints` using `AxiosInstant` and returning `response?.data`.
- [ ] **4. Thin React Query Hooks**: Create `hooks/api/<domain>/use-<feature>-api.ts` wrapping `useQuery<TResponse, AppError>` / `useMutation<TResponse, AppError, TRequest>` with no side effects.
- [ ] **5. Domain Logic Hook**: Create `hooks/<domain>/use-<action>.ts` owning `useForm<TRequest>()` (if form), `useToast()`, `useLocale() as TLocale`, `useTranslations()`, `useQueryClient()`, and `onSubmit`/`handler` with `onSuccess` (invalidate + toast + redirect/token) and `onError` (`ToastError(error?.message[locale])` + `SetServerError`).
- [ ] **6. Feature Section & Components**: Build `sections/<feature>/index.tsx`. Use `<LoadingState />`, `<ErrorState />`, `<EmptyState />` early returns for queries. Keep simple single-purpose blocks inline (~40–115 lines); extract child components only for distinct layout columns, shared sub-blocks, or complex state/refs. Promote only multi-feature components to `components/common/`.
- [ ] **7. Forms (if applicable)**: Wrap with `<FormProvider methods={methods} onSubmit={onSubmit}>`, use `<RhfTextField>`, `<RhfPasswordField>`, `<RhfSelect>`, `<RhfCheckBox>`, `<RhfRadioGroup>`, `<RhfTextareaField>` with `required` / built-in rules, and submit with `<LoadingButton>`.
- [ ] **8. Route Page**: Create `app/[locale]/(<group>)/<route>/page.tsx` rendering the section (adding `QueryClient.prefetchQuery` + `<HydrationBoundary>` when SSR prefetching).
- [ ] **9. Translations**: Add matching namespace keys to both `messages/en.json` and `messages/ar.json`.

---

## 14. Readiness Assessment (Section 10)

**Can I now build a completely new feature in your new project using your exact architecture, coding style, syntax, API handling, and component design philosophy?**

**Yes — with 4 explicit design choices to confirm when starting the new project:**
1. **Router Helper**: Whether to standardize all `useRouter`/`Link` calls on `@/i18n/navigation` (like `HeaderNav`) or keep `next/navigation` for programmatic redirects.
2. **Redux vs. React Query + Cookies**: Whether `store/` and `auth-provider.tsx` will be populated with Redux Toolkit in the new project or omitted in favor of the current React Query + `js-cookie` approach.
3. **Validation Scale**: Whether to keep your current `Rhf*` `Controller` `rules` + `SetServerError` pattern, or add a resolver only for complex multi-field schemas.
4. **Full i18n Coverage**: Whether every new section (including marketing/commerce/nav/footer) should use `useTranslations` from day one instead of starting with hardcoded English strings.
