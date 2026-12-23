# API Request and Response Examples

Examples use placeholder hosts and tokens. They follow fields actually written by the workbench.

## 1. Sign in

```http
POST /auth/v1/token?grant_type=password
apikey: <publishable-key>
Content-Type: application/json

{
  "email": "auditor@example.com",
  "password": "correct-horse-battery"
}
```

Successful responses include `access_token`, `refresh_token`, and `user`. Exact token values are omitted.

Error example from the UI mapping: invalid login is shown as a wrong-email-or-password message.

## 2. Create an organisation and case

```http
POST /rest/v1/organizations
apikey: <publishable-key>
Authorization: Bearer <access-token>
Content-Type: application/json
Prefer: return=representation

{
  "id": "11111111-1111-1111-1111-111111111111",
  "name": "Northwind Support",
  "industry": "B2B Software",
  "primary_contact": "Alex Chen",
  "created_by": "22222222-2222-2222-2222-222222222222"
}
```

```http
POST /rest/v1/audit_cases
apikey: <publishable-key>
Authorization: Bearer <access-token>
Content-Type: application/json
Prefer: return=representation

{
  "org_id": "11111111-1111-1111-1111-111111111111",
  "title": "Support Assistant access review",
  "status": "scoped",
  "audit_owner": "Alex Chen",
  "environments": ["staging", "production"],
  "period_start": "2026-10-01",
  "period_end": "2026-10-31",
  "collection_method": "manual",
  "scope_approved_at": "2026-10-02T09:00:00.000Z",
  "scope_approved_by": "22222222-2222-2222-2222-222222222222",
  "operator_id": "22222222-2222-2222-2222-222222222222",
  "created_by": "22222222-2222-2222-2222-222222222222"
}
```

## 3. Insert an access record from import

```http
POST /rest/v1/access_records
Authorization: Bearer <access-token>
apikey: <publishable-key>
Content-Type: application/json

{
  "org_id": "11111111-1111-1111-1111-111111111111",
  "case_id": "33333333-3333-3333-3333-333333333333",
  "evidence_id": "44444444-4444-4444-4444-444444444444",
  "agent_id": "55555555-5555-5555-5555-555555555555",
  "identity": "svc-support-assistant",
  "system_name": "Zendesk",
  "account_role": "Agent (light)",
  "resource": "Tickets",
  "action": "read ticket",
  "environment": "staging",
  "intended_purpose": "Read tickets",
  "configured_permission": "tickets:read",
  "declared": true,
  "configured": true,
  "effective_status": "verified",
  "observed_activity": "120 reads",
  "grant_path": "API token → role",
  "approval_required": false,
  "is_sensitive": false,
  "conflict": false,
  "import_status": "accepted"
}
```

## 4. Run-rules finding upsert

```http
POST /rest/v1/findings?on_conflict=case_id,fingerprint
Authorization: Bearer <access-token>
apikey: <publishable-key>
Prefer: resolution=ignore-duplicates
Content-Type: application/json

[
  {
    "org_id": "11111111-1111-1111-1111-111111111111",
    "case_id": "33333333-3333-3333-3333-333333333333",
    "rule_code": "GM-01",
    "rule_version": 1,
    "title": "No accountable owner for Ticket Summariser",
    "severity": "high",
    "status": "proposed",
    "fingerprint": "GM-01:00000000-0000-0000-0000-0000000000a2"
  }
]
```

The UI sends the full proposed finding object from `runRules`.

## 5. Approve a report revision

```http
PATCH /rest/v1/report_revisions?id=eq.66666666-6666-6666-6666-666666666666
Authorization: Bearer <access-token>
apikey: <publishable-key>
Content-Type: application/json

{
  "status": "approved",
  "leadership_decision": "conditions",
  "decision_rationale": "Proceed after refund approval is enforced downstream."
}
```

Database trigger errors include:

- `Only a reviewer can approve a report`
- `The case operator cannot approve their own report`
- `A leadership decision is required`
- `Approved report revisions are frozen; create a new revision`

## 6. Public audit request

```http
POST /rest/v1/audit_requests
apikey: <publishable-key>
Content-Type: application/json

{
  "name": "Jordan Lee",
  "email": "jordan@examplecloud.example",
  "company": "ExampleCloud SaaS",
  "role": "Head of Security",
  "agent_count": "3-10",
  "message": "Need an access review of our support agents."
}
```

Anonymous clients cannot read this table.

## 7. Connector readiness

Conceptual server-function result:

```json
[
  {
    "key": "github",
    "name": "GitHub",
    "status": "credentials_missing",
    "missingSecrets": ["GITHUB_APP_ID", "GITHUB_APP_PRIVATE_KEY", "GITHUB_INSTALLATION_ID"],
    "authType": "github_app",
    "readScopes": ["metadata:read", "members:read", "administration:read"]
  }
]
```

Secret **names** may appear in this readiness payload. Secret **values** are never returned.

## 8. Connector collection failure

```json
{
  "connector": "aws",
  "runId": "77777777-7777-7777-7777-777777777777",
  "status": "failed",
  "checksum": "",
  "calls": [],
  "rows": [],
  "gaps": ["AWS credentials are present, but the live aws_sts handshake is not completed in this build."],
  "unlinkedIdentities": [],
  "partialReason": "AWS credentials are present, but the live aws_sts handshake is not completed in this build.",
  "evidenceId": null
}
```

If secrets are missing, the gap text names the missing environment variables.

## 9. Evidence signed URL

The Evidence panel requests a signed URL with a 10-second expiry, then opens it. Synthetic demo rows without `storage_path` show "Synthetic record — no file stored".

## 10. NestJS stubs

```http
GET /users/1
```

```text
This action returns a #1 user
```

```http
POST /users
Content-Type: application/json

{}
```

```text
This action adds a new user
```

These responses are placeholders, not GuardMint user records.
