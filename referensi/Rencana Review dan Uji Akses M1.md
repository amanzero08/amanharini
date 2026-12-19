# Rencana review dan uji akses M1

**Status: rencana kerja; sebagian skenario diuji secara eksperimental lokal, bukan bukti penyelesaian M1.** Pengguna menyatakan telah mereview rencana. Belum ada migration atau integrasi autentikasi/backend aplikasi. Gunakan hanya lingkungan terisolasi dan data sintetis. G0–G4 belum dinilai.

### Hasil awal 18 Desember 2026

`D:\projects\amanharini_newconcept\supabase\experiments\data-api-test.mjs` membuat tabel eksperimen dan dua akun sintetis sementara. Dengan sesi Auth lokal dan Data API langsung, A dapat membuat dan membaca entry dan continuation; B tidak dapat membaca, memperbarui atau menghapus keduanya, memalsukan owner entry, atau membuat continuation dengan parent A. Anonymous ditolak pada pembacaan; isi A diperiksa kembali setelah percobaan B. Ini mencakup sebagian M1-A01–A04, bukan seluruh matriks. Uji awal PATCH tanpa filter ditolak HTTP 400; setelah memakai filter ID eksplisit, uji ulang lulus. Cleanup dilakukan sesudah tes. Tes SQL terpisah menggunakan rollback.

Uji tambahan `D:\projects\amanharini_newconcept\supabase\experiments\migration-test.mjs` menerapkan dua revisi SQL eksperimental pada dua database sintetis sementara PostgreSQL 17.6: jalur fresh dan upgrade lulus, satu baris baseline tetap ada, serta pemeriksaan terbatas grants, RLS dan parent lintas owner lulus. Database ini menggunakan stub `auth.uid()`, bukan Auth atau konfigurasi Supabase target; SQL tidak berada pada direktori migration dan bukan Drizzle. Ini bukan T12 lengkap. Kolom `deleted_at` tidak menyembunyikan baris atau menerapkan lifecycle.

Belum diuji jalur server aplikasi, sesi invalid/kedaluwarsa, seluruh operasi owner/anonymous, perubahan ownership/parent, efek samping melalui pemeriksaan privileged menyeluruh, migration target fresh/upgrade, lifecycle, konkurensi, atau keamanan produksi. Tabel sementara bukan desain final. Service-role digunakan hanya untuk administrasi akun sintetis; bukan jalur data pengguna. Vector lokal masih restart karena gagal mengakses Docker logs (`Network unreachable`); drive C: tersisa sekitar 1 GB. Jangan gunakan data pribadi.

Acuan: `D:\projects\amanharini_newconcept\referensi\Catatan Kerja M0-M1 Data dan Akses.md`, Database Schema & Security Implementation Specification v.1.3 §3–4, §7–9, dan Implementation & Release Plan v.1.2. Jika terdapat perbedaan, eskalasi; dokumen ini tidak mengubah keputusan sumber.

## 1. Keputusan dan persiapan

1. Product menunjuk pemilik dan reviewer Engineering, Security, Data, serta Privacy/Legal; catat lingkungan dan tujuan penggunaannya. Belum ditunjuk.
2. Engineering dan Security mereview jalur DS-01: Data API melalui server dengan sesi terverifikasi adalah arah yang telah dipilih, tetapi identitas, role efektif, grants, RLS, fungsi/view, dan pengecualian belum disetujui. Drizzle diusulkan untuk schema/migration, bukan akses user-scoped default.
3. Product, Data, dan Engineering menyelesaikan DS-02: struktur parent, ownership, revisi/konflik, urutan, serta konsekuensi soft delete dan lineage. Privacy/Legal dan Operations meninjau lifecycle dan retensi. Arah soft delete bukan keputusan TTL, pemulihan, atau penghapusan permanen.
4. Hanya setelah keputusan relevan, siapkan lingkungan uji terisolasi, akun A dan B sintetis, sesi anonymous serta sesi tidak valid/kedaluwarsa, dan mekanisme reset. Jangan menaruh token atau isi catatan dalam bukti.

## 2. Matriks skenario untuk diterjemahkan menjadi tes terhadap jalur aktual

| ID | Skenario | Hasil yang harus dibuktikan |
|---|---|---|
| M1-A01 / T01 | A membuat, membaca, mengubah dan menghapus entry A melalui jalur yang disetujui. | Operasi hanya memengaruhi entry A; field sistem dikendalikan sesuai desain. |
| M1-A02 / T01 | B dan anonymous mencoba membaca, mengubah dan menghapus entry A, termasuk daftar dan pencarian. | Tidak ada isi A yang dikembalikan atau berubah; verifikasi kondisi database juga, bukan hanya respons UI. |
| M1-A03 / T02 | A membuat dan mengelola continuation pada parent A; B dan anonymous mencoba akses ke continuation A. | Operasi owner sah berhasil; akses lain tidak mengungkap atau mengubah data. |
| M1-A04 / T02–T03 | A mengirim owner B, parent B, atau mengubah owner/parent dan field sistem lewat setiap jalur yang menerima input. | Perubahan tidak sah ditolak atau tidak diterapkan sesuai kontrak; tidak muncul child lintas owner. Uji constraints dan authorization secara terpisah. |
| M1-A05 / T03 | Ulangi akses langsung yang tersedia, fungsi dan views; cek role efektif, grants, RLS, owner/BYPASSRLS dan kredensial privileged. | Tidak ada jalur tanpa otorisasi; setiap pengecualian tercatat, dibatasi dan diuji. |
| M1-A06 / T03 | Uji sesi hilang, tidak valid dan kedaluwarsa; logout dan pergantian A ke B. | Tidak ada akses lanjutan atas dasar identitas lama; tidak ada kebocoran melalui cache atau context reuse yang diuji. |
| M1-A07 / T12 | Fresh migration dan upgrade dari baseline yang disetujui, dengan konfigurasi grants/policies target. | Hasil dan integritas sesuai rancangan; buktikan forward-fix/rollback yang benar-benar didukung. |
| M1-A08 / T11 | Dua editor dengan revisi sumber sama, termasuk kegagalan simpan. | Tidak ada overwrite diam-diam; UI mempertahankan teks yang gagal, dan konflik ditangani sesuai keputusan UX. |

Untuk setiap skenario, uji hasil sukses dan penolakan; jangan menganggap status HTTP tertentu membuktikan tidak ada efek samping. Batasi output ke ID sintetis dan hasil agregat. Worker, storage, export dan deletion akun memerlukan matriks terpisah setelah desainnya tersedia; bukan cakupan bukti di atas.

## 3. Template bukti per eksekusi

- ID dan revisi skenario; tanggal; pelaksana dan reviewer.
- Commit/build atau hash artefak, versi migration, lingkungan terisolasi, versi layanan dan konfigurasi relevan yang disanitasi.
- Identitas/role sintetis dan jalur akses yang diuji; prasyarat dan langkah reproduksi tanpa secrets atau konten pribadi.
- Hasil yang diharapkan, hasil aktual, pemeriksaan efek samping, pass/fail/blocked, tautan artefak aman.
- Temuan, tingkat keparahan yang disetujui, pemilik tindak lanjut, dan hasil uji ulang.

## 4. Batas dan urutan berikutnya

Rencana tes ini bukan bukti isolasi. Tes browser in-memory tidak menggantikan pengujian konfigurasi database dan jalur server. Sesudah review keputusan: implementasikan migration sintetis dan Auth/session sesuai rancangan; jalankan matriks dan T12; tutup temuan dan kumpulkan review sebelum menilai G1. Lalu lanjutkan M2 pada lifecycle, penyimpanan, failure/konflik dan pencarian. M3–M5 tetap bergantung pada keputusan voice/provider, consent/safety, serta hak data masing-masing; tidak ada data nyata atau deploy pengguna sebelum gate yang berlaku.
