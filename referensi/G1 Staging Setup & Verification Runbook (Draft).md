# AMANHARINI — G1 Staging Setup & Verification Runbook (Draft)

**Date:** 2026-12-22  
**Status:** Draft Runbook — Menunggu Penunjukan Pemilik `Security` (Independen) & `Privacy/Legal`  
**Acuan:** `G1 & Plan-01 Review Package (Draft).md`, `.env.example`, `M1 Implementation Specification.md`

> **Peringatan Keras:** Lingkungan staging ini **hanya** untuk validasi `G1` dengan **akun & data sintetis** sampai gate `G1` disetujui secara formal. Jangan mengundang pengguna nyata, memasukkan data pribadi nyata, atau mengaktifkan provider STT/AI eksternal sebelum `G1` (`G1 STT`) / `G2` disetujui.

---

## 1. Isolasi Proyek & Environment Variables

1. **Buat Proyek Supabase Staging Terpisah:**
   - Gunakan proyek Supabase khusus `amanharini-staging` (terpisah dari lokal dan proyek produksi masa depan).
   - Pilih region terdekat dengan target `Plan-01` Indonesia (mis. `ap-southeast-1` / Singapore) jika tersedia.
   - Aktifkan *Email Confirmation* pada Supabase Auth staging untuk menguji alur verifikasi (`S-16`) dan pemulihan kata sandi (`S-17`).
2. **Konfigurasi Environment Variables (Mengacu `.env.example`):**
   - `NEXT_PUBLIC_SUPABASE_URL` → URL proyek staging.
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → Publishable/anon key proyek staging.
   - `DATABASE_URL` → **Hanya** untuk CLI migrasi lokal/CI; **dilarang** menggunakan prefix `NEXT_PUBLIC_`.
   - `SUPABASE_SERVICE_ROLE_KEY` → **Server-only** (digunakan khusus oleh jalur penghapusan akun teraudit M5); **dilarang** menggunakan prefix `NEXT_PUBLIC_` dan dilarang di-commit ke Git.
3. **Proteksi Akses Staging:**
   - Jika memakai Vercel Preview/Staging, aktifkan **Vercel Deployment Protection / Password Protection** agar URL staging tidak terbuka untuk publik atau terindeks mesin pencari (`robots: { index: false, follow: false }` sudah aktif di `layout.tsx`).

---

## 2. Migrasi Forward-Only & Verifikasi Database

Jalankan urutan migrasi bersih terhadap proyek staging (menguji jalur *forward-only* dari `0000` → `0001` → `0002`):

1. `supabase/migrations/0000_m1_initial_schema.sql` (`entries`, `entry_continuations`, `profiles`, `user_settings`, RLS, `SECURITY INVOKER` triggers, `anon` revoked).
2. `supabase/migrations/0001_m4_ai_reflections.sql` (`ai_reflections`, lineage `source_version`, `is_stale`).
3. `supabase/migrations/0002_m5_data_rights.sql` (`export_user_snapshot`, `deletion_reconciliation_log`, purges).

**Pemeriksaan Wajib Pasca-Migrasi:**
- [ ] Jalankan `supabase db advisors` pada proyek staging dan pastikan tidak ada temuan RLS/security (`No issues found`).
- [ ] Verifikasi di katalog PostgreSQL bahwa `anon` tidak memiliki `SELECT/INSERT/UPDATE/DELETE` pada tabel user data.
- [ ] Jalankan uji isolasi SQL `Data T01–T03` & `T12` menggunakan dua akun uji sintetis (`Account A` vs `Account B`) di staging.

---

## 3. Verifikasi Keamanan & Alur Inti di Staging (`Security` Independen)

- [ ] **Fail-Closed & CSRF:**
  - Akses `/app` tanpa sesi → redirect ke `/login`.
  - `GET /api/journal` tanpa cookie valid → `401`.
  - `POST /api/journal` dengan header `Origin` asing → `403`.
- [ ] **Isolasi Lintas Akun:**
  - `Account B` mengakses/mengubah `entry` atau `continuation` milik `Account A` → seragam `404` (identik dengan UUID tidak ada).
- [ ] **Hak Data (`M5`):**
  - `POST /api/export` hanya mengembalikan data milik pemilik (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`).
  - `POST /api/account/delete` memerlukan reautentikasi kata sandi + konfirmasi teks persis `"Hapus akun dan data"`, mencabut sesi, dan membersihkan data aktif maupun *soft-deleted*.
- [ ] **Provider Eksternal Tetap Nonaktif (`G1` Non-AI):**
  - Pastikan `SyntheticSttAdapter` & `SyntheticAiAdapter` tetap menjadi default selama belum ada persetujuan `G1 STT` / `G2`.

---

## 4. Uji Perangkat Fisik Mobile-First (`Plan-01`: `iOS Safari` & `Android Chrome`)

Sesuai target `Plan-01` (*Mobile-first Web/PWA*):

- [ ] **Layout & Overflow:** Buka `/`, `/login`, dan `/app` pada `iOS Safari` dan `Android Chrome` fisik; pastikan tidak ada *horizontal overflow* dan seluruh target sentuh nyaman (`>= 44×44 px`).
- [ ] **Keyboard Virtual & Editor:** Saat mengetik di komposer `Today`, edit catatan, atau tambah lanjutan, keyboard virtual tidak menutupi textarea maupun tombol `"Simpan catatan"`.
- [ ] **Light/Dark Mode & Komponen UI:** Uji `ThemeToggle` (`Tema Sistem` / `Mode Terang` / `Mode Gelap`), `GoodnessTree` SVG (tap simpul & navigasi keyboard), serta pemisahan visual `.ai-panel` + `.ai-reflection`.
- [ ] **Screen Reader:** Uji alur utama menggunakan **VoiceOver (iOS)** atau **TalkBack (Android)** / **NVDA** untuk memastikan seluruh label, `aria-live="polite"`, dan fokus dialog/error terbaca dengan benar.

---

## 5. Batas Rollback & Kriteria Lulus `G1`

- **Rollback:** Jika ditemukan regresi `S1/S2` pada staging, hentikan pengujian, nonaktifkan deployment preview terkait, dan lakukan `git revert` sebelum migrasi lanjutan.
- **Syarat Buka Data Nyata Non-AI (`G1`):**
  1. Pemilik `Security` (independen) dan `Privacy/Legal` telah ditunjuk di `M0-01`.
  2. `DS-07` (`UU PDP`, usia `18+`, kebijakan privasi) dan `DS-02` (TTL *soft delete*) disetujui `Privacy/Legal`.
  3. Seluruh checklist §2–§4 di atas lulus pada staging terisolasi dan ditandatangani oleh `Security` (independen), `Privacy/Legal`, `Engineering`, dan `UX`.

---

## 6. Mode Docker Staging Lokal (Pre-G1 Synthetic Dry-Run)

Untuk menguji *production build* (`next start`) secara terisolasi di Docker sebelum menyiapkan cloud staging:

1. Pastikan Supabase lokal aktif (`supabase start`) dan `.env.local` berisi kredensial lokal sintetis (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
2. Jalankan build dan container staging lokal:
   ```powershell
   docker compose --env-file .env.local -f docker-compose.staging.yml up --build
   ```
3. Catatan jaringan container → host (Windows Docker Desktop): jika SSR di dalam container perlu memanggil Supabase di host, gunakan `http://host.docker.internal:54321` pada env container (atau jalankan verifikasi browser melalui `http://localhost:3000`).
4. **Batas Dry-Run:** Pengujian pada Docker lokal ini hanya merupakan **Dry-Run Teknis Sintetis** dan **bukan** pengganti cloud staging atau persetujuan independen `G1`.
