import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { requireVerifiedUser } from "@/lib/supabase/server";

const MAX_CONTENT_LENGTH = 50_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "ID catatan tidak valid." }, { status: 400 });
  }

  let body: { action?: unknown; content?: unknown; expectedVersion?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const expectedVersion = typeof body.expectedVersion === "number" && Number.isInteger(body.expectedVersion) ? body.expectedVersion : null;
  if (expectedVersion === null || expectedVersion < 1) {
    return NextResponse.json({ error: "Versi catatan tidak valid." }, { status: 400 });
  }

  const isDelete = body.action === "delete";
  const content = typeof body.content === "string" ? body.content : "";
  if (!isDelete && !content.trim()) {
    return NextResponse.json({ error: "Isi catatan tidak boleh kosong." }, { status: 400 });
  }
  if (!isDelete && content.length > MAX_CONTENT_LENGTH) {
    return NextResponse.json({ error: "Isi catatan melebihi batas panjang." }, { status: 400 });
  }

  const patch = isDelete ? { deleted_at: new Date().toISOString() } : { content };
  const { data: updated, error } = await auth.supabase
    .from("entries")
    .update(patch)
    .eq("id", id)
    .eq("version", expectedVersion)
    .is("deleted_at", null)
    .select("id, content, source_type, version, created_at, updated_at, deleted_at");

  if (error) {
    return NextResponse.json({ error: "Gagal memperbarui catatan." }, { status: 500 });
  }

  if (updated && updated.length > 0) {
    return NextResponse.json({ entry: updated[0] });
  }

  // Ambiguous zero-row policy (M1 Spec §3.2): follow-up user-scoped SELECT under RLS
  const { data: existing } = await auth.supabase
    .from("entries")
    .select("id, version, deleted_at")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ code: "NOT_FOUND", error: "Catatan tidak ditemukan." }, { status: 404 });
  }

  if (existing.deleted_at !== null) {
    if (isDelete) {
      return NextResponse.json({ alreadyDeleted: true, id: existing.id });
    }
    return NextResponse.json({ code: "ALREADY_DELETED", error: "Catatan sudah dihapus sebelumnya." }, { status: 409 });
  }

  return NextResponse.json({ code: "VERSION_CONFLICT", error: "Catatan telah berubah. Muat ulang versi terbaru." }, { status: 409 });
}
