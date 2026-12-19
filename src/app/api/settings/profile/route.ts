import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { ensureProfileAndSettings, requireVerifiedUser } from "@/lib/supabase/server";

const ALLOWED_LOCALES = new Set(["id-ID", "en-US"]);

function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureProfileAndSettings(auth.supabase, auth.user.id);
  const { data, error } = await auth.supabase
    .from("profiles")
    .select("display_name, timezone, locale")
    .eq("user_id", auth.user.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Gagal memuat profil." }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}

export async function PATCH(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { displayName?: unknown; timezone?: unknown; locale?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const displayName =
    typeof body.displayName === "string" ? (body.displayName.trim() || null) : null;
  if (displayName && displayName.length > 80) {
    return NextResponse.json({ error: "Nama tampilan maksimal 80 karakter." }, { status: 400 });
  }

  const timezone =
    typeof body.timezone === "string" && body.timezone.trim() ? body.timezone.trim() : null;
  if (timezone && !isValidTimeZone(timezone)) {
    return NextResponse.json({ error: "Zona waktu IANA tidak valid." }, { status: 400 });
  }

  const locale =
    typeof body.locale === "string" && body.locale.trim() ? body.locale.trim() : null;
  if (locale && !ALLOWED_LOCALES.has(locale)) {
    return NextResponse.json({ error: "Locale tidak didukung." }, { status: 400 });
  }

  await ensureProfileAndSettings(auth.supabase, auth.user.id);
  const { data, error } = await auth.supabase
    .from("profiles")
    .update({ display_name: displayName, timezone, locale })
    .eq("user_id", auth.user.id)
    .select("display_name, timezone, locale")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
