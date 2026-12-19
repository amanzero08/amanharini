# AMANHARINI — M0-01 Owner Assignment Record

**Record ID:** `M0-01` (terkait `Plan-01`)  
**Date:** 2026-12-19  
**Status:** M1-Blocking Owners Assigned (Solo Project — Self-Review); Remaining Domain Roles Open Before `G1–G4`  
**Acuan:** `Implementation & Release Plan v.1.2.md` (§3, §4 `Plan-01`, §5, §8), `Catatan Kerja M0-M1 Data dan Akses.md` (§2 `M0-01`)

> **Governance Note (Solo Project Distinction):** Proyek ini saat ini dijalankan sebagai **proyek solo**. Penunjukan di bawah membedakan secara eksplisit antara **self-review** (oleh Project Owner / Solo Maintainer pada fase M0–M1 sintetis) dan **independent approval** (yang tetap wajib dipenuhi sebelum memproses data nyata pada `G1–G4`).

---

## 1. Domain Owner & Reviewer Assignment Matrix

| Domain Role | Primary Responsibilities | Required for Decisions & Gates | Assigned Owner (Actual) | Review / Approval Mode | Assignment Status |
|---|---|---|---|---|---|
| **Product** | Prioritas P0, batasan emosional/UX, kriteria penerimaan, ruang lingkup *soft delete* & *search* | `DS-02`, `DS-03`, `DS-05`, `DS-06`, `DS-07`, `DS-08`, `Plan-01`, `G0`, `G2–G4` | **Project Owner (Solo Maintainer)** | Self-Review (`M0`/`G0`); Independent review needed for `G2–G4` | **Assigned (M1 Unblocked)** |
| **Engineering** | Arsitektur Next.js, Auth/sesi, server-side Data API, Drizzle migration, CI/CD, *error handling* | `DS-01`, `DS-02`, `DS-03`, `DS-04`, `DS-06`, `Plan-01`, `G0–G4` | **Project Owner (Solo Maintainer)** | Self-Review (`M0`/`G0`); Independent review needed for `G1–G4` | **Assigned (M1 Unblocked)** |
| **Security** | Review *grants*/RLS, batas *trust*, manajemen *secret*, isolasi A/B/anon, audit jalur berprivilege | `DS-01`, `G1`, `G2`, `G4` | **Project Owner (Solo Maintainer)** | Self-Review (`M0`/`G0`); **Independent Security review required before `G1` real data** | **Assigned (M1 Unblocked)** |
| **Data** | Desain skema relasional, integritas parent/child, indeks, strategi konkurensi, uji migrasi *fresh/upgrade* | `DS-02`, `M1`, `M2`, `Data T01–T12` | **Project Owner (Solo Maintainer)** | Self-Review (`M0`/`G0`); Independent review needed for `G1–G4` | **Assigned (M1 Unblocked)** |
| **Privacy / Legal** | Dasar hukum, kebijakan privasi, batasan usia, retensi/TTL, kontrak *no-training* AI/STT, hak data | `DS-02` (TTL final), `DS-03`, `DS-04`, `DS-05`, `DS-07`, `DS-08`, `G1–G4` | *Unassigned (Gap)* | Independent Privacy/Legal review required | **Open (Blocks `G1`)** |
| **Safety** | Taksonomi risiko AI, protokol krisis & *fallback*, sumber bantuan wilayah, evaluasi manusia (`AI-T04`) | `DS-08`, `G2`, `G4` | *Unassigned (Gap)* | Independent Safety review required | **Open (Blocks `G2`)** |
| **UX** | Alur penulisan, *copy* jujur, *consent* eksplisit, penanganan konflik simpan, aksesibilitas (`WCAG`) | `DS-04`, `SR-01–09`, `G0` (self-reviewed), `G3`, `G4` | *Unassigned (Gap)* | Covered by Solo Maintainer for `G0`; UX review required for `G3–G4` | **Open (Blocks `G3`)** |
| **Operations** | Hosting, backup/restore, rekonsiliasi *deletion*, monitoring tanpa konten sensitif, SLA, *incident response* | `DS-05`, `Plan-01`, `G3`, `G4` | *Unassigned (Gap)* | Independent Operations review required | **Open (Blocks `G3`)** |

---

## 2. Operational Context & `Plan-01` Parameters

| Parameter (`Plan-01`) | Current State | Blocking Impact |
|---|---|---|
| **Project Mode** | **Solo Project** (Self-Review untuk `M0`/`G0`; *synthetic-only*) | M1 dapat dimulai secara lokal/sintetis; `G1–G4` tetap memerlukan review independen. |
| **Target Wilayah & Yurisdiksi** | *Belum ditetapkan* | Memblokir `DS-07`, `DS-08`, dan `G1/G2` (data nyata). |
| **Target Platform & Browser/Perangkat** | Web/PWA (desktop Chromium teruji di E2E; mobile belum dirinci) | Memblokir matriks uji `M3` dan `M6`. |
| **Tahap Peserta (Synthetic → Beta → MVP)** | *Synthetic only* | Memblokir rekrutmen & `G3` (Private Beta). |
| **Kapasitas & Anggaran** | *Belum ditetapkan* | Memblokir komitmen jadwal dan kontrak provider berbayar (`DS-04`). |
