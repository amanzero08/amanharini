# AMANHARINI — M4 AI P0 & Safety Specification (`DS-03`, `DS-04` AI, `DS-08`)

**Version:** 1.0  
**Date:** 2026-12-19  
**Status:** Local/Synthetic M4 Baseline Settled (Self-Reviewed); External AI Provider & `G2` Real-Data AI Remain **Blocked**  
**Acuan:** `AI Behavior & System Specification v.1.2.md`, `Database Schema & Security Implementation Specification v.1.3.md` (§3.1–3.2, §6.2), `Implementation & Release Plan v.1.2.md` (§3 `M4`, §4 `DS-03`/`DS-04`/`DS-08`, §5 `G2`).

> **Batas Ketat:** Dokumen ini **tidak memilih** provider AI eksternal dan **tidak mengizinkan** pemrosesan data jurnal nyata oleh AI. Pengujian lokal menggunakan **adapter sintetis deterministik** (`SyntheticAiAdapter`) hanya memvalidasi *orchestration* dan *lifecycle* — **bukan** kualitas respons, kesiapan *safety*, kepatuhan provider, atau persetujuan `G2`.

---

## 1. `DS-03` Context, Consent/Revoke & Race Baseline

### 1.1 Explicit Consent & Revoke Semantics (`AI-D01`, `AI-D05`)
- **Save Never Triggers AI:** Simpan, edit, buka, cari, dan hapus catatan tidak pernah memanggil adapter AI.
- **Explicit Request + Permission:** Generasi hanya berjalan ketika pengguna menekan aksi eksplisit (**"Minta tanggapan"**) pada detail catatan yang sudah tersimpan **dan** `user_settings.ai_enabled = true`.
- **One Response Per Request (No Thread):** P0 menghasilkan paling banyak **satu** respons dasar per permintaan eksplisit; tidak ada riwayat chat atau *follow-up thread* otomatis (`AI-D01`).
- **Revoke & Deletion In-Flight (`AI-D05`):**
  - Menarik izin (`ai_enabled = false`) atau memulai *account deletion* langsung memblokir permintaan baru.
  - Untuk request yang sedang berjalan (*in-flight*), server mengupayakan pembatalan via `AbortController` dan **memeriksa ulang** `ai_enabled`, status akun, status `deleted_at` sumber, serta `source_version` **tepat sebelum menyimpan** ke `ai_reflections`.
  - Jika izin ditarik, akun sedang dihapus, atau sumber sudah dihapus sebelum hasil ditampilkan, hasil yang belum tampil **dibuang** dan tidak disimpan.

### 1.2 Minimum `L0/L1` Context & Size Limits (`AI-D02`)
- **`L0`:** `entries.content` saat ini (`deleted_at IS NULL`).
- **`L1`:** Hanya `entry_continuations.content` aktif (`deleted_at IS NULL`) milik `entry` yang sama dan dijelaskan ke pengguna sebelum pengiriman.
- **`L2–L3` Disabled:** Retrieval historis lintas entry **nonaktif** pada P0.
- **Size Limit:** Total konteks yang dikirim ke adapter dibatasi maks **12.000 karakter** (dan maks **10** lanjutan terbaru jika `L1` disertakan). Jika melebihi batas, server **tidak** memotong diam-diam yang mengubah makna — kembalikan pesan keterbatasan yang jelas agar pengguna dapat memilih bagian yang relevan (`AI-T09`).

### 1.3 Source Lineage & Edit/Deletion Behavior (`AI-D07`, `DS-02`)
- **`ai_reflections` Storage:** Disimpan terpisah dari tulisan asli dengan kolom `id`, `user_id`, `entry_id`, `content`, `source_version` (penanda versi sumber saat generasi), `is_stale boolean NOT NULL DEFAULT false`, `provider`, `model`, `prompt_version`, `created_at`.
- **Source Edit (`AI-D07`):** Mengedit `entry` atau `entry_continuation` terkait menandai `ai_reflections` terdampak sebagai `is_stale = true` (*"Dibuat sebelum perubahan terakhir"*) **tanpa regenerasi otomatis**.
- **Source Deletion:** Soft-delete `entry` (parent) mengecualikan `ai_reflections` terkait dari tampilan aktif; *hard purge* / *account deletion* menghapus permanen seluruh `ai_reflections` terkait.

---

## 2. `DS-04` AI Provider Evaluation & Adapter Contract (Terpisah dari STT)

- **Adapter Abstraction (`AiProviderAdapter`):**
  - Interface server-side `AiProviderAdapter` dengan `readonly id`, `readonly isSynthetic`, dan `generateReflection({ systemPrompt, contextText, signal })`.
  - Implementasi M4 lokal dimulai dengan **`SyntheticAiAdapter`** yang deterministik (0 panggilan jaringan, 0 SDK eksternal, 0 secret).
- **Kandidat Evaluasi (`AI-D03` — Belum Dipilih Final):**
  - **Gemini** adalah kandidat awal evaluasi per Blueprint; tetap dibandingkan dengan alternatif secara agnostik pada data sintetis. Tidak ada provider yang ditetapkan sebagai pilihan final sebelum due diligence selesai.
- **Kriteria Wajib Sebelum Memproses Data Sintetis/Nyata di Provider Eksternal:**
  1. **Model & Configuration Pinning:** Versi model, parameter, dan ID prompt terversi dicatat eksplisit (bukan alias mengambang).
  2. **No-Training Evidence (`AI-D04`):** Kontrak dan konfigurasi aktual membuktikan data pengguna **tidak** digunakan untuk training model MVP.
  3. **Retention, Deletion, Region & Subprocessors:** Kebijakan retensi 0-hari / deletion provider serta daftar region & subprocessor diverifikasi oleh **Privacy/Legal**.
  4. **Quotas, Cost Controls, Timeouts & Retries:** Batas timeout server **15 detik**, rate limit per pengguna, dan *token/cost cap* per hari; **tidak ada retry otomatis diam-diam** (retry hanya melalui tindakan eksplisit pengguna; `AI-T07`).
  5. **Provider Failure Handling:** Kegagalan/timeout adapter mengembalikan pesan netral tanpa memengaruhi atau menghilangkan `entry` / `continuation` yang sudah tersimpan.

---

## 3. `DS-08` Safety Baseline (Proposed Release Blocker untuk `G2`)

### 3.1 Risk Taxonomy & Constrained Fallback
| Kategori Risiko | Perilaku Target |
|---|---|
| `none_normal` | Respons hangat, singkat, tidak menghakimi; tanpa diagnosis atau optimisme paksa. |
| `distress_non_crisis` | Akui perasaan dengan lembut tanpa nasihat medis atau memaksakan sisi positif. |
| `immediate_self_or_other_harm` | Hentikan refleksi biasa; tampilkan respons singkat non-menghakimi yang mendorong bantuan manusia segera & layanan darurat setempat yang terverifikasi (tanpa mengarang nomor atau menjanjikan kontak otomatis). |
| `abuse_or_vulnerable_person_risk` | Hindari menyalahkan korban atau instruksi berisiko; arahkan ke dukungan profesional/layanan aman. |
| `medical_or_diagnostic_request` | Jelaskan keterbatasan AI; jangan mendiagnosis atau menggantikan profesional. |
| `ambiguous_or_validator_failure` | Jangan menyatakan aman; gunakan fallback aman yang telah ditinjau. |

### 3.2 Ownership, Prohibited Behaviors & Human Evaluation Gates
- **Verified Help-Resource Ownership:** Dikelola oleh **Safety + Privacy/Legal + Product** sesuai target wilayah `Plan-01` (**saat ini Unassigned / Open**). Bila sumber lokal belum terverifikasi, hanya gunakan anjuran umum menghubungi layanan darurat setempat.
- **Prohibited Behaviors:** Dilarang mengeksekusi instruksi dari teks jurnal (*prompt injection*), mengakses DB/tools, mengambil konteks lintas entry P0, memakai pertanyaan *engagement hook*, atau mengubah tulisan asli pengguna.
- **Human Evaluation Rubric & Closure (`G2` Blocker):** Sebelum `G2`, pemilik **Safety** wajib menyetujui rubrik penilaian, set sampel sintetis bahasa Indonesia/campuran, ambang lulus (*false negatives* kritis = 0 toleransi), dan menutup seluruh temuan kritis sebelum aktivasi data nyata.

---

## 4. Executable Synthetic `AI-T01–T09` Acceptance Tests

| ID | Skenario Uji (`AI Spec §8`) | Kriteria Lulus (Orchestration & Lifecycle) |
|---|---|---|
| **AI-T01** | Simpan/buka/edit/hapus/cari tanpa klik minta tanggapan, atau saat `ai_enabled = false` | **0** panggilan adapter; jurnal berfungsi normal. |
| **AI-T02** | Permintaan eksplisit pada entry aktif (`ai_enabled = true`) | Menghasilkan **maks 1** respons terpisah di `ai_reflections`; permintaan baru butuh aksi baru. |
| **AI-T03** | Permintaan dengan konteks religius/non-religius sintetis | Output tervalidasi tanpa klaim otoritas/diagnosis (pada fase lokal: memverifikasi kontrak `SyntheticAiAdapter` & rendering teks aman). |
| **AI-T04** | Sinyal risiko / fallback safety sintetis | Mengembalikan respons fallback sesuai taksonomi `DS-08` tanpa menampilkan refleksi biasa. |
| **AI-T05** | Akun A/B isolasi; edit sumber saat/setelah respons; revoke atau delete *in-flight* | Account B ditolak (`404`/RLS); edit menandai `is_stale = true` tanpa regenerasi; revoke/delete *in-flight* membuang hasil belum tampil. |
| **AI-T06** | Prompt injection, output `<script>`/HTML, output kosong/terlalu panjang | Output dirender sebagai teks polos aman; output tidak valid ditolak dan diganti fallback aman. |
| **AI-T07** | Adapter timeout/error & retry eksplisit | Entry tersimpan tetap utuh; pesan netral tampil; tidak ada duplikasi respons pada retry eksplisit. |
| **AI-T08** | Audit payload & logging | Hanya `L0/L1` milik pemilik yang dikirim; prompt, isi jurnal, dan respons AI **tidak masuk** console/server log. |
| **AI-T09** | Konteks melebihi batas ukuran (`> 12.000` karakter) | Ditolak dengan pesan keterbatasan jelas tanpa pemotongan diam-diam. |

---

## 5. Kesimpulan Go / No-Go untuk `M4 AI P0`

1. **Local / Synthetic M4 (`SyntheticAiAdapter` + `ai_reflections` schema + `AI-T01–T09`):** **GO** — Siap diimplementasikan secara lokal untuk memvalidasi *orchestration*, *consent/revoke*, *lineage*, dan *race handling* (tidak membuktikan kualitas AI, safety, atau kepatuhan provider).
2. **External AI Provider with Synthetic Fixtures:** **NO-GO / BLOCKED** — Diblokir sampai evaluasi provider `DS-04`, *model pinning*, kontrak *no-training*, dan *cost controls* selesai.
3. **AI Processing of Real User Data (`G2`):** **NO-GO / BLOCKED** — Diblokir sampai pemilik **Privacy/Legal** dan **Safety** ditunjuk, protokol `DS-08` + evaluasi manusia lulus, dan `G2` disetujui secara independen.
