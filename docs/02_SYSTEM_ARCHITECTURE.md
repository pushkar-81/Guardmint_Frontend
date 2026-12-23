# GuardMint System Architecture

## 1. Complete system architecture

GuardMint's running system is a browser workbench plus Supabase. TanStack Start provides SSR, server functions, CSRF protection, and auth attachment. The NestJS repository is a separate starter and is not on the request path.

```mermaid
flowchart TB
  subgraph Client
    Public[Public pages]
    App[Authenticated workbench /app]
  end

  subgraph TanStackStart[TanStack Start host]
    SSR[SSR and routing]
    SF[Server functions]
    MW[CSRF + auth attach + error middleware]
  end

  subgraph Supabase
    Auth[Supabase Auth]
    REST[PostgREST]
    Store[Storage bucket evidence]
    PG[(PostgreSQL + RLS + triggers)]
  end

  subgraph Providers
    GitHub[GitHub App API]
    Stripe[Stripe API]
  end

  Public --> SSR
  App --> Auth
  App --> REST
  App --> Store
  App --> SF
  SF --> MW
  SF --> REST
  SF --> GitHub
  SF --> Stripe
  REST --> PG
  Auth --> PG
  Store --> PG
```

## 2. Frontend-to-backend communication

The workbench does not call a custom REST API for ordinary CRUD. `src/lib/db.ts` and feature components use `@supabase/supabase-js`:

| Client need | Mechanism |
| --- | --- |
| Sign in, session, password reset | `supabase.auth.*` |
| Read and write audit data | `supabase.from("<table>")` |
| Upload and download evidence | `supabase.storage.from("evidence")` |
| Connector readiness and live collection | TanStack Start server functions |

Query results are cached with TanStack Query. Mutations invalidate the relevant query keys.

## 3. Admin-to-backend communication

No separate admin application exists. Organisation administrators use `/app/settings`, which calls the same Supabase tables (`organizations`, `organization_members`, `profiles`, `audit_rules`) under RLS.

## 4. Backend-to-database communication

PostgREST translates table operations into SQL. Every sensitive table has RLS enabled. Helper functions `is_org_member`, `has_org_role`, `can_operate`, and `can_review` are `SECURITY DEFINER` and read `organization_members` for `auth.uid()`.

Workflow rules that the UI cannot be trusted to enforce are implemented as triggers, including finding decisions, report freeze, remediation close, export of approved revisions only, evidence path checks, and case/finding organisation matching.

## 5. Authentication flow

```mermaid
sequenceDiagram
  participant U as User
  participant W as Workbench
  participant L as Lovable Auth
  participant A as Supabase Auth
  participant R as Authenticated route

  U->>W: Open /auth
  alt Email and password
    W->>A: signInWithPassword or signUp
  else Google or Lovable
    W->>L: signInWithOAuth
    L-->>W: tokens or redirect
    W->>A: setSession
  end
  A-->>W: Session persisted in browser storage
  W->>R: Navigate to /app
  R->>A: getUser
  alt No user
    R-->>U: Redirect to /auth
  else User present
    R-->>U: Render AppShell
  end
```

Password rules on the client: email, password length 8 to 72. Sign-up may require email confirmation when Supabase does not return a session.

Server functions require a Bearer JWT. `requireSupabaseAuth` in `src/integrations/supabase/auth-middleware.ts` validates the token with `getClaims` and creates a user-scoped Supabase client.

## 6. Authorisation and role management

```mermaid
flowchart TD
  JWT[Supabase JWT auth.uid]
  MEM[organization_members]
  RLS[RLS policies]
  TRG[Workflow triggers]
  UI[UI canOperate / canReview / isAdmin]

  JWT --> MEM
  MEM --> RLS
  MEM --> TRG
  MEM --> UI
  UI -.->|convenience only| RLS
```

| Action | Who the database allows |
| --- | --- |
| Read organisation data | Any organisation member |
| Insert/update/delete cases, agents, systems, connections, access, approvals | `can_operate` |
| Insert findings, reports, remediation | `can_operate` or `can_review` |
| Change finding status | Reviewer, via `guard_finding_decision` |
| Accept or reject evidence | Reviewer, via `guard_evidence` |
| Approve report | Reviewer who is not the case operator |
| Close remediation as verified | Reviewer, with recheck evidence |
| Manage members and organisation profile | Admin, non-demo organisation |
| Submit public audit request | Anonymous or authenticated insert on `audit_requests` |

## 7. API request lifecycle

### Browser table request

1. Supabase client attaches the user session and publishable key.
2. PostgREST evaluates RLS for `authenticated`.
3. Triggers run on insert or update.
4. The client throws `Error(message)` through `check()` in `src/lib/db.ts` or shows a toast.

### Server function request

1. `src/start.ts` applies error middleware and CSRF middleware for server functions.
2. `attachSupabaseAuth` adds the bearer token.
3. `requireSupabaseAuth` rejects missing or invalid tokens.
4. The handler runs with a user-scoped Supabase client.
5. Connector collection may call allow-listed provider GET endpoints, then persist evidence and access records.

## 8. Third-party service communication

| Service | Direction | Purpose |
| --- | --- | --- |
| Supabase | Workbench and server functions to Supabase | Auth, data, storage |
| Lovable Auth | Browser to Lovable, then Supabase session | Google and Lovable sign-in |
| GitHub | Server function to GitHub | Installation token and repository listing |
| Stripe | Server function to Stripe | Read account with a restricted key |
| Other catalogue tools | None live, except demo simulation | Manual evidence or planned |

Payment processing is not implemented.

## 9. File and media management

Evidence files are stored in the private Supabase bucket `evidence`. The object path must start with the organisation id. Operators upload; members download through a signed URL that expires in 10 seconds (`EvidencePanel.tsx`). Accepted types in the file input: CSV, JSON, PDF, PNG, JPG.

A maximum file size is **Not identified in the current repository. Requires confirmation.**

Product media on the landing page uses asset JSON files under `src/assets/`.

## 10. Notification flow

There is no email or push notification service.

In-app activity uses `audit_events`. The header bell lists the latest events. Settings notification switches update local React state only and toast "Preference saved for this session". The Settings copy states that email notifications are not set up.

## 11. Payment flow

Payment flow is not implemented. Stripe appears only as a planned catalogue connector and as a read-only account collection path.

## 12. Error handling

| Layer | Behaviour |
| --- | --- |
| Workbench queries | `ErrorState` or thrown query errors |
| Mutations | Toast via Sonner with `errMsg()` |
| Root route | Error component reports to Lovable error reporting |
| SSR | `src/server.ts` replaces swallowed h3 500 JSON with an HTML error page |
| Server functions | Auth middleware throws `Unauthorized: ...`; collection returns structured failure objects |
| Database | RLS denials and trigger `RAISE EXCEPTION` messages surface as PostgREST errors |

## 13. Data flow between components

```mermaid
flowchart LR
  Wizard[Case wizard] --> Cases[audit_cases / agents / systems]
  Upload[Evidence upload] --> Ev[evidence + storage]
  Upload --> AR[access_records]
  Conn[Connector collect] --> Ev
  Conn --> AR
  AR --> Rules[runRules]
  Agents[agents] --> Rules
  Approvals[approval_controls] --> Rules
  Rules --> Findings[findings]
  Findings --> Review[reviews / comments]
  Findings --> Report[report_revisions snapshot]
  Report --> PDF[PDF / CSV export]
  All[Most mutations] --> Events[audit_events]
```

## 14. NestJS service placement

```mermaid
flowchart LR
  Client[HTTP client] --> Nest[NestJS :3000]
  Nest --> Hello[GET / Hello World]
  Nest --> Users[ /users stub strings]
```

The NestJS process listens on `process.env.PORT ?? 3000`. It does not connect to Supabase or PostgreSQL.

## 15. Related documents

- [01_PROJECT_OVERVIEW.md](01_PROJECT_OVERVIEW.md)
- [api/API_AUTHENTICATION.md](api/API_AUTHENTICATION.md)
- [backend/DATABASE_ARCHITECTURE.md](backend/DATABASE_ARCHITECTURE.md)
- [integrations/THIRD_PARTY_INTEGRATIONS.md](integrations/THIRD_PARTY_INTEGRATIONS.md)
