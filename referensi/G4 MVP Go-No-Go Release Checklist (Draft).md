# AMANHARINI — G4 MVP Go/No-Go Release Checklist (Draft)

**Date:** 2026-12-22  
**Status:** Draft — Menunggu Kelulusan `G1`, `G2`, `G3` & Penandatanganan 8 Pemilik Domain  
**Acuan:** `M0-01 Owner Assignment Record.md`, `M6 Integrated Readiness Audit.md`, `G3 Private Beta & Operations Runbook (Draft).md`

> **Aturan Gate `G4`:** Rilis MVP produksi **tidak boleh dilakukan** sebelum `G1`, `G2`, dan `G3` berstatus **Approved**, seluruh temuan `S1`/`S2` dari Private Beta tertutup, seluruh `SR-01–SR-09` berstatus **Closed**, dan 8 pemilik domain menandatangani keputusan Go/No-Go di bawah.

---

## 1. Prasyarat Gate Sebelumnya & Penutupan Temuan

- [ ] **Gate `G1` (Real Non-AI & STT):** **Approved** oleh `Security` (independen), `Privacy/Legal`, `Engineering`, `UX`.
- [ ] **Gate `G2` (Real-Data AI):** **Approved** oleh `Safety`, `Privacy/Legal`, `Security` (independen), `Product`.
- [ ] **Gate `G3` (Private Beta):** **Approved** oleh `Product`, `Operations`, `Privacy/Legal`, `Safety`, `UX`.
- [ ] **Penutupan `SR-01–SR-09`:** Seluruh temuan Semantic Review (termasuk `SR-02`, `SR-03`, `SR-04`, `SR-08`) berstatus **Closed**.
- [ ] **Temuan Private Beta (`10–30 peserta`):** `0` temuan kritis (**S1**) terbuka dan `0` temuan tinggi (**S2**) terbuka.

---

## 2. Verifikasi Kesiapan Produksi Lintas Domain

| Domain | Bukti Final yang Wajib Terlampir | Penanggung Jawab | Status |
| :--- | :--- | :--- | :--- |
| **Security** | Audit RLS/grants produksi, rotasi & manajemen secret, rate limiting edge, CSRF `Origin`, fail-closed `401` | `Security` (independen) | *[ ]* |
| **Privacy / Legal** | Kebijakan privasi & syarat ketentuan Indonesia (`UU PDP`, `18+`) final, DPA provider STT/AI terverifikasi, TTL *soft delete* 30 hari | `Privacy/Legal` | *[ ]* |
| **Safety** | Sumber bantuan darurat wilayah Indonesia terverifikasi, evaluasi manusia `0` *false negative* kritis, *kill-switch* AI teruji | `Safety` | *[ ]* |
| **Engineering & Data** | Migrasi produksi bersih, `pnpm lint` / `pnpm build` / E2E penuh lulus, uji *account deletion* & ekspor `amanharini.export.v1` terverifikasi | `Engineering` + `Data` | *[ ]* |
| **UX** | Uji aksesibilitas `WCAG 2.2 AA` & *screen reader* pada `iOS Safari`, `Android Chrome`, dan desktop; tata letak Design System v1.0 konsisten | `UX` (independen) | *[ ]* |
| **Operations** | SLO & alerting aktif, telemetri *zero-content* terverifikasi, uji backup/restore nyata (`T12`), runbook *on-call* & *rollback* siap | `Operations` | *[ ]* |

---

## 3. Keputusan Formal Go / No-Go (`G4`)

| Peran Domain (`M0-01`) | Nama Peninjau | Keputusan (`GO` / `NO-GO`) | Tanggal & Catatan |
| :--- | :--- | :--- | :--- |
| **Product** | *[Isi nama]* | *[ ]* | *[YYYY-MM-DD]* |
| **Engineering** | *[Isi nama]* | *[ ]* | *[YYYY-MM-DD]* |
| **Security (Independen)** | *[Isi nama]* | *[ ]* | *[YYYY-MM-DD]* |
| **Data** | *[Isi nama]* | *[ ]* | *[YYYY-MM-DD]* |
| **Privacy / Legal** | *[Isi nama]* | *[ ]* | *[YYYY-MM-DD]* |
| **Safety** | *[Isi nama]* | *[ ]* | *[YYYY-MM-DD]* |
| **UX (Independen)** | *[Isi nama]* | *[ ]* | *[YYYY-MM-DD]* |
| **Operations** | *[Isi nama]* | *[ ]* | *[YYYY-MM-DD]* |
