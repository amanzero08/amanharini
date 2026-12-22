"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/brand-assets";
import { ThemeToggle } from "@/components/theme-toggle";
import { AUTH_COPY, UI_CONFIG } from "@/config/ui";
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
        setMessage(AUTH_COPY.verifyEmailNotice);
        return;
      }

      router.push("/app");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  const isSignIn = mode === "signin";

  return (
    <main className="shell">
      <header className="header">
        <span className="brand">
          <BrandMark size={28} />
        </span>
        <div className="header-actions">
          <ThemeToggle />
          <span className="badge">{AUTH_COPY.badge}</span>
        </div>
      </header>
      <div className="prototype-notice" role="note">
        {AUTH_COPY.notice}
      </div>
      <section className="workspace auth-workspace" aria-labelledby="auth-title">
        <p className="eyebrow">{AUTH_COPY.eyebrow}</p>
        <h1 id="auth-title">{isSignIn ? AUTH_COPY.signInTitle : AUTH_COPY.signUpTitle}</h1>
        <p className="description">{AUTH_COPY.description}</p>
        <div className="auth-card">
          <BrandMark size={40} />
          <form onSubmit={handleSubmit}>
            <label htmlFor="auth-email">{AUTH_COPY.emailLabel}</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="auth-password">{AUTH_COPY.passwordLabel}</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isSignIn ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={UI_CONFIG.minPasswordLength}
            />
            <p className="status" role="status" aria-live="polite">{message}</p>
            <button
              className="primary"
              type="submit"
              disabled={pending || !email.trim() || password.length < UI_CONFIG.minPasswordLength}
            >
              {pending ? AUTH_COPY.pendingAction : isSignIn ? AUTH_COPY.signInAction : AUTH_COPY.signUpAction}
            </button>{" "}
            <button
              className="secondary"
              type="button"
              onClick={() => {
                setMode(isSignIn ? "signup" : "signin");
                setMessage("");
              }}
            >
              {isSignIn ? AUTH_COPY.switchToSignUp : AUTH_COPY.switchToSignIn}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
