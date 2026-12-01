# Repository Instructions for AI Agents

## Mandatory Reference Reading

Before implementing, modifying, or reviewing any application feature in this repository, **you MUST read [`docs/engineering-reference.md`](docs/engineering-reference.md) completely** and follow its architecture, layer boundaries, coding conventions, API pipeline, hooks composition, and component design philosophy.

Also review [`docs/architecture.md`](docs/architecture.md) for the exact Phase 1 infrastructure setup, file locations, and implemented conventions.

---

## Core Architectural Rules

1. **4-Layer Data & Action Flow**:
   - `lib/axios/` (`AxiosInstant` + interceptors + `normalizeAxiosError`) -> `services/<domain>/<domain>.api.ts` (`<Domain>ApiEndpoints`) -> `hooks/api/<domain>/use-*.ts` (pure React Query `useQuery` / `useMutation`, **zero UI side effects**) -> `hooks/<domain>/use-*.ts` (React Hook Form, toasts via `useToast()`, `SetServerError`, `queryClient.invalidateQueries()`, navigation).
   - Never import `AxiosInstant` or call `useMutation` / `useQuery` directly inside `sections/` or `components/` JSX when a domain hook belongs in `hooks/`.

2. **Routing & Internationalization (`next-intl`)**:
   - Always import `Link`, `useRouter`, `usePathname`, `redirect`, and `getPathname` from `@/i18n/navigation` (never from `next/link` or `next/navigation`).
   - Add new route builders to `PATHS` in `constants/paths.ts` and register access rules in `constants/app-routes.ts` (`PUBLIC_ROUTES`, `PROTECTED_ROUTES`, `GUEST_ROUTES`).
   - Never hardcode user-facing copy. Add matching keys to both `messages/en.json` and `messages/ar.json` and consume via `useTranslations(...)` (or `getTranslations(...)` on the server).
   - Use Tailwind CSS logical directional utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`) so English (`ltr`) and Arabic (`rtl`) render symmetrically.

3. **Forms & Validation**:
   - Use `react-hook-form` with `<FormProvider>` and `@/components/form/rhf-*` field wrappers (`RhfTextField`, `RhfPasswordField`, `RhfTextareaField`, `RhfCheckBox`, `RhfRadioGroup`, `RhfSelect`).
   - Pass backend `422` validation errors (`error.errors`) to `SetServerError(error?.errors, setError, locale)` alongside `ToastError(getErrorMessage(error, locale, ...))`.
   - Use `<LoadingButton isLoading={isPending}>` for form submission buttons.

4. **Component Design & Placement**:
   - Pages in `app/[locale]/**` must remain thin entry wrappers rendering sections from `sections/<feature>/` (with optional server `QueryClient` prefetch + `<HydrationBoundary>`).
   - Keep feature-specific UI inside `sections/<feature>/`. Only promote components to `components/common/` when shared across 2 or more features.
   - Follow the complexity-threshold splitting rule from `docs/engineering-reference.md` §11: keep simple, single-purpose UI blocks unified rather than over-fragmenting; split only for distinct layout columns, independent state/refs, or reuse.

5. **Environment & Types**:
   - Access environment variables exclusively via `env` in `config/env.ts` (never scatter raw `process.env.*` reads).
   - Maintain strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`). Do not introduce `any` or suppress type checks without justification.

---

## Verification Commands

Run all checks after modifying code:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```
