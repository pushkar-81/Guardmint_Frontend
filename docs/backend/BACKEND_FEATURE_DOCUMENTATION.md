# Backend Feature Documentation

## 1. Identity and tenancy

On `auth.users` insert, `handle_new_user` creates a `profiles` row and adds the user to the demo organisation as `viewer`.

On `organizations` insert, `handle_new_org` grants the creator `admin` and `operator`.

Organisation reads require membership. Demo organisation updates are blocked by `is_demo = false` checks.

## 2. Audit case lifecycle

Cases use enum `case_status`: `draft`, `scoped`, `collecting`, `reviewing`, `approved`, `delivered`, `closed`.

The wizard inserts cases as `scoped` with scope approval metadata. `OverviewPanel.tsx` lets an operator advance status along `draft → scoped → collecting → reviewing`, then `approved → delivered → closed`. Scope approval requires at least one agent and one system. Sending to review requires at least one evidence row. Approving a report revision moves the case to `approved` through `mark_case_approved` if the case is still in `draft`, `scoped`, `collecting`, or `reviewing`. Case details can be edited only while status is `draft` or `scoped`. Operator and reviewer must be different people.

## 3. Evidence and access

Evidence insert sets `uploaded_by` from `auth.uid()`. Storage paths must start with `org_id`. Non-reviewers cannot leave new evidence as `accepted`. Reviewers alone may change `processing_status`. File hash and uploader are frozen on update.

Structured import writes `access_records`. Operators cannot update access records after migration `0005`.

## 4. Rules engine

`runRules` in `src/lib/rules.ts` is pure and unit-tested. It reads enabled rules from `audit_rules` and proposes findings. Persistence happens in `FindingsPanel` with upsert on `(case_id, fingerprint)` and `ignoreDuplicates: true`.

| Code | Condition |
| --- | --- |
| GM-01 | Agent owner missing |
| GM-02 | Same identity on more than one agent |
| GM-03 | Configured action outside intended and sensitive actions |
| GM-04 | Access environment outside case scope |
| GM-05 | Sensitive action without verified downstream approval |
| GM-06 | Approval control marked not independent |
| GM-07 | No attestation evidence for the agent name |
| GM-08 | No activity_log evidence for a system that has access records |
| GM-09 | Sensitive access unknown, reported, conflicting, or stale |

## 5. Finding decisions

`guard_finding_decision` allows status changes only for reviewers and stamps `decided_by` and `decided_at`.

## 6. Reports

New revisions must start as `draft`. Approved revisions are frozen except for a narrow supersede update. Approval requires reviewer role, a leadership decision, and a reviewer who is not the case operator. Export events require an approved revision.

The UI also requires a second reviewer when critical or high findings were not rejected. That check depends on `second_reviewed_by`, which is not in the committed migrations.

## 7. Remediation

`guard_remediation` allows `verified_closed` only for reviewers and only with recheck evidence.

## 8. Connector collection

`collectConnectorEvidence`:

1. Resolves the registry descriptor.
2. Checks required environment secrets.
3. For GitHub, mints an installation token and refuses non-read permissions.
4. For Stripe, requires a restricted `rk_` key and reads `/v1/account`.
5. For other registry keys, returns that the live handshake is not completed.
6. Persists evidence and access rows when rows were collected.
7. Writes `evidence.collected`.

Collection refuses write scopes and non-allow-listed URLs.

## 9. Public audit requests

Anonymous insert is allowed with length and email checks. No read API is exposed to anonymous or ordinary authenticated clients.

## 10. NestJS users module

The module is a scaffold. Create, list, read, update, and delete return placeholder strings and ignore DTO contents. It is not part of GuardMint tenancy.

## 11. Related APIs

See [../api/API_ENDPOINTS.md](../api/API_ENDPOINTS.md).
