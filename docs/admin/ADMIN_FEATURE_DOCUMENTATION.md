# Admin Feature Documentation

No standalone admin modules exist. The features below are the organisation-administration operations implemented in the workbench Settings page.

## 1. Organisation profile

**Purpose.** Maintain tenant name, industry, and primary contact.

**Operations.** Admin of a non-demo organisation can save. Other members see a read-only form.

**Permissions.** UI: `isAdmin && !org.is_demo`. Database: `admins update org`.

**API.** `UPDATE organizations`.

**Workflow.** Select organisation, edit fields, save, write `org.updated` event.

## 2. Team and roles

**Purpose.** Grant or remove organisation roles.

**Operations.** Admin selects a profile and a role, then grants it. Admin can remove another member's role. Users cannot remove their own membership through the delete policy (`user_id <> auth.uid()`).

**Permissions.** Admin only for writes. Members can read the member list.

**API.** `INSERT` / `DELETE` on `organization_members`.

**Edge cases.** The candidate list is `profiles` visible through RLS, which includes co-members. There is no invite-by-email API. The page copy states that people appear after they sign up and share an organisation; every account joins the demo organisation as viewer. Granting a role to a user who is not yet a member of the target organisation depends on the admin already being able to see that profile. Cross-organisation profile visibility beyond co-membership is limited by the profiles SELECT policy.

A user may hold multiple roles in one organisation because uniqueness is `(org_id, user_id, role)`.

## 3. Audit rules catalogue

**Purpose.** Show versioned rules GM-01 to GM-09.

**Operations.** Read only. Rules cannot be edited in the UI.

**API.** `SELECT` on `audit_rules`. After migration `0006`, only users who belong to at least one organisation can read rules.

## 4. Retention, integrations, and security tabs

**Purpose.** Present policy information.

**Operations.** Informational. Connector management itself lives under `/app/integrations`.

## 5. Notification preferences

**Purpose.** Show intended notification categories.

**Operations.** Switches update local state and toast that the preference was saved for this session. Nothing is written to the database. Email is not implemented.

## 6. Platform administration gaps

The following admin capabilities are **not implemented**:

- Cross-tenant organisation listing for platform staff
- Disable or delete user accounts
- Read `audit_requests` leads in an admin UI
- Manage connector secrets from a UI
- Impersonation, billing, or audit-log export for platform operators

`audit_requests` has INSERT for `anon` and `authenticated` and no SELECT policy for those roles, so a future admin reader would need a privileged backend path.
