# Database Architecture

## 1. Database technology

| Item | Value |
| --- | --- |
| Engine | PostgreSQL hosted by Supabase |
| Access | PostgREST and supabase-js |
| Schema management | SQL files in `drizzle/migrations/` |
| Generated types | `src/integrations/supabase/types.ts` |
| Drizzle schema file | `drizzle/schema.ts` is blank by design |

`supabase/config.toml` contains a project id. That identifier is configuration, not a secret. Connection strings and keys are not documented here.

## 2. Enums

| Enum | Values |
| --- | --- |
| `app_role` | `admin`, `operator`, `reviewer`, `viewer` |
| `case_status` | `draft`, `scoped`, `collecting`, `reviewing`, `approved`, `delivered`, `closed` |
| `verification_status` | `verified`, `reported`, `unknown`, `na` |
| `severity` | `critical`, `high`, `medium`, `low` |
| `finding_status` | `proposed`, `confirmed`, `rejected`, `more_evidence`, `unknown` |
| `remediation_status` | `open`, `customer_working`, `evidence_submitted`, `recheck_required`, `verified_closed` |

## 3. Entity relationship overview

```mermaid
erDiagram
  organizations ||--o{ organization_members : has
  organizations ||--o{ audit_cases : owns
  organizations ||--o{ connections : owns
  audit_cases ||--o{ agents : scopes
  audit_cases ||--o{ systems : scopes
  audit_cases ||--o{ evidence : collects
  audit_cases ||--o{ access_records : maps
  audit_cases ||--o{ approval_controls : records
  audit_cases ||--o{ findings : produces
  audit_cases ||--o{ report_revisions : drafts
  audit_cases ||--o{ remediation_items : tracks
  findings ||--o{ finding_comments : has
  findings ||--o{ reviews : reviewed_by
  report_revisions ||--o{ reviews : signed_off_by
  findings ||--o{ remediation_items : remediates
  evidence ||--o{ access_records : supports
  agents ||--o{ access_records : linked
  auth_users ||--|| profiles : has
```

`audit_requests` is a standalone public insert table.

## 4. Tables, fields, keys

### `organizations`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | Default `gen_random_uuid()` |
| `name` | text | Length 1–200 |
| `industry` | text | Optional |
| `primary_contact` | text | Optional |
| `is_demo` | boolean | Default false |
| `created_by` | uuid | Optional |
| `created_at` | timestamptz | Default now() |

### `profiles`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | References `auth.users(id)` ON DELETE CASCADE |
| `full_name` | text | Optional |
| `email` | text | Optional |
| `title` | text | Optional |
| `created_at` | timestamptz | |

### `organization_members`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `org_id` | uuid FK | `organizations(id)` ON DELETE CASCADE |
| `user_id` | uuid | Not declared as FK in the migration |
| `role` | `app_role` | |
| `created_at` | timestamptz | |
| Unique | `(org_id, user_id, role)` | A user may hold several roles |
| Index | `user_id` | |

### `audit_cases`

Primary key `id`. Foreign key `org_id`. Title length 1–200. Status default `draft`. Collection method default `manual`. Indexes on `org_id`.

Important fields: `audit_owner`, `operator_id`, `reviewer_id`, `environments[]`, `period_start`, `period_end`, exclusions, `approval_requirements`, `retention_until`, scope approval fields, `is_demo`.

### `agents`

FK `org_id`, optional FK `case_id`. Arrays: `connected_tools`, `intended_actions`, `sensitive_actions`. `audit_status` default `in_scope`.

### `systems`

FK `org_id`, `case_id`. Optional `connector_key`.

### `connections`

FK `org_id`. Unique `(org_id, connector_key)`. Status default `not_connected`. `is_demo` default true.

### `evidence`

FK `org_id`, `case_id`. File metadata, hashes, `storage_path`, `processing_status` default `accepted` in SQL, later constrained by trigger. `authority` default `authoritative`.

### `access_records`

FK `org_id`, `case_id`, optional `agent_id`, optional `evidence_id`. Required `identity`, `system_name`, `resource`, `action`. `effective_status` default `unknown`.

### `approval_controls`

FK `org_id`, `case_id`, optional `access_record_id`, optional `evidence_id`. Boolean control flags and `result`.

### `audit_rules`

Unique `(code, version)`. Seeded GM-01 to GM-09. No `org_id`; global catalogue.

### `findings`

FK `org_id`, `case_id`, optional `agent_id`. Unique `(case_id, fingerprint)`. Status default `proposed`.

### `finding_comments`

FK `org_id`, `finding_id`. `author_id` default `auth.uid()`. Body length 1–4000.

### `report_revisions`

FK `org_id`, `case_id`. Unique `(case_id, revision)`. `snapshot` jsonb. Status default `draft`.

`second_reviewed_by` is referenced by UI code and is **not** in migrations `0000`–`0006` or generated types.

### `reviews`

FK `org_id`, `case_id`, optional finding and report revision. `reviewer_id` default `auth.uid()`.

### `remediation_items`

FK `org_id`, `case_id`, `finding_id`. Status default `open`.

### `audit_events`

FK `org_id`, optional `case_id`. `actor_id` default `auth.uid()`. `metadata` jsonb.

### `audit_requests`

Public lead table. CHECK constraints on name, email, company, and optional fields. Migration `0002` tightens insert validation.

## 5. Relationships and isolation

Child rows with `case_id` must share the case `org_id` (`enforce_case_org`). Finding children must share the finding `org_id` (`enforce_finding_org`).

## 6. Indexes

Created in `0000` for members.user_id, cases.org_id, agents, systems, evidence, access_records, approval_controls, findings, comments, reports, reviews, remediation, and events. Additional indexes beyond those statements are **Not identified in the current repository. Requires confirmation.**

## 7. Constraints

CHECK constraints exist on organisation name, case title, comment body, and audit request fields. Unique constraints exist on membership roles, connections, rules, findings fingerprints, and report revisions.

## 8. Row-level security summary

All documented public tables enable RLS.

| Table | Read | Write highlights |
| --- | --- | --- |
| `organizations` | Members | Insert if creator and not demo; admin update/delete if not demo |
| `profiles` | Self or co-member | Update own row |
| `organization_members` | Members | Admin insert; admin delete except self |
| `audit_rules` | Organisation members | No authenticated write grant for mutation in the reviewed SQL |
| Operational case tables | Members | Operators insert/update/delete, except access_records update removed in `0005`; reviewers may update evidence |
| Findings family | Members | Operators or reviewers insert/update; reviews and comments insert as self |
| `audit_events` | Members | Members insert as self |
| `audit_requests` | No SELECT policy for anon/authenticated | Insert if checks pass |

Storage policies on `storage.objects` allow members to read and operators to upload or delete objects in bucket `evidence` when the first folder is the organisation id.

## 9. Important queries

The application typically selects `*` filtered by `org_id` through RLS, or by `case_id` for case-scoped tables. Rules are ordered by `code`. Cases are ordered with demo first, then newest.

## 10. Data validation

Validation is layered: UI, importer, CHECK constraints, RLS, and triggers.

## 11. Migrations

| File | Purpose |
| --- | --- |
| `0000_guardmint_core_schema.sql` | Core schema, RLS, triggers, demo seed |
| `0001_audit_requests.sql` | Public request table |
| `0002_tighten_audit_requests_insert.sql` | Stronger insert checks |
| `0003_harden_org_isolation.sql` | Self-only comments/reviews, org match triggers, evidence path guard |
| `0004_case_approved_on_signoff.sql` | Case status follows report approval |
| `0005_close_shared_demo_privileges.sql` | New users are demo viewers; access records immutable; evidence acceptance restricted |
| `0006_restrict_audit_rules_read.sql` | Rules readable only by organisation members |

Journal metadata lives in `drizzle/migrations/meta/`.

## 12. Seed data

Migration `0000` seeds the demo organisation, demo case, two agents, three systems, three connections, evidence, access records, approval controls, rules, and initial events. Demo UUIDs are stable, including organisation `...d1` and case `...c1`.

## 13. Backup and recovery

Backup and recovery configuration is **Not identified in the current repository. Requires confirmation.** Supabase project backups, if enabled, are an infrastructure setting outside this repository.

## 14. NestJS database

The NestJS repository has no database configuration, entities with columns, or migrations.
