# AMANHARINI — Semantic Review & P0 Decision Backlog

**Version:** 1.0  
**Date:** 2026-12-18  
**Status:** Partially Closed (Self-Reviewed M0/G0) — `M1` core owners, `DS-01`, `DS-02`, `DS-06`, `SR-07`, `SR-09`, dan `G0` (*Synthetic Only*) disetujui secara *self-review*; gate `G1–G4` dan review lintas fungsi independen masih terbuka  
**Acuan:** PRD v.1.2; UX v.1.2; Blueprint v1.2; Database Specification v.1.2; AI Specification v.1.1; Implementation & Release Plan v.1.1; Constitution v.1.0.

## 1. Status dan batas

Pengguna menyetujui pilihan utama dan rekomendasi yang dibahas. Pada 2026-12-19, pemilik inti `M1` (`Product`, `Engineering`, `Security`, `Data`) ditunjuk sebagai proyek solo (*self-review*), keputusan baseline `DS-01`, `DS-02`, dan `DS-06` diselesaikan secara *self-review*, serta **`G0` disetujui (Self-Reviewed — Synthetic Only)**. Namun, `G1–G4` belum dinilai, dan peran `Privacy/Legal`, `Safety`, `UX`, serta `Operations` belum ditunjuk. Ini bukan bukti konfigurasi aman produksi, provider terpilih, atau persetujuan reviewer domain independen. Bila pilihan belum spesifik dalam sumber, jangan mengada-adakan keputusan. Dokumen ini adalah catatan review dan backlog pendamping, bukan perubahan sepihak terhadap Constitution atau PRD. Versi sebelumnya dipertahankan. Belum ada kode backend, migration resmi, atau tes operasional produksi yang dibuktikan.

Review membandingkan scope P0 dan AI-D01–D07 pada enam acuan, dengan temuan terarah berikut. Ini bukan audit menyeluruh setiap baris maupun validasi lintas fungsi. Nomor baris mengacu pada versi acuan di atas dan dapat berubah pada revisi baru.

## 2. Temuan semantik dan tindak lanjut

| ID | Lokasi dan temuan | Dampak | Usulan / status |
|---|---|---|---|
| SR-01 | Blueprint §7.7 baris 503–507 menyatakan PostgreSQL FTS cukup untuk MVP; §20.1 baris 1397–1401 dan Data §5 baris 121 menyatakan kecocokan kata/frasa belum terbukti. | FTS dipilih tanpa memenuhi frasa dan bahasa. | **Closed (Self-Reviewed, 2026-12-19):** `DS-06` menetapkan pencarian frasa literal + normalisasi `id`/Unicode; `Blueprint v1.3 §7.7` & `§20.1` direvisi; seluruh kasus `Data T06-01–T06-11` lulus pada `/api/journal/search`. |
| SR-02 | UX S-14 baris 310 menjanjikan JSON; PRD FR-13 baris 1019–1021 hanya menyarankan JSON; Data §6.4 dan Plan §4 menyatakan format belum final. | Copy mendahului keputusan format, snapshot dan retensi. | **Local Baseline Settled (`DS-05`):** `M5 Data Rights & Operations Specification §1.2` menetapkan JSON `amanharini.export.v1` melalui unduhan langsung terotorisasi (*Self-Reviewed*), selaras dengan `UX S-14` & `PRD FR-13`; menunggu review independen `Privacy/Legal` & `Operations` sebelum `G1`/`G3`. |
| SR-03 | PRD §7.1 baris 197 menyebut tanpa pembatasan usia; UX D-09 dan Plan DS-07 menyatakan usia serta dasar hukum terbuka. | Klaim akses semua usia bisa bertentangan dengan kebijakan dan keselamatan anak. | Revisi klaim menjadi aspirasi inklusif yang tunduk pada review Privacy/Legal; jangan menetapkan batas tanpa wilayah dan dasar hukum. |
| SR-04 | UX §20 baris 425 mencantumkan explore/connect tanpa batas P0; AI §3.1 baris 41 mengecualikan explore mendalam dan connect lintas catatan; PRD §15.5 membatasi konteks. | Mode disalahartikan sebagai fitur P0 lintas entry atau refleksi mendalam. | **Decision Settled & Docs Updated (`UX v1.3 §20`):** `UX v1.3 §20` telah memperjelas bahwa *explore* mendalam adalah P1 dan *connect* lintas catatan bukan P0; menunggu cross-doc review formal bersama pemilik `UX` independen. |
| SR-05 | Blueprint §7.7 baris 503 menyertakan date filtering tanpa fase; §20.1 dan PRD §12.2 menempatkannya P1. Blueprint §7.4 menyebut insights/periodic reflections tanpa fase; Data §2 mengecualikan tabel insight MVP. | Scope creep dan data turunan tidak diperlukan. | Labeli capability P1/future; jangan membuat tabel atau endpoint hanya karena contoh. |
| SR-06 | AI Specification baris 8, 31, 157 merujuk PRD/UX/Blueprint/Data v1.1; Data §1.1 baris 23 juga merujuk PRD v1.1. | Pembaca dapat memakai acuan usang meskipun keputusan utama sejalan. | Perbarui referensi aktif pada revisi berikutnya; pertahankan histori. |
| SR-07 | Blueprint §8.2 baris 531–541 menyebut Drizzle primary ORM dan SDK hanya Auth/Storage; §11.3 juga menawarkan Data API, sementara Data §4.1 dan Plan DS-01 sebelumnya terbuka. | Koneksi langsung disalahartikan sebagai default dan konteks RLS terlewati. | **Closed (Self-Reviewed, 2026-12-19):** DS-01 menetapkan Supabase Data API *user-scoped* sebagai default dan Drizzle Kit untuk schema/migration; Blueprint v1.3 §4.1, §4.2, §8.2 telah direvisi. (Catatan: `SR-07` terpisah dari keputusan produk `DS-07` yang masih terbuka.) |
| SR-08 | PRD §15.4 baris 1123 mengajak bercerita lebih jauh; P0 tidak menyediakan thread (FR-09), AI §3.1 melarang pertanyaan untuk mempertahankan pengguna. | Contoh menjanjikan interaksi yang tidak tersedia. | **Decision Settled & Docs Updated (`PRD v1.3 §15.4`):** Contoh pada `PRD v1.3 §15.4` telah selaras tanpa ajakan thread/percakapan berlanjut; menunggu cross-doc review formal bersama pemilik `UX` independen. |
| SR-09 | Blueprint §9.4 memakai captured_at/deleted_at; Data §3.1 mengusulkan created_at/updated_at dan soft delete belum diputuskan. | Potensi migration, timeline dan lifecycle tidak konsisten. | **Closed (Self-Reviewed, 2026-12-19):** DS-02 menetapkan standar `created_at`, `updated_at`, `deleted_at` (`timestamptz` UTC) dan `version`; Blueprint v1.3 §9, §9.4, §10.1 telah diselaraskan. |

### Tracker Status Penutupan Semantic Review (`SR-01–SR-09`)

| ID | Decision Settled | Reference Docs Updated | Cross-Doc Review Completed | Formally Closed | Reviewer & Catatan |
|---|---|---|---|---|---|
| **SR-01** | **Yes (`DS-06`)** | **Yes (`Blueprint v1.3 §7.7, §20.1`)** | **Yes (Self-Reviewed)** | **Closed (Self-Reviewed, 2026-12-19)** | `Data T06-01–T06-11` lulus di `tests/m2-journal.spec.ts` |
| **SR-02** | **Yes (`DS-05`)** | **Yes (`M5 Spec §1.2`, `UX S-14`)** | Pending (`Privacy/Legal`, `Ops`) | **Open (Local Baseline Settled)** | JSON `amanharini.export.v1` direct download disetujui *self-review*; review independen wajib sebelum `G1`/`G3` |
| **SR-03** | No | No | No | **Open** | Terkait `DS-07` (usia & dasar hukum — **berbeda dari `SR-07`**) |
| **SR-04** | **Yes (`AI-D01/D02`, `DS-03`)** | **Yes (`UX v1.3 §20`)** | Pending (`UX` Indep.) | **Open (Docs Aligned)** | Teks `UX v1.3 §20` selaras; penutupan formal menunggu pemilik `UX` |
| **SR-05** | No | No | No | **Open** | Scope P1 date filtering & insights |
| **SR-06** | No | No | No | **Open** | Pembaruan referensi versi di `AI Spec` & `Data Spec` |
| **SR-07** | **Yes (`DS-01`)** | **Yes (`Blueprint v1.3 §4, §8.2`)** | **Yes (Self-Reviewed)** | **Closed (Self-Reviewed, 2026-12-19)** | Solo Maintainer; terpisah dari `DS-07` yang masih terbuka |
| **SR-08** | **Yes (`AI-D01`)** | **Yes (`PRD v1.3 §15.4`)** | Pending (`UX` Indep.) | **Open (Docs Aligned)** | Teks `PRD v1.3 §15.4` selaras; penutupan formal menunggu pemilik `UX` |
| **SR-09** | **Yes (`DS-02`)** | **Yes (`Blueprint v1.3 §9, §10.1`)** | **Yes (Self-Reviewed)** | **Closed (Self-Reviewed, 2026-12-19)** | Solo Maintainer; selaras dengan `Data Spec §3.1` |

### Pemeriksaan keputusan dan cakupan

| Area | Hasil pembacaan terarah dan pekerjaan sisa |
|---|---|
| AI-D01 | PRD FR-09, UX S-07, Blueprint §14.1, Data §6.2, AI §2 dan Plan §2 sejalan: maksimal satu respons per permintaan eksplisit; tidak ada thread otomatis; refleksi mendalam P1. SR-08 masih terbuka. |
| AI-D02 | PRD §15.5, UX S-07/S-13, Blueprint §15.1, Data §6.2, AI §4.2 dan Plan §2 membatasi L0/L1 relevan; tidak ada retrieval lintas entry P0. Pemilihan bagian, ukuran dan penjelasan belum final; SR-04. |
| AI-D03–D04 | Keenam acuan menempatkan Gemini sebagai kandidat, bukan provider final, dan no-training sebagai keputusan MVP; kontrak dan konfigurasi aktual belum dibuktikan. STT membutuhkan review tersendiri. |
| AI-D05 | PRD FR-09, UX S-13, Blueprint §15, Data §6.2, AI §4.1 dan Plan G2 meminta cancel bila mungkin dan membuang hasil belum tampil setelah revoke/deletion. Atomicity, perubahan sumber dan race perlu desain serta tes. |
| AI-D06 | PRD FR-09, UX D-08, Blueprint §11/15, Data §9, AI §5/8 dan Plan G2 mewajibkan safety dan evaluasi sebelum AI dengan data nyata; tidak ada gate lulus. |
| AI-D07 | PRD FR-09, UX S-07/S-09, Blueprint §15, Data §3.2, AI §4.3 dan Plan DS-02 menyebut penanda respons lama setelah edit tanpa regenerasi; deletion turunan/lineage masih terbuka. |
| P0 selain AI | PRD §12 dan FR-01–08, 11–14, UX §2/21, Data §2/10 dan Plan §2/6 mencakup auth, text/voice, waktu, jurnal, continuation, search, hak data dan aksesibilitas. Detail desain, SR-01–03/05/09 dan pengujian terbuka; ini bukan bukti seluruh acceptance criteria telah ditinjau formal. |

## 3. DS-01 — arah akses data dan batas keputusan

**Arah disetujui pengguna:** untuk operasi atas data pengguna, mulai dengan Supabase Data API melalui server client dengan sesi pengguna terverifikasi, grants dan RLS teruji. Gunakan Drizzle Kit untuk schema/migration sebagaimana Blueprint; Drizzle/direct database bukan jalur default user-scoped. Pengecualian trusted worker/server hanya untuk kebutuhan terinventarisasi dan setelah review, hak minimum dan pengujian sesuai. Ini persetujuan arah, bukan approval desain role atau izin memakai service role secara luas.

**Alternatif:** (A) Data API user-scoped: konteks pengguna lebih langsung untuk RLS, tetapi tetap membutuhkan grants, kebijakan, validasi dan tes; (B) Drizzle direct dengan role dan context transaction-scoped terverifikasi: fleksibel namun meningkatkan risiko bypass, context leakage dan pool reuse; (C) role server berprivilege dengan ownership checks: mungkin untuk job khusus, tetapi mengurangi perlindungan RLS dan memerlukan pembatasan serta audit tambahan. Tidak ada opsi yang aman otomatis. A direkomendasikan untuk baseline karena meminimalkan kompleksitas propagasi identitas; B/C bukan izin bypass umum.

Sebelum finalisasi: Engineering + Security menetapkan daftar operasi, peran efektif, grants, policies, views/functions, API exposure, storage, secrets, worker dan migrasi; jelaskan identitas dari sesi tepercaya dan penanganan token kedaluwarsa. Uji A/B/anonymous untuk semua operasi, termasuk parent lintas akun, perubahan owner, kolom/status terlarang, search, export dan storage; uji role owner/BYPASSRLS/service role, fungsi/view, concurrency serta connection pool/context reuse bila direct path dipakai. Catat konfigurasi/build dan bukti T01–T03/T12. Kegagalan atau ketidakpastian berarti belum siap untuk data nyata. RLS saja bukan otorisasi lengkap.

## 4. Rekomendasi lanjutan dan keputusan belum final

- **Lifecycle/deletion (DS-02/05):** `DS-02` menetapkan baseline *soft delete* dengan **TTL 30 hari** sebelum *hard purge* (tanpa UI trash P0), *optimistic concurrency* `version`, `AI-D07` *stale* tanpa regenerasi, dan rekonsiliasi backup minimal (*Self-Reviewed*, 2026-12-19). Tetap memerlukan review **Privacy/Legal** independen sebelum `G1` (data nyata) serta detail operasional `DS-05` pada M5.
- **AI/STT (DS-04):** evaluasi Gemini dan alternatif secara sintetis melalui adapter; pilih AI dan STT secara terpisah berdasarkan kualitas, safety, lokasi, subprocessor, kontrak, retention/deletion dan biaya. No-training data pengguna MVP harus dibuktikan untuk konfigurasi AI; jangan mengasumsikan kebijakan STT. Data nyata ke masing-masing provider hanya setelah gate relevan.
- **Search (DS-06):** mulai dengan pencarian non-AI pada teks asli dan continuation milik sendiri. Tetapkan pencocokan kata/frasa, case, tanda baca, normalisasi, bahasa, pagination dan uji contoh Indonesia; FTS kandidat, bukan jaminan. Tidak log query/snippet.
- **Safety (DS-08):** jangan aktifkan AI untuk data nyata sebelum Safety, Legal dan Product menyetujui protokol, fallback, sumber bantuan per wilayah, pelaporan dan evaluasi; disclaimer tidak cukup. Tidak memindai jurnal pada save saja.

## 5. Backlog P0 awal — status belum dikonfirmasi / belum diuji

| ID / milestone | Pekerjaan dan acceptance criteria minimum | Dependensi; tes dan gate |
|---|---|---|
| B01 / M0 | Tutup SR-01–09 melalui revisi bernomor dan review domain; tetapkan pemilik aktual, wilayah, target perangkat, kapasitas dan severitas. Catat alternatif, reviewer dan bukti. | Seluruh dokumen; G0 dan prasyarat estimasi. |
| B02 / M1 | Auth, sesi, profil/preferensi dan authorization; A hanya mengakses datanya, B/anonymous ditolak; parent dan atribut sistem tidak dapat dipalsukan. | DS-01, DS-07; Data T01–T03/T12; G1/G4. |
| B03 / M2 | Teks, timestamp, timeline/detail, edit/delete dan continuation; save gagal mempertahankan teks aktif, urutan stabil, konflik tidak menimpa diam-diam. | DS-02/05; UX S-05/S-08–10/S-19; T01–02/T05/T11; G1/G4. |
| B04 / M2 | Search kata/frasa pada entry dan continuation pemilik, bukan AI; bagian cocok jelas; edit/delete memperbarui hasil. | DS-06; T06 dengan kasus bahasa, akun dan deletion; G1/G4. |
| B05 / M3 | Rekam/stop, transkrip ditinjau dan diedit, izin ditolak/gagal/cancel memiliki fallback; audio sementara dibersihkan sesuai kebijakan. | DS-04, browser dan audio lifecycle; T09; G1 sebelum STT data nyata, G4. |
| B06 / M4 | Save saja tidak memanggil AI; permintaan eksplisit dengan izin memberi maksimal satu respons terpisah, L0/L1 minimum tanpa retrieval lintas entry/thread; retry eksplisit. | AI-D01–04, DS-03/04; AI-T01–03/06–09; G2 sebelum data nyata, G4. |
| B07 / M4 | Revoke/account deletion menghentikan request baru, upayakan cancel, hasil belum tampil tidak disimpan/ditampilkan; edit menandai respons terdampak tanpa regenerasi; uji race. | AI-D05/D07, DS-02/03; T04–05, AI-T05; G2/G4. |
| B08 / M4 | Protokol safety dan fallback disetujui; sumber bantuan diverifikasi untuk wilayah; rubric, sampel dan ambang disetujui sebelum evaluasi dan temuan kritis ditutup. | AI-D06, DS-08, provider; AI-T04 dan evaluasi manusia; G2/G4. |
| B09 / M5 | Ekspor owner-only dengan entry/continuation/timestamp; AI opsional dan terpisah; status, expiry dan cleanup sesuai keputusan; akses B ditolak. | DS-05, SR-02; T07/T10; G1 sesuai tahap dan G4. |
| B10 / M5 | Account deletion dengan konfirmasi, reauth, status jujur, retry idempotent, kanal selesai, cleanup dan pengecualian; restore tidak menghidupkan data terhapus. | DS-02/05/07, provider dan operations; T08/T10/T12; G1 sesuai tahap dan G4. |
| B11 / M6 | Semua layar/state P0, keyboard/screen reader/responsive, UX dan Constitution review, UAT, operasional, monitoring tanpa konten dan rollback siap. | B01–B10; PRD §26/31, UX §22/24; G3/G4. |

Semua kriteria adalah rencana; bukan hasil pengujian. Data nyata non-AI, STT, AI dan beta masing-masing mengikuti G1–G3 sesuai pemrosesan; G4 mensyaratkan seluruh P0. Pengujian jurnal tanpa AI bukan rilis MVP lengkap. Tidak ada estimasi sebelum platform, kapasitas dan dependensi diketahui.

## 6. Tindak lanjut dan change control

1. Review Product/UX atas SR-02–05/08 dan Product/Engineering/Security atas DS-01 serta SR-01/07/09; catat persetujuan atau revisi.
2. Review Privacy/Legal dan Operations atas lifecycle, usia, penyedia, retention dan mekanisme status; Safety memimpin protokol dan evaluasi AI.
3. Revisi dokumen sumber secara bernomor, perbarui referensi aktif dan jangan mengubah histori; setelah itu ulangi review semantik dan keterlacakan seluruh P0 bersama pemilik domain.
4. Lampirkan bukti bertanggal, build, lingkungan, konfigurasi, reviewer, hasil, temuan dan tindak lanjut pada setiap gate. **`G0` telah disetujui secara *self-review* (*Synthetic Only*) pada 2026-12-19; `G1–G4` tetap belum dinilai.**
