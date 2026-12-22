# AMANHARINI — DS-04 Provider Due Diligence Matrix (Draft)

**Date:** 2026-12-22  
**Status:** Draft Evaluasi — Belum Ada Provider Eksternal yang Disetujui atau Diaktifkan  
**Acuan:** `G1 & Plan-01 Review Package (Draft).md`, `M3 Voice P0 & DS-04 STT Specification.md`, `M4 AI P0 & Safety Specification (DS-03, DS-04 AI, DS-08).md`

> **Batas Tata Kelola:** Saat ini aplikasi hanya menjalankan `SyntheticSttAdapter` dan `SyntheticAiAdapter` lokal tanpa panggilan jaringan. Pemilihan provider nyata dan aktivasi kunci API **diblokir** hingga kontrak/DPA diverifikasi oleh `Privacy/Legal` dan gate **`G1` (STT)** / **`G2` (AI)** disetujui.

---

## 1. Kandidat Provider STT (`id-ID` — Gate `G1 STT`)

Target `Plan-01`: Indonesia (`UU PDP`), mobile-first Web/PWA (`iOS Safari` + `Android Chrome`), batas rekaman `<= 120 detik` / `10 MB`.

| Kandidat Provider | Kebijakan *No-Training* | Retensi Data & Log | Dukungan `id-ID` & Format Audio | Catatan Kepatuhan & Konfigurasi Wajib |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI Audio Transcriptions** (`/v1/audio/transcriptions`) | Data API tidak digunakan untuk melatih model secara default. | Endpoint transkripsi audio memproses dan membuang payload audio tanpa retensi log standar; ZDR penuh tersedia melalui persetujuan enterprise. | Mendukung `id` (*Indonesian*) dan format `webm`/`mp4`/`m4a` (kompatibel iOS Safari & Android Chrome). | Pastikan tidak ada logging payload di sisi aplikasi; ajukan ZDR formal bila disyaratkan `Privacy/Legal`. |
| **Deepgram STT** (Cloud API) | **Perhatian:** *Model Improvement Program (MIP)* aktif secara default kecuali dinonaktifkan dengan parameter **`mip_opt_out=true`**. | *Zero Data Retention* default untuk audio & transkrip setelah selesai diproses (hanya metadata/usage log hingga 90 hari). | Mendukung Bahasa Indonesia (`id`) dan endpoint regional (EU/AU; belum ada region ID khusus). | **Wajib** mengunci `mip_opt_out=true` pada setiap request + uji akurasi `id-ID` pada iOS Safari `audio/mp4` dan Android `audio/webm`. |
| **Google Cloud Speech-to-Text** (Cloud Project / DPA) | Tidak digunakan untuk melatih model publik di bawah *Google Cloud DPA* & *data logging opt-out* (default non-logging untuk API Cloud berbayar). | Dapat dikonfigurasi tanpa penyimpanan audio/transkrip (*data logging* nonaktif). | Mendukung `id-ID` dan berbagai codec mobile. | Verifikasi region pemrosesan (mis. `asia-southeast1` / `global`), DPA Cloud, dan kuota proyek. |

---

## 2. Kandidat Provider AI (`DS-04` & `DS-08` — Gate `G2`)

Mengacu pada `AI-D03` (`AI Behavior & System Specification v.1.2`), **Gemini** ditetapkan sebagai **kandidat awal evaluasi** (bukan keputusan final), melalui `AiProviderAdapter` yang mudah diganti.

| Kandidat Provider | Kebijakan *No-Training* | Retensi & Log Keamanan | Opsi *Zero Data Retention* | Catatan Evaluasi `DS-08` & `G2` |
| :--- | :--- | :--- | :--- | :--- |
| **Google Gemini API (Paid Tier / Vertex AI)** *(Kandidat Awal `AI-D03`)* | **Paid Tier / Vertex AI:** Input dan output **tidak** digunakan untuk melatih model (*Cloud DPA*). **Free Tier dilarang** karena input dapat dipakai melatih model dan ditinjau manusia. | Pada *Paid Tier* standar AI Studio, log operasional/keamanan (*abuse monitoring*) dapat disimpan sementara (mis. hingga ~55 hari); RAM cache sementara hingga 24 jam. | Vertex AI menyediakan kontrol retensi/ZDR enterprise dan pemilihan region. | Wajib menggunakan **Paid Tier (billed Google Cloud Project) / Vertex AI** + DPA; dilarang keras memakai kunci Free Tier. |
| **OpenAI API** (`/v1/chat/completions` / Responses) | Input dan output API **tidak** digunakan untuk melatih model. | Retensi log *abuse monitoring* terenkripsi hingga **30 hari** secara default. | Program **Zero Data Retention (ZDR)** tersedia lewat persetujuan enterprise/sales. | Evaluasi kualitas Bahasa Indonesia empatik, *safety fallback* (`AI-T04`), dan status ZDR dengan `Privacy/Legal`. |

---

## 3. Syarat Wajib Sebelum Aktivasi Provider Nyata

1. **Larangan Free Tier:** Tidak ada kunci *free tier* yang mengizinkan penggunaan data jurnal/audio untuk pelatihan atau tinjauan manusia yang boleh digunakan pada staging dengan data nyata maupun produksi.
2. **Verifikasi DPA & Subprocessor (`Privacy/Legal`):** Salinan *Data Processing Addendum (DPA)*, daftar subprocessor, dan lokasi pemrosesan data harus diverifikasi sesuai `UU PDP` Indonesia (`DS-07`).
3. **Transparansi Layar Izin (`UX S-06` & `S-07`):** Nama provider terpilih, tujuan pengiriman, dan kebijakan retensi aktual harus ditampilkan jujur pada UI sebelum izin mikrofon atau izin AI pertama diberikan.
4. **Uji Lintas Perangkat & Evaluasi Manusia:**
   - **STT (`G1 STT`):** Uji rekaman nyata `id-ID` pada **iOS Safari** (`audio/mp4`/`aac`) dan **Android Chrome** (`audio/webm`/`opus`), serta verifikasi `Data T09-01–T09-09`.
   - **AI (`G2`):** Uji `AI-T01–T09` dan rubrik evaluasi manusia oleh `Safety` menggunakan sumber bantuan darurat wilayah Indonesia yang terverifikasi (`DS-08`).
