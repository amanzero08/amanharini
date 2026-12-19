import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { createAdminClient } from "@/lib/supabase/admin";
import { executeAccountDeletion, hashReceiptToken } from "../deletion-service";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function findValidReceipt(id: string, token: string) {
  if (!UUID_RE.test(id) || !token || token.length < 32) return null;
  const admin = createAdminClient();
  const tokenHash = hashReceiptToken(token);

  const { data } = await admin
    .from("deletion_requests")
    .select("id, user_id, status, error_code, created_at, completed_at, expires_at")
    .eq("id", id)
    .eq("receipt_token_hash", tokenHash)
    .maybeSingle();

  if (!data) return null;
  if (new Date(data.expires_at).getTime() <= Date.now()) return null;
  return data;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") ?? "";
  const token = url.searchParams.get("token") ?? "";

  const receipt = await findValidReceipt(id, token);
  if (!receipt) {
    return NextResponse.json({ error: "Status penghapusan tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    requestId: receipt.id,
    status: receipt.status,
    errorCode: receipt.error_code,
    createdAt: receipt.created_at,
    completedAt: receipt.completed_at,
  });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  let body: { requestId?: unknown; receiptToken?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const id = typeof body.requestId === "string" ? body.requestId : "";
  const token = typeof body.receiptToken === "string" ? body.receiptToken : "";
  const receipt = await findValidReceipt(id, token);
  if (!receipt) {
    return NextResponse.json({ error: "Status penghapusan tidak ditemukan." }, { status: 404 });
  }

  if (receipt.status === "completed") {
    return NextResponse.json({ requestId: receipt.id, status: "completed" });
  }

  const result = await executeAccountDeletion(receipt.id, receipt.user_id);
  return NextResponse.json(result, { status: result.status === "completed" ? 200 : 500 });
}
