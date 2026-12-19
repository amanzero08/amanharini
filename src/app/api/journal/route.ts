import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { ensureProfileAndSettings, requireVerifiedUser } from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await auth.supabase
    .from("entries")
    .select("id, content, source_type, version, created_at, updated_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Gagal memuat catatan." }, { status: 500 });
  }

  return NextResponse.json({ entries: data ?? [] });
}

const MAX_CONTENT_LENGTH = 50_000;

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { content?: unknown; sourceType?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const content = typeof body.content === "string" ? body.content : "";
  if (!content.trim()) {
    return NextResponse.json({ error: "Isi catatan tidak boleh kosong." }, { status: 400 });
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    return NextResponse.json({ error: "Isi catatan melebihi batas panjang." }, { status: 400 });
  }

  const sourceType = body.sourceType === undefined ? "text" : body.sourceType;
  if (sourceType !== "text" && sourceType !== "voice_transcript") {
    return NextResponse.json({ error: "Tipe sumber catatan tidak valid." }, { status: 400 });
  }

  await ensureProfileAndSettings(auth.supabase, auth.user.id);

  const { data, error } = await auth.supabase
    .from("entries")
    .insert({ user_id: auth.user.id, content, source_type: sourceType })
    .select("id, content, source_type, version, created_at, updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Gagal menyimpan catatan." }, { status: 500 });
  }

  return NextResponse.json({ entry: data }, { status: 201 });
}
