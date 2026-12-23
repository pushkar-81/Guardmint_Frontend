# API Gaps and Dependencies

This analysis compares workbench features, admin needs, and backend implementation. Gaps are listed even when the UI currently hides them.

## 1. Frontend features without a dedicated backend API

| Feature | Expected | Current | Missing | Impact | Action | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| NestJS domain API | Workbench talks to GuardMint backend | Workbench talks to Supabase only | Any NestJS GuardMint module | Separate backend repo does not serve the product | Either implement the domain API or treat NestJS as unused scaffold | Backend |
| Email notifications | Preference and delivery | Session-only switches | Persistence and mailer | Users cannot receive review alerts | Add storage and a mail provider, or remove the implication of saved prefs | Frontend, backend |
| Invite teammate by email | Admin invites a new user | Role grant among visible profiles | Invite API | Admins cannot add people who have never signed in | Add invite flow | Frontend, backend |
| Read audit requests | Staff review leads | Insert-only table | SELECT path for staff | Requests cannot be processed in-app | Add privileged reader | Backend, admin |

## 2. Admin features without backend APIs

| Feature | Current | Missing | Impact | Owner |
| --- | --- | --- | --- | --- |
| Standalone admin panel | Empty `admin_gurdmint` | Entire application | No platform console | Admin |
| Cross-tenant admin APIs | None | Organisation and user admin APIs | Platform operations unsupported | Backend, admin |

## 3. Incomplete APIs

| Item | Current | Gap | Impact | Action | Owner |
| --- | --- | --- | --- | --- | --- |
| `collectConnectorEvidence` | GitHub and Stripe live; others handshake incomplete | AWS/Salesforce/Zendesk/HubSpot collection | Registry overstates live coverage | Complete handshake or hide collect UI | Backend |
| Connector catalogue | GitHub and Stripe marked `planned` | Catalogue not updated | UI copy disagrees with collect panel | Align `catalog.ts` with registry | Frontend |
| Second reviewer | UI PATCH `second_reviewed_by` | Column and migration `0007` missing | High-risk approval path can fail | Add migration and types, or remove UI dependency | Backend, frontend |
| `collectConnectorEvidence` validator | Identity function | No schema validation | Malformed payloads reach handler | Add Zod validation | Backend |
| NestJS users | Stub strings | Persistence, validation, auth | Unsafe if deployed | Do not deploy as product API | Backend |

## 4. Missing request or response fields

| Area | Gap |
| --- | --- |
| Report revision types | `second_reviewed_by` absent from generated types |
| NestJS DTOs | No user fields at all |
| Connector collection | No explicit membership check in the server function beyond RLS on insert |

## 5. Missing validation

| Area | Gap |
| --- | --- |
| Server function input | No required-field or UUID validation |
| NestJS | Empty DTOs, no `ValidationPipe` |
| Evidence upload | No explicit max file size in source |
| Case wizard | Client checks only; some DB checks exist for title length |

## 6. Missing authentication or authorisation

| Area | Gap |
| --- | --- |
| NestJS `/users` | No auth |
| Connector collect | UI checks operator role; server function relies on JWT plus RLS. A signed-in viewer could invoke the function; insert would then fail RLS if they cannot operate |
| `getConnectorReadiness` | Any signed-in user can see which secret names are missing |

## 7. Inconsistent responses

| Area | Issue |
| --- | --- |
| Workbench vs NestJS | Product uses PostgREST JSON; NestJS returns plain strings |
| Connector collect | Application-level `status: failed` rather than HTTP error |
| Catalogue vs registry | Availability labels disagree |

## 8. Hardcoded or mocked responses

| Area | Detail |
| --- | --- |
| Demo connectors | Simulated connection test; no provider call |
| NestJS users | Hardcoded strings |
| NestJS hello | `Hello World!` |
| Observe module | Placeholder app key and secret |

## 9. Unimplemented business logic

- Real OAuth connect flows for catalogue tools
- AWS live collection, despite roadmap and registry allow-list
- Email delivery
- Payment
- Push notifications
- Dedicated admin application
- Lead inbox for `audit_requests`

## 10. Frontend/backend contract mismatches

1. `ReportsPanel.tsx` expects `report_revisions.second_reviewed_by`.
2. `catalog.ts` marks GitHub and Stripe planned; `CONNECTOR_REGISTRY` and collect UI treat them as live-capable.
3. `AGENTS.md` says no real connector OAuth yet; GitHub App token minting exists.
4. Evidence UI may insert `processing_status: accepted`; trigger rewrites it for non-reviewers.
5. Workbench never calls NestJS.

## 11. Unclear requirements

- Whether NestJS is intended to replace Supabase later. **Requires confirmation.**
- Whether a separate admin panel is planned. **Requires confirmation.**
- Production hosting, domains, and backup policy. **Requires confirmation.**
