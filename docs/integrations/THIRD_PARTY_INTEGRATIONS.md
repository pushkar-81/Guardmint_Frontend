# Third-Party Integrations

Credential values are omitted. Only variable names and mechanisms are listed.

## 1. Supabase

| Item | Detail |
| --- | --- |
| Purpose | Authentication, PostgreSQL API, file storage |
| Method | `@supabase/supabase-js` and PostgREST/Auth/Storage HTTP |
| Auth | Publishable key plus user JWT |
| Config | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_ID` |
| Flow | Browser or server function calls Supabase; RLS uses `auth.uid()` |
| Errors | Client throws or toasts Supabase error messages |
| Status | Implemented and required |

Drizzle Kit reads `LOVABLE_DB_MIGRATION_URL` for migration tooling. That URL is not used by the running workbench client.

## 2. Lovable Cloud Auth

| Item | Detail |
| --- | --- |
| Purpose | Google and Lovable sign-in |
| Method | `@lovable.dev/cloud-auth-js` |
| Auth | OAuth via Lovable, then `supabase.auth.setSession` |
| Config | Managed by Lovable; no extra workbench env var identified beyond Supabase |
| Flow | `src/integrations/lovable/index.ts` and `auth.tsx` |
| Errors | Toast "Sign-in failed. Please try again." |
| Status | Implemented on the sign-in page |

Preview auth storage allows Lovable preview origins and, in development, `http://localhost:3000`.

## 3. Lovable error reporting and hosting helpers

| Item | Detail |
| --- | --- |
| Purpose | Report root-route errors; Vite/TanStack hosting config |
| Method | `src/lib/lovable-error-reporting.ts`, `@lovable.dev/vite-tanstack-config` |
| Status | Implemented in the generated Lovable app |

## 4. GitHub App connector

| Item | Detail |
| --- | --- |
| Purpose | Read-only repository listing for access evidence |
| Method | Server-side fetch to GitHub REST API |
| Auth | GitHub App JWT, then installation token |
| Config | `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_INSTALLATION_ID`, optional `GITHUB_INSTALLATION_TOKEN` |
| Flow | Mint JWT → POST installation token → refuse non-read permissions → GET `/installation/repositories` → map rows → persist evidence |
| Errors | Missing secrets, token request failure, write permissions, HTTP errors become collection gaps |
| Status | Server path implemented. Catalogue still labels GitHub `planned`. |

Allow-list hosts: `api.github.com` GET prefixes `/installation/repositories`, `/orgs/`, `/repos/`, `/installation`.

## 5. Stripe restricted-key connector

| Item | Detail |
| --- | --- |
| Purpose | Read Stripe account metadata as evidence |
| Method | GET `https://api.stripe.com/v1/account` |
| Auth | Restricted key in `STRIPE_RESTRICTED_KEY` |
| Guard | Key must start with `rk_`; `sk_` keys are refused |
| Status | Server path implemented. Catalogue still labels Stripe `planned`. This is not a payment integration. |

## 6. Registry connectors without completed handshake

| Connector | Auth type | Secret names | Status |
| --- | --- | --- | --- |
| AWS | `aws_sts` | `AWS_ROLE_ARN`, `AWS_EXTERNAL_ID`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Secrets checked; live handshake not completed |
| Salesforce | `oauth2` | `SALESFORCE_CLIENT_ID`, `SALESFORCE_CLIENT_SECRET` | Same |
| Zendesk | `oauth2` | `ZENDESK_CLIENT_ID`, `ZENDESK_CLIENT_SECRET`, `ZENDESK_SUBDOMAIN` | Same |
| HubSpot | `oauth2` | `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET` | Same |

If secrets exist, collection returns that the live handshake is not completed in this build.

## 7. Catalogue-only connectors

`src/lib/catalog.ts` lists additional tools as `demo`, `manual`, or `planned`. Demo tools simulate a connection test and write `connections` rows with `is_demo: true`. Manual tools rely on evidence upload. Planned tools tell the user to upload exports.

Demo-labelled catalogue entries include AWS, Salesforce, and Zendesk. Those labels describe the simulated connect UI, not the incomplete live registry handshake.

## 8. NestJS Observe

`guardmint_backend` imports `@nestjs/observe` with placeholder credentials. No GuardMint telemetry pipeline was identified. Status: scaffold only.

## 9. Not implemented

- Payment processors for GuardMint billing
- Email providers
- Push notification providers
- Customer-system write APIs

## 10. Related documents

- [../api/API_ENDPOINTS.md](../api/API_ENDPOINTS.md)
- [../maintenance/KNOWN_ISSUES.md](../maintenance/KNOWN_ISSUES.md)
