# Admin Codebase Structure

## 1. Dedicated admin application

`admin_gurdmint` contains no source files. There is no admin `package.json`, router, or environment file to document.

## 2. Related workbench files

These files implement the organisation administration that exists today.

| Path | Responsibility |
| --- | --- |
| `guardmint_frontend/src/routes/_authenticated/app/settings.tsx` | Settings page, organisation profile, team roles, rules list, notification toggles |
| `guardmint_frontend/src/lib/db.ts` | `useOrgs`, `useMembers`, `useProfiles`, `useRules`, `useRoles().isAdmin` |
| `guardmint_frontend/src/routes/_authenticated/app/profile.tsx` | Current-user profile, not tenant administration |
| `guardmint_frontend/drizzle/migrations/0000_guardmint_core_schema.sql` | Organisation and membership RLS |
| `guardmint_frontend/drizzle/migrations/0005_close_shared_demo_privileges.sql` | Demo organisation lockdown |

## 3. NestJS users module

`guardmint_backend/src/users/` is a scaffold CRUD module. It is not an admin panel and is not connected to GuardMint organisations or roles.
