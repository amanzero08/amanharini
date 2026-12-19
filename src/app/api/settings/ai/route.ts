import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { ensureProfileAndSettings, requireVerifiedUser } from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureProfileAndSettings(auth.supabase, auth.user.id);
  const { data, error } = await auth.supabase
    .from("user_settings")
    .select("ai_enabled")
    .eq("user_id", auth.user.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Gagal memuat pengaturan." }, { status: 500 });
  }

  return NextResponse.json({ aiEnabled: data.ai_enabled });
}

export async function PATCH(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { aiEnabled?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  if (typeof body.aiEnabled !== "boolean") {
    return NextResponse.json({ error: "Nilai aiEnabled harus boolean." }, { status: 400 });
  }

  await ensureProfileAndSettings(auth.supabase, auth.user.id);
  const { data, error } = await auth.supabase
    .from("user_settings")
    .update({ ai_enabled: body.aiEnabled })
    .eq("user_id", auth.user.id)
    .select("ai_enabled")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Gagal memperbarui izin AI." }, { status: 500 });
  }

  return NextResponse.json({ aiEnabled: data.ai_enabled });
}
