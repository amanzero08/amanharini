"use client";

import { useEffect, useSyncExternalStore } from "react";
import { THEME_LABELS, UI_CONFIG, type ThemeMode } from "@/config/ui";

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "system";
  const saved = window.localStorage.getItem(UI_CONFIG.themeStorageKey);
  return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
}

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(UI_CONFIG.themeChangeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(UI_CONFIG.themeChangeEvent, callback);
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
    window.localStorage.setItem(UI_CONFIG.themeStorageKey, next);
    applyTheme(next);
    window.dispatchEvent(new Event(UI_CONFIG.themeChangeEvent));
  }

  const label = THEME_LABELS[mode];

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
