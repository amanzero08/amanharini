# Design System Sync Handoff (dari `amanharini_os` ke `amanharini_newconcept`)

Dokumen ini merangkum seluruh pekerjaan yang telah diselesaikan pada **AMANHARINI Design System v1.0** (*Modern Organic Minimalism*) di repositori `amanharini_os` (Env B/C) dan daftar revisi/sinkronisasi yang perlu dilanjutkan di repositori **`amanharini_newconcept` (Env A — Next.js App Router)**.

---

## 1. Yang Sudah Tersedia di `amanharini_newconcept`

1. **Dokumen Referensi**:
   - `referensi/AMANHARINI Design System v1.0.md` — Spesifikasi lengkap gaya visual *Modern Organic Minimalism*, palet warna resmi Light (*Parchment Cream* `#F4F0E8`) & Dark (*Night Pine* `#152822`), tipografi pemisahan data (Pasal 3.2 & 15.3), varian logo, 6 *Signature App Icons*, dan *Non-Negotiables*.
   - `referensi/Product Philosophy & Experience Constitution v.1.0.md` — Telah disinkronkan dengan **Adendum v1.0 (Pembaruan Pasal 23.2)** agar tidak ada konflik dengan palet v1.0 awal.
2. **Aset Statis Siap Pakai (`public/assets/brand/` — 41 file: 28 SVG + 13 PNG)**:
   - **Logomark (`1:1`)**: `amanharini-mark-{dark,light,transparent-dark,transparent-light,mono-dark,mono-light}.svg` + PNG `512×512`.
   - **Stacked Lockup**: `amanharini-stacked-{dark,light,transparent-dark,transparent-light}.svg` + PNG `1300×934`.
   - **Horizontal Lockup & Wordmark**: `amanharini-horizontal-{dark,light}.svg` + PNG `1400×276`, serta `amanharini-wordmark-{dark,light}.svg`.
   - **Web, Mobile & Share**: `amanharini-favicon.svg`, `apple-touch-icon.png` (`180×180`), `icon-192.png`, `icon-512.png`, `app-icon-1024.png`, `app-icon-light-1024.png`, `social-avatar-1080.png`, `amanharini-og-image.svg`, dan `amanharini-og-image.png` (`1200×630`, tagline *A little good, every day.* + ethos *ROOTED IN LOVE · BUILT ON TRUST · GROWING THROUGH REFLECTION*).
   - **6 Signature App Icons (`public/assets/brand/icons/`)**:
     - Navigasi Utama (4 tab): `amanharini-icon-{today,journal,tree,me}-{default,active}.svg`
     - Aksi Inti (2 ikon): `amanharini-icon-{reflect,voice}-{default,active}.svg`

---

## 2. Daftar Tugas Sinkronisasi & Revisi di `amanharini_newconcept`

> **Prasyarat Wajib**: Baca `AGENTS.md`, `STATUS.md`, dan `referensi/Experience Architecture & UX Specification v.1.3.md` milik `amanharini_newconcept` sebelum mengubah kode agar kontrak UX dan test Playwright `M1–M6` tetap terjaga.

1. **Token CSS & Tipografi (`src/app/globals.css`)**:
   - Terapkan token warna Light (*Parchment Cream* `#F4F0E8`, *Soft Linen* `#ECE7DD`, *Off Paper* `#FAF8F3`, *Slate Bark* `#2C3330`, *Sage Slate* `#5B6B64`, *Deep Pine* `#1E3A32`, *Moss Mist* `#5B7A69`, *Quiet Gold* `#D4A84F`) dan Dark (*Night Pine* `#152822`, *Deep Pine* `#1E3A32`, *Elevated Pine* `#1A312A`, *Parchment Cream* `#F4F0E8`, *Mist Leaf* `#A7B8AF`, *Calm Moss* `#7A9E8A`, *Warm Dawn* `#E2BD6B`).
   - Pastikan pemisahan data Pasal 3.2 & 15.3 tercermin pada class: `.entry-original` (`Inter`, polos), `.ai-reflection` (`Cormorant Garamond` italic + `border-left: 2px solid` *Moss Mist*, **bukan chat bubble**), dan `.ui-label` (`Plus Jakarta Sans`).
2. **Fonts & Metadata (`src/app/layout.tsx`)**:
   - Muat `Plus Jakarta Sans`, `Inter`, dan `Cormorant Garamond`.
   - Hubungkan metadata ke `/assets/brand/amanharini-favicon.svg`, `/assets/brand/apple-touch-icon.png`, dan `/assets/brand/amanharini-og-image.png`.
3. **Penerapan Komponen & Ikon Khas (`src/app/app/` & `src/app/login/`)**:
   - Gunakan logo resmi (`amanharini-mark-*` / `amanharini-stacked-*` / `amanharini-horizontal-*`) pada header, halaman login, dan *empty state*.
   - Pasang 4 *Signature Navigation Icons* (`today`, `journal`, `tree`, `me`) pada navigasi utama (state *Default* ↔ *Active Quiet Gold*).
   - Pasang ikon `voice` pada `src/app/app/voice-recorder.tsx` (terpisah jelas dari tombol *Simpan* teks) dan ikon `reflect` untuk penanda *Thoughtful Companion*.
   - Pastikan aksesibilitas keyboard (`tabIndex`, `role="button"`, `aria-label`, `Enter`/`Space`) dan `prefers-reduced-motion` tetap terpenuhi.
4. **Pembersihan & Verifikasi**:
   - Bersihkan ikon boilerplate Next.js di `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) bila sudah tidak direferensikan.
   - Jalankan type-check, build, dan seluruh suite test Playwright (`tests/m1-auth.spec.ts` s.d. `tests/m6-uat-a11y.spec.ts`).
