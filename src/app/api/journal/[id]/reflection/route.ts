import { NextResponse } from "next/server";
import { AI_TIMEOUT_MS, THOUGHTFUL_COMPANION_SYSTEM_PROMPT, buildL0L1Context, createAiAdapter } from "@/lib/ai/ai-adapter";
import { verifySameOrigin } from "@/lib/security/csrf";
import { requireVerifiedUser } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const inFlightKeys = new Set<string>();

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
    .select("id")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!entry) {
    return NextResponse.json({ code: "NOT_FOUND", error: "Catatan tidak ditemukan." }, { status: 404 });
  }

  const { data: reflections, error } = await auth.supabase
    .from("ai_reflections")
    .select("id, entry_id, content, response_type, source_version, is_stale, provider, model, prompt_version, created_at")
    .eq("entry_id", id)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Gagal memuat tanggapan." }, { status: 500 });
  }

  return NextResponse.json({ reflections: reflections ?? [] });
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

  let body: { idempotencyKey?: unknown; continuationIds?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const idempotencyKey = typeof body.idempotencyKey === "string" ? body.idempotencyKey.trim() : "";
  if (!idempotencyKey || idempotencyKey.length > 128) {
    return NextResponse.json({ error: "idempotencyKey tidak valid." }, { status: 400 });
  }

  const { data: settings } = await auth.supabase
    .from("user_settings")
    .select("ai_enabled")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!settings?.ai_enabled) {
    return NextResponse.json({ code: "AI_DISABLED", error: "Izin AI belum diaktifkan." }, { status: 403 });
  }

  // Idempotency check before calling provider
  const { data: existingReflection } = await auth.supabase
    .from("ai_reflections")
    .select("id, entry_id, content, response_type, source_version, is_stale, provider, model, prompt_version, created_at")
    .eq("entry_id", id)
    .eq("idempotency_key", idempotencyKey)
    .is("deleted_at", null)
    .maybeSingle();

  if (existingReflection) {
    return NextResponse.json({ reflection: existingReflection, idempotent: true });
  }

  const lockKey = `${auth.user.id}:${id}:${idempotencyKey}`;
  if (inFlightKeys.has(lockKey)) {
    return NextResponse.json({ code: "IN_FLIGHT", error: "Permintaan tanggapan sedang diproses." }, { status: 409 });
  }

  inFlightKeys.add(lockKey);
  try {
    const { data: entry } = await auth.supabase
      .from("entries")
      .select("id, content, version, deleted_at")
      .eq("id", id)
      .maybeSingle();

    if (!entry) {
      return NextResponse.json({ code: "NOT_FOUND", error: "Catatan tidak ditemukan." }, { status: 404 });
    }
    if (entry.deleted_at !== null) {
      return NextResponse.json({ code: "ALREADY_DELETED", error: "Catatan sudah dihapus." }, { status: 409 });
    }

    const continuationIds = Array.isArray(body.continuationIds)
      ? body.continuationIds.filter((v): v is string => typeof v === "string" && UUID_RE.test(v))
      : [];

    let selectedContinuations: Array<{ id: string; content: string; version: number }> = [];
    if (continuationIds.length > 0) {
      const { data: contRows } = await auth.supabase
        .from("entry_continuations")
        .select("id, content, version")
        .eq("entry_id", id)
        .in("id", continuationIds)
        .is("deleted_at", null)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });
      selectedContinuations = contRows ?? [];
    }

    const ctx = buildL0L1Context(entry.content, selectedContinuations, entry.version);
    if (!ctx.ok) {
      return NextResponse.json({ code: "CONTEXT_TOO_LONG", error: ctx.error }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
    const onReqAbort = () => controller.abort();
    request.signal.addEventListener("abort", onReqAbort, { once: true });

    let generated;
    try {
      const adapter = createAiAdapter();
      generated = await adapter.generateReflection({
        systemPrompt: THOUGHTFUL_COMPANION_SYSTEM_PROMPT,
        contextText: ctx.contextText,
        signal: controller.signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return NextResponse.json({ code: "ABORTED", error: "Permintaan tanggapan dibatalkan atau timeout." }, { status: 499 });
      }
      return NextResponse.json({ code: "PROVIDER_ERROR", error: "Tanggapan belum tersedia. Catatanmu tetap tersimpan." }, { status: 502 });
    } finally {
      clearTimeout(timeout);
      request.signal.removeEventListener("abort", onReqAbort);
    }

    // Mandatory post-processing server-side verification before persistence (AI-D05)
    const { data: verifiedNow } = await auth.supabase.auth.getUser();
    const { data: settingsNow } = await auth.supabase
      .from("user_settings")
      .select("ai_enabled")
      .eq("user_id", auth.user.id)
      .maybeSingle();
    const { data: entryNow } = await auth.supabase
      .from("entries")
      .select("id, version, deleted_at")
      .eq("id", id)
      .maybeSingle();

    if (!verifiedNow.user || !settingsNow?.ai_enabled || !entryNow || entryNow.deleted_at !== null) {
      return NextResponse.json(
        { code: "REVOKED_OR_DELETED", error: "Izin AI ditarik atau catatan telah dihapus; tanggapan dibuang." },
        { status: 409 }
      );
    }

    let isStale = entryNow.version !== entry.version;
    if (!isStale && selectedContinuations.length > 0) {
      const { data: contsNow } = await auth.supabase
        .from("entry_continuations")
        .select("id, version")
        .eq("entry_id", id)
        .in("id", selectedContinuations.map((c) => c.id))
        .is("deleted_at", null);
      const nowMap = new Map((contsNow ?? []).map((c) => [c.id, c.version]));
      for (const c of selectedContinuations) {
        if (nowMap.get(c.id) !== c.version) {
          isStale = true;
          break;
        }
      }
    }

    const { data: inserted, error: insertError } = await auth.supabase
      .from("ai_reflections")
      .insert({
        user_id: auth.user.id,
        entry_id: id,
        idempotency_key: idempotencyKey,
        content: generated.content,
        response_type: generated.responseType,
        source_version: ctx.sourceVersion,
        is_stale: isStale,
        provider: generated.provider,
        model: generated.model,
        prompt_version: generated.promptVersion,
      })
      .select("id, entry_id, content, response_type, source_version, is_stale, provider, model, prompt_version, created_at")
      .single();

    if (insertError?.code === "23505") {
      const { data: raceExisting } = await auth.supabase
        .from("ai_reflections")
        .select("id, entry_id, content, response_type, source_version, is_stale, provider, model, prompt_version, created_at")
        .eq("entry_id", id)
        .eq("idempotency_key", idempotencyKey)
        .is("deleted_at", null)
        .single();
      return NextResponse.json({ reflection: raceExisting, idempotent: true });
    }

    if (insertError || !inserted) {
      return NextResponse.json({ error: "Gagal menyimpan tanggapan." }, { status: 500 });
    }

    return NextResponse.json({ reflection: inserted }, { status: 201 });
  } finally {
    inFlightKeys.delete(lockKey);
  }
}
