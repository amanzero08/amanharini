import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireVerifiedUser } from "@/lib/supabase/server";
import { recordTelemetry } from "@/lib/telemetry/ops";
import { executeAccountDeletion, hashReceiptToken } from "../deletion-service";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { password?: unknown; confirmation?: unknown; simulatePartialFailure?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const confirmation = typeof body.confirmation === "string" ? body.confirmation.trim() : "";
  if (confirmation !== "Hapus akun dan data") {
    return NextResponse.json({ error: 'Konfirmasi harus tepat: "Hapus akun dan data".' }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password || !auth.user.email) {
    return NextResponse.json({ code: "REAUTH_REQUIRED", error: "Kata sandi wajib untuk reautentikasi." }, { status: 403 });
  }

  // Recent password reauthentication check
  const { error: reauthError } = await auth.supabase.auth.signInWithPassword({
    email: auth.user.email,
    password,
  });
  if (reauthError) {
    return NextResponse.json({ code: "REAUTH_REQUIRED", error: "Reautentikasi gagal. Periksa kata sandi Anda." }, { status: 403 });
  }

  const admin = createAdminClient();
  const receiptToken = randomBytes(32).toString("hex");
  const receiptTokenHash = hashReceiptToken(receiptToken);

  const { data: reqRow, error: insertError } = await admin
    .from("deletion_requests")
    .insert({
      user_id: auth.user.id,
      receipt_token_hash: receiptTokenHash,
      status: "processing",
    })
    .select("id")
    .single();

  if (insertError || !reqRow) {
    return NextResponse.json({ error: "Gagal memulai penghapusan akun." }, { status: 500 });
  }

  recordTelemetry("account.deletion_requested", { status_code: 202, outcome: "success" });

  // Local emulator-only hook for Data T10 partial-failure simulation
  const isLocalEmulator = process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith("http://127.0.0.1:");
  const simulatePartialFailure = Boolean(isLocalEmulator && body.simulatePartialFailure === true);
  const result = await executeAccountDeletion(reqRow.id, auth.user.id, { simulatePartialFailure });

  await auth.supabase.auth.signOut();

  if (result.status === "failed") {
    return NextResponse.json(
      {
        requestId: reqRow.id,
        receiptToken,
        status: "failed",
        errorCode: result.errorCode,
        error: "Penghapusan akun belum selesai sepenuhnya. Anda dapat mencoba ulang.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    requestId: reqRow.id,
    receiptToken,
    status: "completed",
  });
}
