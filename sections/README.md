# Feature Sections Layer (`sections/`)

Place feature-specific UI compositions here, grouped by domain:

```
sections/
  <feature>/
    index.tsx
    <sub-component>.tsx
```

## Conventions

- Pages in `app/[locale]/**` should remain thin entry points that render a `<FeatureSection />` from `sections/`.
- Keep single-purpose sub-blocks inline when under ~115 lines and not reused; extract child components only for distinct layout columns, shared sub-blocks, or complex state/refs.
- Never import `AxiosInstant` or `useMutation` directly in section JSX; consume a single domain hook from `hooks/<domain>/`.
- Promote a component to `components/common/` only when shared across 2 or more features.
