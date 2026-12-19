import { NextResponse } from "next/server";
import { normalizeSearchText, searchGroupedEntries } from "@/lib/journal/search";
import { requireVerifiedUser } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await requireVerifiedUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const rawQuery = url.searchParams.get("q") ?? "";
  const pageParam = Number.parseInt(url.searchParams.get("page") ?? "1", 10);
  const limitParam = Number.parseInt(url.searchParams.get("limit") ?? "20", 10);

  const page = Number.isFinite(pageParam) && pageParam >= 1 ? pageParam : 1;
  const limit = Number.isFinite(limitParam) && limitParam >= 1 && limitParam <= 50 ? limitParam : 20;

  if (!normalizeSearchText(rawQuery)) {
    return NextResponse.json({ results: [], total: 0, page, limit, hasMore: false });
  }

  const [entriesRes, continuationsRes] = await Promise.all([
    auth.supabase
      .from("entries")
      .select("id, content, created_at, updated_at, version")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false }),
    auth.supabase
      .from("entry_continuations")
      .select("id, entry_id, content, created_at, updated_at, version")
      .is("deleted_at", null)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  if (entriesRes.error || continuationsRes.error) {
    return NextResponse.json({ error: "Gagal melakukan pencarian." }, { status: 500 });
  }

  const allResults = searchGroupedEntries(entriesRes.data ?? [], continuationsRes.data ?? [], rawQuery);
  const start = (page - 1) * limit;
  const paged = allResults.slice(start, start + limit);

  return NextResponse.json({
    results: paged,
    total: allResults.length,
    page,
    limit,
    hasMore: start + paged.length < allResults.length,
  });
}
