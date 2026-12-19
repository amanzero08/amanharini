# AMANHARINI — M1 Implementation Specification (Foundation & Isolation)

**Version:** 1.1  
**Date:** 2026-12-19  
**Status:** Implementation-Ready Baseline for Local/Synthetic M1 (Self-Reviewed); Independent `G1` Security Review Required Before Real Data  
**Acuan:** `DS-01` & `DS-02` (`M0 Alignment & Decision Records (Draft).md`), `Database Schema & Security Implementation Specification v.1.3.md`, `Technical Architecture & Engineering Blueprint v1.3.md` (`SR-07`, `SR-09` aligned).

---

## 1. Tables, Columns, Constraints, Foreign Keys & Indexes

Seluruh tabel berada pada schema `public` (dengan `auto_expose_new_tables` tidak aktif pada `supabase/config.toml`). Seluruh timestamp menggunakan `timestamptz` UTC waktu server.

### 1.1 `public.profiles`
- `user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `display_name text` (nullable; panjang wajar divalidasi di aplikasi)
- `timezone text` (nullable; IANA timezone, fallback `'Asia/Jakarta'` / UTC di UI)
- `locale text` (nullable; default aplikasi `'id-ID'`)
- `created_at timestamptz NOT NULL DEFAULT now()`
- `updated_at timestamptz NOT NULL DEFAULT now()`

### 1.2 `public.user_settings`
- `user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `ai_enabled boolean NOT NULL DEFAULT false` (default konservatif; bukan bukti *legal consent*)
- `updated_at timestamptz NOT NULL DEFAULT now()`

### 1.3 `public.entries`
- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE`
- `content text NOT NULL CHECK (length(trim(content)) > 0)`
- `source_type text NOT NULL DEFAULT 'text' CHECK (source_type IN ('text', 'voice_transcript'))`
- `version integer NOT NULL DEFAULT 1 CHECK (version >= 1)`
- `created_at timestamptz NOT NULL DEFAULT now()`
- `updated_at timestamptz NOT NULL DEFAULT now()`
- `deleted_at timestamptz` (nullable; `NULL` = aktif)
- **Unique Constraint:** `UNIQUE (id, user_id)` — diperlukan untuk *composite ownership FK* dari `entry_continuations`.
- **Index (Partial):** `CREATE INDEX entries_user_created_idx ON public.entries (user_id, created_at DESC, id DESC) WHERE deleted_at IS NULL;`

### 1.4 `public.entry_continuations`
- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `entry_id uuid NOT NULL`
- `user_id uuid NOT NULL DEFAULT auth.uid()`
- `content text NOT NULL CHECK (length(trim(content)) > 0)`
- `version integer NOT NULL DEFAULT 1 CHECK (version >= 1)`
- `created_at timestamptz NOT NULL DEFAULT now()`
- `updated_at timestamptz NOT NULL DEFAULT now()`
- `deleted_at timestamptz` (nullable; `NULL` = aktif)
- **Composite Foreign Key:** `FOREIGN KEY (entry_id, user_id) REFERENCES public.entries (id, user_id)`
- **Index (Partial):** `CREATE INDEX entry_continuations_entry_user_created_idx ON public.entry_continuations (entry_id, user_id, created_at ASC, id ASC) WHERE deleted_at IS NULL;`

---

## 2. Client-Writable vs System-Managed Fields (Column Grants + Triggers)

Untuk mencegah client memanipulasi kolom sistem (`id`, `user_id` pada update, `created_at`, `updated_at`, `version`, `deleted_at` saat insert, atau backdate `deleted_at`), diterapkan **dua lapisan pertahanan** (*column-level grants* + *trigger enforcement*):

### 2.1 Column-Level Grants (`TO authenticated`)
Seluruh akses `PUBLIC` dan `anon` di-`REVOKE ALL`. Role `authenticated` hanya diberi hak pada kolom berikut:

| Table | `SELECT` | `INSERT` (Client-Writable) | `UPDATE` (Client-Writable) |
|---|---|---|---|
| `public.profiles` | Semua kolom | `user_id, display_name, timezone, locale` | `display_name, timezone, locale` |
| `public.user_settings` | Semua kolom | `user_id, ai_enabled` | `ai_enabled` |
| `public.entries` | Semua kolom | `id, user_id, content, source_type` | `content, deleted_at` |
| `public.entry_continuations` | Semua kolom | `id, entry_id, user_id, content` | `content, deleted_at` |

### 2.2 Server Trigger Enforcement (`SECURITY INVOKER`, `SET search_path = ''`)
1. **`BEFORE INSERT` Trigger (semua tabel):**
   - Memaksa `NEW.created_at = now()` (jika ada), `NEW.updated_at = now()`.
   - Pada `entries` & `entry_continuations`: memaksa `NEW.version = 1` dan `NEW.deleted_at = NULL`.
   - Memastikan `NEW.user_id` berasal dari `auth.uid()` (ditolak oleh RLS `WITH CHECK` jika tidak cocok).
2. **`BEFORE UPDATE` Trigger (semua tabel):**
   - Mengunci kolom identitas & waktu: `NEW.user_id = OLD.user_id`, `NEW.created_at = OLD.created_at` (jika ada), `NEW.updated_at = now()`.
   - Pada `entries` & `entry_continuations`:
     - Mengunci `NEW.id = OLD.id` dan `NEW.entry_id = OLD.entry_id` (pada `entry_continuations`).
     - **Atomic `version` increment:** Trigger selalu menetapkan **`NEW.version = OLD.version + 1`** (client **tidak** diberi `GRANT UPDATE` pada `version` dan tidak melakukan *read-modify-write*).
     - **Server-controlled `deleted_at`:** Jika `NEW.deleted_at IS NOT NULL`, trigger memaksa `NEW.deleted_at = COALESCE(OLD.deleted_at, now())` sehingga client tidak dapat memalsukan timestamp masa lalu/depan atau menghapus nilai `deleted_at` (`RESTORE` tidak diizinkan oleh client di P0).

---

## 3. Atomic `version` Concurrency, Soft-Delete Races & Zero-Row Response Policy

### 3.1 Edit & Soft-Delete Concurrency
- **Edit dan Soft Delete keduanya wajib menyertakan `expectedVersion` pada klausa `WHERE`:**
  - Edit: `UPDATE ... SET content = $1 WHERE id = $id AND version = $expectedVersion AND deleted_at IS NULL RETURNING *`
  - Soft Delete: `UPDATE ... SET deleted_at = now() WHERE id = $id AND version = $expectedVersion AND deleted_at IS NULL RETURNING *`
- **Edit / Delete Race:**
  - Jika **Edit** (`v1 → v2`) lebih dulu berhasil, **Soft Delete** berikutnya dengan `expectedVersion = 1` mengenai `0` baris → mengembalikan **`409 Conflict`** agar pengguna mengetahui catatan baru saja diubah sebelum dihapus.
  - Jika **Soft Delete** (`v1 → v2`, `deleted_at = now()`) lebih dulu berhasil, **Edit** berikutnya dengan `expectedVersion = 1` mengenai `0` baris → mengembalikan **`409 Conflict`** sambil **mempertahankan draf aktif di UI**.

### 3.2 Ambiguous Zero-Row Update Policy (No Cross-Account Disclosure)
Ketika `UPDATE` mengembalikan `0` baris, penyebabnya bisa berupa: (a) `version` usang, (b) baris sudah di-*soft-delete*, (c) ID tidak ada, atau (d) ID milik pengguna lain (terblokir RLS). Server **wajib** menjalankan `SELECT id, version, deleted_at` *user-scoped* (tunduk pada RLS) untuk menentukan respons tanpa membocorkan keberadaan data milik pengguna lain:

| Hasil `SELECT` Lanjutan (User-Scoped RLS) | Konteks Operasi | HTTP / Action Response | Perilaku UI |
|---|---|---|---|
| Baris ada & `deleted_at IS NULL` (`version` berbeda) | Edit atau Soft Delete | **`409 Conflict`** (`VERSION_CONFLICT`) | Pertahankan draf aktif; tawarkan muat ulang versi terbaru. |
| Baris ada & `deleted_at IS NOT NULL` | **Edit** | **`409 Conflict`** (`ALREADY_DELETED`) | Pertahankan draf aktif agar dapat disalin; beri tahu catatan sudah dihapus. |
| Baris ada & `deleted_at IS NOT NULL` | **Soft Delete (Repeated)** | **`200 OK`** (`alreadyDeleted: true`, **idempotent**) | Anggap berhasil tanpa menimpa `deleted_at` awal. |
| **`0` baris** (tidak ada ATAU milik pengguna lain) | Edit atau Soft Delete | **`404 Not Found`** (`NOT_FOUND`, pesan seragam) | Tampilkan pesan generik; **jangan pernah** membedakan "tidak ada" vs "milik orang lain". |

---

## 4. Composite Ownership FK & RLS Policy Matrix

- `entries` memiliki `UNIQUE (id, user_id)` dan `entry_continuations` memiliki `FOREIGN KEY (entry_id, user_id) REFERENCES public.entries (id, user_id)`.
- RLS aktif pada seluruh 4 tabel dengan policy `TO authenticated`:
  - `USING ((SELECT auth.uid()) = user_id)`
  - `WITH CHECK ((SELECT auth.uid()) = user_id)`
- Tidak ada `DELETE` grant untuk `authenticated`, tidak ada `auth.role()` (deprecated), dan tidak ada fungsi `SECURITY DEFINER` pada schema `public` di M1.

---

## 5. Local M1 Authentication, Session, CSRF & Error Baseline

1. **Auth Method (Local M1):** **Supabase Auth Email + Password** (dengan Mailpit lokal di `127.0.0.1:54324` sesuai `supabase/config.toml`).
2. **Email Confirmation & Lazy Profile Initialization:**
   - Jika `signUp()` langsung menghasilkan sesi terverifikasi (`session !== null`), server menginisialisasi `profiles` & `user_settings` (`ai_enabled = false`) secara idempotent (`ON CONFLICT (user_id) DO NOTHING`).
   - Jika `signUp()` mengembalikan `session === null` (konfirmasi email aktif), server **tidak** melakukan penulisan DB tanpa sesi, menampilkan status tunggu konfirmasi, dan menjalankan inisialisasi *idempotent* saat `getUser()` pertama kali berhasil pasca-login.
3. **Cookie & Session Refresh:** Menggunakan `@supabase/ssr` `createServerClient` pada Next.js `proxy.ts` untuk menyegarkan cookie sesi secara aman, serta selalu memverifikasi identitas dengan `supabase.auth.getUser()` di server sebelum operasi data.
4. **CSRF Protection:**
   - **Server Actions:** Mengandalkan pemeriksaan header `Origin` vs `Host` bawaan Next.js.
   - **Route Handlers (jika ada endpoint mutasi):** Wajib memvalidasi kecocokan `Origin`/`Referer` terhadap host aplikasi, memakai cookie `SameSite=Lax`, dan menolak request tanpa header origin yang sah.
5. **Redirect vs API `401`:**
   - **Navigasi Halaman (RSC `GET`):** Pengguna tanpa sesi terverifikasi di-redirect ke `/login`.
   - **API Route Handlers & Server Actions:** **Fail-closed dengan `401 Unauthorized`** (JSON error) untuk sesi hilang, kedaluwarsa, atau *revoked* — tidak pernah jatuh ke `anon`/`service_role` dan tidak me-redirect request API dengan `302`.

---

## 6. Secret Boundaries & Environment Variable Names (Tanpa Nilai)

Berkas `.env*` di-ignore oleh `.gitignore`. Hanya `.env.example` (tanpa nilai) yang boleh di-commit.

| Nama Environment Variable | Lokasi / Sifat | Tujuan | Status di M1 |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server (Publik) | URL endpoint Supabase Auth & Data API | Wajib |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau `NEXT_PUBLIC_SUPABASE_ANON_KEY`) | Client & Server (Publik) | Publishable key Supabase | Wajib |
| `DATABASE_URL` | **Server/CLI-only** (Rahasia; dilarang prefix `NEXT_PUBLIC_`) | Koneksi Drizzle Kit CLI untuk generate/apply migrasi lokal | Hanya CLI migrasi |
| `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEY` | **Server-only** (Rahasia) | Dikecualikan sepenuhnya dari runtime M1 (`DS-01`) | Tidak dipakai di M1 |

---

## 7. Migration Ownership & Verification Procedure (`Data T12`)

1. **Authoritative Migration Tool & Directory:**
   - **Drizzle Kit** (`drizzle-kit generate`) adalah satu-satunya generator SQL migrasi yang sah, dengan output diarahkan ke **`supabase/migrations/`** (melalui `drizzle.config.ts`) sehingga Drizzle Kit dan Supabase CLI (`supabase db reset`, `supabase migration list --local`) melacak urutan file yang sama melalui tabel `supabase_migrations.schema_migrations`.
   - Kebijakan RLS, `REVOKE`/`GRANT`, dan trigger dicatat dalam file migrasi yang sama/berurutan di `supabase/migrations/` (bukan perubahan manual ad-hoc di Studio).
2. **Target Local Toolchain:** Supabase CLI `v2.106.0`, PostgreSQL `17` (`supabase/config.toml`), `auto_expose_new_tables` unset.
3. **Fresh & Upgrade Test Procedure (`Data T12`):**
   - **Fresh:** Jalankan `supabase db reset` dari nol; verifikasi seluruh migrasi berjalan bersih.
   - **Upgrade:** Terapkan baseline `0000_m1_initial` dengan data sintetis terlebih dahulu, lalu terapkan migrasi berikutnya; pastikan baris lama utuh (`version >= 1`).
4. **Post-Migration Inspection:**
   - Jalankan `supabase db advisors`.
   - Inspeksi katalog Postgres: `information_schema.table_privileges`, `information_schema.column_privileges` (verifikasi tidak ada `GRANT` ke `anon`/`PUBLIC` dan kolom sistem tidak terbuka untuk `UPDATE`), `pg_policies`, `pg_trigger`, dan `pg_proc.prosecdef` (pastikan `false` / `SECURITY INVOKER`).

---

## 8. Isolation & Negative Test Scenarios (`Data T01–T03`)

| ID Skenario | Kondisi / Aksi Uji | Perilaku yang Diharapkan |
|---|---|---|
| **T01 (Owner CRUD)** | Account A membuat, membaca, mengedit (`expectedVersion = 1`), dan *soft-delete* (`expectedVersion = 2`) `entry` serta `entry_continuation`. | Sukses; `version` naik atomik di trigger (`1 → 2 → 3`); `created_at` tetap; `deleted_at` terisi waktu server; item tidak muncul di query aktif. |
| **T02a (Cross-Account Read/Write)** | Account B mencoba `SELECT`, `UPDATE`, atau *soft-delete* milik Account A. | `SELECT` = `0` baris; `UPDATE`/`DELETE` mengembalikan `404 Not Found` seragam (tanpa membocorkan keberadaan record Account A). |
| **T02b (Anonymous / Expired)** | Request tanpa sesi (`anon` / expired JWT) mengakses tabel atau endpoint mutasi. | Ditolak `401 Unauthorized` di server dan `403` `permission denied` di Postgres. |
| **T03a (Spoofed Ownership / System Fields)** | Account B mengirim `INSERT` dengan `user_id = Account A`, atau mencoba mengirim `version = 99` / `created_at` palsu / `deleted_at` palsu. | `user_id` palsu ditolak RLS (`403` / `42501`); kolom sistem ditolak *column-level grant* atau ditimpa oleh trigger server. |
| **T03b (Cross-Account Parent ID)** | Account B mengirim `INSERT` ke `entry_continuations` dengan `entry_id = Account A` dan `user_id = Account B`. | Ditolak oleh *composite FK* `(entry_id, user_id)` (`409` / `23503 foreign_key_violation`). |
