# API Documentation

## 1. API landscape

GuardMint exposes four API surfaces. Only the first three are used by the product.

| Surface | Base | Used by workbench | Status |
| --- | --- | --- | --- |
| Supabase Auth | Supabase project Auth API | Yes | Implemented |
| Supabase PostgREST | `/rest/v1/<table>` | Yes | Implemented |
| Supabase Storage | `/storage/v1/object/evidence/...` | Yes | Implemented |
| TanStack Start server functions | Start RPC, not a public REST catalogue | Yes | Implemented |
| NestJS HTTP | `http://localhost:3000` by default | No | Stub only |

There is no Swagger or OpenAPI document in either repository.

Exact hosted Supabase project URL is environment-specific. The repository contains a project id in `supabase/config.toml`. Hosted URLs used in production are **Not identified in the current repository. Requires confirmation.**

## 2. How clients call the API

The workbench does not construct raw REST URLs in feature code. It uses:

- `supabase.auth.*`
- `supabase.from("<table>").select|insert|update|delete|upsert`
- `supabase.storage.from("evidence")`
- `getConnectorReadiness()` and `collectConnectorEvidence({ data })`

The tables below document the equivalent HTTP operations a developer would observe.

## 3. Common headers for PostgREST

| Header | Value |
| --- | --- |
| `apikey` | Publishable key |
| `Authorization` | `Bearer <user access token>` |
| `Content-Type` | `application/json` |
| `Prefer` | Optional PostgREST preference, for example `return=representation` |

Anonymous audit-request inserts use the anonymous role and the publishable key.

## 4. Status classification

| Class | Meaning in this package |
| --- | --- |
| Implemented | Present in source and used or callable |
| Partially implemented | Present but incomplete, mismatched, or dependent on missing schema |
| Stub | NestJS placeholder responses |
| Missing | Required by UI or product rules but not found |
| Disabled | Not identified |

## 5. Related documents

- [API_AUTHENTICATION.md](API_AUTHENTICATION.md)
- [API_ENDPOINTS.md](API_ENDPOINTS.md)
- [API_REQUEST_RESPONSE_EXAMPLES.md](API_REQUEST_RESPONSE_EXAMPLES.md)
- [API_GAPS_AND_DEPENDENCIES.md](API_GAPS_AND_DEPENDENCIES.md)
