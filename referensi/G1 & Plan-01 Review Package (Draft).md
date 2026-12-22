# AMANHARINI — G1 & Plan-01 Review Package (Draft)

**Date:** 2026-12-22  
**Status:** Draft — Menunggu Penunjukan Pemilik Independen & Review `G1`  
**Acuan:** `M0-01 Owner Assignment Record.md`, `M6 Integrated Readiness Audit.md`, `Implementation & Release Plan v.1.2.md`

> **Aturan Gate:** Dokumen ini adalah paket kerja untuk menyiapkan persetujuan **G1** (sebelum pemrosesan data nyata non-AI atau STT) dan menutup parameter **`Plan-01`**. Tidak ada status yang boleh ditandai disetujui tanpa peninjau (*reviewer*) independen yang teridentifikasi dan bukti bertanggal pada lingkungan staging terisolasi.

---

## 1. Penunjukan Pemilik Independen (`M0-01` Gap Closure)

> **Catatan Pencarian Pemilik Independen:** Nama/pihak independen belum ditetapkan (`Open`). Seluruh parameter `Plan-01` di bawah berstatus *usulan arah produk* sampai peninjau independen yang relevan menandatangani persetujuan masing-masing.

| Peran Domain | Cakupan Keputusan & Gate | Kriteria Minimum Reviewer | Nama / Pihak Ditunjuk | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Security (Independen)** | Review *grants*/RLS, manajemen *secret*, isolasi A/B/`anon`, audit staging (`DS-01`, `G1`, `G2`, `G4`) | Berpengalaman audit Supabase/PostgreSQL RLS & AppSec web | *Open — cari sebelum `G1`* | **Open (Wajib untuk `G1`)** |
| **Privacy / Legal** | Dasar hukum, kebijakan privasi, batasan usia (`DS-07`), TTL *soft delete* (`DS-02`), kontrak *no-training* (`DS-04`), hak data (`DS-05`) | Memahami UU PDP Indonesia & perjanjian pemrosesan data AI/STT | *Open — cari sebelum `G1`* | **Open (Wajib untuk `G1`)** |
| **Safety** | Taksonomi risiko 6-kategori, sumber bantuan darurat wilayah (`DS-08`), evaluasi manusia (`AI-T04`), `G2`, `G4` | Latar belakang keselamatan pengguna / kesehatan mental / *trust & safety* | *Open — cari sebelum `G2`* | **Open (Wajib untuk `G2`)** |
| **UX (Independen)** | Review alur penulisan, *copy* jujur, *consent* eksplisit, penutupan `SR-04`/`SR-08`, aksesibilitas (`WCAG 2.2 AA`) | Praktisi UX riset/aksesibilitas yang tidak menulis kode inti | *Open — cari sebelum `G3`* | **Open (Wajib untuk `G3`)** |
| **Operations** | Hosting staging/prod, backup/restore nyata, rekonsiliasi *deletion*, monitoring tanpa konten sensitif, SLO & *on-call* (`Plan-01`, `G3`, `G4`) | Pengalaman SRE/DevOps & manajemen insiden database | *Open — cari sebelum `G3`* | **Open (Wajib untuk `G3`)** |

---

## 2. Penetapan Parameter `Plan-01`

| Parameter | Keputusan yang Diperlukan | Arah Produk Terpilih (Draf) | Status Persetujuan | Pemilik Penyetuju |
| :--- | :--- | :--- | :--- | :--- |
| **Wilayah & Yurisdiksi Target (`DS-07`)** | Negara/wilayah operasi pertama, dasar hukum pemrosesan, dan batas usia minimum pengguna | **Indonesia (`UU PDP`, usia minimum `18+`)** | *Usulan Product; menunggu sign-off `Privacy/Legal`* | `Privacy/Legal` + `Product` |
| **Platform & Perangkat Target** | Browser desktop & mobile yang didukung resmi pada beta/MVP | **Mobile-first Web/PWA (`iOS Safari` + `Android Chrome` prioritas utama)** | *Usulan Product; wajib uji fisik `M3`/`M6`* | `Engineering` + `UX` |
| **Fase Peserta & Batas Kuota** | Jumlah peserta *Private Beta* (`G3`), kriteria rekrutmen, dan mekanisme *consent* riset terpisah | **Undangan tertutup internal (`10–30 peserta`, izin riset terpisah)** | *Usulan Product; menunggu `G3`* | `Product` + `Privacy/Legal` |
| **Kapasitas & Anggaran** | Anggaran bulanan hosting (Supabase/Vercel), kuota STT, dan kuota AI | *[Belum ditetapkan — tentukan pagu biaya & rate-limit sebelum kontrak provider]* | **Terbuka** | `Product` + `Operations` |
| **SLO & Alerting Produksi (`M5`)** | Target ketersediaan, latensi API, waktu penyelesaian *account deletion* (`DS-05`), dan kanal *on-call* | *[Belum ditetapkan — menunggu penunjukan `Operations`]* | **Terbuka** | `Operations` |

---

## 3. Daftar Periksa Due Diligence Provider (`DS-04`, `DS-07`, `DS-08`)

### 3.1 Provider STT Eksternal (`DS-04` — Wajib untuk `G1 STT`)
- [ ] **Kandidat Provider & Endpoint:** Nama provider, wilayah server/region pemrosesan, dan model STT yang dipilih (`id-ID` / multibahasa).
- [ ] **Kontrak *Zero-Training* & *Zero-Retention*:** Bukti tertulis/DPA bahwa audio & transkrip tidak dipakai melatih model dan tidak disimpan melebihi durasi pemrosesan *request*.
- [ ] **Batas Teknis & Biaya:** Verifikasi batas ukuran file/durasi (`<= 120 detik` / `10 MB`), *timeout*, *rate limit*, dan penanganan *error* jaringan.
- [ ] **Kepatuhan Privasi (`DS-07`):** Pengungkapan nama provider & tujuan pemrosesan di layar izin mikrofon (`S-06`) serta kebijakan privasi disetujui `Privacy/Legal`.

### 3.2 Provider AI Eksternal (`DS-04`, `DS-08` — Wajib untuk `G2`)
- [ ] **Kandidat Provider & Model:** Nama provider, region, dan versi model yang dikunci.
- [ ] **Kontrak *No-Training* & Retensi:** Bukti DPA bahwa teks jurnal dan refleksi tidak digunakan untuk pelatihan dan tidak disimpan permanen di log provider.
- [ ] **Sumber Bantuan Wilayah (`DS-08`):** Daftar layanan darurat / dukungan terverifikasi untuk wilayah target (`Plan-01`), tanpa nomor atau lokasi rekaan.
- [ ] **Evaluasi Manusia (`AI-T01–T09`):** Hasil uji rubrik empati, non-preachy, non-diagnosis, *prompt injection* (`AI-T06`), dan *safety fallback* (`AI-T04`) oleh `Safety`.

---

## 4. Penutupan Semantic Review (`SR-02–SR-06, SR-08`)

| ID | Dokumen Terkait | Tindakan Penutupan yang Diperlukan | Penanggung Jawab | Status |
| :--- | :--- | :--- | :--- | :--- |
| **SR-02** | `UX S-14`, `PRD FR-13`, `M5 Spec §1.2` | Sign-off format ekspor `amanharini.export.v1` dan mekanisme pengunduhan terautentikasi | `Privacy/Legal` + `Operations` | Open |
| **SR-03** | `PRD §7.1` (baris 197) | Revisi klaim "semua usia" agar tunduk pada batasan usia hukum `DS-07` | `Privacy/Legal` + `Product` | Open |
| **SR-04** | `UX v1.3 §20`, `AI Spec §3.1` | Cross-doc sign-off oleh pemilik `UX` independen | `UX` | Open |
| **SR-05** | `Blueprint §7.4` | Labeli `insights/periodic reflections` secara eksplisit sebagai `P1/Future` | `Product` + `Engineering` | **Closed (Self-Reviewed — terverifikasi `(future, bukan P0)`)** |
| **SR-06** | `AI Spec v1.2`, `Data Spec v1.3` | Perbarui referensi header versi (`v1.1` → `v1.3`/`v1.2`) | `Product` + `Engineering` | **Closed (Self-Reviewed — header sudah `v1.3`/`v1.2`)** |
| **SR-08** | `PRD v1.3 §15.4`, `AI Spec §3.1` | Cross-doc sign-off oleh pemilik `UX` independen | `UX` | Open |

---

## 5. Checklist Bukti Minimum Gate `G1` (Staging Terisolasi)

- [ ] **Lingkungan Staging Terpisah:** Supabase project staging + deployment terisolasi (terpisah total dari lokal/sintetis dan produksi), tanpa `.env` di Git.
- [ ] **Migrasi Forward-Only Teruji di Staging:** `0000_m1_initial_schema.sql`, `0001_m4_ai_reflections.sql`, dan `0002_m5_data_rights.sql` berjalan bersih; `supabase db advisors` bersih.
- [ ] **Verifikasi Keamanan Independen (`Security`):** Audit *grants*/RLS (`anon` revoked, `authenticated` only), CSRF `Origin`, fail-closed `401`, dan uji isolasi `Data T01–T03` di staging.
- [ ] **Kebijakan Privasi & TTL Disetujui (`Privacy/Legal`):** Dasar hukum, usia minimum (`DS-07`), dan TTL *soft delete* 30 hari (`DS-02`) ditandatangani.
- [ ] **Uji Perangkat Nyata (`UX` / `Engineering`):** Uji alur `M1–M6` + `ThemeToggle` + `GoodnessTree` pada perangkat mobile fisik (iOS Safari & Android Chrome) serta verifikasi *screen reader* (NVDA/VoiceOver).
- [ ] **Keputusan Gate `G1`:** Ditandatangani oleh `Security` (independen), `Privacy/Legal`, `Engineering`, dan `UX` sebelum data nyata non-AI atau STT diaktifkan.
