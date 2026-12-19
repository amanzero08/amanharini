# AMANHARINI — M0 Alignment & Decision Records

**Date:** 2026-12-19  
**Status:** M0 Core Decisions Closed (Solo Project — Self-Reviewed); `G1–G4` Independent Reviews Open  
**Acuan:** `Implementation & Release Plan v.1.2.md` (§3–§8), `Database Schema & Security Implementation Specification v.1.3.md`, `Semantic Review & P0 Decision Backlog v.1.0.md`, `Catatan Kerja M0-M1 Data dan Akses.md`, `Keputusan Awal Soft Delete.md`.

---

## 1. M0 Ownership Summary (`M0-01` / `Plan-01`)

Lihat detail lengkap pada `referensi/M0-01 Owner Assignment Record.md`:
- **M1-Blocking Core Roles (`Product`, `Engineering`, `Security`, `Data`):** Ditunjuk ke **Project Owner (Solo Maintainer)** dengan mode **Self-Review** untuk fase `M0–M1` (*synthetic-only*).
- **Remaining Roles (`Privacy/Legal`, `Safety`, `UX`, `Operations`):** Tetap **Unassigned (Gap)** — wajib ditunjuk sebelum gate `G1–G4` untuk pemrosesan data nyata.

---

## 2. Decision Record: `DS-01` — Jalur Akses Data & Batas Otorisasi

| Field (`Plan v1.2 §8`) | Detail |
|---|---|
| **ID & Sumber Kebutuhan** | `DS-01` (Plan v1.2 §4; Blueprint §8.2 & §11.3; Data Spec §4.1; Semantic Review `SR-07`) |
| **Status Keputusan** | **Closed for M1 Baseline (Self-Reviewed)** — Independent Security review tetap wajib sebelum `G1` data nyata |
| **Pemilik & Reviewer** | **Product / Engineering / Security / Data:** Project Owner (Solo Maintainer) — *Self-Reviewed (2026-12-19)* |
| **Target Environment Bukti** | **M1:** Supabase lokal (`127.0.0.1:54321` / `54322`) dengan skema & RLS target; **Sebelum `G1`:** Staging terisolasi |

### A. Confirmed Decisions (`DS-01`)
1. **Default User-Scoped Access Path:** Seluruh operasi data *user-scoped* berjalan melalui **Supabase Data API** dari server Next.js menggunakan sesi pengguna terverifikasi. **Drizzle Kit** digunakan untuk definisi skema dan migrasi, bukan koneksi DB langsung pada jalur *user-scoped*.
2. **Database Roles, `GRANT`/`REVOKE` & RLS Matrix:**
   - `REVOKE ALL` pada schema `public` tables/views/functions dari `PUBLIC` dan `anon`.
   - `GRANT SELECT, INSERT, UPDATE` hanya kepada role `authenticated` untuk tabel inti M1 (`profiles`, `user_settings`, `entries`, `entry_continuations`) — tidak ada `DELETE` langsung untuk pengguna pada jalur soft-delete.
   - RLS aktif pada seluruh tabel dengan policy `TO authenticated`: `USING ((SELECT auth.uid()) = user_id)` dan `WITH CHECK ((SELECT auth.uid()) = user_id)`.
   - Catatan `supabase/config.toml`: karena `auto_expose_new_tables` tidak diaktifkan, setiap tabel baru wajib memiliki `GRANT` eksplisit.
3. **Authenticated Context & Token-Expiry Handling:**
   - Server memverifikasi sesi via Supabase Auth sebelum memanggil Data API; JWT kedaluwarsa, hilang, atau *revoked* **fail-closed (`401` / tolak operasi)** tanpa fallback ke `anon` atau `service_role`.
   - Dilarang memakai `user_metadata` (`raw_user_meta_data`) untuk keputusan otorisasi.
4. **Privileged Worker / `service_role` Exceptions:**
   - **Tidak ada** penggunaan `service_role`, `BYPASSRLS`, atau *trusted worker* pada M1.
   - Pengecualian masa depan (khusus job *hard purge*, *export*, dan *account deletion* pada M5) wajib diinventarisasi terpisah, diaudit tanpa mencatat isi jurnal, dan diuji sebelum diaktifkan.
5. **Connection Pooling & Context Reuse:**
   - Karena M1 memakai **Data API *user-scoped*** (bukan koneksi Postgres pooled langsung dengan `SET LOCAL`), risiko *context leakage* antar-request pada *connection pooler* dimitigasi di level arsitektur. Jika jalur Drizzle langsung dipakai di masa depan, wajib memakai pembungkus transaksi yang membersihkan konteks dan diuji *pool reuse*.
6. **Required Tests (`Data T01–T03`, `T12`):**
   - `T01–T03`: Akun A CRUD milik sendiri; Akun B dan `anon` ditolak; pemalsuan `user_id` atau `entry_id` parent lintas akun ditolak oleh RLS + *composite FK*.
   - `T12`: Uji migrasi *fresh* dan *upgrade* pada target database lokal sebelum diintegrasikan ke staging.
7. **`SR-07` Documentation Alignment:** `Blueprint §8.2` dicatat untuk direvisi agar selaras dengan keputusan bahwa Supabase Data API adalah jalur default *user-scoped* dan Drizzle digunakan untuk schema/migration.

### B. Residual Risks & Dissent (`DS-01`)
- **Self-Review Only:** Keputusan ini disetujui melalui *self-review* oleh Solo Maintainer; **persetujuan Security independen tetap wajib sebelum `G1`** (data nyata).
- **Explicit Grant Discipline:** Karena `auto_expose_new_tables` mati, tabel yang dibuat tanpa `GRANT` eksplisit akan gagal diakses Data API (risiko ketersediaan), sedangkan `GRANT` tanpa RLS akan membuka akses (risiko kebocoran). Wajib dicek dengan `supabase db advisors` / review migrasi.

---

## 3. Decision Record: `DS-02` — Integritas Entry/Continuation, Konkurensi, Lineage & Deletion Lifecycle

| Field (`Plan v1.2 §8`) | Detail |
|---|---|
| **ID & Sumber Kebutuhan** | `DS-02` / `UX D-03` / `UX D-07` (Plan v1.2 §4; Data Spec §3, §6.2–6.3; `Keputusan Awal Soft Delete.md`; `SR-09`) |
| **Status Keputusan** | **Closed for M1 Schema & M2 Core Workflows (Self-Reviewed)** — Independent Privacy/Legal sign-off atas TTL 30 hari tetap wajib sebelum `G1` |
| **Pemilik & Reviewer** | **Product / Data / Engineering / Security:** Project Owner (Solo Maintainer) — *Self-Reviewed (2026-12-19)* |

### A. Confirmed Decisions (`DS-02`)
1. **Concurrency Mechanism:** Menggunakan kolom **`version integer NOT NULL DEFAULT 1`** (*optimistic concurrency*) pada `entries` dan `entry_continuations`. Setiap `UPDATE` memeriksa kecocokan `version` dan menaikkan `version = version + 1`; jika tidak cocok, penulisan ditolak dengan pesan konflik dan draf aktif pengguna dipertahankan di UI (tidak menimpa diam-diam).
2. **Simultaneous Edit/Delete & Repeated Deletion:**
   - *Soft delete* bersifat **idempotent** (`deleted_at = COALESCE(deleted_at, now())`): penghapusan berulang tidak menimbulkan error atau menimpa `deleted_at` awal.
   - Edit pada baris yang sudah di-*soft-delete* (`deleted_at IS NOT NULL`) **ditolak** (konflik / tidak ditemukan) sambil menjaga teks draf tetap terlihat di UI agar pengguna dapat menyalinnya.
3. **Parent & Continuation Soft-Delete Behavior:**
   - Men-*soft-delete* `entry` (parent) menyembunyikan dan mengecualikan seluruh `entry_continuations` terkait dari daftar, detail, pencarian, dan konteks AI melalui filter parent (`entries.deleted_at IS NULL`), dengan struktur kepemilikan *composite FK* `(entry_id, user_id)` menuju `entries (id, user_id)`.
4. **Restore Behavior & Retention Window:**
   - Masa retensi *soft delete* ditetapkan **30 hari** sebelum *hard purge* terjadwal.
   - **Tidak ada UI trash/restore pada P0** (*soft delete* berfungsi sebagai perlindungan teknis/keselamatan data sebelum penghapusan permanen).
5. **Hard-Purge & Account-Deletion Scope:**
   - *Hard purge* (pasca-TTL 30 hari) dan *account deletion* menghapus secara permanen: `entries`, `entry_continuations`, `ai_reflections` / *lineage*, arsip `export_requests` & file objek terkait, serta entri *search/cache* pengguna.
   - *In-flight* AI request diupayakan batal; jika terlanjur selesai setelah *revoke* atau *deletion*, hasil yang belum tampil **dibuang** (`AI-D05`).
   - Rekonsiliasi backup menggunakan log/tabel minimal ID terhapus (tanpa konten jurnal) agar proses *restore* backup tidak menghidupkan kembali akun/catatan yang sudah dihapus permanen (`Data T12`).
6. **`SR-09` Schema Naming Alignment:** Menetapkan standar nama kolom waktu **`created_at`**, **`updated_at`**, **`deleted_at`** (`timestamptz` UTC waktu server) pada seluruh tabel jurnal, menyelaraskan istilah `captured_at` pada `Blueprint §9.4`.

### B. Completed `DS-02` Lifecycle Matrix

| Event Lifecycle | `entries` | `entry_continuations` | `ai_reflections` & Lineage | *In-Flight* AI Request | Search / Index / Cache | `export_requests` / Archives | Backups |
|---|---|---|---|---|---|---|---|
| **Create** | Insert `user_id` sesi, `version = 1`, `created_at` UTC, `deleted_at = NULL` | Insert dengan *composite FK* `(entry_id, user_id)` parent aktif, `version = 1` | Tidak dipicu saat simpan (`AI-D01`) | N/A | Indeks hanya `deleted_at IS NULL` milik `user_id` | Tidak terpengaruh | Masuk snapshot terjadwal |
| **Edit Source** | Update `content`, `updated_at`, `version + 1` (syarat `version` cocok & `deleted_at IS NULL`); `created_at` tetap | Update `content`, `updated_at`, `version + 1` (syarat `version` cocok & `deleted_at IS NULL`) | Tandai *stale* (`source_version` berbeda) tanpa regenerasi otomatis (`AI-D07`) | Cek `version` sumber sebelum simpan; jika berubah, tandai *stale* atau buang sesuai `DS-03` | Perbarui indeks & invalidasi cache pemilik | Ekspor baru memakai versi terbaru; arsip lama tetap snapshot saat dibuat | Snapshot berikutnya |
| **Soft Delete Entry (Parent)** | Idempotent `deleted_at = COALESCE(deleted_at, now())`; `version + 1` | Disembunyikan/dikecualikan otomatis via `entries.deleted_at IS NULL` | Disembunyikan/dikecualikan dari tampilan aktif (`UX D-03`) | Upayakan batal; buang hasil jika parent terhapus | Dikecualikan dari seluruh hasil & snippet | Ekspor baru mengecualikan; arsip lama menunggu expiry | Tetap di backup hingga TTL backup berakhir |
| **Soft Delete Continuation** | Tetap aktif | Idempotent `deleted_at = COALESCE(deleted_at, now())`; `version + 1` | Tandai *stale* jika refleksi bergantung pada bagian ini | Cek status sumber; buang jika sumber utama terhapus | Dikecualikan dari seluruh hasil & snippet | Ekspor baru mengecualikan | Tetap di backup hingga TTL backup berakhir |
| **Retention Expiry (30-Day Hard Purge)** | *Hard delete* permanen baris dengan `deleted_at <= now() - interval '30 days'` | *Hard delete* permanen (parent atau continuation kedaluwarsa) | *Hard delete* permanen agar tidak ada data turunan yatim | Dibatalkan / dibuang | Hapus permanen dari indeks & cache | Hapus objek file saat expiry | Catat ID di log rekonsiliasi minimal (tanpa konten) |
| **Account Deletion** | Blok akses segera; *hard delete* permanen idempotent | *Hard delete* permanen idempotent | *Hard delete* permanen idempotent | Hentikan request baru; upayakan batal; buang hasil belum tampil (`AI-D05`) | Hapus seluruh indeks & cache pengguna | Hapus arsip aktif & cabut *signed URL* | Catat ID akun di log rekonsiliasi minimal agar restore tidak membangkitkan akun (`T12`) |

### C. Residual Risks & Pending External Sign-Off (`DS-02`)
- **Privacy/Legal Sign-Off (Blocks `G1`):** Retensi 30 hari *soft delete* dan mekanisme rekonsiliasi backup belum ditinjau oleh pemilik **Privacy/Legal** independen.
- **Deferred Operational Details (M5):** Jadwal *worker* untuk *hard purge* 30 hari tidak memblokir skema awal M1, tetapi wajib diimplementasikan dan diuji (`T08`, `T10`, `T12`) pada M5 sebelum produksi.

---

## 3B. Decision Record: `DS-06` — Search Semantics untuk `M2` (`Journal Core`)

| Field (`Plan v1.2 §8`) | Detail |
|---|---|
| **ID & Sumber Kebutuhan** | `DS-06` / `UX D-07` (Plan v1.2 §4; Data Spec §5; Semantic Review `SR-01`) |
| **Status Keputusan** | **Closed for M2 Baseline (Self-Reviewed)** — Membutuhkan uji dataset bahasa Indonesia (`Data T06`) pada M2 |
| **Pemilik & Reviewer** | **Product / Engineering:** Project Owner (Solo Maintainer) — *Self-Reviewed (2026-12-19)* |

### Confirmed Search Semantics (`DS-06`)
1. **Keyword vs Phrase Matching:** Mendukung **pencocokan frasa literal dan kata** (*case-insensitive substring* / pola terstruktur yang dapat memadankan frasa persis seperti `"kopi pagi"` maupun kata tunggal) pada konten asli `entries.content` dan `entry_continuations.content` (**bukan** `ai_reflections`).
2. **Case, Diacritic, Punctuation & Whitespace Normalization:**
   - Pencarian melakukan `trim()`, meruntuhkan spasi berlebih menjadi spasi tunggal, dan menormalisasi huruf besar/kecil dengan locale Indonesia (`id` / Unicode-aware).
   - Tanda baca di dalam teks asli dipertahankan saat menampilkan hasil/cuplikan, sementara pencocokan kata tidak gagal hanya karena tanda baca umum di batas kata (kecuali pengguna mencari frasa literal bertanda baca).
3. **Indonesian-Language Behavior:**
   - Tidak mengandalkan *stemming* bahasa Inggris (dan tidak memaksa *stemming* agresif yang menghilangkan kecocokan frasa literal bahasa Indonesia atau campuran Indonesia–Inggris). Implementasi M2 wajib diuji dengan dataset uji bahasa Indonesia + Unicode (`Data T06`).
4. **Entry & Continuation Result Grouping:**
   - Hasil pencarian dikelompokkan/ditautkan ke `entry` induknya dan menandai secara jelas apakah kecocokan berasal dari **Catatan awal** (`entry`) atau **Lanjutan** (`entry_continuation`), dengan tombol buka yang memfokuskan bagian yang cocok.
5. **Timezone Handling:**
   - Timestamp disimpan sebagai `timestamptz` UTC di server dan diformat ke zona waktu pengguna (`profiles.timezone` dengan fallback `'Asia/Jakarta'` / locale `'id-ID'`) hanya pada lapisan presentasi.
6. **Deleted-Item Exclusion:**
   - Pencarian **wajib mengecualikan** setiap `entry` dengan `deleted_at IS NOT NULL` serta setiap `entry_continuation` yang `deleted_at IS NOT NULL` **atau** yang parent `entries.deleted_at IS NOT NULL`.
7. **Search Snippets & Sensitive-Query Logging Restrictions:**
   - Cuplikan (*snippet*) dipotong aman berbasis *Unicode code points* (`Array.from`) di sekitar kecocokan (seperti pola `searchSnippet` pada prototipe).
   - **Larangan Logging:** Query pencarian, kata kunci, dan *snippet* hasil pencarian **dilarang keras** masuk ke log aplikasi, error tracker, maupun analytics.

---

## 4. P0 Evidence Checklist (`B01–B11` / `M0–M6` / `G0–G4`)

> **Semua item bukti di bawah berstatus `Belum Ada` / `Belum Dinilai` (kecuali `G0` yang dinilai sebagai *Approved — Self-Reviewed, Synthetic Only*).**

| Backlog / Milestone | Cakupan P0 | Bukti & Tes Minimum Wajib | Gate Terkait | Reviewer Wajib | Status Bukti |
|---|---|---|---|---|---|
| **B01 / M0** | Tutup `M0-01` (core owners), `DS-01` & `DS-02` baseline, penilaian `G0` | Record `M0-01`, `DS-01`, `DS-02`, dan penilaian `G0` (self-reviewed) | **G0** | Solo Maintainer (Self-Review `G0`) | **Complete (Synthetic / Self-Reviewed)** |
| **B02 / M1** | Auth, sesi, `profiles`, `user_settings`, grants/RLS, isolasi A/B/anon | `Data T01–T03` & `Data T12` (fresh/upgrade migration) pada target lokal/staging | **G1**, **G4** | Engineering, Security (Indep.), Data | **Belum Ada** |
| **B03 / M2** | Text capture, timestamp UTC, timeline/detail, edit/delete, continuation | `Data T01–T02`, `T05`, `T11` + E2E pada backend nyata | **G1**, **G4** | Product, Engineering, UX | **Belum Ada** |
| **B04 / M2** | Search kata/frasa pada entry & continuation milik sendiri (bukan AI) | `Data T06` (kasus bahasa Indonesia, isolasi akun, item terhapus tidak muncul, tanpa log query) | **G1**, **G4** | Product, Engineering | **Belum Ada** |
| **B05 / M3** | Voice P0: izin mikrofon, rekam/stop, transkrip edit/review, fallback & cleanup audio | `Data T09` + matriks browser/perangkat + uji cleanup audio + due diligence STT (`DS-04`) | **G1 (STT)**, **G4** | Engineering, Privacy/Legal, UX | **Belum Ada** |
| **B06 / M4** | AI P0: save tidak memanggil AI; permintaan eksplisit + izin; L0/L1 minimum | `AI-T01–T03`, `AI-T06–T09` + bukti kontrak & config no-training (`DS-04`) + audit log | **G2**, **G4** | Engineering, AI, Privacy/Legal | **Belum Ada** |
| **B07 / M4** | Revoke izin & account deletion *in-flight*; edit sumber menandai respons lama | `Data T04–T05`, `AI-T05` + uji *race condition* | **G2**, **G4** | Engineering, Security, Privacy/Legal | **Belum Ada** |
| **B08 / M4** | Protokol safety, fallback krisis, sumber bantuan wilayah, evaluasi manusia | `AI-T04` + laporan evaluasi manusia (rubrik, sampel, ambang lulus disetujui) | **G2**, **G4** | Safety, Privacy/Legal, Product | **Belum Ada** |
| **B09 / M5** | Export data pemilik (entry/continuation/timestamp, AI opsional), expiry & cleanup | `Data T07`, `T10` (owner-only download, penolakan non-owner, retry, cleanup) | **G1/G3**, **G4** | Product, Operations, Security | **Belum Ada** |
| **B10 / M5** | Account deletion (konfirmasi, reauth, idempotent, status jujur, rekonsiliasi restore) | `Data T08`, `T10`, `T12` (restore tidak menghidupkan data terhapus) | **G1/G3**, **G4** | Operations, Privacy/Legal, Security | **Belum Ada** |
| **B11 / M6** | Integrasi semua P0, aksesibilitas, UAT, monitoring tanpa konten & rollback | Laporan UAT, audit aksesibilitas, review Constitution, uji runbook rollback | **G3**, **G4** | Semua Pemilik Domain | **Belum Ada** |

---

## 5. `M1` Entry Criteria Status (Prasyarat Memulai `M1 — Foundation & Isolation`)

| Prasyarat `M1` | Status | Keterangan |
|---|---|---|
| 1. Pemilik inti `M0-01` (`Product`, `Engineering`, `Security`, `Data`) ditunjuk | **Met (Solo / Self-Review)** | Tercatat di `referensi/M0-01 Owner Assignment Record.md`. |
| 2. Desain akses data `DS-01` direview & disetujui untuk M1 | **Met (Self-Reviewed)** | Baseline Data API + RLS + `GRANT` eksplisit + fail-closed JWT disetujui. |
| 3. Keputusan skema & lifecycle `DS-02` yang memengaruhi M1 ditetapkan | **Met (Self-Reviewed)** | `version` concurrency, `created_at`/`updated_at`/`deleted_at`, 30-day TTL, parent/child isolation ditetapkan. |
| 4. Gate `G0` dinilai & disetujui | **Met (Approved — Self-Reviewed, Synthetic Only)** | Lihat §6 di bawah. |
| 5. Aturan environment & *secrets* (`AGENTS.md §5`) disepakati | **Met** | Gunakan `.env.example` terdokumentasi; `.env.local` di-ignore Git dan hanya dibuat dengan izin eksplisit. |

---

## 6. `G0` Assessment Record — Prototype / Synthetic Only (`Plan v1.2 §5`)

| Field | Detail |
|---|---|
| **Gate** | **G0 — Prototype / Synthetic Only** |
| **Status** | **APPROVED (Self-Reviewed — Synthetic-Only Restriction)** |
| **Reviewer** | Project Owner (Solo Maintainer — *Self-Review*) |
| **Date** | 2026-12-19 |
| **Environment & Build** | Lokal (`amanharini_newconcept`), Next.js 16.5.3 production build, Chromium (Playwright 1.66.0) |
| **Evidence** | `pnpm lint` (0 error), `pnpm build` (berhasil), `pnpm test:e2e` (`16/16` skenario passing: 12 di `tests/journal.spec.ts`, 4 di `tests/synthetic-features.spec.ts`), `.gitignore` mengecualikan `.env*`, UI memiliki notice *synthetic-only*. |
| **Limitations & Restrictions** | 1. **Hanya untuk data sintetis/fiktif.** Dilarang memasukkan data pribadi atau men-deploy untuk pengguna.<br>2. Tes prototipe *in-memory* **bukan** bukti otorisasi, persistensi database, privasi, *deletion*, atau kesiapan produksi.<br>3. **Independent approval** (termasuk `Privacy/Legal`, `Security`, dan `Safety`) tetap wajib sebelum `G1–G4`. |

| Kriteria `G0` (`Plan v1.2 §5`) | Hasil Penilaian | Catatan |
|---|---|---|
| 1. Lingkungan & akun uji terisolasi; hanya data sintetis | **Pass** | Aplikasi berjalan *in-memory* di browser (`src/app/page.tsx`) dengan banner peringatan *synthetic-only*. |
| 2. Tanpa *secret* atau konten nyata dalam fixture/log | **Pass** | Tidak ada `.env*` di repo; fixture E2E hanya teks fiktif; lint/build/16 E2E lolos. |
| 3. Tidak mengirim data nyata ke provider eksternal | **Pass** | `SyntheticVoice` & `SyntheticCompanion` (`src/app/synthetic-features.tsx`) murni simulasi lokal. |
| 4. Klaim jujur (tidak mengklaim privacy/deletion/safety siap) | **Pass** | UI `Saya` dan `STATUS.md` menyatakan tidak ada akun, penyimpanan permanen, atau pemrosesan AI nyata. |
| 5. Reviewer teridentifikasi & pembatasan dicatat | **Pass (Self-Reviewed)** | Reviewer dicatat sebagai Solo Maintainer (*Self-Review*); gap *independent review* dicatat untuk `G1–G4`. |
