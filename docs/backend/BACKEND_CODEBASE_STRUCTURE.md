# Backend Codebase Structure

## 1. Workbench backend files (`guardmint_frontend`)

| Path | Responsibility |
| --- | --- |
| `src/integrations/supabase/client.ts` | Shared Supabase client |
| `src/integrations/supabase/client.server.ts` | Server-side client |
| `src/integrations/supabase/auth-middleware.ts` | JWT validation for server functions |
| `src/integrations/supabase/auth-attacher.ts` | Attach session token |
| `src/integrations/supabase/types.ts` | Generated database types |
| `src/lib/connectors.functions.ts` | Readiness and collection server functions |
| `src/lib/connectors/credentials.server.ts` | Secret presence checks |
| `src/lib/connectors/github.server.ts` | GitHub App installation token |
| `src/lib/connectors/collect.ts` | Allow-listed GET collection |
| `src/lib/connectors/registry.ts` | Live connector descriptors |
| `src/lib/connectors/allowlist.ts` | Host and path allow-list |
| `src/lib/connectors/scopes.ts` | Write-scope refusal |
| `src/start.ts` | Server middleware |
| `src/server.ts` | SSR entry wrapper |
| `drizzle/migrations/` | Schema, RLS, triggers, seed data |
| `supabase/config.toml` | Project id |

## 2. NestJS repository (`guardmint_backend`)

| Path | Responsibility |
| --- | --- |
| `src/main.ts` | Create Nest app and listen |
| `src/app.module.ts` | Root module, Observe module, Users module |
| `src/app.controller.ts` | `GET /` |
| `src/app.service.ts` | Returns `Hello World!` |
| `src/users/users.module.ts` | Users module wiring |
| `src/users/users.controller.ts` | Stub REST controller |
| `src/users/users.service.ts` | Stub string responses |
| `src/users/dto/create-user.dto.ts` | Empty DTO |
| `src/users/dto/update-user.dto.ts` | Partial empty DTO |
| `src/users/entities/user.entity.ts` | Empty entity |
| `test/app.e2e-spec.ts` | E2E test for `GET /` |
| `package.json` | Nest scripts |
| `README.md` | Default NestJS starter readme |

There is no NestJS database module, auth module, or GuardMint domain module.
