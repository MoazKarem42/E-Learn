# Hooks Layer (`hooks/`)

Follow the strict two-tier separation documented in `docs/engineering-reference.md`:

1. **`hooks/api/<domain>/use-*.ts`** — Thin React Query wrappers (`useQuery<TResponse, AppError>`, `useMutation<TResponse, AppError, TRequest>`). Zero UI side effects (no toasts, no routing, no form state).
2. **`hooks/<domain>/use-*.ts`** — Feature/domain hooks composing API hooks with React Hook Form, `useToast()`, `useTranslations()`, `useLocale()`, `useQueryClient().invalidateQueries()`, `SetServerError`, and `@/i18n/navigation` redirects.
3. **`hooks/ui/`** — Reusable UI hooks (e.g., `use-toast.ts`).
