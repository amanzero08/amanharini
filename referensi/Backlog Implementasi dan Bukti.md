# Backlog implementasi dan bukti

Status kerja berdasarkan Implementation & Release Plan v.1.2; dokumen ini bukan persetujuan, keputusan arsitektur final, atau penilaian gate. Pemilik dan reviewer aktual belum ditunjuk. Gunakan hanya data sintetis; jangan deploy untuk pengguna atau memasukkan data pribadi.

| Milestone | Status saat ini | Pekerjaan / bukti yang masih diperlukan |
|---|---|---|
| M0 | Parsial | Tunjuk pemilik dan reviewer; review lintas dokumen; selesaikan backlog P0 dan keputusan DS-01–DS-08, Plan-01 beserta bukti domain. |
| M1 | Parsial: fondasi Next.js dan tes browser lokal | Review role, grants, RLS, privilege dan jalur akses; setelah keputusan relevan implementasikan Auth, session, model dan migration; uji fresh/upgrade dan isolasi A/B/anonymous pada konfigurasi target. |
| M2 | Parsial: simulasi jurnal dan soft delete dalam memori | Rinci lifecycle soft delete dan penghapusan permanen, serta tetapkan search dan konkurensi; implementasikan penyimpanan terotorisasi, kegagalan dan konflik; uji isolasi dan dampak edit/delete. Tes prototipe bukan bukti keamanan atau persistensi. |
| M3 | Parsial: simulasi review transkrip lokal tanpa mikrofon/STT | Tentukan browser, STT, izin dan lifecycle audio; implementasikan rekam/stop/review/fallback dan uji cleanup serta failure; review provider sebelum data nyata. |
| M4 | Parsial: simulasi respons tetap lokal, bukan AI/provider | Tentukan provider, consent/revoke, lineage, safety dan evaluasi sintetis; implementasikan serta uji AI-T01–T09 dan race; G2 sebelum data nyata. |
| M5 | Belum diimplementasikan | Putuskan dan implementasikan export, deletion, retention, backup/restore dan operasi; uji retry, partial failure dan restore sesuai kebijakan yang disetujui. |
| M6 | Belum dimulai | Integrasi seluruh P0, UAT, aksesibilitas, keamanan, privasi, safety dan operasi; kumpulkan bukti pada konfigurasi rilis dan keputusan go/no-go. |

Rincian review dan skenario uji M1 tersedia di `D:\projects\amanharini_newconcept\referensi\Rencana Review dan Uji Akses M1.md`. Pengguna menyatakan telah mereview; sebagian skenario Auth/Data API dan fresh/upgrade SQL eksperimental telah dijalankan lokal. Ini bukan persetujuan lintas fungsi atau bukti konfigurasi target.

G0–G4 **belum dinilai**. Catatan uji lokal hanya membuktikan perilaku yang diuji pada lingkungan tersebut, bukan persetujuan gate, isolasi database, kesiapan provider atau kepatuhan. Untuk setiap keputusan atau gate catat sumber, alternatif, pemilik, reviewer, tanggal, build/konfigurasi, hasil, temuan dan tindak lanjut sesuai Plan §8.
