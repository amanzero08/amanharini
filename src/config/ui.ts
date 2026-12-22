export type ThemeMode = "system" | "light" | "dark";

export const UI_CONFIG = {
  themeStorageKey: "amanharini-theme",
  themeChangeEvent: "amanharini-theme-change",
  defaultLocale: "id-ID",
  defaultTimezone: "Asia/Jakarta",
  minPasswordLength: 6,
  deleteConfirmPhrase: "Hapus akun dan data",
  searchSnippetRadius: 60,
} as const;

export const THEME_LABELS: Record<ThemeMode, string> = {
  light: "Mode Terang",
  dark: "Mode Gelap",
  system: "Tema Sistem",
};

export const APP_NAV_SPACES = [
  { key: "today", label: "Today", targetId: "section-today" },
  { key: "journal", label: "My Journal", targetId: "section-journal" },
  { key: "tree", label: "Goodness Tree", targetId: "section-tree" },
  { key: "me", label: "Me", targetId: "section-me" },
] as const;

export const PROTOTYPE_NAV_TABS = [
  { key: "today", label: "Hari Ini", icon: "today" },
  { key: "journal", label: "Jurnal", icon: "journal" },
  { key: "me", label: "Saya", icon: "me" },
] as const;

export const TREE_COPY = {
  svgTitle: "Goodness Tree — Ilustrasi Pertumbuhan Tenang",
  emptyDesc: "Pohon tenang yang selalu hadir dan tidak pernah layu.",
  activeDesc: "Pohon organik dengan titik-titik cahaya emas lembut untuk momen yang kamu simpan.",
  quote: "Setiap hal kecil yang kamu perhatikan punya tempatnya.",
  emptyHint:
    "Pohon ini tidak pernah layu. Saat kamu menyimpan catatan, cahaya kecil akan muncul di kanopinya tanpa hitungan atau skor.",
  selectedLabel: "Momen Tersimpan",
  openDetailAction: "Buka detail momen",
} as const;

export const AUTH_COPY = {
  badge: "M1 Local Auth (Sintetis)",
  notice:
    "Hanya untuk pengujian lokal dengan akun & data sintetis. Jangan gunakan kata sandi asli atau data pribadi.",
  eyebrow: "A little good, every day.",
  description:
    "Ruang pribadi untuk menyimpan dan kembali menemukan pengalamanmu. Catatanmu pribadi; tidak ada kewajiban menulis setiap hari.",
  signInTitle: "Masuk ke ruang uji M1",
  signUpTitle: "Daftar akun uji M1",
  signInAction: "Masuk",
  signUpAction: "Daftar",
  pendingAction: "Memproses…",
  switchToSignUp: "Belum punya akun? Daftar",
  switchToSignIn: "Sudah punya akun? Masuk",
  emailLabel: "Email sintetis",
  passwordLabel: "Kata sandi",
  verifyEmailNotice:
    "Pendaftaran berhasil. Silakan konfirmasi email Anda terlebih dahulu sebelum masuk.",
} as const;

export function formatTimestamp(
  isoValue: string,
  locale: string = UI_CONFIG.defaultLocale,
  timezone?: string | null
): string {
  try {
    return new Intl.DateTimeFormat(locale || UI_CONFIG.defaultLocale, {
      dateStyle: "medium",
      timeStyle: "short",
      ...(timezone ? { timeZone: timezone } : {}),
    }).format(new Date(isoValue));
  } catch {
    return new Intl.DateTimeFormat(UI_CONFIG.defaultLocale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoValue));
  }
}
