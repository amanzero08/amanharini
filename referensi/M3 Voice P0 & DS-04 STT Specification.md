# AMANHARINI — M3 Voice P0 & `DS-04` STT Specification

**Version:** 1.0  
**Date:** 2026-12-19  
**Status:** Local/Synthetic M3 Baseline Settled (Self-Reviewed); External STT Provider & `G1 (STT)` Remain **Blocked**  
**Acuan:** `Implementation & Release Plan v.1.2.md` (§3 `M3`, §4 `DS-04`, §5 `G1`), `Database Schema & Security Implementation Specification v.1.3.md` (§2, §6.1, §8 `T09`), `Experience Architecture & UX Specification v.1.3.md` (`S-06`, `D-02`).

> **Batas Ketat:** Dokumen ini **tidak memilih** provider STT eksternal dan **tidak mengizinkan** pengiriman audio nyata ke pihak ketiga. Setiap pemrosesan audio nyata wajib melewati `G1 (STT)` dengan persetujuan pemilik **Privacy/Legal**, **Engineering**, dan **UX**.

---

## 1. `DS-04` STT Baseline (Terpisah dari Pemilihan Provider AI `M4`)

| Aspek | Keputusan Baseline (Local/Synthetic M3) | Syarat Wajib Sebelum Audio Nyata (`G1 STT`) |
|---|---|---|
| **Arsitektur Adapter** | Interface `SttProviderAdapter` di sisi server/abstraksi terpisah. M3 dimulai dengan **`SyntheticSttAdapter`** (simulasi lokal) tanpa ketergantungan SDK vendor. | Adapter provider nyata hanya boleh diaktifkan setelah kontrak, konfigurasi, dan uji `T09` lulus. |
| **Kandidat Evaluasi (Belum Dipilih)** | 1. STT server-side terkelola (mis. Whisper-compatible / Cloud STT) di balik Next.js server.<br>2. Pemrosesan lokal/on-device.<br>*(Catatan: Browser `Web Speech API` tidak dianggap privat/offline karena mengirim audio ke server vendor browser.)* | Due diligence vendor: lokasi region, daftar subprocessor, SLA, dan hasil uji akurasi `id-ID` pada data sintetis. |
| **Dukungan Bahasa** | **Bahasa Indonesia (`id-ID`)** sebagai target utama dengan toleransi kata campuran Inggris-Indonesia. | Uji sampel `id-ID` dengan rubrik akurasi & *fallback* sebelum beta. |
| **Dukungan Browser / Perangkat** | Deteksi fitur `navigator.mediaDevices?.getUserMedia` & `MediaRecorder` (`audio/webm;codecs=opus` untuk Chromium/Firefox, `audio/mp4` untuk Safari/iOS). Jika tidak didukung, langsung *fallback* ke input teks. | Matriks uji perangkat desktop & mobile target disetujui `UX` + `Engineering` (`Plan-01`). |
| **No-Training, Retensi & Deletion** | Fase lokal/sintetis: **0 byte** audio dikirim ke luar; tidak ada penyimpanan audio permanen di DB atau Storage. | Kontrak & konfigurasi **no-training MVP** terverifikasi, retensi audio provider = **0 hari / hapus segera** pascatranskripsi, dan bukti mekanisme deletion. |
| **Audio TTL & Batas Biaya** | Buffer audio hanya sementara di memori selama sesi rekaman/transkripsi; batas durasi maks **120 detik** & ukuran payload maks **10 MB**. | Jika objek sementara di Storage pernah diperlukan, TTL maks **15 menit** + job cleanup teruji + *rate limit* & *cost cap* per pengguna. |
| **Kebijakan Kegagalan & Log** | Kegagalan/timeout/pembatalan STT **tidak boleh** menghapus draf teks yang sudah ada. Audio, transkrip mentah, dan error payload **dilarang masuk log**. | Audit log & monitoring terverifikasi bebas dari konten audio maupun transkrip. |

---

## 2. Consent & Recording Lifecycle (`S-06` / `UX §19`)

### 2.1 State Machine
`idle` → `requesting_permission` → `recording` → `uploading_transcribing` → `review_edit` → `saved`  
*(State cabang kegagalan/batal: `denied`, `unavailable`, `cancelled`, `failed` — semuanya memiliki jalur kembali ke `idle` atau penulisan teks manual tanpa kehilangan draf.)*

### 2.2 Perilaku Wajib per Tahap
1. **Penjelasan & Permintaan Izin (`requesting_permission`):**
   - Sebelum memanggil `getUserMedia({ audio: true })`, UI menjelaskan bahwa mikrofon hanya dipakai untuk transkripsi ke teks draf dan audio tidak disimpan permanen.
2. **Izin Ditolak / Mikrofon Tidak Tersedia (`denied` / `unavailable`):**
   - Tampilkan pesan jujur (bukan error teknis mentah) dan arahkan pengguna untuk tetap menulis di textarea draf secara manual.
3. **Merekam & Stop (`recording`):**
   - Tombol **Mulai** dan **Stop** berlabel jelas, status rekaman diumumkan ke pembaca layar (`aria-live="polite"`), tidak hanya mengandalkan warna/animasi, dan menampilkan batas durasi (`120s`).
4. **Pembatalan (`cancelled`):**
   - Pengguna dapat membatalkan saat merekam maupun saat transkripsi berjalan: hentikan seluruh `MediaStreamTrack` (`track.stop()`), batalkan request dengan `AbortController`, dan buang blob/buffer audio di memori.
5. **Kegagalan Upload / Transkripsi & Retry (`failed`):**
   - Jika transkripsi gagal atau timeout, beri tahu pengguna secara jelas, sediakan tombol **Coba lagi** (jika buffer masih aman) atau **Tulis manual**, tanpa menghapus teks draf yang sudah ada di halaman.
6. **Tinjau & Edit Transkrip (`review_edit`):**
   - Hasil transkrip **wajib** ditampilkan di area tinjauan/edit terlebih dahulu; pengguna dapat mengedit atau membuangnya sebelum memasukkan ke draf / menyimpan.
7. **Simpan Eksplisit (`saved`):**
   - Hanya tersimpan ke database ketika pengguna menekan simpan secara eksplisit, dengan `source_type = 'voice_transcript'` (untuk entry baru dari transkrip) sesuai `M1 Implementation Specification.md §1.3`.
8. **Guaranteed Temporary-Audio Cleanup:**
   - Blok `finally`, `useEffect` cleanup (navigasi/unmount), dan `beforeunload` wajib memanggil `track.stop()` pada semua `MediaStreamTrack` dan melepaskan referensi blob audio agar indikator mikrofon browser mati seketika.

---

## 3. `Data T09` Synthetic Acceptance Tests & `G1 (STT)` Evidence Checklist

### 3.1 `Data T09` Synthetic Test Matrix

| Case ID | Skenario Uji (`T09`) | Perilaku yang Diharapkan |
|---|---|---|
| **T09-01 (Permission Denied)** | Izin mikrofon ditolak (`NotAllowedError`) | Masuk state `denied`, pesan fallback jelas, pengguna tetap bisa mengetik manual, tidak ada track aktif. |
| **T09-02 (Device Unavailable)** | Mikrofon tidak tersedia / browser tanpa `MediaRecorder` | Masuk state `unavailable`, tombol rekam nonaktif/fallback aman ke input teks. |
| **T09-03 (Start / Stop & Review)** | Rekam → Stop → Transkrip sintetis muncul | Indikator aktif/stop jelas; hasil transkrip masuk ke area `review_edit` dan dapat diedit sebelum disimpan. |
| **T09-04 (Cancel During Record)** | Batal saat `recording` | `MediaStreamTrack.stop()` dipanggil, buffer audio dibuang, tidak ada request STT terkirim, draf sebelumnya utuh. |
| **T09-05 (Cancel During Transcribe)** | Batal saat `uploading_transcribing` | Request di-abort (`AbortController`), hasil terlambat diabaikan, buffer audio dibuang. |
| **T09-06 (STT Failure & Retry)** | Adapter STT mengembalikan error / timeout | Pesan error jelas, draf sebelumnya utuh, tombol retry/manual tersedia, cleanup audio tetap berjalan. |
| **T09-07 (Explicit Save Source Type)** | Simpan catatan hasil transkrip yang ditinjau | Tersimpan dengan `source_type = 'voice_transcript'` pada `entries` (dan `401`/CSRF tetap berlaku). |
| **T09-08 (Unmount / Navigate Cleanup)** | Pengguna berpindah rute / menutup komponen saat merekam | Seluruh `MediaStreamTrack` dihentikan otomatis pada cleanup unmount. |
| **T09-09 (No Audio / Transcript Logging)** | Seluruh alur sukses, gagal, dan batal | Tidak ada audio, blob, atau teks transkrip yang dicatat di console/server log. |

### 3.2 Bukti Wajib Sebelum Mengaktifkan STT Nyata (`G1 STT`)
- [ ] Pemilik **Privacy/Legal**, **UX**, dan **Operations** ditunjuk (`M0-01`).
- [ ] Kontrak & konfigurasi **no-training MVP**, region, subprocessor, dan retensi `0 hari` / TTL terverifikasi.
- [ ] Seluruh `T09-01–T09-09` lulus pada browser/perangkat target.
- [ ] Audit log memastikan tidak ada audio atau transkrip yang tercatat.

---

## 4. Kesimpulan Go / No-Go untuk `M3 Voice P0`

- **Local / Synthetic M3 Implementation (`SyntheticSttAdapter` + `MediaRecorder` lifecycle + `T09`):** **GO** — Baseline `DS-04` lokal, state machine *consent/cleanup*, dan skenario uji `Data T09-01–T09-09` sudah terdefinisi tanpa ketergantungan vendor.
- **External STT Provider & Real User Audio (`G1 STT`):** **NO-GO / BLOCKED** — Tetap diblokir sampai pemilik **Privacy/Legal**, **UX**, dan **Operations** ditunjuk, due diligence kontrak provider selesai, dan `G1 (STT)` disetujui.
