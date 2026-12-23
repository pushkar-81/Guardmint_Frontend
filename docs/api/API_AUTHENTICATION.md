# API Authentication

## 1. Workbench authentication

GuardMint uses Supabase Auth sessions.

| Method | Source |
| --- | --- |
| Email and password | `src/routes/auth.tsx` |
| Sign up | `supabase.auth.signUp` with `full_name` metadata |
| Google | `lovable.auth.signInWithOAuth("google")` |
| Lovable | `lovable.auth.signInWithOAuth("lovable")` |
| Password reset | `resetPasswordForEmail` then `updateUser({ password })` |
| Session read | `supabase.auth.getUser()` / `getSession()` |
| Sign out | `supabase.auth.signOut()` |

The browser client persists and refreshes the session. Authenticated routes redirect to `/auth` when `getUser()` returns no user.

## 2. Tokens

| Token | Where used |
| --- | --- |
| Supabase access token | `Authorization: Bearer` on PostgREST, Storage, and server functions |
| Publishable key | `apikey` header; not a user identity |
| GitHub App JWT | Server-only, minted in `github.server.ts` |
| GitHub installation token | Server-only bearer for GitHub collection |
| Stripe restricted key | Server-only bearer for Stripe collection |

Service-role keys are not used by the reviewed workbench client.

## 3. Server-function authentication

`requireSupabaseAuth`:

1. Requires `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
2. Requires `Authorization: Bearer <jwt>`.
3. Requires a three-part JWT.
4. Calls `supabase.auth.getClaims(token)`.
5. Requires `claims.sub`.
6. Provides a user-scoped Supabase client to the handler.

Failure messages implemented:

- `Unauthorized: No request headers available`
- `Unauthorized: No authorization header provided`
- `Unauthorized: Only Bearer tokens are supported`
- `Unauthorized: No token provided`
- `Unauthorized: Invalid token`
- `Unauthorized: No user ID found in token`

CSRF middleware in `src/start.ts` applies to server functions.

## 4. Authorisation

Authentication identifies the user. Authorisation is organisation membership plus role:

| Helper | Meaning |
| --- | --- |
| `is_org_member(org)` | Any role in the organisation |
| `can_operate(org)` | Admin or operator |
| `can_review(org)` | Admin or reviewer |
| `has_org_role(org, role)` | Exact role |

UI helpers in `useRoles()` mirror these rules for hiding buttons. Database policies and triggers remain authoritative.

## 5. NestJS authentication

The NestJS starter has **no authentication**. `/users` is unauthenticated. This is acceptable only because the service is a stub and is not used by the workbench. It must not be exposed as a GuardMint API without adding auth.

## 6. Public endpoints

| Operation | Auth |
| --- | --- |
| Insert `audit_requests` | Anonymous or authenticated |
| Auth sign-up / sign-in / reset | Public Auth endpoints |
| NestJS `GET /` and `/users` | None |

## 7. Related documents

- [API_ENDPOINTS.md](API_ENDPOINTS.md)
- [../02_SYSTEM_ARCHITECTURE.md](../02_SYSTEM_ARCHITECTURE.md)
