# AMANHARINI — M6 Integrated Readiness Audit (Documentation-Only)

**Date:** 2026-12-19  
**Audit Scope:** `M0–M5` Local/Synthetic Implementation vs `PRD v1.3`, `UX v1.3`, `Blueprint v1.3`, `Data Spec v1.3`, `AI Spec v1.2`, and `Plan v1.2`  
**Auditor:** Project Owner (Solo Maintainer — *Self-Review*)  
**Gate Status:** **`G0` Approved (Self-Reviewed, Synthetic Only)** | **`G1–G4` Remain `Belum Dinilai / Blocked`**

> **Peringatan Tata Kelola:** Keberhasilan uji lokal `M1–M5` (`28/28` E2E & SQL lokal) **bukan** persetujuan rilis, **bukan** bukti keamanan/privasi produksi, dan **tidak** mengaktifkan pemrosesan data pribadi nyata, provider AI/STT eksternal, atau deployment.

---

## 1. End-to-End P0 User Journey Audit

| Area P0 (`PRD §12/14`, `UX`) | Implementasi Lokal Saat Ini | Status | Celah / Catatan Audit |
|---|---|---|---|
| **Auth & Session (`FR-01`)** | `/login` (email/password), `/app` (`src/proxy.ts`, `getUser()`), sign-out, fail-closed `401`, CSRF `Origin` | **Implemented (Local)** | Uji browser lokal lulus; belum ada email confirmation produksi, rate limiting edge, atau review `Security` independen. |
| **Profile & Settings (`FR-01`, `FR-12`)** | `profiles` & `user_settings` lazy init; `ai_enabled` toggle di `/app` | **Partial (Local)** | UI edit `display_name`/`timezone`/`locale` pada `profiles` belum dibangun di `/app` (hanya default/init di DB). |
| **Entry Capture / Edit / Delete / Conflict (`FR-02`, `FR-07`)** | `POST /api/journal`, `PATCH /api/journal/[id]` (`version` atomic, `409`, idempotent soft delete, uniform `404`), draf terjaga | **Implemented (Local)** | Teruji di Chromium; belum diuji di perangkat mobile fisik. |
| **Continuations (`FR-08`)** | `GET/POST /api/journal/[id]/continuations`, `PATCH /api/journal/continuations/[cid]`, *parent-deleted lifecycle* | **Implemented (Local)** | Teruji lengkap di `m2-journal.spec.ts`. |
| **Search (`FR-11`, `DS-06`)** | `GET /api/journal/search` (literal phrase + `id`/Unicode normalization, parent grouping, pagination, zero logging) | **Implemented (Local)** | Seluruh `Data T06-01–T06-11` lulus. *(Catatan: `MVP-003` pengelompokan otomatis belum ada; `SR-01` tertutup.)* |
| **Voice Lifecycle (`FR-03`, `DS-04`)** | `VoiceRecorder` + `SyntheticSttAdapter` (`id-ID`, 120s/10MB, cancel, retry, `review_edit`, `source_type: 'voice_transcript'`, cleanup) | **Simulated (Local)** | Hanya `SyntheticSttAdapter` + mock `MediaRecorder`; **tidak ada** STT nyata atau uji perangkat fisik/iOS Safari. |
| **AI Companion (`FR-09`, `DS-03`, `DS-08`)** | `SyntheticAiAdapter`, `ai_reflections`, consent/revoke, post-gen check, `is_stale`, idempotency, safety fallback | **Simulated (Local)** | Hanya `SyntheticAiAdapter` deterministik; **tidak ada** LLM nyata, evaluasi manusia, atau sumber bantuan wilayah terverifikasi. |
| **Export (`FR-13`, `DS-05`)** | `POST /api/export` + `export_user_snapshot(boolean)` (`amanharini.export.v1`, `no-store`, opsional AI terpisah) | **Implemented (Local)** | Teruji `Data T07`; hanya untuk data sintetis lokal. |
| **Account Deletion (`FR-14`, `DS-05`)** | `POST /api/account/delete` (reauth, global sign-out, hard purge, `deletion_reconciliation_log`), `deletion-status` receipt & retry | **Implemented (Local)** | Teruji `Data T08/T10/T12`; rekonsiliasi backup diuji via simulasi SQL lokal, bukan backup produksi nyata. |
| **Accessibility & Responsive (`PRD §26`, `UX §22/24`)** | Label HTML, `role="status"`, `aria-live`, `<details>` non-default focus untuk hapus akun | **Partial (Unverified)** | Belum ada audit screen reader (NVDA/VoiceOver), audit kontras warna formal, atau uji viewport mobile fisik. |
| **Error & Draft Preservation** | Draf entry/edit/lanjutan/suara dipertahankan saat `409`/error | **Implemented (Local)** | Teruji pada E2E M1–M3; belum ada offline recovery P1. |

---

## 2. Requirement-to-Evidence Traceability Matrix (`M0–M5`)

| Milestone | Executed Tests (Actual) | Simulated Behavior | Synthetic Limitations | Missing Independent Review & Ops |
|---|---|---|---|---|
| **M0** | Validasi konsistensi dokumen & audit kesiapan | — | Penunjukan solo maintainer (*self-review*) | Pemilik `Privacy/Legal`, `Safety`, `UX`, `Operations` belum ditunjuk; `Plan-01` wilayah/kapasitas terbuka |
| **M1** | `supabase db reset`, `migration up`, `advisors`, `psql` `T01–T03` & `INSERT` trigger; `m1-auth.spec.ts` (2/2) | Akun & token lokal (`127.0.0.1:54321`) | Bukan konfigurasi cloud/staging; tidak ada WAF/rate-limit edge | Independent `Security` review wajib sebelum `G1` |
| **M2** | `m2-journal.spec.ts` (2/2) mencakup `Data T06-01–T06-11`; `journal.spec.ts` (12/12) pada `/` | Prototype `/` tetap *in-memory* | Corpus sintetis skala kecil | Independent `UX` review & uji mobile fisik |
| **M3** | `m3-voice.spec.ts` (3/3) mencakup `Data T09-01–T09-09`; `synthetic-features.spec.ts` | `SyntheticSttAdapter` + mock `getUserMedia`/`MediaRecorder` | **Tidak membuktikan** akurasi STT, penghapusan provider, atau Safari/iOS fisik | Provider STT due diligence, `Privacy/Legal`, `UX` sebelum `G1 (STT)` |
| **M4** | `m4-ai.spec.ts` (2/2) mencakup `AI-T01–T09` & race/idempotency; `0001` migration up & reset | `SyntheticAiAdapter` deterministik | **Tidak membuktikan** kualitas empati, safety nyata, atau kepatuhan provider | `Safety` + `Privacy/Legal` + evaluasi manusia wajib sebelum `G2` |
| **M5** | `m5-data-rights.spec.ts` (3/3) `T07/T08/T10` & telemetry; `psql` `T12` restore reconciliation | Simulasi *partial failure* & simulasi *restore* SQL lokal | **Tidak membuktikan** penghapusan snapshot backup produksi atau alerting | `Operations` + `Privacy/Legal` review, SLO, on-call & runbook sebelum `G3/G4` |

---

## 3. Remaining Semantic Review (`SR`) Closure Requirements

| ID | Status Saat Ini | Revisi Dokumen Eksak yang Diperlukan | Pemilik Penutup Wajib |
|---|---|---|---|
| **SR-01** | **Closed (Self-Reviewed)** | Selesai (`Blueprint v1.3 §7.7, §20.1` + `Data T06`). | Solo Maintainer (selesai) |
| **SR-07** | **Closed (Self-Reviewed)** | Selesai (`Blueprint v1.3 §4, §8.2`). *(Berbeda dari `DS-07` yang masih terbuka.)* | Solo Maintainer (selesai) |
| **SR-09** | **Closed (Self-Reviewed)** | Selesai (`Blueprint v1.3 §9, §10.1`). | Solo Maintainer (selesai) |
| **SR-02** | **Open (Local Baseline Settled)** | Review formal atas `UX S-14`, `PRD FR-13`, dan `M5 Spec §1.2` (`amanharini.export.v1`). | `Privacy/Legal` + `Operations` |
| **SR-04** | **Open (Docs Aligned)** | Cross-doc sign-off atas `UX v1.3 §20` & `AI Spec §3.1`. | `UX` (independen) |
| **SR-08** | **Open (Docs Aligned)** | Cross-doc sign-off atas `PRD v1.3 §15.4` & `AI Spec §3.1`. | `UX` (independen) |
| **SR-03** | **Open** | Revisi `PRD §7.1` baris 197 (klaim semua usia) menjadi aspirasi inklusif yang tunduk pada `DS-07` (wilayah & dasar hukum). | `Privacy/Legal` + `Product` |
| **SR-05** | **Open** | Labeli secara eksplisit `P1/Future` pada `Blueprint §7.4` (insights/periodic reflections) agar selaras dengan `Data §2` dan `PRD §12.2`. | `Product` + `Engineering` |
| **SR-06** | **Open** | Perbarui referensi header versi (`v1.1` → `v1.3`/`v1.2`) di `AI Spec v1.2` (baris 8, 31, 157) dan `Data Spec v1.3` (baris 23). | `Product` + `Engineering` |

---

## 4. `Plan-01` Minimum Operational Baseline (Untuk Demo Lokal Sintetis Saja)

- **Target Platform / Browser / Device (Demo Lokal):** Desktop Chromium (Playwright `1.66.0` / Next.js `16.5.3` lokal). Firefox, Safari/iOS, dan Android mobile web **belum diuji** dan dikecualikan dari klaim dukungan saat ini.
- **Participant Phase:** **Internal / Local Synthetic Demonstration Only** (0 peserta eksternal, 0 data pribadi).
- **Capacity & Budget Assumptions:** `0` biaya eksternal (Supabase CLI lokal + `SyntheticSttAdapter` + `SyntheticAiAdapter`).
- **Severity Rubric (Untuk UAT / Temuan Demo):**
  - **S1 (Critical):** Kebocoran lintas akun, *bypass* Auth/RLS, kehilangan data tersimpan, atau paparan secret.
  - **S2 (High):** Kegagalan alur inti P0 tanpa fallback, error `500` pada input sah, atau konflik yang menimpa draf.
  - **S3 (Medium):** Masalah aksesibilitas/kontras/fokus non-blocking atau pesan error kurang jelas.
  - **S4 (Low):** Kosmetik/layout minor tanpa dampak fungsional.
- **Rollback Boundaries:** Rollback lokal via `git revert` dan `supabase db reset --local`. Tidak ada deployment staging/produksi.
- **Production SLOs & Alerting:** **Explicitly Unsettled** — tidak mengarang SLO uptime/latency produksi sebelum pemilik `Operations` ditunjuk.

---

## 5. Remaining Evidence Checklists for `G1–G4` (All Unapproved)

| Gate | Pemilik / Reviewer Wajib | Target Environment | Bukti Minimum yang Masih Hilang | Status |
|---|---|---|---|---|
| **G1** (Real Non-AI & STT) | `Privacy/Legal`, `Security` (indep.), `Engineering`, `UX` | Staging terisolasi + perangkat target | Penunjukan pemilik; dasar hukum & usia (`DS-07`); due diligence & kontrak no-training STT (`DS-04`); uji `Data T01–T03, T09, T12` di staging | **Belum Dinilai** |
| **G2** (Real-Data AI) | `Safety`, `Privacy/Legal`, `Security` (indep.), `Product` | Staging terisolasi + provider AI kandidat | Penunjukan `Safety`; kontrak no-training AI (`DS-04`); sumber bantuan terverifikasi per wilayah (`DS-08`); evaluasi manusia atas rubrik & ambang lulus; uji `AI-T01–T09` pada provider nyata | **Belum Dinilai** |
| **G3** (Private Beta) | `Product`, `Operations`, `Privacy/Legal`, `Safety`, `UX` | Staging / Beta terpantau | Kriteria rekrutmen & izin riset terpisah; runbook on-call, backup/restore nyata, & rollback; uji aksesibilitas mobile/screen-reader | **Belum Dinilai** |
| **G4** (MVP Release) | Seluruh 8 Pemilik Domain (`M0-01`) | Production-equivalent | Penutupan semua `SR-01–SR-09` & temuan kritis `S1/S2`; UAT lengkap; audit keamanan/privasi/aksesibilitas; keputusan go/no-go formal | **Belum Dinilai** |

---

## 6. Non-Real-Data UAT & Accessibility Checklist (Synthetic Local Use)

Checklist berikut dapat dijalankan pada sesi M6 berikutnya **tanpa data pribadi nyata** untuk memvalidasi kualitas UX lokal di `/` dan `/app`:
- [ ] **Keyboard Navigation:** Seluruh alur (`/login`, `/app` buat/edit/hapus catatan, buka detail, tambah lanjutan, search, voice, AI toggle/minta tanggapan, export, `<details>` hapus akun) dapat dioperasikan penuh dengan `Tab`/`Shift+Tab`/`Enter`/`Space` tanpa *keyboard trap*.
- [ ] **Visible Focus & Order:** Indikator fokus terlihat jelas pada semua tombol, input, checkbox, dan `<summary>`; tombol destruktif *Hapus akun* tidak mendapat fokus default.
- [ ] **Labels, Instructions & `aria-live`:** Setiap input memiliki `<label>` eksplisit; status proses/error/konflik diumumkan melalui `role="status"` / `aria-live="polite"`.
- [ ] **Color Contrast & Responsive Layout:** Kontras teks/tombol memenuhi `WCAG 2.1 AA` (`>= 4.5:1` teks normal) dan layout tidak overflow pada viewport `375px` (mobile) maupun `1280px` (desktop).
- [ ] **Destructive Confirmation & Error Recovery:** Konfirmasi hapus catatan/lanjutan dan reauth hapus akun berjalan sesuai spesifikasi; kegagalan simpan/konflik mempertahankan draf aktif.

---

## 7. Explicit M6 Readiness Assessment

1. **Demonstrably Ready Locally (Synthetic Demonstration):** **GO** — Seluruh alur lokal/sintetis `M1–M5` (`28/28` E2E tests, `pnpm lint`, `pnpm build`, `supabase db reset`, `advisors`, serta uji isolasi/restore SQL) berjalan dan terverifikasi pada Chromium desktop dengan akun/data sintetis.
2. **Blocked:** Pemrosesan data nyata (`G1`), STT eksternal (`G1 STT`), AI eksternal/nyata (`G2`), peserta beta (`G3`), operasi produksi/SLOs (`G3/G4`), dan rilis MVP (`G4`).
3. **Must Not Be Claimed:** Kesiapan produksi, kepatuhan hukum/privasi, keamanan teraudit independen, akurasi STT nyata, keamanan/empati AI nyata, maupun penghapusan fisik backup produksi.
