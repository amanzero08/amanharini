import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordTelemetry } from "@/lib/telemetry/ops";

export function hashReceiptToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export type DeletionExecutionResult = {
  requestId: string;
  status: "processing" | "completed" | "failed";
  errorCode: string | null;
};

export async function executeAccountDeletion(
  requestId: string,
  userId: string,
  options: { simulatePartialFailure?: boolean } = {}
): Promise<DeletionExecutionResult> {
  const admin = createAdminClient();

  try {
    // 1. Global session revocation
    await admin.auth.admin.signOut(userId, "global");

    // 2. Hard-purge all user data (both active and soft-deleted, bypassing 30-day TTL)
    const tables = ["ai_reflections", "entry_continuations", "entries", "user_settings", "profiles"] as const;
    for (const table of tables) {
      const { error } = await admin.from(table).delete().eq("user_id", userId);
      if (error) {
        throw new Error(`PURGE_${table.toUpperCase()}_FAILED`);
      }
    }

    if (options.simulatePartialFailure) {
      throw new Error("SIMULATED_PARTIAL_FAILURE");
    }

    // 3. Record deletion reconciliation log BEFORE deleting auth.users (independent of CASCADE)
    const { error: reconError } = await admin
      .from("deletion_reconciliation_log")
      .upsert({ user_id: userId, deleted_at: new Date().toISOString() }, { onConflict: "user_id" });
    if (reconError) {
      throw new Error("RECONCILIATION_LOG_FAILED");
    }

    // 4. Delete auth.users (idempotent if already deleted on retry)
    const { error: authDelError } = await admin.auth.admin.deleteUser(userId);
    if (authDelError && !/not found/i.test(authDelError.message)) {
      throw new Error("AUTH_USER_DELETE_FAILED");
    }

    // 5. Mark deletion_requests completed
    await admin
      .from("deletion_requests")
      .update({ status: "completed", error_code: null, completed_at: new Date().toISOString() })
      .eq("id", requestId);

    recordTelemetry("account.deletion_completed", { status_code: 200, outcome: "success" });
    return { requestId, status: "completed", errorCode: null };
  } catch (err) {
    const safeCode = err instanceof Error ? err.message.slice(0, 64) : "DELETION_FAILED";
    await admin
      .from("deletion_requests")
      .update({ status: "failed", error_code: safeCode })
      .eq("id", requestId);

    recordTelemetry("api.error", { status_code: 500, outcome: "failure", error_code: safeCode });
    return { requestId, status: "failed", errorCode: safeCode };
  }
}
