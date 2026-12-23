# Admin Panel Architecture

## 1. Status of the admin application

A standalone GuardMint admin panel is **not present**.

| Item | Finding |
| --- | --- |
| Expected folder | `admin_gurdmint` on the Desktop and under `Development/gurdmint` |
| Contents | Empty directory |
| Git repository | Not a git repository |
| Separate admin routes, auth, or deploy config | Not identified in the current repository. Requires confirmation. |

This document therefore records the absence of a dedicated admin application and describes the organisation-administration features that **are** implemented inside the workbench.

## 2. In-workbench administration

Organisation administrators use `/app/settings` in `guardmint_frontend`.

| Concern | Implementation |
| --- | --- |
| Technology | Same TanStack Start workbench |
| Authentication | Same Supabase session as other `/app` pages |
| Authorisation | `isAdmin(orgId)` in the UI; RLS requires `has_org_role(org_id,'admin')` for writes |
| Navigation | Settings tabs: Organization, Team & roles, Audit rules, Retention & evidence, Integrations, Security, Notifications |
| State | Local React state plus TanStack Query hooks |
| API | Direct Supabase table access |

## 3. Role-based access control

Admin is an organisation role, not a global super-admin. A user who is admin in organisation A has no admin rights in organisation B unless a membership row exists.

Demo organisation `00000000-0000-0000-0000-0000000000d1` is read-only for profile edits and team changes.

## 4. Dashboard, tables, CRUD, reports

The workbench Overview page is an audit dashboard, not a platform-admin dashboard. There is no cross-tenant admin console, no user-impersonation tool, and no platform billing screen.

Settings CRUD is limited to:

- Update organisation name, industry, primary contact
- Insert or delete organisation membership roles
- Read audit rules

## 5. What a dedicated admin panel would need

Not identified as implemented. Any future admin application would need its own repository, authentication model, and confirmation of whether it should use the same Supabase project.

## 6. Related documents

- [ADMIN_FEATURE_DOCUMENTATION.md](ADMIN_FEATURE_DOCUMENTATION.md)
- [ADMIN_CODEBASE_STRUCTURE.md](ADMIN_CODEBASE_STRUCTURE.md)
- [ADMIN_SETUP_GUIDE.md](ADMIN_SETUP_GUIDE.md)
- [../frontend/FRONTEND_FEATURE_DOCUMENTATION.md](../frontend/FRONTEND_FEATURE_DOCUMENTATION.md)
