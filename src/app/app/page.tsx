import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ensureProfileAndSettings, requireVerifiedUser } from "@/lib/supabase/server";
import { JournalClient } from "./journal-client";

async function signOut() {
  "use server";
  const current = await requireVerifiedUser();
  if (current) {
    await current.supabase.auth.signOut();
  }
  redirect("/login");
}

async function ProtectedJournalContent() {
  await connection();
  const auth = await requireVerifiedUser();
  if (!auth) {
    redirect("/login");
  }

  await ensureProfileAndSettings(auth.supabase, auth.user.id);
  const [{ data: entries }, { data: settings }, { data: profile }] = await Promise.all([
    auth.supabase
      .from("entries")
      .select("id, content, source_type, version, created_at, updated_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false }),
    auth.supabase.from("user_settings").select("ai_enabled").eq("user_id", auth.user.id).maybeSingle(),
    auth.supabase.from("profiles").select("display_name, timezone, locale").eq("user_id", auth.user.id).maybeSingle(),
  ]);

  let latestReflection: { content: string; response_type: string } | null = null;
  if (entries && entries.length > 0) {
    const { data: refData } = await auth.supabase
      .from("ai_reflections")
      .select("content, response_type")
      .eq("entry_id", entries[0].id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    latestReflection = refData ?? null;
  }

  return (
    <section className="workspace app-workspace" aria-labelledby="app-title">
      <JournalClient
        initialEntries={entries ?? []}
        initialAiEnabled={settings?.ai_enabled ?? false}
        initialProfile={profile ?? { display_name: null, timezone: null, locale: null }}
        initialLatestReflection={latestReflection}
        userEmail={auth.user.email ?? ""}
        signOutAction={signOut}
      />
    </section>
  );
}

export default function ProtectedAppPage() {
  return (
    <main className="shell">
      <Suspense fallback={<p className="hint">Memuat ruang jurnal…</p>}>
        <ProtectedJournalContent />
      </Suspense>
    </main>
  );
}
