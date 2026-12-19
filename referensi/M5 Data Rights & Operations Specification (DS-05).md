# AMANHARINI — M5 Data Rights & Operations Specification (`DS-05`, `SR-02`)

**Version:** 1.0  
**Date:** 2026-12-19  
**Status:** Local/Synthetic M5 Baseline Settled (Self-Reviewed); Real-Data Data Rights (`G1`/`G3`) & Production Operations (`G3`/`G4`) Remain **Blocked**  
**Acuan:** `Implementation & Release Plan v.1.2.md` (§3 `M5`, §4 `DS-05`, §7), `Database Schema & Security Implementation Specification v.1.3.md` (§3.1, §6.4–6.5, §8 `T07–T08`/`T10`/`T12`), `Experience Architecture & UX Specification v.1.3.md` (`S-14`, `S-15`), `Product Strategy & MVP PRD v.1.3.md` (`FR-13`, `FR-14`), `Semantic Review & P0 Decision Backlog v.1.0.md` (`SR-02`).

> **Batas Ketat:** Dokumen ini menetapkan baseline lokal/sintetis untuk hak data (`export` & `account deletion`) dan telemetri privasi. Tidak mengizinkan pengiriman data pribadi nyata, penjadwalan penghapusan produksi, atau persetujuan `G1–G4`.

---

## 1. Data Export Baseline (`DS-05` / `FR-13` / `S-14` / `SR-02`)

### 1.1 Delivery Mechanism: Direct Authorized Download
- **Keputusan Arsitektur Lokal/P0:** Ekspor dijalankan sebagai **unduhan terotorisasi langsung** (`POST /api/export` dengan CSRF `Origin` check + `requireVerifiedUser()`), mengembalikan respons streaming/JSON langsung dengan header:
  - `Content-Type: application/json; charset=utf-8`
  - `Content-Disposition: attachment; filename="amanharini-export-YYYYMMDDTHHMMSSZ.json"`
  - `Cache-Control: no-store`
  - `X-Content-Type-Options: nosniff`
- **Alasan:** Menghindari penyimpanan file arsip di Storage, kompleksitas *signed URL*, masa berlaku (*expiry*), dan job pembersihan file arsip selama tidak ada kebutuhan unduhan asinkron multi-gigabyte. *(Jika di masa depan arsip asinkron di Storage diperlukan, wajib memiliki TTL maks 24 jam, otorisasi owner-only, dan uji cleanup.)*

### 1.2 Format & Schema Versioning (`SR-02` Settled)
Format resmi P0 adalah **JSON terstruktur** dengan versi skema eksplisit:
```json
{
  "schema_version": "amanharini.export.v1",
  "exported_at": "2026-12-19T00:00:00.000Z",
  "include_ai": false,
  "account": {
    "user_id": "uuid",
    "profile": { "display_name": null, "timezone": null, "locale": null },
    "settings": { "ai_enabled": false }
  },
  "entries": [
    {
      "id": "uuid",
      "content": "string",
      "source_type": "text | voice_transcript",
      "version": 1,
      "created_at": "UTC ISO-8601",
      "updated_at": "UTC ISO-8601",
      "continuations": [
        {
          "id": "uuid",
          "content": "string",
          "version": 1,
          "created_at": "UTC ISO-8601",
          "updated_at": "UTC ISO-8601"
        }
      ],
      "ai_reflections": [
        {
          "id": "uuid",
          "content": "string",
          "response_type": "reflection | safety_fallback",
          "source_version": "string",
          "is_stale": false,
          "provider": "string",
          "model": "string",
          "prompt_version": "string",
          "created_at": "UTC ISO-8601"
        }
      ]
    }
  ]
}
```
- `include_ai` default **`false`**; ketika `false`, properti `ai_reflections` dikecualikan seluruhnya. Ketika `true`, `ai_reflections` dipisahkan jelas dari `content` dan membawa metadata `is_stale`.

### 1.3 Included vs Excluded Data, Snapshot Consistency & Retry
- **Included:** `profiles`, `user_settings`, `entries` aktif (`deleted_at IS NULL`), `entry_continuations` aktif (`deleted_at IS NULL` di bawah `entry` aktif), dan (jika `include_ai = true`) `ai_reflections` aktif (`deleted_at IS NULL`).
- **Excluded:** Item ber-`deleted_at IS NOT NULL`, `entry_continuations` / `ai_reflections` di bawah parent ber-`deleted_at`, data pengguna lain (RLS), audio mentah, serta `idempotency_key` internal.
- **Snapshot & Retry:** Ekspor membaca state komit pada saat permintaan; setiap item menyertakan `version` dan `updated_at` aktual. Jika unduhan gagal/terputus, pengguna dapat mencoba ulang langsung (*idempotent*) tanpa meninggalkan artefak sisa di server.

---

## 2. Account Deletion Scope, State Machine & TTL Reconciliation (`S-15` / `DS-02`)

### 2.1 Confirmation & Recent Reauthentication
- **Reautentikasi Wajib:** Sebelum `POST /api/account/delete` diproses, pengguna wajib melakukan verifikasi ulang kata sandi (atau sesi autentikasi baru dalam **≤ 5 menit** terakhir) serta konfirmasi eksplisit spesifik (**"Hapus akun dan data"**). Tanpa reautentikasi valid, endpoint mengembalikan **`403 REAUTH_REQUIRED`**.

### 2.2 State Machine & Post-Logout Visibility
`idle` → `reauthenticating` → `confirming` → `processing` (`deletion_requests.status = 'processing'`) → `completed` (`'completed'`) atau `failed` (`'failed'`, dapat dicoba ulang secara idempotent).
- **Immediate Revocation:** Saat permintaan diterima (`processing`), server segera memblokir permintaan AI/tulis baru, membatalkan request AI *in-flight* (`AI-D05`), dan mencabut/sign-out sesi pengguna.
- **Status Pasca-Logout (`S-15`):** Permintaan penghapusan menerbitkan `deletion_receipt` (ID permintaan + token status acak satu kali yang di-hash di `deletion_requests`, tanpa konten jurnal) sehingga endpoint status publik-terbatas `GET /api/account/deletion-status?id=...&token=...` dapat menampilkan status jujur (`processing`, `completed`, atau `failed`) setelah pengguna keluar.

### 2.3 Deletion Order, Reconciliation & Honest Partial-Failure Reporting
1. Buat/ambil baris `deletion_requests` (`idempotent` per `user_id` aktif / `idempotency_key`).
2. **Hard Purge (Melampaui `DS-02` 30-Day TTL):** Hapus permanen seluruh `ai_reflections`, `entry_continuations`, `entries` (baik aktif maupun ber-`deleted_at`), `user_settings`, dan `profiles`.
3. **Auth Deletion (`DS-01` Inventoried Privileged Path):** Hapus akun dari `auth.users` melalui fungsi/worker berprivilege yang diaudit (tanpa logging konten jurnal).
4. **Backup Reconciliation Log:** Catat `user_id` terhapus + `deleted_at` di tabel `deletion_reconciliation_log` (**tanpa konten jurnal**) agar proses *restore* backup tidak membangkitkan kembali akun/data yang sudah dihapus (`Data T12`).
5. **Partial-Failure Honesty:** Jika salah satu langkah gagal, `deletion_requests.status` tetap `'failed'` (bukan `'completed'`), error code aman dicatat, dan retry bersifat idempotent.

### 2.4 Rekonsiliasi `DS-02` 30-Day Soft-Delete TTL vs Account Deletion
| Aset / Sistem | Soft Delete Jurnal (`DS-02`) | Account Deletion (`DS-05`) |
|---|---|---|
| `entries` & `entry_continuations` | Disembunyikan; *hard purge* setelah **30 hari** | **Hard purge segera** (mencakup baris aktif maupun soft-deleted) |
| `ai_reflections` | Disembunyikan via parent; ikut purge 30 hari | **Hard purge segera** |
| Unduhan Export Sebelumnya | Tidak dapat ditarik dari perangkat pengguna (dijelaskan di UI) | Tidak dapat ditarik dari perangkat pengguna; tidak ada arsip server tersisa |
| Audio Sementara & Provider Eksternal | Tidak disimpan permanen (`M3`); provider eksternal **Blocked** | Tidak disimpan permanen; provider eksternal **Blocked** (`G1`/`G2`) |
| Backups | Tetap di snapshot hingga TTL backup berakhir | Tetap hingga TTL backup berakhir; wajib rekonsiliasi `deletion_reconciliation_log` saat *restore* |

---

## 3. Executable Synthetic Tests (`Data T07`, `T08`, `T10`, `T12`)

| Test ID | Skenario Uji | Kriteria Lulus |
|---|---|---|
| **Data T07** | Export owner-only (`include_ai=false` & `true`), eksklusi `deleted_at`, metadata `is_stale`, isolasi Account B, dan snapshot saat edit bersamaan | JSON `amanharini.export.v1` valid; AI dipisah dan hanya muncul bila diminta; item terhapus tidak muncul; Account B mendapat `401`/`403`; header `no-store`. |
| **Data T08** | Account deletion dengan reauth, tanpa reauth (`403`), invalidasi sesi segera, concurrent/repeated deletion idempotent, hard purge aktif + soft-deleted, dan status pasca-logout | Tanpa reauth ditolak; sesi tidak bisa akses `/app` atau `/api/journal` setelah deletion; status `completed` terbaca via receipt token; baris terhapus hilang permanen. |
| **Data T10** | Retry export & retry deletion setelah simulasi kegagalan parsial, plus audit zero sensitive logging | Retry deletion idempotent sampai `completed`; kegagalan parsial melapor `failed` secara jujur; 0 konten jurnal/export masuk log. |
| **Data T12** | Simulasi *restore* backup + eksekusi rekonsiliasi `deletion_reconciliation_log` | Akun/data yang tercatat di `deletion_reconciliation_log` tetap terhapus dan tidak bangkit setelah restore. |

---

## 4. Privacy-Preserving Operational Telemetry

- **Allowlisted Event Names:** `auth.sign_in`, `journal.entry_saved`, `journal.search_executed`, `voice.transcribe_completed`, `ai.reflection_completed`, `export.downloaded`, `account.deletion_requested`, `account.deletion_completed`, `api.error`.
- **Metadata Allowlist:** `{ event, timestamp_utc, status_code, duration_ms, outcome, error_code, include_ai }` (hanya metadata numerik/kode status).
- **Prohibited Content:** Dilarang keras mencatat isi jurnal, lanjutan, respons AI, transkrip, audio, query pencarian, snippet, email, atau `user_id` mentah pada log publik/analitik.
- **Unsettled Until `Operations` Exists:** Kanal pengiriman alert, rotasi on-call, retensi log metrik operasional, dan target SLO produksi tetap **Unsettled / Blocked sampai pemilik `Operations` ditunjuk (`G3`/`G4`)**.

---

## 5. Kesimpulan Go / No-Go untuk `M5 Data Rights & Operations`

1. **Local / Synthetic M5 (`POST /api/export`, `POST /api/account/delete` + reauth + `deletion_requests`/`deletion_reconciliation_log` + telemetry helper + `Data T07/T08/T10/T12`):** **GO** (self-reviewed baseline siap diimplementasikan secara lokal/sintetis).
2. **Real-Data Export & Account Deletion (`G1`/`G3`):** **NO-GO / BLOCKED** sampai pemilik **Privacy/Legal** & **Operations** independen ditunjuk dan meninjau kebijakan retensi/backup.
3. **Production Operations, Alerting & SLOs (`G3`/`G4`):** **NO-GO / BLOCKED** sampai pemilik **Operations** ditunjuk dan runbook backup/restore/incident disetujui.
