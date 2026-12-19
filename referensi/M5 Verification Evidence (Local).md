# AMANHARINI — Local M5 Verification Evidence (Synthetic / Local Only)

**Date:** 2026-12-19  
**Environment:** Local Development (`127.0.0.1:54321` / `54322`, Chromium via Playwright `1.66.0`)  
**Reviewer:** Project Owner (Solo Maintainer — *Self-Review*)  
**Scope:** Local/Synthetic M5 Data Rights & Operations (`0002_m5_data_rights.sql`, `export_user_snapshot`, `POST /api/export`, `POST /api/account/delete`, `GET/POST /api/account/deletion-status`, `reconcile_deleted_accounts`, `ops.ts` telemetry, `Data T07/T08/T10/T12`)

> **Testing Distinction & Gate Boundary:** Pengujian ini memvalidasi implementasi lokal menggunakan akun & data sintetis serta simulasi restore SQL lokal. Ini **bukan** bukti penghapusan backup produksi, kesiapan *incident response* operasional, atau persetujuan `Privacy/Legal`/`Operations`. **`G1–G4` tetap `Belum Dinilai / Blocked`.**

---

## 1. Database, Catalog & Backup-Restore Reconciliation (`0002_m5_data_rights.sql`)
- **Upgrade (`supabase migration up --local`) & Fresh (`supabase db reset --local`):** Lulus (`0000`, `0001`, `0002` diterapkan bersih).
- **`supabase db advisors --local`:** `No issues found`.
- **Catalog Inspection (`psql`):**
  - `deletion_requests` & `deletion_reconciliation_log`: `0` privileges untuk `PUBLIC`, `anon`, `authenticated`; akses `service_role` terbatas untuk modul *deletion* teraudit (`src/lib/supabase/admin.ts`).
  - `export_user_snapshot(boolean)`: `SECURITY INVOKER`, `EXECUTE` hanya untuk `authenticated` (mengekspor seluruh tabel pengguna dalam satu *snapshot* PostgreSQL).
  - `reconcile_deleted_accounts()`: `SECURITY DEFINER`, `0` privileges untuk `PUBLIC`, `anon`, `authenticated`.
- **`Data T12` Backup-Restore Reconciliation SQL Test (`ROLLBACK`ed):**
  - Terbukti bahwa `deletion_reconciliation_log` dan `deletion_requests` **tetap bertahan** setelah `DELETE FROM auth.users`.
  - Simulasi *restore* backup (menyisipkan ulang `auth.users`, `profiles`, `entries`, `entry_continuations`, `ai_reflections` milik Account A) diikuti `SELECT public.reconcile_deleted_accounts()` membersihkan seluruh baris Account A yang dibangkitkan tanpa menyentuh data Account B yang aktif.

---

## 2. Executed Validation Results
- **`pnpm lint`:** ✅ Passed (`0` errors).
- **`pnpm build`:** ✅ Passed (`Next.js 16.5.3`, routes `/api/export`, `/api/account/delete`, `/api/account/deletion-status`).
- **`pnpm test:e2e`:** ✅ **28/28 passed**:
  - `tests/journal.spec.ts`: 12/12
  - `tests/synthetic-features.spec.ts`: 4/4
  - `tests/m1-auth.spec.ts`: 2/2
  - `tests/m2-journal.spec.ts`: 2/2
  - `tests/m3-voice.spec.ts`: 3/3
  - `tests/m4-ai.spec.ts`: 2/2
  - `tests/m5-data-rights.spec.ts`: 3/3 (telemetri allowlist & penolakan field sensitif; `Data T07` export dengan/tanpa AI, header `no-store`/`nosniff`, eksklusi item terhapus & Account B; `Data T08 & T10` reauth `403`, simulasi *partial failure* `500`, pencabutan sesi segera `401`, *non-enumerable receipt* `404` pada token salah, *idempotent retry* `200`, dan penolakan login pasca-hapus akun).
