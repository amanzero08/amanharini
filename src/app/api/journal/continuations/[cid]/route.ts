import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { requireVerifiedUser } from "@/lib/supabase/server";

const MAX_CONTENT_LENGTH = 50_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(request: Request, context: { params: Promise<{ cid: string }> }) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { cid } = await context.params;
  if (!UUID_RE.test(cid)) {
    return NextResponse.json({ error: "ID lanjutan tidak valid." }, { status: 400 });
  }

  let body: { action?: unknown; content?: unknown; expectedVersion?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const expectedVersion = typeof body.expectedVersion === "number" && Number.isInteger(body.expectedVersion) ? body.expectedVersion : null;
  if (expectedVersion === null || expectedVersion < 1) {
    return NextResponse.json({ error: "Versi lanjutan tidak valid." }, { status: 400 });
  }

  const isDelete = body.action === "delete";
  const content = typeof body.content === "string" ? body.content : "";
  if (!isDelete && !content.trim()) {
    return NextResponse.json({ error: "Isi lanjutan tidak boleh kosong." }, { status: 400 });
  }
  if (!isDelete && content.length > MAX_CONTENT_LENGTH) {
    return NextResponse.json({ error: "Isi lanjutan melebihi batas panjang." }, { status: 400 });
  }

  const { data: existing } = await auth.supabase
    .from("entry_continuations")
    .select("id, entry_id, version, deleted_at")
    .eq("id", cid)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ code: "NOT_FOUND", error: "Lanjutan tidak ditemukan." }, { status: 404 });
  }

  const { data: parent } = await auth.supabase
    .from("entries")
    .select("id, deleted_at")
    .eq("id", existing.entry_id)
    .maybeSingle();

  if (!parent) {
    return NextResponse.json({ code: "NOT_FOUND", error: "Lanjutan tidak ditemukan." }, { status: 404 });
  }

  if (existing.deleted_at !== null || parent.deleted_at !== null) {
    if (isDelete) {
      return NextResponse.json({ alreadyDeleted: true, id: existing.id });
    }
    return NextResponse.json({ code: "ALREADY_DELETED", error: "Lanjutan atau catatan induk sudah dihapus sebelumnya." }, { status: 409 });
  }

  const patch = isDelete ? { deleted_at: new Date().toISOString() } : { content };
  const { data: updated, error } = await auth.supabase
    .from("entry_continuations")
    .update(patch)
    .eq("id", cid)
    .eq("version", expectedVersion)
    .is("deleted_at", null)
    .select("id, entry_id, content, version, created_at, updated_at, deleted_at");

  if (error) {
    return NextResponse.json({ error: "Gagal memperbarui lanjutan." }, { status: 500 });
  }

  if (updated && updated.length > 0) {
    return NextResponse.json({ continuation: updated[0] });
  }

  return NextResponse.json({ code: "VERSION_CONFLICT", error: "Lanjutan telah berubah. Muat ulang versi terbaru." }, { status: 409 });
}
