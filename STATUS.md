# STATUS.md — amanharini

**Last Updated:** 2026-12-19  
**Current Milestone:** M2 — Journal Core (Local/Synthetic Implemented & Verified; `G1–G4` Remain Blocked)  
**Acuan Utama:** `referensi/Implementation & Release Plan v.1.2.md` & `referensi/Backlog Implementasi dan Bukti.md`

---

## 1. CURRENT PROJECT STATE

### Status Prototipe & M1 Lokal Saat Ini
- **Prototipe Sintetis (`/`):** Halaman utama *in-memory* (`src/app/page.tsx`) tetap utuh untuk demonstrasi alur UX.
- **Pondasi M1 & M2 Lokal (`/login`, `/app`, `/api/journal/**`):** Tersambung ke Supabase Auth & PostgreSQL 17 lokal (`127.0.0.1:54321`) menggunakan Drizzle Kit (`src/db/schema.ts` → `supabase/migrations/0000_m1_initial_schema.sql`), *column-level grants*, trigger `SECURITY INVOKER`, RLS `TO authenticated`, `src/proxy.ts`, validasi CSRF `Origin`, *entry continuations* (`/api/journal/[id]/continuations`, `/api/journal/continuations/[cid]`), dan pencarian `DS-06` (`/api/journal/search`).
- **AI, STT, Export, Account Deletion:** Masih nonaktif (`SyntheticVoice` & `SyntheticCompanion` tetap simulasi lokal).

### Status Pekerjaan Aktif
- **Persiapan Dokumentasi `M3 Voice P0` (`DS-04` STT & `Data T09`) Selesai (Tanpa Kode):**
  - Baseline lokal `DS-04` STT (terpisah dari pemilihan provider AI `M4`, tanpa memilih vendor eksternal), *state machine* izin & cleanup audio, serta matriks uji `Data T09-01–T09-09` dan bukti wajib `G1 (STT)` didokumentasikan di `referensi/M3 Voice P0 & DS-04 STT Specification.md`.
  - **Keputusan Go/No-Go M3:** **GO** untuk implementasi `M3` lokal/sintetis (`SyntheticSttAdapter` + `MediaRecorder` lifecycle + `T09`); **NO-GO / BLOCKED** untuk provider STT eksternal & audio nyata hingga `G1 (STT)` disetujui.
  - **Batasan:** `G1–G4` tetap **Belum Dinilai**; dilarang menambah SDK provider, membuat kredensial, mengirim audio nyata, atau deploy.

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
| **DS-04** (`D-02`/`D-06`) | **STT:** Baseline lokal `SyntheticSttAdapter` & `MediaRecorder` lifecycle (`id-ID`, maks 120s/10MB, cleanup dijamin) ditetapkan di `M3 Voice P0 & DS-04 STT Specification.md`. **AI & Provider Eksternal:** Belum dipilih; kontrak no-training/retensi/lokasi terbuka. | Privacy/Legal + Engineering + UX | **STT Local Baseline Settled (Self-Reviewed); External Provider & `G1` Blocked** |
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
| **SR-01** (`Blueprint §7.7`) | Yes (`DS-06`) | Yes (`Blueprint v1.3 §7.7, §20.1`) | Yes (*Self-Reviewed*) | **Closed (Self-Reviewed)** | `Data T06-01–T06-11` lulus di `tests/m2-journal.spec.ts` |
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

### M1 — Foundation & isolation (Local/Synthetic Verified)
- [x] Setup environment (`.env.example`, `.env.local` lokal ter-ignore Git) dan batas secret server-side
- [x] Integrasi Supabase Auth (`@supabase/ssr`, `/login`, `/app`, `src/proxy.ts`) & manajemen sesi *fail-closed* `401` + CSRF `Origin`
- [x] Model & migration awal (`src/db/schema.ts` → `supabase/migrations/0000_m1_initial_schema.sql`: `entries`, `entry_continuations`, `profiles`, `user_settings`)
- [x] *Column-level grants*, trigger `SECURITY INVOKER` (`version`, timestamp, `deleted_at`), dan RLS `TO authenticated`
- [x] Uji migrasi *fresh* (`supabase db reset --local`), `supabase db advisors` (`No issues found`), dan isolasi A/B/`anon` (`Data T01–T03` SQL + E2E)
- [ ] Uji migrasi *upgrade* (forward-only dari baseline ke revisi berikutnya) & verifikasi staging sebelum `G1`

### M2 — Journal core (Local/Synthetic Verified)
- [x] Prototipe UX *in-memory* (`/`) dan workspace terautentikasi (`/app`) terpisah
- [x] Aturan search (`DS-06`), konflik edit, dan lifecycle deletion (`DS-02`) ditetapkan untuk baseline lokal (*Self-Reviewed*)
- [x] Persistensi terotorisasi (`entries` + `entry_continuations`) dengan penanganan kegagalan save, konflik (`version`), dan *parent-deleted lifecycle*
- [x] Uji E2E alur nyata, isolasi, `Data T06-01–T06-11`, dan dampak edit/delete (`tests/m2-journal.spec.ts`, `tests/m1-auth.spec.ts`)

### M3 — Voice P0 (Local/Synthetic Baseline Ready; External STT Blocked on `G1`)
- [x] Simulasi review transkrip lokal di `/` (`SyntheticVoice`, tanpa mikrofon/STT)
- [x] Baseline lokal `DS-04` STT, *consent/cleanup* lifecycle, dan `Data T09-01–T09-09` ditetapkan di `referensi/M3 Voice P0 & DS-04 STT Specification.md` (*Self-Reviewed*)
- [ ] Implementasi `SttProviderAdapter` (`SyntheticSttAdapter`), `MediaRecorder` lifecycle, `review_edit`, `source_type: 'voice_transcript'`, dan uji `Data T09` di `/app`
- [ ] Penunjukan pemilik `Privacy/Legal`/`UX`/`Operations`, due diligence provider STT, dan persetujuan `G1 (STT)` sebelum audio nyata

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

## 5. VALIDATION RESULTS (LOCAL / SYNTHETIC)

- **Build (`pnpm build`):** ✅ Berhasil (Next.js 16.5.3, TypeScript, static/partial/dynamic routes generated)
- **Lint (`pnpm lint`):** ✅ 0 error (ESLint 9 / `eslint-config-next`)
- **E2E (`pnpm test:e2e`):** ✅ **20/20 skenario passing** (`tests/journal.spec.ts`: 12, `tests/synthetic-features.spec.ts`: 4, `tests/m1-auth.spec.ts`: 2, `tests/m2-journal.spec.ts`: 2)
- **Database (`supabase db reset --local` & `supabase db advisors --local`):** ✅ Sukses (`0000_m1_initial_schema.sql`, `No issues found`), inspeksi katalog & uji isolasi SQL `Data T01–T03` lolos (`ROLLBACK`).
- **Catatan:** Pengujian di atas hanya memvalidasi lingkungan lokal dengan akun & data sintetis. Ini **bukan** kelulusan gate `G1–G4` atau persetujuan produksi.

---

## 6. NEXT SESSION PRIORITIES

### A. Pekerjaan Implementasi Lokal / Sintetis Berikutnya (`M3 Voice P0` — Local/Synthetic Only)
1. **Implementasi `M3` Lokal di `/app` (`M3 Voice P0 & DS-04 STT Specification.md`):** Bangun `SttProviderAdapter` + `SyntheticSttAdapter` (tanpa SDK eksternal), lifecycle izin mikrofon/`MediaRecorder`/cleanup (`track.stop()` + `AbortController`), state `review_edit`, simpan `source_type = 'voice_transcript'`, serta jalankan seluruh uji `Data T09-01–T09-09`.
2. **Persiapan `M4` AI P0 (Dokumentasi):** Selesaikan `DS-03` & `DS-08` sebelum menyentuh integrasi AI.

### B. Persiapan Non-Kode & Gate yang Tetap Diblokir (`G1–G4`)
1. **Tunjuk Pemilik Independen (`Privacy/Legal`, `Safety`, `UX`, `Operations`):** Wajib sebelum `G1` (data/audio nyata), `G2` (AI data nyata), dan `G3/G4` (beta/rilis).
2. **Selesaikan Keputusan Tersisa (`DS-03`, `DS-04` External Provider, `DS-05`, `DS-07–DS-08`) & `SR-02–SR-06, SR-08`.**
3. **Larangan Deployment / Audio & Data Pribadi Nyata:** Dilarang mengirim audio nyata ke provider STT, mengaktifkan AI nyata, atau deploy sebelum `G1–G4` disetujui.

---

**Dokumen ini dijaga akurat terhadap kode aktual dan `Implementation & Release Plan v.1.2.md`. Detail draf keputusan M0 tersedia di `referensi/M0 Alignment & Decision Records (Draft).md`.**
