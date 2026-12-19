import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { requireVerifiedUser } from "@/lib/supabase/server";

const MAX_CONTENT_LENGTH = 50_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "ID catatan tidak valid." }, { status: 400 });
  }

  const { data: entry } = await auth.supabase
    .from("entries")
    .select("id, content, source_type, version, created_at, updated_at")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!entry) {
    return NextResponse.json({ code: "NOT_FOUND", error: "Catatan tidak ditemukan." }, { status: 404 });
  }

  const { data: continuations, error } = await auth.supabase
    .from("entry_continuations")
    .select("id, entry_id, content, version, created_at, updated_at")
    .eq("entry_id", id)
    .is("deleted_at", null)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Gagal memuat lanjutan." }, { status: 500 });
  }

  return NextResponse.json({ entry, continuations: continuations ?? [] });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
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

  let body: { content?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const content = typeof body.content === "string" ? body.content : "";
  if (!content.trim()) {
    return NextResponse.json({ error: "Isi lanjutan tidak boleh kosong." }, { status: 400 });
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    return NextResponse.json({ error: "Isi lanjutan melebihi batas panjang." }, { status: 400 });
  }

  const { data: parent } = await auth.supabase
    .from("entries")
    .select("id, deleted_at")
    .eq("id", id)
    .maybeSingle();

  if (!parent) {
    return NextResponse.json({ code: "NOT_FOUND", error: "Catatan tidak ditemukan." }, { status: 404 });
  }
  if (parent.deleted_at !== null) {
    return NextResponse.json({ code: "ALREADY_DELETED", error: "Catatan induk sudah dihapus sebelumnya." }, { status: 409 });
  }

  const { data, error } = await auth.supabase
    .from("entry_continuations")
    .insert({ entry_id: id, user_id: auth.user.id, content })
    .select("id, entry_id, content, version, created_at, updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Gagal menyimpan lanjutan." }, { status: 500 });
  }

  return NextResponse.json({ continuation: data }, { status: 201 });
}
