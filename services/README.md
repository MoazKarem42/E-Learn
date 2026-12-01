# Services Layer (`services/`)

Organize API service objects strictly by domain:

```
services/
  <domain>/
    <domain>.api.ts
```

## Conventions

- Always import `AxiosInstant` from `@/lib/axios` (never raw `axios` directly) so auth headers and error normalization are guaranteed.
- Export a plain object named `<Domain>ApiEndpoints` containing `async` arrow methods.
- Unwrap and return `response?.data` directly (typed with `ApiResponse<T>` or `PaginatedResponse<T>` from `@/types/api`).
- Do **not** trigger toasts, navigation, or React Query calls inside `services/`.
