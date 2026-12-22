# STATUS.md — amanharini

**Last Updated:** 2026-12-22  
**Current Milestone:** M6 — Integrated Readiness Audit & Design System v1.0 Sync Completed (Local Synthetic Demo Ready; `G1–G4` Remain Blocked)  
**Acuan Utama:** `referensi/Implementation & Release Plan v.1.2.md` & `referensi/Backlog Implementasi dan Bukti.md`

---

## 1. CURRENT PROJECT STATE

### Status Prototipe & M1 Lokal Saat Ini
- **Prototipe Sintetis (`/`):** Halaman utama *in-memory* (`src/app/page.tsx`) tetap utuh untuk demonstrasi alur UX.
- **Pondasi M1, M2 & M3 Lokal (`/login`, `/app`, `/api/journal/**`):** Tersambung ke Supabase Auth & PostgreSQL 17 lokal (`127.0.0.1:54321`) dengan RLS, `entries`, `entry_continuations`, pencarian `DS-06`, serta `SttProviderAdapter` (`SyntheticSttAdapter`) + `VoiceRecorder` (`source_type: 'voice_transcript'`).
- **External STT, AI, Export, Account Deletion:** Masih nonaktif (`SyntheticSttAdapter` lokal tanpa panggilan jaringan; `SyntheticCompanion` tetap simulasi lokal).

### Status Pekerjaan Aktif
- **Penyelarasan visual bertahap (2026-12-22):** Hierarki dan komposisi Today `/app`, header, kartu bersama, serta pengantar `/` dan login dirapikan berdasarkan panduan HTML. Today menampilkan catatan terakhir dengan akses ke detail; penyimpanan tetap tidak meminta AI secara otomatis. `GoodnessTree` menampilkan maks 12 momen terbaru dengan akses keyboard via daftar tombol. Tes tema/mobile dan akses catatan terakhir ditambahkan (`tests/ui-refactor.spec.ts`: 3/3). Pilihan tema terang eksplisit kini juga mengatur `color-scheme` kontrol bawaan saat sistem gelap; petunjuk jurnal kosong mengarah ke tab Today. `pnpm lint`, `pnpm build`, dan **34/34 E2E** lulus.
- **Local Synthetic UAT & Accessibility Hardening `M6` Selesai (`31/31` E2E, `referensi/M6 UAT & Accessibility Evidence (Local).md`):**
  - Perbaikan aksesibilitas & responsif (`globals.css` focus-visible/44px/wrapping, label `<textarea>` edit inline, `aria-live="polite"`, serta `GET/PATCH /api/settings/profile` untuk `display_name`/`timezone`/`locale`).
  - Uji E2E `tests/m6-uat-a11y.spec.ts` (`375px` & `1280px` zero overflow, 0 unlabeled inputs, keyboard-only journey, profile persistence) lulus; `supabase db advisors` (`No issues found`).
  - **Sinkronisasi & Adopsi Penuh AMANHARINI Design System v1.0 (2026-12-22):** Token warna Light (*Parchment Cream* `#F4F0E8`) & Dark (*Night Pine* `#152822`), tipografi (`Plus Jakarta Sans`, `Inter`, `Cormorant Garamond`), pemisahan data (`.entry-original`, `.ai-panel` + `.ai-reflection`, `.ui-label`), metadata/OG/ikon brand, 6 *Signature App Icons*, dan pembersihan ikon boilerplate `public/` (`bb92f71`), diikuti adopsi tata letak penuh pada `/`, `/login`, dan `/app` (4 ruang *Today*, *My Journal*, `GoodnessTree` SVG interaktif, *Me*, serta `ThemeToggle` Light/Dark/System di `53c8516`; `pnpm lint`, `pnpm build`, dan `31/31` E2E lulus).
  - **Jalur Selanjutnya:** Bukan penambahan fitur kode — fokus berikutnya adalah **penunjukan pemilik independen (`Privacy/Legal`, `Safety`, `UX`, `Operations`), parameter `Plan-01`, due diligence provider, review hukum/safety, dan validasi bertahap `G1–G4`**.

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
| **DS-03** (`D-05`) | Konteks `L0/L1` (maks 12.000 char/10 lanjutan, tanpa `L2–L3`), revoke/delete *in-flight* buang hasil belum tampil, lineage `source_version` & `is_stale`. | Product + AI + Privacy + Engineering | **Local Baseline Settled (Self-Reviewed); Independent Privacy Review Before `G2`** |
| **DS-04** (`D-02`/`D-06`) | **STT:** Baseline lokal `SyntheticSttAdapter` (`M3`). **AI:** Baseline lokal `SyntheticAiAdapter` + kriteria evaluasi provider (`M4`). **Provider Eksternal (STT & AI):** Belum dipilih; kontrak no-training/retensi/lokasi terbuka. | Privacy/Legal + Engineering + UX | **Local Baselines Settled (Self-Reviewed); External Providers & `G1/G2` Blocked** |
| **DS-05** (`D-03`/`D-04`/`D-07`) | Direct authorized JSON export (`amanharini.export.v1`), account deletion + reauth + post-logout receipt + `deletion_reconciliation_log`, telemetri allowlist (`M5 Spec`). | Product + Operations + Privacy/Legal | **Local Baseline Settled (Self-Reviewed); Real-Data & Ops SLOs Blocked** |
| **DS-06** (`D-07`) | Pencocokan frasa literal & kata pada konten asli (bukan AI), normalisasi `id`/Unicode tanpa stemming agresif, grouping ke parent, UTC→user timezone di UI, eksklusi `deleted_at`, larangan log query/snippet. | Product + Engineering (Solo Maintainer) | **Closed for M2 Baseline (Self-Reviewed)**; wajib uji dataset `Data T06` di M2 |
| **DS-07** (`D-09`) | Dasar hukum, bukti izin, kebijakan privasi, usia & pengecualian retensi sesuai wilayah. | Privacy/Legal + Product | **Terbuka** |
| **DS-08** (`D-08`) | Taksonomi risiko 6-kategori, fallback aman tanpa mengarang nomor, larangan prompt-injection/DB access, syarat rubrik evaluasi manusia (`M4 AI P0 & Safety Specification §3`). | Safety + AI + Legal + Product | **Local Baseline Settled (Self-Reviewed); Safety Owner, Help Resources & `G2` Blocked** |
| **Plan-01** | Pemilik aktual, kapasitas, anggaran, target platform, wilayah, fase peserta & kriteria kuantitatif. | Product + Engineering + Operations | **Terbuka** |

### Status Penutupan Semantic Review (`Semantic Review & P0 Decision Backlog v.1.0`)
| Finding | Decision Settled | Reference Docs Updated | Cross-Doc Review | Formally Closed | Catatan |
|---|---|---|---|---|---|
| **SR-07** (`Blueprint §8.2`) | Yes (`DS-01`) | Yes (`Blueprint v1.3 §4, §8.2`) | Yes (*Self-Reviewed*) | **Closed (Self-Reviewed)** | Berbeda dari keputusan produk **`DS-07`** (usia/hukum) yang masih **Terbuka** |
| **SR-09** (`Blueprint §9.4`) | Yes (`DS-02`) | Yes (`Blueprint v1.3 §9, §10.1`) | Yes (*Self-Reviewed*) | **Closed (Self-Reviewed)** | Standar `created_at` / `updated_at` / `deleted_at` & `version` |
| **SR-01** (`Blueprint §7.7`) | Yes (`DS-06`) | Yes (`Blueprint v1.3 §7.7, §20.1`) | Yes (*Self-Reviewed*) | **Closed (Self-Reviewed)** | `Data T06-01–T06-11` lulus di `tests/m2-journal.spec.ts` |
| **SR-04, SR-08** | Yes (`AI-D01/D02`) | Yes (`UX v1.3 §20`, `PRD v1.3 §15.4`) | Pending (`UX` Indep.) | **Open (Docs Aligned)** | Penutupan formal menunggu pemilik `UX` independen |
| **SR-02** (`UX S-14`) | Yes (`DS-05`) | Yes (`M5 Spec §1.2`) | Pending (`Privacy/Legal`, `Ops`) | **Open (Local Baseline Settled)** | Review independen wajib sebelum `G1`/`G3` |
| **SR-03** | No | No | No | **Open** | Revisi `PRD §7.1` menunggu `Privacy/Legal` + `Product` (`DS-07`) |
| **SR-05, SR-06** | Yes (Verified) | Yes (`Blueprint v1.3 §7.4`, `AI Spec v1.2`, `Data Spec v1.3`) | Yes (*Self-Reviewed*) | **Closed (Self-Reviewed)** | `Blueprint §7.4` sudah melabeli `(future, bukan P0)`; header `AI Spec` & `Data Spec` sudah `v1.3`/`v1.2` |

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
- [x] Uji migrasi *upgrade* (forward-only dari baseline ke `0001_m4_ai_reflections.sql`) teruji lokal; verifikasi staging wajib sebelum `G1`

### M2 — Journal core (Local/Synthetic Verified)
- [x] Prototipe UX *in-memory* (`/`) dan workspace terautentikasi (`/app`) terpisah
- [x] Aturan search (`DS-06`), konflik edit, dan lifecycle deletion (`DS-02`) ditetapkan untuk baseline lokal (*Self-Reviewed*)
- [x] Persistensi terotorisasi (`entries` + `entry_continuations`) dengan penanganan kegagalan save, konflik (`version`), dan *parent-deleted lifecycle*
- [x] Uji E2E alur nyata, isolasi, `Data T06-01–T06-11`, dan dampak edit/delete (`tests/m2-journal.spec.ts`, `tests/m1-auth.spec.ts`)

### M3 — Voice P0 (Local/Synthetic Baseline Ready; External STT Blocked on `G1`)
- [x] Simulasi review transkrip lokal di `/` (`SyntheticVoice`, tanpa mikrofon/STT)
- [x] Baseline lokal `DS-04` STT, *consent/cleanup* lifecycle, dan `Data T09-01–T09-09` ditetapkan di `referensi/M3 Voice P0 & DS-04 STT Specification.md` (*Self-Reviewed*)
- [x] Implementasi `SttProviderAdapter` (`SyntheticSttAdapter`), `MediaRecorder` lifecycle, `review_edit`, `source_type: 'voice_transcript'`, dan uji `Data T09-01–T09-09` di `/app` (`tests/m3-voice.spec.ts`)
- [ ] Penunjukan pemilik `Privacy/Legal`/`UX`/`Operations`, due diligence provider STT, dan persetujuan `G1 (STT)` sebelum audio nyata

### M4 — AI P0 (Local/Synthetic Baseline Ready; External AI & `G2` Blocked)
- [x] Simulasi respons tetap lokal di `/` (`SyntheticCompanion`, bukan AI/provider)
- [x] Baseline lokal `DS-03`, `DS-04` AI adapter, `DS-08` safety taxonomy, dan `AI-T01–T09` ditetapkan di `referensi/M4 AI P0 & Safety Specification (DS-03, DS-04 AI, DS-08).md` (*Self-Reviewed*)
- [x] Implementasi migrasi `ai_reflections`, `AiProviderAdapter` (`SyntheticAiAdapter`), context builder `L0/L1`, kontrol `ai_enabled`/revoke/race, dan uji `AI-T01–T09` di `/app` (`tests/m4-ai.spec.ts`)
- [ ] Penunjukan pemilik `Privacy/Legal` & `Safety`, evaluasi provider AI nyata, uji manusia, dan persetujuan `G2` sebelum data nyata

### M5 — Data rights & operations (Local/Synthetic Baseline Ready; Real-Data & Prod Ops Blocked)
- [x] Baseline lokal `DS-05` (export `amanharini.export.v1`, account deletion + reauth + rekonsiliasi restore, telemetri privasi, `Data T07/T08/T10/T12`) ditetapkan di `referensi/M5 Data Rights & Operations Specification (DS-05).md` (*Self-Reviewed*)
- [x] Implementasi export langsung (`POST /api/export` + `export_user_snapshot`), account deletion (`POST /api/account/delete` + `deletion-status` + migrasi `0002_m5_data_rights.sql`), telemetri allowlist, dan uji `Data T07/T08/T10/T12` (`tests/m5-data-rights.spec.ts`)
- [ ] Penunjukan pemilik `Privacy/Legal` & `Operations`, penetapan SLO/alerting produksi, dan review sebelum `G1`/`G3`/`G4`

### M6 — Integrated readiness & MVP release (Local Synthetic Demo Ready; `G1–G4` Blocked)
- [x] Audit kesiapan terpadu `M0–M5` & matriks keterlacakan bukti (`referensi/M6 Integrated Readiness Audit.md`)
- [x] Uji UAT lokal non-data-nyata & audit aksesibilitas (`tests/m6-uat-a11y.spec.ts`: `keyboard`, `aria-live`, label, viewport `375px`/`1280px`, profil lokal)
- [ ] Penunjukan pemilik independen (`Privacy/Legal`, `Safety`, `UX`, `Operations`) & penutupan `SR-02–SR-06, SR-08`
- [ ] Penilaian dan persetujuan gate `G1–G4` sebelum data nyata, provider eksternal, beta, atau rilis MVP

---

## 5. VALIDATION RESULTS (LOCAL / SYNTHETIC)

- **Build (`pnpm build`):** ✅ Berhasil (Next.js 16.5.3, TypeScript, static/partial/dynamic routes generated)
- **Lint (`pnpm lint`):** ✅ 0 error (ESLint 9 / `eslint-config-next`)
- **E2E (`pnpm test:e2e`):** ✅ **34/34 skenario passing** pasca penyelarasan visual (`journal`: 12, `synthetic-features`: 4, `m1-auth`: 2, `m2-journal`: 2, `m3-voice`: 3, `m4-ai`: 2, `m5-data-rights`: 3, `m6-uat-a11y`: 3, `ui-refactor`: 3)
- **Database (`supabase db reset --local` & `supabase db advisors --local`):** ✅ Sukses (`0000`, `0001`, `0002`, `No issues found`), inspeksi katalog & uji isolasi/restore SQL `Data T01–T03` & `T12` lolos (`ROLLBACK`).
- **Catatan:** Pengujian di atas hanya memvalidasi lingkungan lokal dengan akun & data sintetis. Ini **bukan** kelulusan gate `G1–G4` atau persetujuan produksi.

---

## 6. NEXT SESSION PRIORITIES

### Fokus Utama: Tata Kelola, Review Independen & Validasi Gate `G1–G4` (Bukan Coding Fitur Baru)
1. **Tunjuk Pemilik Independen (`Privacy/Legal`, `Safety`, `UX`, `Operations`):** Wajib sebelum `G1` (data/audio nyata), `G2` (AI data nyata), dan `G3/G4` (beta/rilis).
2. **Tetapkan Parameter `Plan-01` & Tutup `SR-02–SR-06, SR-08`:** Tentukan wilayah target, perangkat fisik target, kapasitas, anggaran, dan SLO operasional.
3. **Due Diligence Provider & Review Hukum/Safety (`DS-04`, `DS-07`, `DS-08`):** Verifikasi kontrak no-training AI/STT, sumber bantuan wilayah, dan evaluasi manusia sebelum `G1`/`G2`.
4. **Larangan Deployment / Data Pribadi Nyata:** Dilarang deploy, mengaktifkan provider eksternal, atau memproses data pribadi nyata sebelum `G1–G4` disetujui.

---

**Dokumen ini dijaga akurat terhadap kode aktual dan `Implementation & Release Plan v.1.2.md`. Detail draf keputusan M0 tersedia di `referensi/M0 Alignment & Decision Records (Draft).md`.**
