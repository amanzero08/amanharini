import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { BrandHeaderLogo } from "@/components/brand-assets";
import { ThemeToggle } from "@/components/theme-toggle";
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

  return (
    <section className="workspace" aria-labelledby="app-title">
      <h1 id="app-title">Ruang Jurnal (Tersambung Auth Lokal)</h1>
      <p className="hint">Masuk sebagai: {auth.user.email}</p>
      <form action={signOut}>
        <button className="secondary" type="submit">Keluar</button>
      </form>
      <JournalClient
        initialEntries={entries ?? []}
        initialAiEnabled={settings?.ai_enabled ?? false}
        initialProfile={profile ?? { display_name: null, timezone: null, locale: null }}
      />
    </section>
  );
}

export default function ProtectedAppPage() {
  return (
    <main className="shell">
      <header className="header">
        <BrandHeaderLogo />
        <div className="header-actions">
          <ThemeToggle />
          <span className="badge">M1 Local Auth</span>
        </div>
      </header>
      <div className="prototype-notice" role="note">
        Hanya untuk pengujian M1 lokal dengan data sintetis. AI &amp; STT tetap nonaktif; jangan masukkan data pribadi.
      </div>
      <Suspense fallback={<p className="hint">Memuat ruang jurnal…</p>}>
        <ProtectedJournalContent />
      </Suspense>
    </main>
  );
}
