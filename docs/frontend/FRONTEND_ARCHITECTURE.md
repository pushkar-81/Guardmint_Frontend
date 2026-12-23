# Frontend Architecture

## 1. Technology stack

| Item | Value |
| --- | --- |
| Application | GuardMint audit workbench |
| Repository | `guardmint_frontend` |
| Framework | TanStack Start 1.168.61 |
| UI library | React 19.3.1 |
| Bundler | Vite 8.1.7 |
| Router | TanStack Router 1.170.42 |
| Server cache | TanStack Query 5.108.8 |
| CSS | Tailwind CSS 4.3.5 |
| Auth/data client | `@supabase/supabase-js` 2.120.1 |
| Validation | Zod 4.6.7 |
| Language | TypeScript 5.9.3 |

Vite configuration is delegated to `@lovable.dev/vite-tanstack-config`. `vite.config.ts` only redirects the Start server entry to `src/server.ts`.

## 2. Application architecture

The application is a file-based TanStack Start app with:

- Public SSR-capable marketing and legal routes.
- Client-only authenticated workspace (`ssr: false` on `/_authenticated`).
- Shared UI primitives, case panels, and pure domain libraries.
- Direct Supabase access from the browser for CRUD.
- Two authenticated server functions for connector work.

```mermaid
flowchart TD
  Root[src/routes/__root.tsx]
  Public[Public routes]
  AuthGate[_authenticated/route.tsx]
  Shell[AppShell]
  Pages[app pages]
  Panels[case panels]
  DB[src/lib/db.ts]
  SB[Supabase]

  Root --> Public
  Root --> AuthGate
  AuthGate --> Shell
  Shell --> Pages
  Pages --> Panels
  Pages --> DB
  Panels --> DB
  DB --> SB
```

## 3. Folder and file structure

See [FRONTEND_CODEBASE_STRUCTURE.md](FRONTEND_CODEBASE_STRUCTURE.md).

## 4. Entry points

| Entry | File | Role |
| --- | --- | --- |
| Router factory | `src/router.tsx` | Creates a per-request QueryClient and router |
| Root route | `src/routes/__root.tsx` | HTML shell, QueryClientProvider, toaster, auth listener |
| Start instance | `src/start.ts` | CSRF, error middleware, Supabase auth attachment |
| SSR fetch wrapper | `src/server.ts` | Normalises catastrophic SSR errors |
| Generated route tree | `src/routeTree.gen.ts` | Generated; do not edit by hand |

## 5. Routing and navigation

Public routes:

| Path | File |
| --- | --- |
| `/` | `src/routes/index.tsx` |
| `/auth` | `src/routes/auth.tsx` |
| `/forgot-password` | `src/routes/forgot-password.tsx` |
| `/reset-password` | `src/routes/reset-password.tsx` |
| `/request-audit` | `src/routes/request-audit.tsx` |
| `/privacy` | `src/routes/privacy.tsx` |
| `/terms` | `src/routes/terms.tsx` |
| `/presentation-print` | `src/routes/presentation-print.tsx` |

Authenticated routes under `/app`:

| Path | File |
| --- | --- |
| `/app` | `src/routes/_authenticated/app/index.tsx` |
| `/app/cases` | `cases.index.tsx` |
| `/app/cases/new` | `cases.new.tsx` |
| `/app/cases/$caseId` | `cases.$caseId.tsx` |
| `/app/agents` | `agents.tsx` |
| `/app/integrations` | `integrations.index.tsx` |
| `/app/integrations/$key` | `integrations.$key.tsx` |
| `/app/evidence` | `evidence.tsx` |
| `/app/access` | `access.tsx` |
| `/app/findings` | `findings.tsx` |
| `/app/reports` | `reports.tsx` |
| `/app/history` | `history.tsx` |
| `/app/settings` | `settings.tsx` |
| `/app/profile` | `profile.tsx` |
| `/app/presentation` | `presentation.tsx` |

`AppShell` navigation is defined in `src/components/app/AppShell.tsx`. Global pages reuse case panels through `GlobalCasePage` and a `?case=` search parameter.

Case workspace tabs are `overview`, `agents`, `systems`, `evidence`, `access`, `approvals`, `findings`, `reports`, `remediation`, and `history`, stored in the `tab` search parameter.

## 6. State management

| Kind | Implementation |
| --- | --- |
| Server state | TanStack Query hooks in `src/lib/db.ts` |
| Session user | `useSession()` with 60s stale time |
| Memberships and roles | `useMemberships()`, `useRoles()` |
| Local UI state | React `useState` in pages and panels |
| Form state | Uncontrolled forms or local state; react-hook-form is available in UI primitives |
| Router search | TanStack Router search params |

There is no Redux or Zustand store.

## 7. API integration architecture

`src/lib/db.ts` is the shared data access layer. It exports typed row aliases and query hooks for organisations, cases, agents, systems, evidence, access, approvals, findings, reports, remediation, events, reviews, rules, connections, profiles, and members.

Mutations are performed in feature components with `supabase.from(...)`. After success they call `useInvalidate()` and usually `logEvent()`.

Connector collection uses `getConnectorReadiness` and `collectConnectorEvidence` from `src/lib/connectors.functions.ts`.

## 8. Authentication handling

`/_authenticated` loads the current user with `supabase.auth.getUser()`. Missing users are redirected to `/auth`.

Sign-in supports:

- Email and password
- Google via Lovable Auth
- Lovable via Lovable Auth

Sign-out cancels queries, clears the QueryClient, calls `supabase.auth.signOut()`, and navigates to `/auth`.

## 9. Token management

The Supabase client persists the session (`persistSession: true`, `autoRefreshToken: true`) using `brokeredPreviewStorage()` so Lovable preview iframes can share auth storage.

Server functions receive the access token through `attachSupabaseAuth`. The middleware requires a three-part Bearer JWT.

## 10. Local storage and caching

| Store | Use |
| --- | --- |
| Supabase auth storage | Session persistence |
| TanStack Query cache | Table reads; cleared on sign-out |
| Input suggestion storage | `src/components/ui/input.tsx` remembers typed values per field id unless `suggest={false}` |
| Notification switches | Component state only; not persisted |

## 11. UI component structure

| Group | Path | Role |
| --- | --- | --- |
| Primitives | `src/components/ui/` | Buttons, dialogs, tables, forms, sidebar |
| App chrome | `src/components/app/` | Shell, status badges, workflow guide, connector collect |
| Case workspace | `src/components/case/` | Domain panels |
| Marketing | `src/components/landing/` | Header, footer, auth card, explainer |
| Brand | `src/components/brand/Logo.tsx` | Logo |

## 12. Reusable components

Important shared pieces:

- `PageHeader`, `Empty`, `Loading`, `ErrorState`, badges in `Status.tsx`
- `Card`, `Field`, `Confirm`, `Pager` in `case/common.tsx`
- `GlobalCasePage` for organisation-wide lists that still operate on one case
- `WorkflowGuide` plus `src/lib/guidance.ts` for onboarding copy

## 13. Form validation

| Form | Validation |
| --- | --- |
| Sign in / sign up | Zod: email, password 8–72, optional name max 100 |
| Forgot password | Zod email |
| Request audit | Zod name, email, company, optional role/agent_count/message |
| Case wizard | Step checks in `cases.new.tsx` |
| Evidence import | `processRows()` in `src/lib/importer.ts` |
| Profile | Name and title sliced to 100 characters |

## 14. Error and exception handling

Mutations catch errors and toast `errMsg(e)`. Query failures use `ErrorState`. The root error component calls `reportLovableError`. SSR failures render `renderErrorPage()`.

## 15. Loading states

Query hooks expose `isLoading`. Panels render `<Loading />`. Buttons disable and change label while `busy` or `running` is true.

## 16. File and image uploads

Evidence upload is implemented in `EvidencePanel.tsx`:

1. Accept `.csv,.json,.pdf,.png,.jpg,.jpeg`.
2. Parse CSV/JSON, process at most 2000 rows.
3. Hash the file with SHA-256.
4. Reject duplicate hashes in the same case.
5. Upload to `evidence/{org_id}/{case_id}/{uuid}-{sanitised-name}`.
6. Insert the evidence row and accepted/review access records.

PDF, PNG, and JPG skip row parsing and store a single evidence record.

## 17. Push notifications

Push notifications are not implemented.

## 18. Third-party packages

Notable runtime packages: Radix UI, lucide-react, recharts, date-fns, sonner, papaparse, jspdf, jspdf-autotable, cmdk, embla-carousel-react, input-otp, vaul.

## 19. Environment configuration

Required public variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`

Server-side counterparts used by SSR and middleware:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_PROJECT_ID`

Connector secrets are listed in [../integrations/THIRD_PARTY_INTEGRATIONS.md](../integrations/THIRD_PARTY_INTEGRATIONS.md). Values must never be committed.

## 20. Build and release process

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite development server |
| `npm run build` | Production build |
| `npm run build:dev` | Development-mode build |
| `npm run preview` | Preview the production build |
| `npm test` | Vitest |
| `npm run lint` | ESLint |

The Lovable Vite config comments state that Nitro builds with Cloudflare as the default target. Production hosting details beyond that comment are **Not identified in the current repository. Requires confirmation.**

## 21. Related documents

- [FRONTEND_FEATURE_DOCUMENTATION.md](FRONTEND_FEATURE_DOCUMENTATION.md)
- [FRONTEND_SETUP_GUIDE.md](FRONTEND_SETUP_GUIDE.md)
- [../api/API_DOCUMENTATION.md](../api/API_DOCUMENTATION.md)
