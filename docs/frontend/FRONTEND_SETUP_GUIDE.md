# Frontend Setup Guide

## 1. Prerequisites

- Node.js compatible with Vite 8 and the lockfile. Exact Node version is **Not identified in the current repository. Requires confirmation.** The project also contains `bun.lock`.
- npm or Bun
- A Supabase project with the GuardMint migrations applied
- Git

## 2. Dependencies

From the repository root:

```bash
npm install
```

or:

```bash
bun install
```

## 3. Environment variables

Create a local `.env`. Do not commit it. `.gitignore` already excludes `.env` and `.env.*`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes | Browser Supabase URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Yes | Browser publishable key |
| `VITE_SUPABASE_PROJECT_ID` | Used by generated client config | Project identifier |
| `SUPABASE_URL` | Yes for SSR and server functions | Server Supabase URL |
| `SUPABASE_PUBLISHABLE_KEY` | Yes for SSR and server functions | Server publishable key |
| `SUPABASE_PROJECT_ID` | Optional counterpart | Project identifier |

Connector collection additionally needs provider secrets listed in [../integrations/THIRD_PARTY_INTEGRATIONS.md](../integrations/THIRD_PARTY_INTEGRATIONS.md). Without them, readiness reports `credentials_missing` and collection returns a structured failure.

Never place service-role keys or provider private keys in `VITE_` variables.

## 4. Database

Apply SQL migrations in order:

1. `drizzle/migrations/0000_guardmint_core_schema.sql`
2. `0001_audit_requests.sql`
3. `0002_tighten_audit_requests_insert.sql`
4. `0003_harden_org_isolation.sql`
5. `0004_case_approved_on_signoff.sql`
6. `0005_close_shared_demo_privileges.sql`
7. `0006_restrict_audit_rules_read.sql`

Create a private Storage bucket named `evidence`. Storage policies for that bucket are in `0000_guardmint_core_schema.sql`.

`drizzle/schema.ts` is blank. Schema changes in this Lovable project are expected to go through Lovable-managed migrations, per `AGENTS.md`.

## 5. Local execution

```bash
npm run dev
```

The README states the usual local flow after `npm i`. The exact dev server port is chosen by the Lovable Vite config and sandbox detection. **Requires confirmation** in the local environment.

Open `/auth`, create an account, and confirm that the demo case `Support Assistant access review` is visible.

## 6. Build commands

```bash
npm run build
npm run preview
npm test
npm run lint
```

## 7. Troubleshooting

| Symptom | Likely cause | Action |
| --- | --- | --- |
| `Missing Supabase environment variable(s)` | `.env` incomplete | Set URL and publishable key for both `VITE_` and server names |
| Redirect loop to `/auth` | Session not persisted or user unconfirmed | Confirm email; check auth storage |
| Empty workspace | Migrations or RLS not applied | Apply migrations; confirm membership row |
| Evidence upload fails | Bucket or storage policy missing | Create private `evidence` bucket and policies |
| Connector collect fails immediately | Provider secrets missing | Set server-only secrets; do not expose them to the browser |

More cases are listed in [../maintenance/TROUBLESHOOTING.md](../maintenance/TROUBLESHOOTING.md).
