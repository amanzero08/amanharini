# AMANHARINI — Local M1 Verification Evidence

**Date:** 2026-12-19  
**Environment:** Local Development (`127.0.0.1:54321` / `54322`, Synthetic Accounts Only)  
**Reviewer:** Project Owner (Solo Maintainer — *Self-Review*)  
**Scope:** Local/Synthetic M1 Foundation & Hardening (`G1–G4` remain **Belum Dinilai / Blocked** for real data, AI, STT, or deployment)

---

## 1. Verified Tool, Dependency & Migration Versions

- **Supabase CLI:** `2.106.0`
- **PostgreSQL:** `17` (`supabase/config.toml` `major_version = 17`, `auto_expose_new_tables` unset)
- **Migration Applied:** `supabase/migrations/0000_m1_initial_schema.sql` (`supabase migration list --local`: `0000 | 0000`)
- **Framework & SDKs:** `next@16.5.3`, `react@19.3.1`, `@supabase/supabase-js@2.120.1`, `@supabase/ssr@0.12.7`, `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `@playwright/test@1.66.0`

---

## 2. Database Catalog & Advisor Inspection

- **`supabase db reset --local`:** Exit `0` (cleanly applied `0000_m1_initial_schema.sql`).
- **`supabase db advisors --local`:** `No issues found`.
- **`information_schema.table_privileges` (`anon`, `PUBLIC`, `authenticated`):**
  - `anon` & `PUBLIC`: `0` privileges on `public.*`.
  - `authenticated`: `SELECT` only at table level (`entries`, `entry_continuations`, `profiles`, `user_settings`).
- **`information_schema.column_privileges` (`authenticated`, `INSERT`/`UPDATE`):**
  - `profiles`: `INSERT (user_id, display_name, timezone, locale)`, `UPDATE (display_name, timezone, locale)`
  - `user_settings`: `INSERT (user_id, ai_enabled)`, `UPDATE (ai_enabled)`
  - `entries`: `INSERT (id, user_id, content, source_type)`, `UPDATE (content, deleted_at)`
  - `entry_continuations`: `INSERT (id, entry_id, user_id, content)`, `UPDATE (content, deleted_at)`
  - System columns (`created_at`, `updated_at`, `version`) are **not** writable by `authenticated`.
- **`pg_policies`:** `entries_owner_policy`, `entry_continuations_owner_policy`, `profiles_owner_policy`, `user_settings_owner_policy` (`roles = {authenticated}`, `cmd = ALL`).
- **`pg_proc.prosecdef`:** `enforce_journal_fields = false`, `enforce_profile_fields = false` (`SECURITY INVOKER`, `SET search_path = ''`).

---

## 3. SQL Isolation & Trigger Verification (`ROLLBACK`ed Synthetic Transactions)

Executed via `psql` against `supabase_db_amanharini_newconcept` with `ON_ERROR_STOP=1`:
1. **`Data T01` (Owner CRUD & Atomic Version):** Account A `INSERT`/`UPDATE` incremented `version` atomically (`1 → 2`) via trigger without client `version` grant.
2. **`Data T02a/T02b` (Cross-Account & `anon`):** Account B read `0` rows and updated `0` rows; `anon` `SELECT` failed with `insufficient_privilege`.
3. **`Data T03a/T03b` (Spoofing & Composite FK):** Account B `INSERT` with `user_id = Account A` failed (`insufficient_privilege`); `INSERT` into `entry_continuations` with Account A's `entry_id` failed (`foreign_key_violation`); `INSERT` supplying `version = 99` failed (`insufficient_privilege`).
4. **Trigger `INSERT` & `deleted_at` Immutability:**
   - Forged `user_id` on `profiles` and `user_settings` rejected (`insufficient_privilege`).
   - Direct `INSERT` into `profiles.created_at` and `entries.deleted_at` rejected (`insufficient_privilege`).
   - Backdated `UPDATE entries SET deleted_at = '1999-01-01'` overridden to server `now()`; subsequent `UPDATE` did not overwrite original `deleted_at`.

---

## 4. Application, Auth, Race & E2E Validation

- **`pnpm lint`:** Passed (`0` errors).
- **`pnpm build`:** Passed (`Next.js 16.5.3`, `cacheComponents: true`).
- **`pnpm test:e2e`:** **18/18 passed** (`tests/journal.spec.ts`: 12, `tests/synthetic-features.spec.ts`: 4, `tests/m1-auth.spec.ts`: 2), verifying:
  - Unauthenticated & malformed-cookie `/app` redirect to `/login`; API `/api/journal` fail-closed `401`; cross-origin CSRF `403`; unsupported `PUT` `405`.
  - Malformed JSON (`400`), whitespace-only (`400`), >50,000 chars (`400`), invalid UUID (`400`), and forged system fields overridden on `POST`.
  - Stale edit (`409 VERSION_CONFLICT`), UI edit-vs-delete race (`409 ALREADY_DELETED` preserving active UI draft), idempotent repeated delete (`200 alreadyDeleted: true`), uniform `404` for cross-account vs nonexistent UUID, and sign-out session invalidation.
