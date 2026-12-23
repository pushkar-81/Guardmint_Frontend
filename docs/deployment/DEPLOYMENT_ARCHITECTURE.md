# Deployment Architecture

Infrastructure that cannot be verified from source is marked explicitly. This document does not assume access to production.

## 1. Application deployment architecture

```mermaid
flowchart TB
  User[Browser]
  FE[GuardMint workbench host]
  SB[Supabase project]
  GH[GitHub API]
  ST[Stripe API]
  Nest[Optional NestJS process]

  User --> FE
  FE --> SB
  FE --> GH
  FE --> ST
  Nest -.->|not on product path| User
```

| Component | Repository evidence | Hosting |
| --- | --- | --- |
| Workbench | TanStack Start + Lovable Vite config; Nitro default target comment says Cloudflare | Production host **Not identified in the current repository. Requires confirmation.** |
| Database / Auth / Storage | Supabase project id in `supabase/config.toml` | Supabase hosting is implied by the client; region and plan **Require confirmation** |
| Admin panel | Empty folder | Not deployable |
| NestJS | `npm run start:prod`, `@nestjs/mau` dependency | Production host **Not identified. Requires confirmation.** Bitbucket remote `production` exists on the backend repo |

## 2. Frontend hosting

The workbench is the frontend. `vite.config.ts` comments say Nitro builds with Cloudflare as the default target and that hosting compresses at the edge. `src/server.ts` repeats the compression warning.

Confirmed production domain, CDN, and environment promotion process: **Not identified in the current repository. Requires confirmation.**

The frontend GitHub remote is `https://github.com/pushkar-81/Guardmint_Frontend.git`.

## 3. Admin hosting

No admin build artefact or host exists.

## 4. Backend hosting

Product backend is Supabase plus the Start server that serves the workbench. There is no separate GuardMint API deployment in the frontend repository.

NestJS can be started with `node dist/main` after `nest build`. Whether that process is deployed: **Requires confirmation.**

## 5. Database hosting

PostgreSQL is accessed through Supabase. Migration application in each environment: **Requires confirmation.**

## 6. Server requirements

| Process | Requirement from source |
| --- | --- |
| Workbench build | Node.js, npm or Bun |
| Workbench runtime | Host capable of TanStack Start / Nitro output |
| NestJS | Node.js; port 3000 by default |

CPU, memory, and OS baselines: **Not identified. Requires confirmation.**

## 7. Environment configurations

Workbench needs Supabase URL and publishable key on client and server. Connector secrets are server-only. NestJS needs only `PORT` unless Observe is configured with real keys.

`.env` files are gitignored. No `.env.example` was found in the frontend root listing.

## 8. Build processes

Workbench:

```bash
npm install
npm run build
```

NestJS:

```bash
npm install
npm run build
npm run start:prod
```

## 9. Deployment commands

Lovable-connected frontend deployments may occur through Lovable and GitHub sync, as described in `AGENTS.md`. Exact production deploy commands: **Not identified. Requires confirmation.**

NestJS README mentions `mau deploy`. Whether that is used: **Requires confirmation.**

## 10. CI/CD pipelines

No GitHub Actions, Bitbucket Pipelines, or other CI config was found in either repository. CI/CD: **Not identified in the current repository. Requires confirmation.**

## 11. Domain and API configuration

Public site URL, API URL, and Auth redirect allow-list: **Not identified. Requires confirmation.** The app uses `window.location.origin` for OAuth and password-reset redirects.

## 12. SSL configuration

TLS termination: **Not identified. Requires confirmation.** Connector collection uses HTTPS provider URLs.

## 13. Logging and monitoring

Workbench logs SSR errors to the console and reports some client errors through Lovable. NestJS includes Observe scaffolding with placeholder credentials. Centralised production monitoring: **Not identified. Requires confirmation.**

## 14. Backup and recovery

Database backup schedule and restore procedure: **Not identified. Requires confirmation.**

## 15. Related documents

- [../frontend/FRONTEND_SETUP_GUIDE.md](../frontend/FRONTEND_SETUP_GUIDE.md)
- [../backend/BACKEND_SETUP_GUIDE.md](../backend/BACKEND_SETUP_GUIDE.md)
