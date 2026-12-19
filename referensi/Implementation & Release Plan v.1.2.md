# AMANHARINI

## Implementation & Release Plan

**Version:** 1.2  
**Status:** Proposed — untuk pembahasan; bukan jadwal, persetujuan rilis, atau bukti implementasi  
**Date:** 2026-12-18  
**Scope:** urutan implementasi dan kesiapan rilis MVP responsive web/PWA  
**Acuan:** Product Philosophy & Experience Constitution v.1.0; Product Strategy & MVP PRD v.1.3; Experience Architecture & UX Specification v.1.3; AI Behavior & System Specification v.1.2; Database Schema & Security Implementation Specification v.1.3; Technical Architecture & Engineering Blueprint v1.3.

## 1. Purpose and Authority

Rencana ini mengubah kebutuhan menjadi paket kerja, dependensi, bukti dan gate; tidak menggantikan acceptance criteria atau hierarki pada PRD §30. Constitution dan dokumen yang lebih tinggi tetap berlaku. Spesifikasi masih proposed dan keputusan produk yang disetujui pengguna bukan persetujuan Security, Privacy/Legal, Safety atau bukti uji. Jika sumber bertentangan, catat lokasi dan eskalasi; jangan menyelesaikannya diam-diam melalui implementasi.

**Status awal:** belum ada bukti implementasi, hasil pengujian, keputusan provider final, tanggal, kapasitas, anggaran atau penugasan personel dalam dokumen ini. Peran yang disebut adalah usulan, bukan orang yang telah ditunjuk. Semua milestone dan gate di bawah **belum dinilai**. Estimasi dibuat setelah kapasitas dan keputusan blocking diketahui.

## 2. Scope and Boundaries

P0 lengkap mengikuti PRD §12 dan §14: authentication, profil/preferensi dasar, text dan voice-to-text, timestamp, timeline dan detail, edit/delete, continuation, basic search, respons dasar Thoughtful Companion, kontrol AI/privacy, data privat, export, account deletion, error handling dan aksesibilitas. P0 bukan daftar yang dapat dikurangi oleh urutan fase di sini.

Simpan saja tidak memanggil AI. P0 memberikan paling banyak satu respons dasar per permintaan eksplisit dan izin yang berlaku; permintaan baru harus eksplisit, tanpa thread atau riwayat chat otomatis. Konteks dibatasi entry saat ini dan bagian continuation terkait yang relevan dan dijelaskan; tidak ada retrieval lintas entry. Refleksi mendalam adalah P1. Gemini kandidat evaluasi, bukan provider terpilih; data pengguna tidak digunakan untuk training model MVP. Perilaku revoke, safety dan perubahan sumber mengikuti AI-D01–AI-D07 dalam PRD dan spesifikasi AI.

P1/P2 dan fitur di luar MVP mengikuti PRD; tidak dijadwalkan dalam baseline ini. Pengujian jurnal tanpa AI secara terpisah dapat dilakukan setelah kontrol relevan untuk data yang digunakan siap, tetapi **bukan rilis MVP** dan tidak menghapus kewajiban AI P0.

## 3. Delivery Approach and Milestones

Fase adalah urutan dependensi, bukan komitmen tanggal. Pekerjaan dapat paralel bila batas data dan gate dipenuhi. Gunakan data sintetis untuk prototipe dan evaluasi awal; data nyata, termasuk data tim internal, tidak otomatis aman hanya karena lingkungan disebut development atau private beta.

| Milestone | Paket kerja dan dependensi | Bukti / exit yang diusulkan |
|---|---|---|
| M0 — Alignment | Review lintas dokumen dan keputusan §4; inventaris P0 dan sistem/data; tentukan penanggung jawab, lingkungan dan kriteria uji. | Konflik dan keputusan blocking tercatat dengan pemilik dan gate; backlog P0 tertelusur, belum berarti semua keputusan selesai. |
| M1 — Foundation & isolation | Setelah DS-01/DS-02 yang relevan ditetapkan: setup proyek, CI, secrets, Auth/session, model dan migration awal; server authorization, role/grants/RLS, storage. | Build dan migration baru/upgrade diuji pada konfigurasi target; akun A/B dan anonymous tidak memperoleh data pihak lain; privilege/bypass dan context reuse diuji. |
| M2 — Journal core | Text capture, timestamp, timeline/detail, edit/delete, continuation dan search; tentukan aturan search, konflik dan lifecycle terlebih dahulu. | Alur inti dan kegagalan save teruji end-to-end; search mencakup entry dan continuation milik sendiri; isolasi dan dampak edit/delete teruji. |
| M3 — Voice P0 | Tentukan dukungan browser, STT dan lifecycle audio; rekam, izin, stop, transkripsi, review/edit dan fallback. Dapat berjalan paralel dengan M2. | Test perangkat/browser target dan denied/cancel/fail/success; cleanup audio termasuk kegagalan terbukti sesuai kebijakan; sebelum data nyata ke STT penuhi due diligence dan izin relevan. |
| M4 — AI P0 | Secara paralel, adapter dan evaluasi dengan data sintetis; selesaikan provider, izin, context builder, source lineage, output/safety dan kontrol revoke. | Bukti AI-T01–T09 dan T04–T05, termasuk race dan review Safety/Privacy; gate AI data nyata §5 harus lulus sebelum input nyata. |
| M5 — Data rights & operations | Rancang dan bangun export, deletion, retention, backup/restore, monitoring dan incident response; mulai desain sejak M0, implementasi mengikuti keputusan lifecycle. | Export pemilik dengan/tanpa AI; deletion idempotent, partial failure/retry dan restore diuji; status serta pengecualian dijelaskan. |
| M6 — Integrated readiness & MVP release | Integrasikan semua P0, UX/accessibility, quality dan operational readiness; tutup temuan dan kumpulkan bukti gate. | UAT dan semua gate PRD §26/§31 serta §5 lulus pada konfigurasi rilis; keputusan go/no-go tercatat. |

## 4. Decisions and Critical Dependencies

Status berikut terbuka kecuali ditandai keputusan arah produk. Peran dan rekomendasi bukan penugasan atau persetujuan final.

| Referensi | Pertanyaan yang harus diselesaikan | Pemilik usulan | Batas keputusan |
|---|---|---|---|
| DS-01 | Arah produk: Data API user-scoped default; Drizzle untuk schema/migration dan pengecualian terinventarisasi. Roles, grants, RLS, context propagation, worker privilege dan bypass masih memerlukan review serta tes. | Engineering + Security | Sebelum implementasi akses data final. |
| DS-02 / D-03 / D-07 | Integritas entry/continuation, concurrency, lineage, parent/source deletion dan respons turunan; edit menandai respons lama tanpa regenerasi sudah diputuskan. | Product + Data + Engineering + Privacy | Sebelum migration/lifecycle final. |
| DS-03 / D-05 | Konteks P0 dan revoke sudah diputuskan; rancang pemilihan, ukuran, bukti izin, sinkronisasi dan race ketika sumber berubah. | Product + AI + Privacy + Engineering | Sebelum context builder final dan data nyata. |
| DS-04 / D-02 / D-06 | Evaluasi dan pilih provider AI/STT; kontrak/config no-training MVP, lokasi, subprocessors, retensi, deletion, audio TTL dan browser/bahasa yang didukung. | Privacy/Legal + Engineering + UX | Sebelum mengirim data nyata ke masing-masing provider; dukungan voice sebelum beta. |
| DS-05 / D-03 / D-04 / D-07 | Format/snapshot/TTL export; cakupan deletion, SLA yang mampu dipenuhi, status pasca-logout, backup/restore dan bukti minimum. | Product + Operations + Privacy/Legal | Sebelum workflow final dan beta. |
| DS-06 / D-07 | Kecocokan kata/frasa, normalisasi, zona waktu, konflik lintas perangkat dan dataset bahasa. | Product + Engineering | Sebelum finalisasi search. |
| DS-07 / D-09 | Dasar hukum, bukti izin, kebijakan privasi, usia dan pengecualian retensi sesuai wilayah yang dipilih. | Privacy/Legal + Product | Sebelum pemrosesan data nyata/peluncuran sesuai kebutuhan hukum. |
| DS-08 / D-08 | Taksonomi risiko, fallback, sumber bantuan terverifikasi, pelaporan, evaluasi dan pemilik safety; disclaimer bukan protokol. | Safety + AI + Legal + Product | Sebelum AI menerima data nyata. |
| Plan-01 | Tetapkan pemilik aktual, kapasitas, anggaran, target platform, wilayah, fase peserta dan kriteria kuantitatif berdasarkan bukti. | Product + Engineering + Operations | Sebelum komitmen jadwal atau rekrutmen. |

Tindak lanjut temuan: PRD v1.2 §15.5 dan §19 memperjelas bahwa thread, riwayat chat dan retrieval lintas entry bukan P0; referensi aktif diperbarui pada UX, Blueprint dan Data v1.2. Catatan revisi historis tetap merekam kondisi saat dibuat. Ini penyelarasan tekstual terarah, bukan bukti review semantik menyeluruh atau validasi lintas fungsi; rincian teknis DS-01 dan keputusan DS-02–DS-08 tetap terbuka.

## 5. Stage Gates and Evidence

Setiap gate berstatus **belum dinilai**. Bukti harus menyebut build/commit, konfigurasi dan lingkungan, tanggal, hasil, temuan dan reviewer; bukti sintetis tidak membuktikan perilaku sistem produksi. Checklist berikut melengkapi, bukan menggantikan seluruh PRD §26 dan §31.

### G0 — Prototype / synthetic only

- Lingkungan dan akun uji terisolasi; data sintetis, tanpa secret atau konten nyata dalam fixture/log. Penggunaan provider eksternal untuk contoh sintetis tetap mematuhi kebijakan organisasi dan kontrak.
- Prototipe dapat menguji UX dan model tanpa mengklaim bahwa privacy, deletion atau safety sudah siap.

### G1 — Sebelum pemrosesan data nyata non-AI atau STT

- Privacy/Legal menyetujui dasar pemrosesan, informasi pengguna dan retensi sesuai tahap serta wilayah; sistem, data sementara, backup dan vendor diinventarisasi.
- Security dan Engineering meninjau akses, identitas, isolasi, secret dan observability; tes A/B, anonymous dan jalur berprivilege yang berlaku lulus. Export/deletion dan pemulihan harus tersedia atau ditangani sesuai kebijakan yang disetujui untuk tahap uji; jangan menjanjikan hak yang belum operasional.
- Untuk STT secara khusus: provider dan konfigurasi ditinjau, pemrosesan/retensi audio dijelaskan, izin relevan tersedia, dan cleanup berhasil/gagal/batal diuji. Gate ini tidak memberi izin memakai data nyata untuk AI companion.

### G2 — Sebelum AI menangani data nyata

- G1 yang relevan terpenuhi; pilih provider setelah due diligence, bukti kontrak dan konfigurasi aktual, termasuk verifikasi data pengguna tidak untuk training MVP, retensi, lokasi, subprocessors dan deletion.
- Safety, Legal dan Product menyetujui protokol risiko/fallback dan sumber bantuan terverifikasi sesuai wilayah; lakukan evaluasi perilaku dengan rubric, ukuran sampel dan ambang yang ditetapkan sebelum uji. Disclaimer saja tidak cukup.
- Uji izin eksplisit, minimalisasi L0/L1, isolasi, output dan prompt injection, revoke/account deletion in-flight, source version dan race. Upayakan pembatalan; hasil belum tampil tidak disimpan/ditampilkan setelah revoke atau deletion; pembatalan provider tidak dijamin. Temuan kritis ditutup dan diuji ulang.
- Audit payload, log dan monitoring; prompt/jurnal/transkrip/hasil AI/query tidak masuk log. Catat keputusan dan bukti Safety, Privacy/Legal dan Engineering sebelum mengaktifkan alur.

### G3 — Private beta yang melibatkan peserta nyata

- Tentukan tujuan, peserta, cakupan, batasan, data, durasi dan kanal dukungan; informasi dan izin riset terpisah dari izin AI. Penuhi G1/G2 untuk setiap pemrosesan yang diaktifkan.
- Uji flow yang tersedia, aksesibilitas, privacy, pemulihan dan deletion/status sesuai kebijakan tahap tersebut; sediakan on-call dan rollback. Jika AI belum tersedia, komunikasikan bahwa ini uji jurnal terbatas, bukan MVP selesai.
- Kriteria rekrutmen, ambang keberhasilan dan pemilik harus disetujui sebelum mulai; catat masalah dan tindak lanjut tanpa mengumpulkan isi jurnal secara default.

### G4 — MVP go/no-go

- Seluruh P0, termasuk voice, basic AI, export dan account deletion, serta PRD §26 dan §31 terpenuhi; UX dan Constitution review, UAT dan aksesibilitas diselesaikan pada perangkat/browser yang disetujui.
- T01–T12 pada Data Specification dan AI-T01–AI-T09 pada AI Specification dijalankan sesuai relevansi dan lulus; role/grants/RLS aktual, storage, backup/restore, provider dan seluruh jalur privilese disertakan. Tutup dan uji ulang temuan kritis keamanan, privasi, kehilangan data dan safety.
- Privacy/Legal, Safety, Product, UX, Engineering/Security dan Operations meninjau bukti sesuai domain dan mencatat persetujuan, blocker serta batasan; pemilik aktual harus ditunjuk. Tidak ada waiver sepihak terhadap Constitution/PRD atau kewajiban hukum.
- Deployment, rollback/forward-fix, incident response, dukungan dan monitoring siap. Keputusan no-go jika bukti tidak lengkap atau gate wajib gagal; penjadwalan ulang bukan pengecualian.

## 6. Verification and Traceability

| Kebutuhan / sumber | Paket kerja | Bukti minimum yang direncanakan |
|---|---|---|
| FR-01–08, FR-11; UX capture/journal | M1–M2 | Integrasi Auth dan session; CRUD/continuation; kegagalan save; pencarian kata/frasa pada kedua jenis konten; Data T01–T03, T06, T11. |
| FR-03 voice | M3 | Browser target, izin mikrofon, stop, koreksi transkrip, kegagalan dan pembersihan audio; T09. |
| FR-09, FR-12 dan AI-D01–D07 | M4 | AI-T01–T09; T04–T05; hasil evaluasi manusia dan approval safety; izin/revoke dan sumber diuji pada konfigurasi aktual. |
| FR-13/14 dan lifecycle | M5 | T07–T08, T10, T12; ekspor dengan/tanpa AI, status, retry, storage, backup/restore dan pengecualian retensi. |
| PRD §26/§31, UX §22/24 | M6 | Bukti UAT, accessibility, security/privacy, performa, operasional dan Product Constitution review; catat lingkungan, temuan, perbaikan dan persetujuan. |

Skenario di atas adalah rencana, bukan hasil. Ukuran sampel, browser/perangkat, metrik, ambang performa dan definisi tingkat keparahan perlu disetujui sebelum evaluasi. Tidak mengukur keberhasilan dengan streak, tekanan penggunaan atau isi jurnal dalam analytics.

## 7. Deployment, Incident and Recovery

1. **Sebelum deploy:** tinjau perubahan aplikasi, konfigurasi, provider/model/prompt dan migration sebagai satu paket; uji upgrade dan rollback atau forward-fix pada staging, serta backup/restore terisolasi. Tentukan pemilik dan kanal komunikasi.
2. **Deploy:** batasi hak, gunakan secret server-side dan mekanisme release tervalidasi; verifikasi health, authorization, flow P0 dan konfigurasi aktual. Hindari fixture atau log berisi data pengguna.
3. **Stop/rollback:** untuk dugaan kebocoran, pelanggaran izin, kehilangan data atau output berbahaya, hentikan alur terdampak, jaga jurnal bila aman dan eskalasi ke incident owner. Nonaktifkan AI bila perlu; feature flag bukan pengganti authorization. Menonaktifkan AI tidak menjadikan MVP lengkap jika AI P0 tidak tersedia.
4. **Recovery:** ikuti runbook yang disetujui; jangan rollback migration secara destruktif tanpa analisis. Uji restore dan rekonsiliasi deletion agar data/akun yang dihapus tidak muncul kembali. Dokumentasikan pengecualian backup/provider dan komunikasi yang jujur.
5. **Pascarilis:** pantau status layanan, error, kegagalan export/deletion, izin dan insiden menggunakan metadata minimum; lakukan review berkala provider/model, kontrol, safety dan akses. Jangan mencatat isi jurnal, prompt, output, transkrip atau query.

## 8. Governance, Cadence and Decision Record

Usulan ritme setelah peran ditetapkan: review dependensi dan risiko setiap minggu; review gate pada akhir milestone; review incident segera sesuai tingkat keparahan. Tidak ada tanggal atau durasi fase disetujui. Perkiraan diberikan setelah scope, kapasitas, hasil discovery dan dependensi diketahui; dokumentasikan asumsi serta rentang, bukan tanggal pasti tanpa dasar.

Setiap keputusan/release record mencatat: ID dan sumber kebutuhan, keputusan atau blocker, alternatif dan alasan, pemilik serta reviewer, tanggal, lingkungan/build, tautan bukti, hasil pengujian, temuan terbuka, dampak pengguna, tindak lanjut dan status go/no-go. Jika terjadi perubahan scope atau gate, ikuti PRD §30 dan revisi dokumen terdampak; jangan menganggap draft ini menyetujui perubahan.

## 9. Immediate Next Actions

1. Product dan pemilik dokumen meninjau penyelarasan §4 dan melanjutkan review semantik lintas dokumen serta validasi lintas fungsi.
2. Bentuk backlog P0 dari PRD/UX, identifikasi tugas dan acceptance evidence; tetapkan pemilik aktual dan definisi tingkat keparahan.
3. Tindak lanjuti arah DS-01 dengan review risiko dan rencana pengujian; selesaikan DS-02 dan lifecycle sebelum migration final.
4. Mulai due diligence AI/STT dan protokol safety secara paralel menggunakan data sintetis; tentukan rubrik evaluasi sebelum menjalankannya.
5. Sepakati tahapan pengguna nyata, hak data, platform, kapasitas dan kriteria go/no-go sebelum menyusun estimasi atau merekrut peserta.

## 10. Change Control

| Version | Date | Status | Change |
|---|---|---|---|
| 1.0 | 2026-12-18 | Proposed | Rencana awal milestone, dependensi, gate dan bukti; belum ada implementasi, hasil uji atau persetujuan rilis. |
| 1.1 | 2026-12-18 | Proposed | Mencatat tindak lanjut temuan dan memperbarui acuan; review semantik menyeluruh dan gate tetap terbuka. |

## Catatan revisi 2026-12-18

Revisi ini menindaklanjuti semantic review SR-01–SR-09 dan menyelaraskan acuan aktif. Versi sebelumnya dan catatan historis dipertahankan. Status tetap Proposed; review domain, keputusan terbuka, pengujian dan gate tidak otomatis selesai. Lihat Semantic Review & P0 Decision Backlog v.1.0 untuk keterlacakan dan batas review.
