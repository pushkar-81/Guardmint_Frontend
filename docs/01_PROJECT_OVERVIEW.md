# GuardMint Project Overview

## 1. Introduction

GuardMint is an evidence-based audit product for organisations that run AI agents against business systems. The product records which agents exist, which identities they use, which permissions they hold, whether sensitive actions have independent human approval, and whether the evidence is current and authoritative.

The implemented product is **audit-only**. Application rules in `AGENTS.md` and the workbench UI state that GuardMint never writes to customer systems, never changes permissions, and never executes remediation. Findings are proposed by a deterministic rules engine; reviewers decide.

The north-star statement in `.lovable/north-star/north-star.md` is: organisations' AI agents hold only the access they should. The stated metric is audit reports signed off by a reviewer each month.

## 2. Project objectives

From the implemented workbench and project rules:

1. Scope an audit case before evidence is collected.
2. Collect access evidence by manual upload or read-only connector pull.
3. Map declared, configured, and effective access.
4. Propose findings from versioned rules GM-01 through GM-09.
5. Require an independent reviewer to confirm findings and sign off reports.
6. Freeze approved report revisions and export PDF or an access register.
7. Track remediation without performing the customer-side change.
8. Isolate organisation data with PostgreSQL row-level security.

## 3. Main applications and modules

The Desktop workspace contains three related locations. They are **not** a single monorepo.

| Application | Path | Implementation status |
| --- | --- | --- |
| GuardMint workbench (frontend + BaaS backend) | `guardmint_frontend` | Implemented. This is the live product. |
| NestJS service | `guardmint_backend` | NestJS starter with a stub Users module. Not called by the workbench. |
| Admin panel | `admin_gurdmint` | Empty directory. No admin application source is present. |

Inside the workbench, the major modules are:

| Module | Primary source |
| --- | --- |
| Public marketing site | `src/routes/index.tsx`, `src/components/landing/` |
| Authentication | `src/routes/auth.tsx`, `src/integrations/supabase/`, `src/integrations/lovable/` |
| Audit workspace | `src/routes/_authenticated/app/` |
| Case panels | `src/components/case/` |
| Rules engine | `src/lib/rules.ts` |
| Evidence importer | `src/lib/importer.ts` |
| Report snapshot and PDF | `src/lib/report.ts` |
| Connector catalogue and collection | `src/lib/catalog.ts`, `src/lib/connectors/`, `src/lib/connectors.functions.ts` |
| Database schema and RLS | `drizzle/migrations/` |
| Organisation settings | `src/routes/_authenticated/app/settings.tsx` |

## 4. Technology stack

### Workbench (actual product backend and frontend)

| Layer | Technology | Version (lockfile where available) |
| --- | --- | --- |
| UI | React | 19.3.1 |
| Framework | TanStack Start | 1.168.61 |
| Routing | TanStack Router | 1.170.42 |
| Server state | TanStack Query | 5.108.8 |
| Styling | Tailwind CSS | 4.3.5 |
| Components | Radix UI / shadcn-style `src/components/ui` | See `package.json` |
| Forms / validation | react-hook-form, Zod | Zod 4.6.7 |
| Auth and data | Supabase JS | 2.120.1 |
| Database | PostgreSQL via Supabase | PostgREST 17.1 in generated types |
| Schema tooling | Drizzle Kit / Drizzle ORM | `0.x` in `package.json` |
| Bundler | Vite | 8.1.7 |
| Language | TypeScript | 5.9.3 |
| Tests | Vitest | See `package.json` |
| PDF | jsPDF, jspdf-autotable | See `package.json` |
| CSV | Papa Parse | See `package.json` |

### NestJS repository

| Layer | Technology | Version |
| --- | --- | --- |
| Framework | NestJS | 12.7.6 |
| HTTP | Express platform | 12.7.6 |
| Language | TypeScript | 6.0.3 |
| Tests | Vitest | 4.1.12 |
| Observability package | `@nestjs/observe` | `^0.1.8` |

## 5. Frontend overview

The workbench is a TanStack Start application. Public routes cover landing, legal pages, audit request, and authentication. Signed-in routes live under `/app` and are wrapped by `AppShell`.

The browser talks to Supabase Auth, PostgREST, and Storage using the publishable key. Authorisation is enforced in PostgreSQL through RLS and triggers. UI role checks in `src/lib/db.ts` are convenience only.

See [frontend/FRONTEND_ARCHITECTURE.md](frontend/FRONTEND_ARCHITECTURE.md).

## 6. Admin panel overview

A separate admin panel is **not implemented**. The directory `admin_gurdmint` is empty.

Organisation administration that does exist is inside the workbench Settings page: organisation profile, team roles, read-only audit rules, retention copy, integration catalogue, security copy, and session-only notification toggles.

See [admin/ADMIN_ARCHITECTURE.md](admin/ADMIN_ARCHITECTURE.md).

## 7. Backend overview

The production data plane is **Supabase**:

- Auth for email/password, Google, and Lovable OAuth.
- PostgreSQL tables, enums, RLS policies, and workflow triggers.
- Private `evidence` storage bucket.

TanStack Start server functions add a small authenticated server API for connector readiness and read-only collection (`src/lib/connectors.functions.ts`).

The NestJS repository exposes `GET /` and stub `/users` routes that return placeholder strings. It has no database, no authentication, and no connection to the workbench.

See [backend/BACKEND_ARCHITECTURE.md](backend/BACKEND_ARCHITECTURE.md).

## 8. Database overview

The schema is defined in `drizzle/migrations/0000_guardmint_core_schema.sql` through `0006_restrict_audit_rules_read.sql`. `drizzle/schema.ts` is intentionally blank.

Core entities: organisations, members, profiles, audit cases, agents, systems, connections, evidence, access records, approval controls, audit rules, findings, comments, report revisions, reviews, remediation items, audit events, and public audit requests.

See [backend/DATABASE_ARCHITECTURE.md](backend/DATABASE_ARCHITECTURE.md).

## 9. External integrations

| Integration | Status |
| --- | --- |
| Supabase Auth, Database, Storage | Implemented and required |
| Lovable Cloud Auth (Google, Lovable) | Implemented on the sign-in page |
| GitHub App read-only collection | Server code present; catalogue still labels GitHub as planned |
| Stripe restricted-key collection | Server code present; catalogue still labels Stripe as planned |
| AWS, Salesforce, Zendesk, HubSpot | Registry and allow-list present; live handshake not completed |
| Remaining catalogue connectors | Demo, manual, or planned as labelled in `src/lib/catalog.ts` |
| Payment processing | Not implemented |
| Email notifications | Not implemented |

See [integrations/THIRD_PARTY_INTEGRATIONS.md](integrations/THIRD_PARTY_INTEGRATIONS.md).

## 10. Main user roles

Roles are per organisation in `organization_members`. A user may hold more than one role.

| Role | Database helpers | Typical permissions |
| --- | --- | --- |
| `admin` | `has_org_role(...,'admin')`, also `can_operate` and `can_review` | Manage organisation and members; operate and review |
| `operator` | `can_operate` | Create cases, collect evidence, run rules, draft reports |
| `reviewer` | `can_review` | Decide findings, accept evidence, approve reports, close remediation |
| `viewer` | membership only | Read organisation data |

New accounts join the synthetic demo organisation as `viewer` only (`0005_close_shared_demo_privileges.sql`). Creating an organisation grants the creator `admin` and `operator`.

## 11. High-level system workflow

```mermaid
flowchart TD
  A[Visitor] --> B[Landing / request audit]
  A --> C[Sign in]
  C --> D[Demo workspace as viewer]
  C --> E[Create organisation and audit case]
  E --> F[Register agents and systems]
  F --> G[Approve scope]
  G --> H[Collect evidence]
  H --> I[Map access and approvals]
  I --> J[Run rules GM-01 to GM-09]
  J --> K[Reviewer decides findings]
  K --> L[Draft report revision]
  L --> M[Reviewer signs off]
  M --> N[Export approved PDF or register]
  N --> O[Track remediation]
```

## 12. Application dependencies

```mermaid
flowchart LR
  Browser[GuardMint workbench]
  Start[TanStack Start server functions]
  SB[Supabase Auth / PostgREST / Storage]
  PG[(PostgreSQL)]
  GH[GitHub API]
  ST[Stripe API]
  Nest[NestJS starter]

  Browser --> SB
  Browser --> Start
  Start --> SB
  Start --> GH
  Start --> ST
  SB --> PG
  Nest -.->|no runtime dependency| Browser
```

The NestJS service is present in a separate repository and is not part of the workbench runtime.

## 13. Existing documentation versus implementation

| Existing file | What it says | Implementation comparison |
| --- | --- | --- |
| `guardmint_frontend/README.md` | Lovable / TanStack Start starter notes | Accurate as a short setup note; does not describe audit features |
| `guardmint_frontend/AGENTS.md` | Product and security rules | Matches the implemented RLS, roles, importer, and audit-only constraints, with two later drifts noted below |
| `guardmint_frontend/roadmap.md` | Feature checklist; AWS connector still waiting | Matches the workbench; GitHub/Stripe collection code exists beyond the AWS roadmap item |
| `guardmint_backend/README.md` | Default NestJS starter README | Matches the NestJS scaffold; does not describe GuardMint domain APIs |
| Swagger / OpenAPI | None | Not identified in the current repository |

Known documentation drifts:

- `AGENTS.md` says connectors have no real OAuth yet. Server collection for GitHub and Stripe is implemented, while `src/lib/catalog.ts` still marks those connectors `planned`.
- `ReportsPanel.tsx` writes `second_reviewed_by` and comments that migration `0007` adds the column. No `0007` migration is present.

## 14. Related documents

- [02_SYSTEM_ARCHITECTURE.md](02_SYSTEM_ARCHITECTURE.md)
- [frontend/FRONTEND_FEATURE_DOCUMENTATION.md](frontend/FRONTEND_FEATURE_DOCUMENTATION.md)
- [api/API_GAPS_AND_DEPENDENCIES.md](api/API_GAPS_AND_DEPENDENCIES.md)
