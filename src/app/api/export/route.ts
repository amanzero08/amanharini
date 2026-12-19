import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security/csrf";
import { requireVerifiedUser } from "@/lib/supabase/server";
import { recordTelemetry } from "@/lib/telemetry/ops";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { includeAi?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const includeAi = body.includeAi === true;
  const { data: snapshot, error } = await auth.supabase.rpc("export_user_snapshot", {
    p_include_ai: includeAi,
  });

  if (error || !snapshot) {
    recordTelemetry("api.error", { status_code: 500, outcome: "failure", error_code: "EXPORT_FAILED" });
    return NextResponse.json({ error: "Gagal menyiapkan ekspor data." }, { status: 500 });
  }

  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  recordTelemetry("export.downloaded", { status_code: 200, outcome: "success", include_ai: includeAi });

  return new NextResponse(JSON.stringify(snapshot, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="amanharini-export-${stamp}.json"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
