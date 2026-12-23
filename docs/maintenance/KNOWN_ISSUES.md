# Known Issues and Technical Debt

## 1. Product architecture gaps

| Issue | Detail |
| --- | --- |
| NestJS backend unused | `guardmint_backend` is a starter and is not called by the workbench |
| Admin panel missing | `admin_gurdmint` is empty |
| No OpenAPI | API contracts live in client code and SQL |

## 2. Schema and UI drift

| Issue | Detail |
| --- | --- |
| Missing migration `0007` | `ReportsPanel.tsx` writes `second_reviewed_by` and comments that migration `0007` adds it. The column is absent from SQL and generated types |
| `drizzle/schema.ts` blank | Schema truth is SQL migrations only |

## 3. Connector inconsistencies

| Issue | Detail |
| --- | --- |
| Catalogue vs registry | GitHub and Stripe are `planned` in `catalog.ts` but present in `CONNECTOR_REGISTRY` with collect UI |
| Incomplete live handshakes | AWS, Salesforce, Zendesk, HubSpot registry entries do not complete provider auth |
| `AGENTS.md` outdated | States that no real connector OAuth exists yet |
| Roadmap | Still lists AWS as the first real connector waiting on credentials |

## 4. Incomplete product features

| Issue | Detail |
| --- | --- |
| Notification preferences | Session-only; email not implemented |
| Team invite | No invite-by-email |
| Audit request inbox | Public insert only |
| Case status machine | Implemented in `OverviewPanel.tsx`; report approval is the path into `approved` |
| File size limit | Not enforced in reviewed upload code |

## 5. Security and hardening debt

| Issue | Detail |
| --- | --- |
| NestJS `/users` unauthenticated | Unsafe if the starter is deployed publicly |
| Observe placeholders | `YOUR_APP_KEY` / `YOUR_APP_SECRET` committed in `app.module.ts` |
| Connector collect authorisation | Server function authenticates the user; operator check is primarily in the UI, with RLS as the write backstop |
| Readiness leaks secret names | Signed-in users can see missing environment variable names |

## 6. Documentation debt

Existing READMEs are starter notes. `AGENTS.md` is the most accurate product-rules document, with the connector drift noted above.

## 7. Dependency notes

Frontend `drizzle-orm` and `drizzle-kit` are declared as `0.x`. NestJS `@nestjs/mapped-types` is `*`. These ranges are loose and should be pinned before production hardening. Exact upgrade plan: **Requires confirmation.**

## 8. Unverified items

Production domains, CI/CD, backups, Node version, and whether NestJS or an admin panel exist outside this workspace remain unverified.
