# Troubleshooting

## 1. Setup

| Issue | Evidence in code | What to check |
| --- | --- | --- |
| App throws missing Supabase variables | `client.ts`, `auth-middleware.ts` | Set URL and publishable key for Vite and server names |
| `npm run dev` fails | Vite 8 / TanStack Start | Install from lockfile; use a current Node LTS. Exact Node version requires confirmation |
| Migrations fail | SQL files | Apply `0000`–`0006` in order on a Supabase Postgres database |
| Demo case missing | Seed in `0000` | Confirm seed inserts ran |

## 2. Authentication

| Issue | What to check |
| --- | --- |
| Always redirected to `/auth` | Session missing; email not confirmed; preview storage blocked |
| Google/Lovable sign-in fails | Lovable auth configuration and redirect origin |
| Reset link does nothing | Redirect must land on `/reset-password` with a recovery session |
| Sign-up says account exists | UI detects empty identities and asks the user to sign in with Google/Lovable or reset password |

## 3. Authorisation and empty data

| Issue | What to check |
| --- | --- |
| Signed-in user sees no organisations | Membership row missing; RLS working as designed |
| Cannot create a case in an existing org | User lacks operator or admin |
| Cannot approve a report | User is not reviewer, is the case operator, or leadership decision missing |
| Demo org is read-only | Expected after migration `0005` |
| Rules list empty | User has no organisation membership after `0006` |

## 4. Evidence and storage

| Issue | What to check |
| --- | --- |
| Upload fails | Private bucket `evidence` exists; operator role; path starts with org id |
| Download says synthetic record | `storage_path` is null, typical of seed or connector rows |
| Duplicate file rejected | Same SHA-256 already imported for the case |
| Rows rejected | Unexpected columns, missing required fields, or credential-like content |
| Evidence stays `review_needed` | Non-reviewer uploads are forced to review by trigger |

## 5. Rules and reports

| Issue | What to check |
| --- | --- |
| Rules run proposes nothing | Rules query empty; agents/access not loaded; refetch failed |
| Decisions disappear after rerun | Should not happen: upsert ignores duplicate fingerprints |
| Export blocked | Revision not approved; trigger `guard_export_event` |
| Second review fails | `second_reviewed_by` column missing from schema |

## 6. Connectors

| Issue | What to check |
| --- | --- |
| Readiness shows credentials missing | Server env vars named in the registry are unset |
| GitHub collection refused | Installation granted non-read permissions |
| Stripe collection refused | Key is not a restricted `rk_` key |
| AWS/Salesforce/Zendesk/HubSpot collect fails | Handshake not completed in this build |
| Catalogue says planned but collect panel appears | Known catalogue/registry mismatch for GitHub and Stripe |

## 7. NestJS starter

| Issue | What to check |
| --- | --- |
| Workbench cannot reach NestJS | Expected. The workbench does not call it |
| `/users` returns strings | Stub implementation |
| Port in use | Set `PORT` |

## 8. API errors

PostgREST errors surface as `error.message`. Common trigger messages are listed in [../api/API_REQUEST_RESPONSE_EXAMPLES.md](../api/API_REQUEST_RESPONSE_EXAMPLES.md).

Server functions throw `Unauthorized: ...` when the bearer token is missing or invalid.

## 9. Related documents

- [KNOWN_ISSUES.md](KNOWN_ISSUES.md)
- [../frontend/FRONTEND_SETUP_GUIDE.md](../frontend/FRONTEND_SETUP_GUIDE.md)
