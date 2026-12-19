# AMANHARINI — `Data T06` Synthetic Search Acceptance Dataset (`DS-06` / `SR-01`)

**Version:** 1.0  
**Date:** 2026-12-19  
**Status:** Ready for M2 Search Verification (Synthetic Fixtures Only)  
**Acuan:** `DS-06` (`M0 Alignment & Decision Records (Draft).md §3B`), `Database Schema & Security Implementation Specification v.1.3.md` (§5), `Semantic Review & P0 Decision Backlog v.1.0.md` (`SR-01`).

> **Aturan Privasi:** Seluruh data di bawah adalah teks fiktif sintetis. Pengujian `Data T06` juga wajib memverifikasi bahwa **query pencarian dan snippet hasil tidak pernah dicatat di log aplikasi**.

---

## 1. Synthetic Corpus Fixtures (Account A & Account B)

| Record ID | Owner | Type / Parent | `created_at` (UTC) | `deleted_at` | `content` (Sintetis) |
|---|---|---|---|---|---|
| `E1` | Account A | Entry | `2026-12-19T01:00:00Z` | `NULL` | `"Pagi ini minum KOPI HITAM hangat di teras, rasanya tenang."` |
| `C1-1` | Account A | Continuation of `E1` | `2026-12-19T02:00:00Z` | `NULL` | `"Sore hari lanjut jalan kaki sebentar; kopi hitam tadi masih terasa pas."` |
| `C1-2` | Account A | Continuation of `E1` | `2026-12-19T03:00:00Z` | `2026-12-19T04:00:00Z` | `"Lanjutan terhapus: kopi tubruk tidak boleh muncul di pencarian."` |
| `E2` | Account A | Entry | `2026-12-19T01:00:00Z` *(tie timestamp with E1)* | `NULL` | `"Menulis catatan dalam bahasa Indonesia—tanpa tergesa,☕ café bersama teman lama."` |
| `E3` | Account A | Entry | `2026-12-18T10:00:00Z` | `2026-12-18T12:00:00Z` | `"Catatan induk terhapus: syukur sore ini."` |
| `C3-1` | Account A | Continuation of `E3` | `2026-12-18T11:00:00Z` | `NULL` *(parent deleted)* | `"Lanjutan aktif di bawah induk terhapus: syukur malam ini."` |
| `E4` | Account A | Entry | `2026-12-17T08:00:00Z` | `NULL` | `"Berlatih    bernapas   pelan, lalu tersenyum."` |
| `E5` | Account B | Entry | `2026-12-19T05:00:00Z` | `NULL` | `"Rahasia Account B: kopi hitam di malam hari."` |

*(Catatan: `ai_reflections` milik Account A yang berisi kata `"kopi hitam"` juga tidak boleh pernah muncul pada hasil search P0.)*

---

## 2. `Data T06` Acceptance Test Cases

| Case ID | Actor | Raw Query | Expected Behavior & Assertions |
|---|---|---|---|
| **T06-01 (Case Differences)** | Account A | `"kopi hitam"` | Cocok dengan `E1` (`KOPI HITAM`) dan `C1-1` (`kopi hitam`). Tidak cocok dengan `E5` (milik Account B). |
| **T06-02 (Literal Multiword Phrase)** | Account A | `"kopi hangat"` | **0 hasil** (`E1` berisi `"KOPI HITAM hangat"`, bukan frasa literal `"kopi hangat"`). Membuktikan frasa literal tidak dipecah menjadi OR bebas. |
| **T06-03 (Punctuation & Whitespace)** | Account A | `"  bernapas   pelan  "` | Cocok dengan `E4` (`"Berlatih    bernapas   pelan, lalu tersenyum."`) setelah normalisasi whitespace query/teks. |
| **T06-04 (Indonesian & Unicode)** | Account A | `"café"` dan `"bahasa Indonesia"` | Cocok dengan `E2`; cuplikan (`snippet`) tidak memutus karakter multi-byte (`☕`, `—`, `é`). |
| **T06-05 (Entry vs Continuation & Parent Grouping)** | Account A | `"kopi hitam"` | Menampilkan `E1` sebagai parent dengan label kecocokan **Catatan awal** (`E1`) dan **Lanjutan** (`C1-1`) terkelompok pada `E1` (bukan sebagai entri yatim tanpa konteks induk). |
| **T06-06 (Deleted Continuation Exclusion)** | Account A | `"kopi tubruk"` | **0 hasil** (`C1-2` memiliki `deleted_at IS NOT NULL`). |
| **T06-07 (Deleted Parent Exclusion)** | Account A | `"syukur"` | **0 hasil** (`E3` ber-`deleted_at`, sehingga `E3` dan `C3-1` wajib dikecualikan meski `C3-1.deleted_at` bernilai `NULL`). |
| **T06-08 (Cross-Account Isolation)** | Account A | `"Rahasia Account B"` | **0 hasil** (isolasi RLS + owner filter). |
| **T06-09 (Empty / Whitespace-Only)** | Account A | `""` / `"   \n\t  "` | Tidak menjalankan pencarian daftar hasil; mengembalikan state daftar normal (atau hasil kosong terdefinisi tanpa error DB). |
| **T06-10 (Deterministic Ordering & Pagination)** | Account A | `" "` (atau query cocok `E1` & `E2` ber-timestamp sama) | Urutan stabil memakai tie-breaker `(created_at DESC, id DESC)` sehingga halaman `page=1` & `page=2` tidak pernah duplikat atau melewatkan baris. |
| **T06-11 (No Sensitive Logging)** | Account A | `"kopi hitam"` | Inspeksi log server/aplikasi memastikan string `"kopi hitam"` dan cuplikan teks jurnal **tidak muncul** di log. |
