"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandHeaderLogo, BrandMark } from "@/components/brand-assets";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) return;
    setPending(true);
    setMessage("");

    try {
      const supabase = createClient();
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          setMessage(error.message);
          return;
        }
        router.push("/app");
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) {
        setMessage(error.message);
        return;
      }

      if (!data.session) {
        setMessage("Pendaftaran berhasil. Silakan konfirmasi email Anda terlebih dahulu sebelum masuk.");
        return;
      }

      router.push("/app");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="shell">
      <header className="header">
        <BrandHeaderLogo />
        <div className="header-actions">
          <ThemeToggle />
          <span className="badge">M1 Local Auth (Sintetis)</span>
        </div>
      </header>
      <div className="prototype-notice" role="note">
        Hanya untuk pengujian lokal dengan akun & data sintetis. Jangan gunakan kata sandi asli atau data pribadi.
      </div>
      <section className="workspace" aria-labelledby="auth-title">
        <p className="eyebrow">A little good, every day.</p>
        <h1 id="auth-title">{mode === "signin" ? "Masuk ke ruang uji M1" : "Daftar akun uji M1"}</h1>
        <p className="description">
          Ruang pribadi untuk menyimpan dan kembali menemukan pengalamanmu. Catatanmu pribadi; tidak ada kewajiban menulis setiap hari.
        </p>
        <div className="auth-card">
          <BrandMark size={40} />
          <form onSubmit={handleSubmit}>
            <label htmlFor="auth-email">Email sintetis</label>
            <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <label htmlFor="auth-password">Kata sandi</label>
            <input id="auth-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            <p className="status" role="status" aria-live="polite">{message}</p>
            <button className="primary" type="submit" disabled={pending || !email.trim() || password.length < 6}>
              {pending ? "Memproses…" : mode === "signin" ? "Masuk" : "Daftar"}
            </button>{" "}
            <button className="secondary" type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }}>
              {mode === "signin" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
