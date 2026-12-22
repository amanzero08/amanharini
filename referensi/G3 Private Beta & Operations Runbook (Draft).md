# AMANHARINI — G3 Private Beta & Operations Runbook (Draft)

**Date:** 2026-12-22  
**Status:** Draft — Menunggu Penunjukan Pemilik `Operations` & `UX` Independen serta Kelulusan `G1`/`G2`  
**Acuan:** `G1 & Plan-01 Review Package (Draft).md`, `M5 Data Rights & Operations Specification (DS-05).md`, `M6 Integrated Readiness Audit.md`

> **Aturan Gate `G3`:** Private Beta **tidak boleh dibuka** sebelum gate `G1` dan `G2` disetujui, pemilik independen `Operations` dan `UX` ditunjuk di `M0-01`, serta checklist operasional, backup/restore nyata, dan *consent* riset di bawah ditandatangani.

---

## 1. Ruang Lingkup & Izin Riset Private Beta (`Plan-01`)

- **Skala & Kriteria Peserta:** Undangan tertutup internal sebanyak **`10–30 peserta`** di Indonesia (`UU PDP`, usia minimum **`18+`**).
- **Perangkat Prioritas:** Mobile-first Web/PWA pada **`iOS Safari`** dan **`Android Chrome`** (plus desktop Chromium sebagai pembanding).
- **Izin Riset Terpisah (*Informed Consent*):**
  - [ ] Peserta menerima lembar penjelasan riset terpisah sebelum akun beta diaktifkan (cakupan pencatatan, AI opsional, suara opsional, retensi *soft delete* 30 hari, serta mekanisme ekspor & hapus akun).
  - [ ] Ditegaskan secara eksplisit bahwa **tidak ada kewajiban menulis setiap hari**, tidak ada target jumlah catatan, dan peserta dapat berhenti atau menghapus akun kapan saja.
  - [ ] Saluran umpan balik UAT peserta dipisahkan dari isi jurnal (peserta tidak diminta mengirim tangkapan layar catatan pribadi tanpa menyamarkan isi sensitif).

---

## 2. Operasional, Backup/Restore Nyata & Rekonsiliasi Penghapusan (`DS-05`)

Sebelum `G3` disetujui, pemilik **Operations** wajib memverifikasi dan menandatangani hal berikut pada lingkungan beta/staging:

- [ ] **Uji Backup & Restore Nyata (`Data T12`):**
  - Verifikasi jadwal backup otomatis database + TTL retensi snapshot backup.
  - Lakukan uji *restore* snapshot ke database terisolasi dan jalankan prosedur rekonsiliasi `deletion_reconciliation_log` untuk memastikan akun yang sudah dihapus (`completed`) tidak hidup kembali (*resurrected*) setelah *restore*.
- [ ] **Monitoring & Telemetri *Zero-Content*:**
  - Pastikan seluruh log server, error tracking, dan metrik **hanya** menggunakan allowlist M5 (`src/lib/telemetry/ops.ts`) dan **nol** paparan `content`, `transcript`, `query`, `snippet`, `email`, `password`, `token`, `authorization`, atau `cookie`.
- [ ] **SLO & Alerting Operasional (`Diisi oleh Operations`):**
  - Target ketersediaan layanan: *[Diisi oleh `Operations`]*
  - Batas waktu penyelesaian permintaan *account deletion*: *[Diisi oleh `Operations`]*
  - Kanal alerting & jadwal *on-call* selama jendela Private Beta: *[Diisi oleh `Operations`]*

---

## 3. Protokol *Incident Response* & *Kill-Switch* Beta

Mengacu pada rubrik keparahan `Plan-01`:

| Tingkat | Contoh Insiden | Tindakan Segera (`Operations` + `Engineering` + `Security`) |
| :--- | :--- | :--- |
| **S1 (Critical)** | Kebocoran data lintas akun, bypass Auth/RLS, paparan secret, atau kegagalan *safety fallback* pada krisis nyata | Aktifkan *kill-switch* (matikan endpoint AI / bekukan akses beta), cabut sesi terdampak, lakukan investigasi forensik, dan beri tahu `Privacy/Legal` + `Safety`. |
| **S2 (High)** | Kegagalan simpan catatan tanpa menjaga draf, error `500` masif, atau kegagalan *account deletion* | Hentikan undangan peserta baru, selesaikan rekonsiliasi `deletion-status`, dan lakukan *rollback* ke rilis stabil terakhir. |
| **S3 (Medium)** | Kendala tampilan mobile (`iOS Safari` / `Android Chrome`), fokus keyboard, atau pesan error kurang jelas | Catat di log UAT beta dan jadwalkan perbaikan sebelum `G4`. |

---

## 4. Checklist Persetujuan Gate `G3` (Private Beta)

- [ ] **Gate `G1` dan `G2` Sudah Disetujui** lebih dahulu.
- [ ] **Pemilik `Operations` & `UX` Independen** ditunjuk di `M0-01`.
- [ ] **Uji Backup/Restore Nyata & Rekonsiliasi `T12`** lulus dan terdokumentasi (§2).
- [ ] **Uji Aksesibilitas & Perangkat Fisik (`iOS Safari` & `Android Chrome`)** lulus (`UX` independen), termasuk penutupan `SR-04` & `SR-08`.
- [ ] **Penutupan `SR-02` & `SR-03`** ditandatangani oleh `Privacy/Legal`, `Operations`, dan `Product`.
- [ ] **Persetujuan Tertulis `G3`:** Ditandatangani oleh `Product`, `Operations`, `Privacy/Legal`, `Safety`, dan `UX` sebelum undangan pertama dikirim ke `10–30 peserta` beta.
