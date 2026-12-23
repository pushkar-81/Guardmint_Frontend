# Backend Architecture

## 1. What the backend actually is

GuardMint does not use a custom domain API server for the workbench. The backend is:

1. **Supabase** — Auth, PostgREST, Storage, PostgreSQL.
2. **TanStack Start server functions** — authenticated connector readiness and collection.
3. **PostgreSQL functions and triggers** — authorisation helpers and workflow guards.

The separate `guardmint_backend` repository is a NestJS 12 starter. It is documented here because it exists, and because it is **not** wired to the workbench.

## 2. Technology stack

### Production data plane

| Item | Value |
| --- | --- |
| Auth | Supabase Auth |
| API | PostgREST 17.1 as reported in generated types |
| Database | PostgreSQL |
| Storage | Supabase Storage, bucket `evidence` |
| Server runtime | TanStack Start 1.168.61 |
| ORM used at runtime | None. Clients use supabase-js |
| Schema source | SQL migrations under `drizzle/migrations/` |

### NestJS repository

| Item | Value |
| --- | --- |
| Framework | NestJS 12.7.6 |
| HTTP adapter | `@nestjs/platform-express` 12.7.6 |
| Entry | `src/main.ts` |
| Port | `process.env.PORT ?? 3000` |

## 3. Application architecture

```mermaid
flowchart TB
  UI[Workbench]
  SF[Server functions]
  Auth[Supabase Auth]
  API[PostgREST]
  ST[Storage]
  DB[(PostgreSQL)]

  UI --> Auth
  UI --> API
  UI --> ST
  UI --> SF
  SF --> API
  API --> DB
  ST --> DB
```

## 4. Entry points

| Entry | Location |
| --- | --- |
| Browser Supabase client | `src/integrations/supabase/client.ts` |
| Server-function auth | `src/integrations/supabase/auth-middleware.ts` |
| Connector API | `src/lib/connectors.functions.ts` |
| Start middleware | `src/start.ts` |
| NestJS bootstrap | `guardmint_backend/src/main.ts` |

## 5. Routing architecture

Workbench data access uses table names, not REST controllers. Server functions are TanStack Start RPC endpoints, not hand-written Express routes.

NestJS routes:

- `GET /` → `Hello World!`
- `POST /users`, `GET /users`, `GET /users/:id`, `PATCH /users/:id`, `DELETE /users/:id` → placeholder strings

## 6. Controllers, services, business logic

Supabase has no Nest-style controllers. Business logic lives in:

- SQL triggers and policies
- `src/lib/rules.ts`
- `src/lib/importer.ts`
- `src/lib/report.ts`
- `src/lib/connectors/*`

NestJS has `AppController`/`AppService` and `UsersController`/`UsersService`. The users service does not persist data. `CreateUserDto` is empty. `User` entity is empty.

## 7. Middleware

| Middleware | Role |
| --- | --- |
| `errorMiddleware` | Convert unexpected Start errors to HTML 500 |
| `createCsrfMiddleware` | Protect server functions |
| `attachSupabaseAuth` | Forward the user bearer token |
| `requireSupabaseAuth` | Validate JWT on connector functions |

NestJS registers `ObserveModule` with placeholder `YOUR_APP_KEY` and `YOUR_APP_SECRET`. No auth guard is applied to `/users`.

## 8. Authentication and authorisation

See [../api/API_AUTHENTICATION.md](../api/API_AUTHENTICATION.md).

## 9. Database integration

The browser and server functions use the publishable key plus the user JWT. RLS remains in force. The service role is granted ALL in SQL but is not used by the workbench client code reviewed here.

## 10. Models and schemas

Generated TypeScript models are in `src/integrations/supabase/types.ts`. SQL is in migrations. See [DATABASE_ARCHITECTURE.md](DATABASE_ARCHITECTURE.md).

## 11. Validation

- Client Zod on public forms
- Importer validation
- PostgreSQL CHECK constraints
- RLS WITH CHECK clauses
- Trigger exceptions

NestJS DTOs perform no validation. `class-validator` is not a dependency.

## 12. Exception handling and logging

PostgREST returns error messages from RLS and triggers. Server functions throw unauthorized errors or return collection failure objects. NestJS uses framework defaults. Structured application logging is not implemented beyond `console.error` in SSR and auth middleware.

## 13. File storage

Evidence files go to bucket `evidence`. Connector collection stores a JSON snapshot hash on the evidence row and sets `storage_path` to null.

## 14. Background jobs and queues

No queue, worker, or cron job implementation was found in application source. `cron-auth.ts` exists as a generated integration helper; no cron route using it was identified in `src/routes`.

## 15. Notifications, payments, third parties

In-app events only. No payments. Provider integrations are documented in [../integrations/THIRD_PARTY_INTEGRATIONS.md](../integrations/THIRD_PARTY_INTEGRATIONS.md).

## 16. Security implementation

- RLS on all public tables
- Org isolation triggers
- Evidence path prefix check
- Reviewer-only decisions
- Read-only connector allow-list and write-scope refusal
- Import rejection of credential-like content
- CSRF on server functions
- Demo organisation locked to viewer

## 17. Environment configuration

See [BACKEND_SETUP_GUIDE.md](BACKEND_SETUP_GUIDE.md). NestJS uses only `PORT` in source. Observe keys in `app.module.ts` are placeholders, not production secrets.

## 18. Related documents

- [BACKEND_FEATURE_DOCUMENTATION.md](BACKEND_FEATURE_DOCUMENTATION.md)
- [BACKEND_CODEBASE_STRUCTURE.md](BACKEND_CODEBASE_STRUCTURE.md)
- [../api/API_ENDPOINTS.md](../api/API_ENDPOINTS.md)
