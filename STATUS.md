# STATUS.md — amanharini

**Last Updated:** 2026-12-19  
**Current Milestone:** M0 Core Decisions Closed (Self-Reviewed) — Ready for M1 Entry (dengan prototipe UI sintetis *in-memory* parsial)  
**Acuan Utama:** `referensi/Implementation & Release Plan v.1.2.md` & `referensi/Backlog Implementasi dan Bukti.md`

---

## 1. CURRENT PROJECT STATE

### Status Prototipe Saat Ini
- **Aplikasi Web (`src/app/`):** Prototipe sintetis *in-memory* (Next.js 16.5.3, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.3). Semua data hilang saat halaman dimuat ulang atau ditutup.
- **Database, Auth, AI, STT:** Belum aktif di aplikasi. Berkas di `supabase/experiments/` hanya eksperimen SQL lokal.
- **Fitur Prototipe yang Berjalan (Simulasi Lokal):**
  - [x] **MVP-001:** Pencatatan jurnal personal (*in-memory* di `src/app/page.tsx`)
  - [x] **MVP-002:** Continuation dari catatan sebelumnya (*in-memory*)
  - [x] **MVP-005:** Pencarian teks pada catatan dan lanjutan (*in-memory*, dengan cuplikan)
  - [x] **Soft delete (hide-only):** Menyembunyikan catatan/lanjutan dengan `deletedAt` di memori
  - [x] **MVP-004 (Simulasi):** Respons tetap lokal (`SyntheticCompanion` di `src/app/synthetic-features.tsx`), bukan AI produksi
  - [x] **MVP-011 (Simulasi):** Tinjauan contoh transkrip lokal (`SyntheticVoice`), tanpa akses mikrofon/STT
  - [ ] **MVP-003:** Pengelompokan catatan serupa (belum diimplementasikan)

### Status Pekerjaan Aktif
- **Dokumentasi & Persiapan M1 Selesai (Tanpa Kode):**
  - `M0-01` pemilik inti (`Product`, `Engineering`, `Security`, `Data`) ditunjuk sebagai proyek solo (*self-review*) di `referensi/M0-01 Owner Assignment Record.md`.
  - Baseline `DS-01`, `DS-02` (beserta matriks lifecycle lengkap), `DS-06` (semantik pencarian M2), kriteria masuk `M1`, dan penilaian `G0` (*Approved — Self-Reviewed, Synthetic-Only*) tercatat di `referensi/M0 Alignment & Decision Records (Draft).md`.
  - `SR-07` & `SR-09` ditutup di `Technical Architecture & Engineering Blueprint v1.3.md` dan `Semantic Review & P0 Decision Backlog v.1.0.md`; `SR-01` tercatat *Decision Settled (`DS-06`)* dengan dataset uji di `referensi/Data T06 Search Acceptance Dataset.md`.
  - Spesifikasi siap-implementasi M1 (termasuk *column-level grants*, trigger atomik `version`, kebijakan *zero-row* tanpa kebocoran lintas akun, baseline Auth/CSRF, dan kepemilikan migrasi Drizzle Kit → `supabase/migrations/`) tersedia di `referensi/M1 Implementation Specification.md` (v1.1).
  - **Batasan:** Pekerjaan M1 lokal/sintetis siap dimulai; **G1 (data nyata), G2 (AI data nyata), G3 (beta), dan G4 (rilis) tetap DIBLOKIR** hingga ada *independent review* & bukti target.

---

## 2. STAGE GATES STATUS (`Plan v1.2 §5`)

> **Aturan:** Tidak ada gate yang boleh ditandai disetujui tanpa peninjau (*reviewer*) yang teridentifikasi dan bukti bertanggal pada konfigurasi target.

| Gate | Cakupan | Status | Reviewer | Bukti |
|---|---|---|---|---|
| **G0** | Prototype / synthetic only | **Approved (Self-Reviewed — Synthetic Only)** | Project Owner (Solo Maintainer — *Self-Review*, 2026-12-19) | `pnpm lint`, `pnpm build`, `16/16` E2E passing; `.gitignore` `.env*`; notice *synthetic-only* (`M0 Alignment & Decision Records (Draft).md §6`) |
| **G1** | Sebelum pemrosesan data nyata non-AI atau STT | **Belum Dinilai** | Belum ditunjuk | Belum ada |
| **G2** | Sebelum AI menangani data nyata | **Belum Dinilai** | Belum ditunjuk | Belum ada |
| **G3** | Private beta dengan peserta nyata | **Belum Dinilai** | Belum ditunjuk | Belum ada |
| **G4** | MVP go/no-go | **Belum Dinilai** | Belum ditunjuk | Belum ada |

---

## 3. DECISIONS & CRITICAL DEPENDENCIES (`Plan v1.2 §4`)

Semua item di bawah berstatus **Terbuka** kecuali arah produk awal yang dicatat secara eksplisit (bukan persetujuan teknis/keamanan/hukum final).

| ID | Pertanyaan / Keputusan | Pemilik Usulan | Status |
|---|---|---|---|
| **DS-01** | Akses data: Data API *user-scoped* default; Drizzle untuk schema/migration; `GRANT SELECT/INSERT/UPDATE` ke `authenticated` (`anon` revoked); RLS `(SELECT auth.uid()) = user_id`; fail-closed JWT; tanpa `service_role` di M1. | Engineering + Security (Solo Maintainer) | **Closed for M1 Baseline (Self-Reviewed)**; independent Security review wajib sebelum `G1` |
| **DS-02** (`D-03`/`D-07`) | Integritas `entries`/`entry_continuations` (*composite FK*), `version` optimistic concurrency, idempotent soft delete (30-day TTL, tanpa P0 trash UI), `AI-D07` *stale* tanpa regenerasi, hard-purge & backup reconciliation, `SR-09` (`created_at`/`updated_at`/`deleted_at`). | Product + Data + Engineering (Solo Maintainer) | **Closed for M1/M2 Core (Self-Reviewed)**; Privacy/Legal sign-off TTL wajib sebelum `G1` |
| **DS-03** (`D-05`) | Konteks P0 & revoke: pemilihan/ukuran L0/L1, bukti izin, sinkronisasi & race saat sumber berubah. | Product + AI + Privacy + Engineering | **Terbuka** |
| **DS-04** (`D-02`/`D-06`) | Evaluasi & pilihan provider AI/STT, kontrak/config no-training MVP, lokasi, subprocessors, retensi, deletion, audio TTL, browser/bahasa. | Privacy/Legal + Engineering + UX | **Terbuka** |
| **DS-05** (`D-03`/`D-04`/`D-07`) | Format/snapshot/TTL export; cakupan deletion, SLA, status pasca-logout, backup/restore & bukti minimum. | Product + Operations + Privacy/Legal | **Terbuka** |
| **DS-06** (`D-07`) | Pencocokan frasa literal & kata pada konten asli (bukan AI), normalisasi `id`/Unicode tanpa stemming agresif, grouping ke parent, UTC→user timezone di UI, eksklusi `deleted_at`, larangan log query/snippet. | Product + Engineering (Solo Maintainer) | **Closed for M2 Baseline (Self-Reviewed)**; wajib uji dataset `Data T06` di M2 |
| **DS-07** (`D-09`) | Dasar hukum, bukti izin, kebijakan privasi, usia & pengecualian retensi sesuai wilayah. | Privacy/Legal + Product | **Terbuka** |
| **DS-08** (`D-08`) | Taksonomi risiko safety, fallback, sumber bantuan terverifikasi, pelaporan, evaluasi & pemilik safety. | Safety + AI + Legal + Product | **Terbuka** |
| **Plan-01** | Pemilik aktual, kapasitas, anggaran, target platform, wilayah, fase peserta & kriteria kuantitatif. | Product + Engineering + Operations | **Terbuka** |

### Status Penutupan Semantic Review (`Semantic Review & P0 Decision Backlog v.1.0`)
| Finding | Decision Settled | Reference Docs Updated | Cross-Doc Review | Formally Closed | Catatan |
|---|---|---|---|---|---|
| **SR-07** (`Blueprint §8.2`) | Yes (`DS-01`) | Yes (`Blueprint v1.3 §4, §8.2`) | Yes (*Self-Reviewed*) | **Closed (Self-Reviewed)** | Berbeda dari keputusan produk **`DS-07`** (usia/hukum) yang masih **Terbuka** |
| **SR-09** (`Blueprint §9.4`) | Yes (`DS-02`) | Yes (`Blueprint v1.3 §9, §10.1`) | Yes (*Self-Reviewed*) | **Closed (Self-Reviewed)** | Standar `created_at` / `updated_at` / `deleted_at` & `version` |
| **SR-01** (`Blueprint §7.7`) | Yes (`DS-06`) | No (`Blueprint §7.7`) | No | **Open** | Keputusan `DS-06` & dataset `Data T06` siap; revisi `Blueprint §7.7` & uji `T06` diperlukan untuk menutup |
| **SR-02–SR-06, SR-08** | No | No | No | **Open** | Masih terbuka untuk revisi lintas dokumen sebelum `G1–G4` |

---

## 4. MILESTONE CHECKLISTS (`Plan v1.2 §3`)

### M0 — Alignment (Core Decisions Closed; Remaining Roles/DS Open Before `G1–G4`)
- [x] Pemilik inti M1 (`Product`, `Engineering`, `Security`, `Data`) ditunjuk sebagai proyek solo (*self-review*) di `referensi/M0-01 Owner Assignment Record.md`
- [ ] Pemilik domain tersisa (`Privacy/Legal`, `Safety`, `UX`, `Operations`) ditunjuk sebelum `G1–G4`
- [x] Keputusan `DS-01`, `DS-02` (beserta matriks lifecycle), dan `DS-06` (search M2) difinalisasi untuk baseline lokal (*Self-Reviewed*)
- [x] `SR-07` & `SR-09` ditutup di dokumen referensi; `SR-01–SR-06, SR-08` masih terbuka
- [ ] Keputusan `DS-03–DS-05, DS-07–DS-08` diselesaikan sebelum `G1/G2`
- [x] Spesifikasi siap-implementasi M1 (`referensi/M1 Implementation Specification.md`) & penilaian `G0` (**Approved — Self-Reviewed, Synthetic Only**) selesai

### M1 — Foundation & isolation
- [ ] Setup environment, CI, dan manajemen secret server-side
- [ ] Integrasi Supabase Auth & manajemen sesi terverifikasi
- [ ] Model & migration awal (`entries`, `entry_continuations`, `profiles`, `user_settings`)
- [ ] Server authorization, roles, grants, RLS & storage isolation
- [ ] Uji migrasi fresh/upgrade & isolasi A/B/anonymous (`Data T01–T03, T12`)

### M2 — Journal core
- [x] Prototipe UX *in-memory* (text capture, continuation, search, hide-only soft delete)
- [x] Aturan search (`DS-06`), konflik edit, dan lifecycle deletion (`DS-02`) ditetapkan untuk baseline lokal (*Self-Reviewed*)
- [ ] Persistensi terotorisasi dengan penanganan kegagalan save & konflik (`version`)
- [ ] Uji E2E alur nyata, isolasi, search `Data T06`, dan dampak edit/delete (`Data T01–T03, T05, T06, T11`)

### M3 — Voice P0
- [x] Simulasi review transkrip lokal (`SyntheticVoice`, tanpa mikrofon/STT)
- [ ] Dukungan browser, pemilihan provider STT, izin mikrofon & lifecycle audio (`DS-04`)
- [ ] Implementasi rekam/stop/transkripsi/review/edit/fallback & cleanup audio (`T09`)

### M4 — AI P0
- [x] Simulasi respons tetap lokal (`SyntheticCompanion`, bukan AI/provider)
- [ ] Pemilihan provider AI & kontrak no-training MVP (`DS-04`), protokol safety (`DS-08`)
- [ ] Context builder L0/L1, source lineage, kontrol consent/revoke & race handling (`DS-03`)
- [ ] Evaluasi manusia & uji `AI-T01–T09`, `T04–T05` sebelum `G2`

### M5 — Data rights & operations
- [ ] Implementasi export (dengan/tanpa AI) sesuai kebijakan (`T07, T10`)
- [ ] Implementasi account deletion idempotent, reauth, retry & backup/restore (`T08, T10, T12`)
- [ ] Monitoring tanpa konten sensitif, alerting & incident response

### M6 — Integrated readiness & MVP release
- [ ] Integrasi seluruh P0 (`B01–B11`), UX & Product Constitution review
- [ ] UAT, audit aksesibilitas, keamanan, privasi, safety & performa pada perangkat target
- [ ] Seluruh gate `G0–G4` dinilai dan keputusan go/no-go tercatat

---

## 5. VALIDATION RESULTS (PROTOTIPE SINTETIS)

- **Build (`pnpm build`):** ✅ Berhasil (Next.js 16.5.3, TypeScript 5.9.3, static pages generated)
- **Lint (`pnpm lint`):** ✅ 0 error (ESLint 9 / `eslint-config-next`)
- **E2E (`pnpm test:e2e`):** ✅ 16/16 skenario passing (`tests/journal.spec.ts`: 12, `tests/synthetic-features.spec.ts`: 4)
- **Catatan:** Pengujian di atas hanya memvalidasi prototipe *in-memory* sintetis. Ini **bukan** bukti isolasi database, keamanan akses, atau kelulusan gate `G0–G4`.

---

## 6. NEXT SESSION PRIORITIES

### A. Pekerjaan Implementasi Lokal / Sintetis (`M1` — Unblocked)
1. **Setup Environment & Migrasi M1 (`M1 Specification §1–§4, §6`):** Buat `.env.example` (tanpa nilai rahasia) dan minta izin untuk `.env.local`; terapkan migrasi awal (`profiles`, `user_settings`, `entries`, `entry_continuations` dengan `version`, *composite FK*, trigger `set_updated_at`, `REVOKE`/`GRANT` eksplisit, dan RLS).
2. **Integrasi Auth & Sesi Server (`M1 Specification §5`):** Pasang `@supabase/supabase-js` & `@supabase/ssr` (setelah persetujuan dependency), terapkan sign-up/sign-in/sign-out dan fail-closed `401` via `getUser()`.
3. **Jalankan Uji Isolasi & Migrasi (`Data T01–T03`, `T12`):** Verifikasi isolasi Account A / Account B / `anon`, penolakan spoofing `user_id` & parent lintas akun, serta migrasi *fresh/upgrade* di Supabase lokal.

### B. Persiapan Non-Kode & Gate yang Tetap Diblokir (`G1–G4`)
1. **Tunjuk Pemilik Independen (`Privacy/Legal`, `Safety`, `UX`, `Operations`):** Wajib sebelum `G1` (data nyata), `G2` (AI data nyata), dan `G3/G4` (beta/rilis).
2. **Selesaikan Keputusan Tersisa (`DS-03–DS-05`, `DS-07–DS-08`) & `SR-01–SR-06, SR-08`:** Termasuk due diligence provider AI/STT, protokol safety, dasar hukum wilayah, serta retensi/ekspor/account deletion.
3. **Larangan Deployment / Data Pribadi:** Status "M1 siap" hanya berlaku untuk pengembangan lokal/sintetis; **bukan** izin deploy atau memproses data jurnal pribadi nyata.

---

**Dokumen ini dijaga akurat terhadap kode aktual dan `Implementation & Release Plan v.1.2.md`. Detail draf keputusan M0 tersedia di `referensi/M0 Alignment & Decision Records (Draft).md`.**
