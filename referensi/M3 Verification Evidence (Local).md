# AMANHARINI — Local M3 Verification Evidence (Synthetic / Lifecycle Only)

**Date:** 2026-12-19  
**Environment:** Local Development (`127.0.0.1:54321`, Chromium via Playwright `1.66.0`)  
**Reviewer:** Project Owner (Solo Maintainer — *Self-Review*)  
**Scope:** Local/Synthetic M3 Voice P0 (`SyntheticSttAdapter` + `MediaRecorder` lifecycle + `Data T09-01–T09-09`)

> **Testing Distinction & Gate Boundary:** Pengujian ini menggunakan `SyntheticSttAdapter` dan mock `getUserMedia`/`MediaRecorder`. Hasil ini **membuktikan kontrak lifecycle aplikasi, pelestarian draf, dan cleanup resource**, namun **TIDAK membuktikan** akurasi STT nyata, penghapusan audio di provider eksternal, cakupan perangkat fisik, maupun privasi audio eksternal. **`DS-04` external provider selection dan `G1–G4` tetap `Belum Dinilai / Blocked`.**

---

## 1. Implemented Components
- **`SttProviderAdapter` & `SyntheticSttAdapter`:** `src/lib/voice/stt-adapter.ts` (`id-ID`, maks `120` detik / `10 MB`, dukungan `AbortSignal`, `0` panggilan jaringan eksternal).
- **Authenticated API `sourceType`:** `POST /api/journal` (`src/app/api/journal/route.ts`) memvalidasi `sourceType` (`'text'` | `'voice_transcript'`) dengan semua proteksi Auth, CSRF `Origin`, dan trigger server tetap berlaku.
- **`VoiceRecorder` State Machine:** `src/app/app/voice-recorder.tsx` terintegrasi di `src/app/app/journal-client.tsx` (`idle` → `requesting_permission` → `recording` → `uploading_transcribing` → `review_edit` → `saved`, serta `denied`, `unavailable`, `cancelled`, `failed`), dengan cleanup sinkron saat stop, batal, gagal, dan unmount.

---

## 2. Executed Validation Results
- **`pnpm lint`:** ✅ Passed (`0` errors).
- **`pnpm build`:** ✅ Passed (`Next.js 16.5.3`, `cacheComponents: true`).
- **`pnpm test:e2e`:** ✅ **23/23 passed**:
  - `tests/journal.spec.ts`: 12/12
  - `tests/synthetic-features.spec.ts`: 4/4
  - `tests/m1-auth.spec.ts`: 2/2
  - `tests/m2-journal.spec.ts`: 2/2
  - `tests/m3-voice.spec.ts`: 3/3 (mencakup seluruh `Data T09-01–T09-09`: permission denied, device unavailable, start/stop/review, cancel during record, cancel during transcribe via `AbortController`, failure + draft preservation + retry, explicit save `source_type: 'voice_transcript'`, unmount `track.stop()` cleanup, dan verifikasi tidak ada audio/transkrip di console log).
