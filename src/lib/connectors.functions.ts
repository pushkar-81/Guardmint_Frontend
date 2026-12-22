import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { collectReadOnly, missingCredentialResult } from "@/lib/connectors/collect";
import { mapGitHubRepos } from "@/lib/connectors/github";
import { connectorDescriptor } from "@/lib/connectors/registry";
import { mapStripeAccount } from "@/lib/connectors/stripe";
import type { CollectionResult, ConnectorReadiness } from "@/lib/connectors/types";
import type { Database, Json } from "@/integrations/supabase/types";

export const getConnectorReadiness = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<ConnectorReadiness[]> => {
    const { connectorReadiness } = await import("@/lib/connectors/credentials.server");
    return connectorReadiness();
  });

export const collectConnectorEvidence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (input: {
      connectorKey: string;
      orgId: string;
      caseId: string;
      environment?: string;
      grantedScopes?: string[];
    }) => input,
  )
  .handler(async ({ data, context }): Promise<CollectionResult & { evidenceId: string | null }> => {
    const descriptor = connectorDescriptor(data.connectorKey);
    if (!descriptor) {
      return emptyFail(data.connectorKey, "Unknown connector");
    }

    const { requireConnectorSecrets, stripeRestrictedKey } =
      await import("@/lib/connectors/credentials.server");
    const secrets = requireConnectorSecrets(descriptor.key);
    if (!secrets.ok)
      return { ...missingCredentialResult(descriptor, secrets.missing), evidenceId: null };

    const environment = data.environment?.trim() || "production";
    const grantedScopes = data.grantedScopes?.length ? data.grantedScopes : descriptor.readScopes;
    let result: CollectionResult;

    if (descriptor.key === "github") {
      const { githubInstallationToken } = await import("@/lib/connectors/github.server");
      const token = await githubInstallationToken();
      result = await collectReadOnly({
        connectorKey: "github",
        environment,
        grantedScopes,
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
        pulls: [
          {
            url: "https://api.github.com/installation/repositories",
            resource: "repositories",
            action: "repo:read",
            map: mapGitHubRepos,
          },
        ],
      });
    } else if (descriptor.key === "stripe") {
      const key = stripeRestrictedKey() ?? "";
      result = await collectReadOnly({
        connectorKey: "stripe",
        environment,
        grantedScopes,
        stripeKeyPrefix: key,
        headers: { Authorization: `Bearer ${key}` },
        pulls: [
          {
            url: "https://api.stripe.com/v1/account",
            resource: "account",
            action: "account:read",
            map: mapStripeAccount,
          },
        ],
      });
    } else {
      result = emptyFail(
        descriptor.key,
        `${descriptor.name} credentials are present, but the live ${descriptor.authType} handshake is not completed in this build.`,
      );
    }

    const evidenceId = await persistCollection(
      context.supabase,
      context.userId,
      data.orgId,
      data.caseId,
      descriptor.systemName,
      result,
    );
    return { ...result, evidenceId };
  });

async function persistCollection(
  supabase: SupabaseClient<Database>,
  userId: string,
  orgId: string,
  caseId: string,
  systemName: string,
  result: CollectionResult,
): Promise<string | null> {
  if (result.rows.length === 0) return null;
  const snapshot = JSON.stringify({
    checksum: result.checksum,
    rows: result.rows,
    gaps: result.gaps,
  });
  const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(snapshot));
  const hash =
    "sha256:" +
    Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  const review =
    result.status !== "complete" || result.rows.some((r) => r.effective_status !== "verified");
  const { data: ev, error } = await supabase
    .from("evidence")
    .insert({
      org_id: orgId,
      case_id: caseId,
      title: `${systemName} connector pull`,
      source_system: systemName,
      collection_method: "api",
      evidence_type: "permission_export",
      file_name: `${result.connector}-${result.runId}.json`,
      file_hash: hash,
      storage_path: null,
      redaction_status: "not_required",
      processing_status: review ? "review_needed" : "accepted",
      record_count: result.rows.length,
      authority: "authoritative",
      uploaded_by: userId,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);

  const { data: agents } = await supabase
    .from("agents")
    .select("id, identity")
    .eq("case_id", caseId);
  const byIdentity = new Map((agents ?? []).map((a) => [a.identity?.toLowerCase() ?? "", a.id]));
  const { error: insErr } = await supabase.from("access_records").insert(
    result.rows.map((r) => ({
      org_id: orgId,
      case_id: caseId,
      evidence_id: ev.id,
      agent_id: byIdentity.get(r.identity.toLowerCase()) ?? null,
      identity: r.identity,
      system_name: r.system,
      account_role: r.account_role || null,
      resource: r.resource,
      action: r.action,
      environment: r.environment,
      intended_purpose: r.intended_purpose || null,
      configured_permission: r.configured_permission || null,
      declared: false,
      configured: !!r.configured_permission,
      effective_status: r.effective_status,
      observed_activity: r.observed_activity || null,
      grant_path: r.grant_path || null,
      approval_required: r.approval_required === "true",
      is_sensitive: r.is_sensitive === "true",
      conflict: false,
      import_status: r.effective_status === "unknown" ? "review" : "accepted",
    })),
  );
  if (insErr) throw new Error(insErr.message);

  await supabase.from("audit_events").insert({
    org_id: orgId,
    case_id: caseId,
    event_type: "evidence.collected",
    summary: `${systemName} connector run ${result.status}`,
    metadata: {
      connector: result.connector,
      run_id: result.runId,
      checksum: result.checksum,
      status: result.status,
      gaps: result.gaps,
    } as NonNullable<Json>,
    actor_id: userId,
  });
  return ev.id as string;
}

function emptyFail(connector: string, reason: string): CollectionResult & { evidenceId: null } {
  return {
    connector,
    runId: crypto.randomUUID(),
    status: "failed",
    checksum: "",
    calls: [],
    rows: [],
    gaps: [reason],
    unlinkedIdentities: [],
    partialReason: reason,
    evidenceId: null,
  };
}
