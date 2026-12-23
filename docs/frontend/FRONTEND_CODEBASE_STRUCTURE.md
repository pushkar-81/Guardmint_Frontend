# Frontend Codebase Structure

Repository root: `guardmint_frontend`.

## Root files

| Path | Responsibility |
| --- | --- |
| `package.json` | Scripts and dependencies |
| `vite.config.ts` | Lovable TanStack Start Vite config; server entry `server` |
| `tsconfig.json` | TypeScript and `@/` path alias |
| `vitest.config.ts` | Unit tests |
| `eslint.config.js` | Lint rules |
| `components.json` | shadcn-style UI config |
| `drizzle.config.ts` | Drizzle Kit PostgreSQL config; migration URL from `LOVABLE_DB_MIGRATION_URL` |
| `bun.lock` / `package-lock.json` | Lockfiles |
| `AGENTS.md` | Product and security rules for contributors |
| `roadmap.md` | Feature checklist |
| `.env` | Local environment; gitignored. Do not commit secrets |
| `README.md` | Short Lovable project readme |

## `src/`

| Path | Responsibility |
| --- | --- |
| `src/router.tsx` | Router and QueryClient factory |
| `src/start.ts` | Start middleware registration |
| `src/server.ts` | SSR fetch wrapper |
| `src/routeTree.gen.ts` | Generated route tree |
| `src/styles.css` | Global styles and design tokens |
| `src/routes/` | File-based routes |
| `src/components/` | UI, app, case, landing, brand |
| `src/lib/` | Domain logic and data hooks |
| `src/integrations/` | Supabase and Lovable clients |
| `src/hooks/use-mobile.tsx` | Mobile breakpoint hook |
| `src/assets/` | Explainer media metadata |
| `src/test/` | Unit and routing tests |

## Routes

`src/routes/README.md` describes TanStack file routing. `__root.tsx` is the document shell. `_authenticated/route.tsx` is the auth gate and `AppShell` layout. `_authenticated/app/*` contains workspace pages.

## Libraries

| File | Responsibility |
| --- | --- |
| `src/lib/db.ts` | Supabase query hooks, role helpers, audit event logging |
| `src/lib/rules.ts` | Deterministic GM-01 to GM-09 engine |
| `src/lib/importer.ts` | Evidence row validation and conflict detection |
| `src/lib/report.ts` | Report snapshot, PDF, access-register export |
| `src/lib/catalog.ts` | Connector catalogue and availability labels |
| `src/lib/connectors.functions.ts` | Authenticated server functions |
| `src/lib/connectors/*` | Registry, allow-list, scopes, GitHub, Stripe, collection |
| `src/lib/guidance.ts` | Onboarding copy registry |
| `src/lib/field-examples.ts` | Field helper text |
| `src/lib/presentation.ts` | Product presentation content |
| `src/lib/page-head.ts` | Workspace document titles |
| `src/lib/error-capture.ts` / `error-page.ts` | SSR error capture and HTML |
| `src/lib/lovable-error-reporting.ts` | Client error reporting |
| `src/lib/utils.ts` | Class name helper |

## Integrations

| File | Responsibility |
| --- | --- |
| `src/integrations/supabase/client.ts` | Browser/SSR Supabase client |
| `src/integrations/supabase/client.server.ts` | Server client helper |
| `src/integrations/supabase/auth-middleware.ts` | Server-function JWT guard |
| `src/integrations/supabase/auth-attacher.ts` | Attach bearer token to server functions |
| `src/integrations/supabase/previewAuthStorage.ts` | Preview iframe auth storage |
| `src/integrations/supabase/types.ts` | Generated Database types |
| `src/integrations/supabase/cron-auth.ts` | Cron auth helper present in the generated integration set |
| `src/integrations/lovable/index.ts` | Lovable OAuth wrapper |

## Database assets

| Path | Responsibility |
| --- | --- |
| `drizzle/migrations/*.sql` | Authoritative schema, RLS, seed demo data |
| `drizzle/schema.ts` | Intentionally blank generated placeholder |
| `supabase/config.toml` | Supabase project id only |

## Tests

| File | Coverage |
| --- | --- |
| `src/test/rules.test.ts` | Rules engine |
| `src/test/importer.test.ts` | Evidence importer |
| `src/test/connectors.test.ts` | Connector collection helpers |
| `src/test/app-routing.test.tsx` | Routing |
| `src/test/setup.ts` | Test setup |

## Generated and vendor directories

`node_modules/`, `.output/`, `.tanstack/`, and `.nitro/` are build or install artefacts and are not part of the documented application source.
