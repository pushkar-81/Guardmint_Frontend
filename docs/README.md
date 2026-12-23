# GuardMint Technical Documentation

This documentation package describes the GuardMint system as implemented in the repositories analysed on 23 December 2026.

GuardMint is an **audit-only** workbench for reviewing the access held by an organisation's AI agents. It never writes to customer systems, changes permissions, or executes remediation.

## How to read this package

Start with the project overview, then the system architecture. Use the remaining folders for the application, API, database, integration, deployment, and maintenance details you need.

| Document | Purpose |
| --- | --- |
| [01_PROJECT_OVERVIEW.md](01_PROJECT_OVERVIEW.md) | Product purpose, applications, stack, roles, and workflow |
| [02_SYSTEM_ARCHITECTURE.md](02_SYSTEM_ARCHITECTURE.md) | End-to-end architecture, auth, data flow, and diagrams |
| [DOCUMENTATION_COMPLETION_REPORT.md](DOCUMENTATION_COMPLETION_REPORT.md) | What was analysed, documented, and left unverified |

### Frontend (GuardMint workbench)

| Document | Purpose |
| --- | --- |
| [frontend/FRONTEND_ARCHITECTURE.md](frontend/FRONTEND_ARCHITECTURE.md) | Stack, routing, state, auth, and UI architecture |
| [frontend/FRONTEND_CODEBASE_STRUCTURE.md](frontend/FRONTEND_CODEBASE_STRUCTURE.md) | Directories, files, and responsibilities |
| [frontend/FRONTEND_FEATURE_DOCUMENTATION.md](frontend/FRONTEND_FEATURE_DOCUMENTATION.md) | Feature-by-feature user flows and business rules |
| [frontend/FRONTEND_SETUP_GUIDE.md](frontend/FRONTEND_SETUP_GUIDE.md) | Local install, environment, run, and build |

### Admin panel

| Document | Purpose |
| --- | --- |
| [admin/ADMIN_ARCHITECTURE.md](admin/ADMIN_ARCHITECTURE.md) | Admin application status and in-app organisation settings |
| [admin/ADMIN_CODEBASE_STRUCTURE.md](admin/ADMIN_CODEBASE_STRUCTURE.md) | Admin folder status and related source files |
| [admin/ADMIN_FEATURE_DOCUMENTATION.md](admin/ADMIN_FEATURE_DOCUMENTATION.md) | Organisation, team, and settings operations |
| [admin/ADMIN_SETUP_GUIDE.md](admin/ADMIN_SETUP_GUIDE.md) | Setup notes for the missing admin application |

### Backend and database

| Document | Purpose |
| --- | --- |
| [backend/BACKEND_ARCHITECTURE.md](backend/BACKEND_ARCHITECTURE.md) | Actual backend: Supabase plus TanStack Start server functions; NestJS starter status |
| [backend/BACKEND_CODEBASE_STRUCTURE.md](backend/BACKEND_CODEBASE_STRUCTURE.md) | Backend-related files in both repositories |
| [backend/BACKEND_FEATURE_DOCUMENTATION.md](backend/BACKEND_FEATURE_DOCUMENTATION.md) | Server-side modules, rules, and workflows |
| [backend/DATABASE_ARCHITECTURE.md](backend/DATABASE_ARCHITECTURE.md) | PostgreSQL schema, RLS, triggers, and migrations |
| [backend/BACKEND_SETUP_GUIDE.md](backend/BACKEND_SETUP_GUIDE.md) | Database, Supabase, and NestJS local setup |

### APIs

| Document | Purpose |
| --- | --- |
| [api/API_DOCUMENTATION.md](api/API_DOCUMENTATION.md) | API landscape and how clients call the backend |
| [api/API_AUTHENTICATION.md](api/API_AUTHENTICATION.md) | Session, JWT, RLS, and server-function auth |
| [api/API_ENDPOINTS.md](api/API_ENDPOINTS.md) | Every implemented endpoint and data operation |
| [api/API_REQUEST_RESPONSE_EXAMPLES.md](api/API_REQUEST_RESPONSE_EXAMPLES.md) | Realistic request and response examples |
| [api/API_GAPS_AND_DEPENDENCIES.md](api/API_GAPS_AND_DEPENDENCIES.md) | Contract mismatches, missing APIs, and gaps |

### Integrations, deployment, maintenance

| Document | Purpose |
| --- | --- |
| [integrations/THIRD_PARTY_INTEGRATIONS.md](integrations/THIRD_PARTY_INTEGRATIONS.md) | Supabase, Lovable, GitHub, Stripe, and connector catalogue |
| [deployment/DEPLOYMENT_ARCHITECTURE.md](deployment/DEPLOYMENT_ARCHITECTURE.md) | Build, hosting, and unverified infrastructure |
| [maintenance/TROUBLESHOOTING.md](maintenance/TROUBLESHOOTING.md) | Setup, runtime, API, and database issues |
| [maintenance/KNOWN_ISSUES.md](maintenance/KNOWN_ISSUES.md) | Implementation gaps and technical debt |

## Repositories analysed

| Location | Role | GitHub |
| --- | --- | --- |
| `guardmint_frontend` | Production workbench (TanStack Start, React, Supabase) | `https://github.com/pushkar-81/Guardmint_Frontend` |
| `guardmint_backend` | NestJS starter scaffold; not used by the workbench | `https://github.com/pushkar-81/Guardmint_Backend` |
| `admin_gurdmint` | Empty directory; no admin application source | Not a git repository |

## Documentation rules used

- Content is based on source code, SQL migrations, and configuration in the repositories.
- Secrets, tokens, and credential values are omitted.
- Unverified infrastructure is marked: **Not identified in the current repository. Requires confirmation.**
- Application source was not modified while producing this package.
