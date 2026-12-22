"use client";

import { useEffect, useSyncExternalStore } from "react";

type ThemeMode = "system" | "light" | "dark";

const STORAGE_KEY = "amanharini-theme";
const THEME_EVENT = "amanharini-theme-change";

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "system";
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
}

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === "system") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = mode;
  }
}

export function ThemeToggle() {
  const mode = useSyncExternalStore<ThemeMode>(subscribeTheme, readStoredTheme, () => "system");

  useEffect(() => {
    applyTheme(mode);
  }, [mode]);

  function cycleTheme() {
    const next: ThemeMode = mode === "system" ? "light" : mode === "light" ? "dark" : "system";
    window.localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  const label =
    mode === "light" ? "Mode Terang" : mode === "dark" ? "Mode Gelap" : "Tema Sistem";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={cycleTheme}
      aria-label={`Ubah tema tampilan (saat ini: ${label})`}
      title={`Tema saat ini: ${label}`}
    >
      <span className="theme-dot" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
