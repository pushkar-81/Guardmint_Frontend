# Frontend Feature Documentation

This document describes workbench features as implemented. API details are in [../api/API_ENDPOINTS.md](../api/API_ENDPOINTS.md).

## 1. Public landing and legal pages

**Purpose.** Explain the product and route visitors to sign-in or an audit request.

**User flow.** Visitor opens `/`, reads the landing page, may open `/privacy` or `/terms`, or continues to `/auth` or `/request-audit`.

**Screens.** `src/routes/index.tsx`, `privacy.tsx`, `terms.tsx`, landing components.

**API dependencies.** None for static pages.

## 2. Request an audit

**Purpose.** Capture a public lead without creating an account.

**User flow.** Visitor submits name, email, company, and optional role, agent count, and message. Success replaces the form with a confirmation.

**Validation.** Zod in `request-audit.tsx`; database checks in migration `0002`.

**API.** `INSERT` into `audit_requests`. Anonymous users cannot read submitted requests.

## 3. Authentication

**Purpose.** Create a session for the workspace.

**User flow.** Sign in, sign up, Google, or Lovable. Unconfirmed email sign-up shows a check-your-email state. Forgot password sends a reset email that returns to `/reset-password`.

**API.** Supabase Auth and Lovable OAuth.

**Edge cases.** Existing Google/Lovable accounts that sign up with email receive a specific error. Weak passwords are rewritten to a friendlier message.

## 4. Workspace overview

**Purpose.** Show organisation-wide audit metrics computed from stored data.

**Screens.** `/app`.

**API.** Cases, agents, connections, findings, evidence, access, reports, events.

**Business logic.** Active audits are cases in `scoped`, `collecting`, or `reviewing`. Unknown evidence counts unknown access plus evidence not `accepted`.

## 5. Audit case list and wizard

**Purpose.** Create a scoped case before collection.

**User flow.** `/app/cases` lists cases. `/app/cases/new` runs a six-step wizard: organisation, agents, systems, scope, evidence method, review.

**Validation.** Organisation name and case title required for a new organisation; each agent needs a name; at least one system; at least one environment; start and end dates; end not before start. Existing organisation requires operator role.

**API.** Insert `organizations` (trigger grants admin and operator), insert `audit_cases` with status `scoped`, insert agents and systems, write `case.created` and `scope.approved` events.

**Edge cases.** Demo organisation is excluded from the existing-organisation list. New organisation id is generated in the browser so the subsequent case insert can use it immediately.

## 6. Case workspace

**Purpose.** Operate one audit through tabs.

**Screens.** `/app/cases/$caseId?tab=`.

**Panels.** Overview, agents, systems, evidence, access, approvals, findings, reports, remediation, history.

## 7. Agents and systems

**Purpose.** Register in-scope agents and source systems.

**API.** `agents` and `systems` insert/update/delete for operators.

**Business logic.** Agent owner and identity feed GM-01 and GM-02. Systems feed GM-08.

## 8. Evidence Center

**Purpose.** Import files and review processing status.

**User flow.** Operator uploads a file, validates structured rows, stores the file, and reviewers accept or reject evidence.

**Validation.** Template columns only; credential-like columns or values rejected; required identity, system, resource, action; verified without observed activity downgraded to reported; duplicates skipped; conflicts marked review. Import limited to 2000 rows.

**API.** Storage upload, `evidence` insert/update/delete, `access_records` insert, signed URL download.

**Edge cases.** UI may request `processing_status: accepted`, but trigger `guard_evidence` forces `review_needed` when the uploader cannot review. Access records are immutable after import (`0005` dropped operator update on `access_records`).

## 9. Access mapping and approvals

**Purpose.** Show declared versus configured versus effective access, and record approval controls for sensitive actions.

**API.** Read `access_records`; insert/update `approval_controls`.

**Business logic.** GM-05 and GM-06 read approval `result`, `downstream_enforced`, and `independent`.

## 10. Findings and rules

**Purpose.** Propose findings and record reviewer decisions.

**User flow.** Operator clicks Run audit rules. The panel refetches agents, access, approvals, evidence, and rules, runs `runRules`, and upserts findings on `(case_id, fingerprint)` with `ignoreDuplicates: true` so existing decisions survive.

**Reviewer actions.** Confirm, reject, request more evidence, or mark unknown. Comments are inserted as the current user. Operators may set proposed owner and due date and open a remediation item.

**API.** `audit_rules`, `findings`, `reviews`, `finding_comments`, `remediation_items`.

## 11. Reports

**Purpose.** Freeze a snapshot, obtain reviewer sign-off, and export.

**User flow.** Operator drafts a revision from freshly refetched case data. Reviewer chooses Proceed, Proceed with Conditions, or Hold. Critical/high proposed findings block approval. Case operator cannot approve. If any critical/high finding was not rejected, a second reviewer must record review first, and the approver must be a different person.

**API.** `report_revisions`, `reviews`, `audit_events` with `report.exported`.

**Edge cases.** Approval UI writes `second_reviewed_by`, but that column is absent from migrations and generated types. Export is allowed only for approved revisions; the database trigger `guard_export_event` enforces this.

## 12. Remediation

**Purpose.** Track customer corrective action without performing it.

**Statuses.** `open`, `customer_working`, `evidence_submitted`, `recheck_required`, `verified_closed`.

**API.** Update `remediation_items`. Closing requires reviewer role and non-empty recheck evidence.

## 13. Integrations

**Purpose.** Show connector availability and, where implemented, collect read-only evidence.

**User flow.** Catalogue at `/app/integrations`. Detail page shows capabilities and scopes. Demo connectors run a simulated connection test. Registry connectors show `ConnectorCollectPanel`. Manual and planned connectors direct the user to evidence upload.

**API.** `connections` upsert/update; server functions for readiness and collection.

**Edge cases.** Catalogue availability and live registry disagree for GitHub and Stripe. Demo connections always set `is_demo: true` and make no external call.

## 14. History, profile, presentation

**History.** Lists `audit_events`.

**Profile.** Updates own `profiles` row and can change password.

**Presentation.** Signed-in product slides at `/app/presentation` and standalone print route `/presentation-print`. Presentation content is separate from customer audit data.

## 15. Settings

See [../admin/ADMIN_FEATURE_DOCUMENTATION.md](../admin/ADMIN_FEATURE_DOCUMENTATION.md). Settings is the in-app organisation administration surface.

## 16. Global pages

`/app/agents`, `/app/evidence`, `/app/access`, `/app/findings`, and `/app/reports` reuse case panels through `GlobalCasePage` and `?case=`.
