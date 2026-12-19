# Catatan kerja M0–M1: model jurnal dan akses data

**Status:** draft untuk diskusi, bukan keputusan, migration, atau bukti gate. Peran adalah usulan; pemilik dan reviewer aktual belum ditunjuk. G0–G4 belum dinilai. Gunakan hanya data sintetis; jangan aktifkan backend untuk data nyata berdasarkan catatan ini.

**Acuan:** Database Schema & Security Implementation Specification v.1.3 §3–4, §6–9 dan §11; Implementation & Release Plan v.1.2 §3–5; Experience Architecture & UX Specification v.1.3 S-05, S-08–S-10, S-19; Semantic Review & P0 Decision Backlog v.1.0 sebagai catatan historis. Jika bertentangan, eskalasi sesuai hierarki dokumen; catatan ini tidak mengubahnya.

## 1. Status dan batas desain

- DS-01: arah produk adalah Supabase Data API melalui server dengan sesi pengguna terverifikasi untuk operasi user-scoped; Drizzle Kit untuk schema/migration. Role, grants, RLS dan pengecualian belum disetujui atau diuji.
- DS-02: entry adalah catatan utama dan continuation bagian berurutan dengan parent yang sama; detail integritas, konkurensi, lineage dan deletion masih usulan.
- Prototipe saat ini hanya menyimpan teks fiktif dalam memori halaman. ID contoh bukan model database; belum ada Auth, database atau keamanan akses yang dapat diverifikasi.
- Arah produk awal: gunakan soft delete untuk penghapusan jurnal, sesuai keputusan pengguna 2026-12-18. TTL, SLA, masa pemulihan, provider, usia dan dasar hukum belum ditetapkan. Edit sumber menandai respons AI terdampak tanpa regenerasi otomatis adalah arah produk; desain lineage dan race belum selesai.

## 2. Paket kerja kecil

| ID | Tugas dan keluaran | Dependensi / bukti yang diperlukan | Status |
|---|---|---|---|
| M0-01 | Tunjuk pemilik Product, Data, Engineering, Security dan Privacy/Legal; catat wilayah dan target penggunaan. | Persetujuan peran dan konteks aktual; Plan-01. | Terbuka |
| M0-02 | Review model dan lifecycle pada §3; catat pilihan, alternatif, reviewer dan dampak UX. | DS-02, UX D-03/D-07; sebelum migration final. | Terbuka |
| M0-03 | Inventarisasi data aktif, turunan, cache, storage, backup dan provider; tentukan deletion/export dan retensi. | DS-05/07; Product, Operations dan Privacy/Legal. | Terbuka |
| M1-01 | Rinci operasi, role efektif, grants, RLS, views/functions dan pengecualian worker pada konfigurasi target. | DS-01; Engineering + Security; sebelum akses data final. | Terbuka |
| M1-02 | Setelah keputusan relevan, buat migration uji sintetis dan prosedur fresh/upgrade/forward-fix. | DS-02 dan review akses; Data T12; tidak untuk produksi. | Terbuka |
| M1-03 | Uji operasi dengan A, B, anonymous dan setiap jalur privilegi pada konfigurasi aktual. | Data T01–T03/T12; bukti build, konfigurasi, hasil dan reviewer. | Terbuka |
| M1-04 | Uji konflik, kegagalan save, pagination dan perubahan sumber; review hasil bersama UX. | DS-02/D-07; Data T05/T11. | Terbuka |

## 3. Pertanyaan model dan lifecycle untuk keputusan

| Area | Opsi yang perlu dibahas, bukan keputusan | Kriteria / dependensi |
|---|---|---|
| Struktur | Entry dan tabel continuation terpisah sesuai rancangan Data §3; bandingkan model bagian seragam bila ada kebutuhan terbukti. | Parent satu entry; pemilik sama; urutan stabil; bukan graph bebas. |
| Waktu dan urutan | Waktu server UTC dan tie-breaker ID acak diusulkan; tentukan arah urutan dan zona waktu. | Waktu pembuatan tetap saat edit; hasil stabil bila timestamp sama; fallback zona waktu ditentukan. |
| Identitas dan ownership | ID acak dan owner dari sesi terverifikasi; FK komposit adalah kandidat. | Input client bukan bukti owner; integritas parent dan otorisasi diuji terpisah. |
| Konkurensi | Bandingkan revision counter/optimistic concurrency dan alternatif; tentukan pengalaman konflik. | Dua perangkat tidak menimpa secara diam-diam; teks gagal tetap tersedia sesuai UX; uji race. |
| Hapus bagian/parent | Arah awal soft delete; putuskan cakupan continuation, AI/lineage, search, cache dan export; jangan mengasumsikan cascade atau recovery. | Review Product + Privacy/Legal + Operations atas konsekuensi, backup/provider, status dan komunikasi; T05/T08/T10. |
| Sumber AI berubah | Tentukan versi sumber dan sinkronisasi sebelum simpan/tampil; bedakan respons lama dan request in-flight. | AI-D05/D07 dan T04–T05; perubahan sumber saat request belum diputuskan. |
| Export/deletion akun | Tentukan format/snapshot, akses, expiry, retry, status pasca-logout dan rekonsiliasi restore. | DS-05; T07–T08/T12; tidak menjanjikan penghapusan menyeluruh sebelum terbukti. |

## 4. Matriks awal akses untuk review

Target ini bukan grants atau policy siap deploy. Setiap operasi juga memerlukan validasi input dan batas field, pengujian jalur aktual, serta kontrol storage dan job terpisah.

| Operasi | Anonymous | Owner terverifikasi | Pengguna lain | Catatan review |
|---|---|---|---|---|
| Baca/buat/edit/hapus entry | Tolak | Hanya milik sendiri sesuai lifecycle | Tolak | Owner dan atribut sistem tidak berasal dari input sebagai bukti. |
| Baca/buat/edit/hapus continuation | Tolak | Hanya milik sendiri, parent milik sendiri | Tolak | Uji parent lintas akun dan perubahan owner/parent; constraint bukan pengganti RLS. |
| Search | Tolak | Hanya konten asli dan continuation milik sendiri | Tolak | Aturan kecocokan terbuka; indeks/snippet sensitif. |
| Export/status/file dan deletion | Tolak | Hanya melalui alur sah sesuai keputusan | Tolak | Reauth, storage, expiry dan worker perlu desain tersendiri. |
| AI/lineage | Tolak | Baca sendiri; generasi melalui alur eksplisit dan izin berlaku | Tolak | Tidak ada AI pada save; tidak ada retrieval lintas entry P0. |

Worker dan operasi berprivilege belum memiliki hak yang disetujui: inventarisasi tujuan, identitas, akses minimum, audit tanpa konten, jalur bypass dan tes sebelum dipakai. Periksa grants selain RLS, role efektif, owner/BYPASSRLS, fungsi/view dan service credentials. Untuk koneksi langsung yang disetujui secara khusus, uji context transaction, pool reuse dan pembersihan context; jangan anggap identitas otomatis diteruskan.

## 5. Rencana bukti minimum — belum dijalankan

1. Data T01–T03: A CRUD; B dan anonymous tidak memperoleh data; manipulasi owner, parent dan field sistem ditolak pada semua jalur relevan. Uji views/functions dan privilege aktual.
2. Data T11: dua edit bersamaan, waktu sama dan kegagalan save; konflik terlihat, urutan stabil, teks belum tersimpan tidak diam-diam hilang.
3. Data T05/T07–T08/T10: setelah kebijakan disetujui, uji dampak edit/delete pada turunan, export, akses file, retry, backup dan restore tanpa resurrection.
4. Data T12: fresh migration dan upgrade pada lingkungan sintetis, grants/policies, forward-fix atau rollback serta restore; catat keterbatasan.
5. Setiap hasil mencatat tanggal, build, lingkungan, konfigurasi, reviewer, hasil, temuan dan tindak lanjut. Tes prototipe browser bukan bukti isolasi database atau kelulusan G0–G4.

## 6. Keputusan yang diperlukan sebelum langkah berisiko

Sebelum migration final: selesaikan DS-02 serta keputusan lifecycle yang berdampak pada schema; review DS-01 untuk jalur dan privilege yang akan diimplementasikan. Sebelum data nyata: penuhi dan dokumentasikan G1 untuk pemrosesan relevan, termasuk Privacy/Legal, keamanan, hak data dan operasional. G2 diperlukan sebelum AI menerima data nyata; G3/G4 berlaku untuk beta dan rilis sesuai Plan §5. Belum ada persetujuan atau hasil gate yang dicatat di sini.
