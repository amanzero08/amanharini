<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
# amanharini — AI Coding Agent Guidelines

**Last Updated:** 2026-12-19  
**Project Status:** Prototipe sintetis (in-memory, belum ada database atau autentikasi)

---

## 1. PROJECT OVERVIEW

### Deskripsi
amanharini adalah ruang personal untuk membantu manusia menyadari kebaikan dalam kehidupan sehari-hari melalui pencatatan alami, refleksi pribadi, dan pendampingan AI yang thoughtful. Ini adalah prototipe awal berbasis Next.js 16 (App Router), TypeScript, dan Tailwind CSS.

### Tujuan Utama (MVP)
- Catat pengalaman atau pemikiran secara alami
- Simpan catatan secara aman dan pribadi (selama pengembangan: hanya di memori halaman)
- Respons Thoughtful Companion ketika relevan (simulasi lokal, bukan AI produksi)
- Lanjutkan pemikiran pada catatan sebelumnya (continuation)
- Temukan kembali pengalaman yang pernah dicatat (search)

### Teknologi
- **Next.js 16.5.3** (App Router, Cache Components, Partial Prefetching)
- **React 19.3.1** + **React DOM 19.3.1**
- **TypeScript 5.9.3** (ES2017 target, strict mode)
- **Tailwind CSS 4.3.3** dengan Turbopack
- **pnpm 11.20.0**
- **Playwright 1.66.0** untuk E2E testing
- **ESLint 9** (eslint-config-next)

---

## 2. PROJECT STRUCTURE

| Folder/File | Fungsi |
|-------------|--------|
| `src/app/` | App Router — halaman, layout, CSS |
| `src/app/page.tsx` | Halaman utama dengan state in-memory untuk jurnal prototipe |
| `src/app/synthetic-features.tsx` | Komponen simulasi transkrip dan tanggapan (bukan AI asli) |
| `tests/` | E2E tests dengan Playwright (16 skenario, semua passing) |
| `referensi/` | Dokumentasi PRD, spesifikasi teknis, backlog, catatan kerja |
| `supabase/` | Konfigurasi dan eksperimen Supabase lokal (bukan implementasi produksi) |
| `public/` | Asset statis |
| `next.config.ts` | Konfigurasi Next.js (turbopack, cache components, partial prefetching) |
| `tsconfig.json` | Konfigurasi TypeScript strict |
| `eslint.config.mjs` | Konfigurasi ESLint |
| `playwright.config.ts` | Konfigurasi Playwright |
| `package.json` | Dependencies dan scripts |
| `AGENTS.md` | Panduan ini |
| `STATUS.md` | Status pekerjaan terkini |

---

## 3. ARCHITECTURE RULES

### Pola Arsitektur Target (belum diimplementasikan)
- **Presentation Layer:** React components dan Tailwind CSS
- **Application Layer (Rencana):** Server Actions / Route Handlers (autentikasi, validasi, use cases)
- **Domain Layer (Rencana):** Business rules dan domain types (Journal, Companion, Identity, Privacy, Export)
- **Infrastructure Layer (Rencana):** Drizzle ORM, Supabase Auth/DB/Storage
- **AI Orchestration (Rencana):** Context Builder, Prompt Management, Provider Adapter

### Pemisahan Tanggung Jawab (Saat Ini)
- **Client-side State:** State React di `page.tsx` untuk entries, continuations, drafts
- **Temporary Persistence:** Hanya dalam memori halaman; semua hilang saat reload atau close

### Aturan Modularitas
- Gunakan komponen React yang reusable
- Pisahkan concerns (UI, logic, data) saat ke arah server
- Hindari hardcode — gunakan environment variables untuk konfigurasi (belum digunakan saat ini)

---

## 4. CODING STANDARDS

### Konvensi Penamaan
- **Files:** PascalCase untuk komponen React (contoh: `page.tsx`, `synthetic-features.tsx`)
- **Functions/Variables:** camelCase
- **Types/Interfaces:** PascalCase
- **CSS Classes:** Tailwind utility classes; custom classes menggunakan class utility yang sudah ada
- **IDs HTML:** kebab-case untuk atribut `id`

### Format Kode
- **TypeScript:** Strict mode, ES2017 target
- **ESLint:** Aturan eslint-config-next (baca `eslint.config.mjs`)
- **Imports:** React diikuti oleh local components
- **JSX:** Curly braces dan indentasi konsisten

### Error Handling
- Gunakan native JavaScript `try`/`catch` saat diperlukan
- Tampilkan pesan status di UI melalui state `message`
- Validasi input di form (disabled button jika tidak valid)

### Validasi Input
- Input teks wajib (gunakan `.trim()` dan check kosong)
- Validasi dilakukan sebelum operasi
- Tampilkan pesan bantuan (`.hint` class) di bawah input

### Reusable Components
- Gunakan komponen berulang untuk form, button, dan layout
- Gunakan Tailwind classes untuk konsistensi visual
- Simpan komponen yang sering digunakan di folder `src/components/` saat muncul

---

## 5. SECURITY RULES

### Jangan Membocorkan Secrets
- **Hari ini:** Tidak ada secret atau environment variables aktif
- **Hari ini:** Tidak ada koneksi database atau API eksternal
- Jangan menambahkan kredensial ke repository (`.gitignore` memuat `.env*`)
- Jangan hardcode API keys, tokens, atau kredensial lain

### Environment Variables
- File `.env`, `.env.local`, `.env.*` di-ignored oleh Git
- Jangan mengubah `.env` tanpa izin eksplisit
- Jika perlu, buat `.env.example` terlebih dahulu

### Validasi Input Pengguna
- Validasi input di client-side sebelum dikirim (jika nanti ada ke server)
- Validasi input di server-side sebelum diproses (jika nanti ada server)
- Hindari XSS: gunakan React JSX (otomatis escape), jangan inject HTML

### Lindungi Informasi Sensitif
- **Saat ini:** Tidak ada data pribadi atau sensitif dalam prototipe
- **Saat ini:** Tidak ada logging konten entry/continuation
- Saat integrasi provider AI atau database, jangan log konten prompt, response, transkrip, atau query

---

## 6. DEVELOPMENT WORKFLOW

### Analisis Sebelum Implementasi
1. **Baca AGENTS.md** saat memulai sesi
2. **Baca STATUS.md** untuk melihat progress terkini
3. **Baca dokumentasi referensi** (PRD, spesifikasi, backlog)
4. **Identifikasi scope** dan pastikan tidak mengulang pekerjaan yang sudah selesai
5. **Cek implementasi aktual** sebelum mengasumsikan status fitur

### Periksa Kode Terkait
- **Jangan asumsikan** status fitur berdasarkan nama file atau komentar
- **Baca implementasi** untuk memastikan status sesuai dokumentasi
- Gunakan `search_codebase` untuk mencari pola atau implementasi yang relevan

### Buat Perubahan Seminimal Mungkin
- Fokus pada scope yang diminta
- Hindari refactoring besar tanpa kebutuhan
- Pecah pekerjaan besar menjadi commit kecil jika memungkinkan

### Hindari Perubahan Di Luar Scope
- Jangan mengubah dependency tanpa alasan jelas
- Jangan mengubah konfigurasi production tanpa izin
- Jangan menghapus file tanpa alasan dan konfirmasi

### Jalankan Validasi
- **Build:** `pnpm build`
- **Lint:** `pnpm lint`
- **E2E:** `pnpm test:e2e`
- Perbaiki error sebelum menyelesaikan tugas

---

## 7. TESTING RULES

### Perintah Testing
- **Linting:** `pnpm lint` (ESLint dengan eslint-config-next)
- **Build:** `pnpm build` (Next.js production build)
- **E2E:** `pnpm test:e2e` (build dulu, lalu Playwright; 16 skenario passing)

### Pemeriksaan Build
- Build harus berhasil tanpa error
- TypeScript type checking harus lulus
- Static pages harus digenerate

### Pemeriksaan Lint
- Tidak boleh ada error ESLint
- Warn lint harus ditinjau (bisa diabaikan jika justify)

### Penanganan Kegagalan Testing
- Jika test gagal, periksa implementasi aktual
- Jika bug ditemukan, perbaiki atau dokumentasikan sebagai issue
- Jika test salah, perbaiki test sesuai spesifikasi yang benar

---

## 8. RESTRICTIONS

### Jangan Menghapus File Tanpa Alasan Jelas
- Backup sebelum menghapus (copy ke folder `referensi/backup/`)
- Diskusikan dengan pemilik dokumen sebelum menghapus referensi
- Jangan hapus `AGENTS.md` atau `STATUS.md` (bisa diupdate, tapi jangan hapus file)

### Jangan Melakukan Refactoring Besar Tanpa Kebutuhan
- Refactoring hanya jika ada masalah teknis atau akan mengubah perilaku
- Dokumentasikan alasan refactoring
- Uji ulang semua skenario

### Jangan Mengganti Dependency Sembarangan
- Baca `package.json` sebelum menambah/mengubah dependency
- Prioritaskan package yang sudah ada
- Jika perlu baru, diskusikan dan pastikan kompatibel dengan Next.js 16/React 19

### Jangan Mengubah Konfigurasi Production Tanpa Izin
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `playwright.config.ts` adalah konfigurasi utama
- Perubahan konfigurasi harus didokumentasikan dan diuji ulang
- Jangan ubah konfigurasi tanpa alasan atau izin

---

## 9. SESSION MANAGEMENT

### Sebelum Memulai Pekerjaan
1. **Baca AGENTS.md** (panduan ini)
2. **Baca STATUS.md** untuk melihat:
   - Fitur yang sudah selesai
   - Fitur yang sedang dikerjakan
   - Pending tasks
   - Known issues
   - Technical decisions terbaru
3. **Periksa perubahan terbaru** pada file yang relevan
4. **Jangan mengulang** tugas yang sudah selesai
5. **Perbarui STATUS.md** setelah menyelesaikan tugas penting

### Setelah Menyelesaikan Pekerjaan
1. **Jalankan validasi:** `pnpm build && pnpm test:e2e`
2. **Perbarui STATUS.md** dengan status baru
3. **Catat keputusan teknis** yang baru
4. **Catat masalah baru** yang ditemukan

---

## 10. STATUS SAAT INI (2026-12-19)

- **Milestone:** M2 (Prototipe jurnal dan soft delete dalam memori) — Parsial
- **Simulasi:** Jurnal, soft delete, transkrip, dan tanggapan hanya dalam memori
- **Database:** Belum aktif
- **Auth:** Belum ada
- **AI/STT:** Simulasi lokal, bukan integrasi provider
- **Build:** Berhasil
- **Lint:** Tidak ada error
- **E2E:** 16/16 skenario passing

**Catatan penting:** Prototipe saat ini **bukan** implementasi produksi. Jangan deploy untuk pengguna atau memasukkan data pribadi.

---

## 11. PENTING UNTUK SESI BERIKUTNYA

1. **Status M0–M6** masih banyak terbuka; review `referensi/Backlog Implementasi dan Bukti.md`
2. **Gate G0–G4** belum dinilai; tidak ada bukti keamanan, privasi, atau safety
3. **DS-01–DS-08** masih terbuka; keputusan arah produk, database, lifecycle, provider belum final
4. **Supabase lokal** hanya untuk eksperimen; bukan implementasi produksi
5. **Soft delete** saat ini hanya sembunyi dari tampilan; bukan lifecycle permanen
6. **Export, deletion akun, retention** belum diimplementasikan
7. **Voice, AI, STT** hanya simulasi lokal; bukan integrasi provider eksternal

---

**Dokumen ini dijaga agar tetap singkat dan dapat dijalankan. Untuk detail teknis, lihat dokumentasi di `referensi/`.**
