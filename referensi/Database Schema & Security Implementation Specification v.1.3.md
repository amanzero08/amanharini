# AMANHARINI

## Database Schema & Security Implementation Specification

**Version:** 1.3  
**Status:** Proposed — untuk pembahasan, belum disetujui atau siap diterapkan  
**Scope:** MVP data model, authorization, lifecycle, migration dan verification  
**Governing document:** Product Philosophy & Experience Constitution v.1.0  
**Related:** Product Strategy & MVP PRD v.1.3; Experience Architecture & UX Specification v.1.3; Technical Architecture & Engineering Blueprint v1.3; AI Behavior & System Specification v.1.2 (proposed).

---

## 1. Purpose and Boundaries

Dokumen ini menerjemahkan kebutuhan data dan keamanan MVP ke rancangan untuk ditinjau. Constitution adalah otoritas tertinggi; hierarki lengkap mengikuti PRD §30. PRD menentukan prioritas, UX menentukan pengalaman, blueprint memberikan arah arsitektur, dan dokumen ini merinci usulan desain data/security. Jika ada pertentangan, catat dan eskalasi; jangan diam-diam mengubah dokumen yang lebih tinggi.

**Bukan:** persetujuan legal, bukti kepatuhan, migration siap produksi, spesifikasi lengkap perilaku AI, atau keputusan provider. AI Behavior & System Specification v1.2 mencatat keputusan produk AI-D01–AI-D07; interaksi pengguna tetap di UX v1.3. Kesesuaian operasional dan review lintas fungsi tetap diperlukan. Rancangan data/security dan pengujian nyata masih memerlukan review.

### 1.1 Decision status

- **Acuan:** private by default; pemisahan tulisan pengguna dan AI; P0 capture, voice-to-text, continuation, basic search, kontrol AI, export dan account deletion; pengguna tidak wajib menggunakan AI.
- **Usulan:** model, nama tabel, aturan integritas, workflow, dan strategi akses di bawah. Belum menjadi keputusan implementasi.
- **Keputusan produk:** AI-D01–AI-D07 pada PRD v1.3 disetujui pengguna; detail dan validasi lintas fungsi tetap diperlukan.
- **Terbuka:** bagian yang belum diputuskan pada §11 dan UX D-02–D-09, termasuk retensi, provider final, role dan cakupan deletion. Rancangan tidak dianggap disetujui hanya karena dicontohkan di sini.

### 1.2 Design principles

Minimalkan data dan akses; verifikasi pemilik di server dan database; pisahkan konten asli dan interpretasi; jangan log isi jurnal, prompt, transkrip, respons AI atau query pencarian; jangan membuat tabel fitur masa depan tanpa kebutuhan. Kegagalan AI/STT tidak boleh menyebabkan hilangnya catatan yang berhasil disimpan.

---

## 2. Scope and Data Inventory

| Kategori | Data / tempat | MVP dan batas |
|---|---|---|
| Identitas | Supabase Auth dan profil aplikasi | Identitas diverifikasi; password/credential tidak disalin ke profil. |
| User content | Entry dan continuation, termasuk transkrip yang disetujui pengguna | Konten asli privat; timestamp UTC dan tampilan zona waktu. |
| AI content | Respons terpisah dan lineage minimal | Hanya pemrosesan yang diizinkan; bukan fakta atau tulisan pengguna. |
| Preferences / permission | Pengaturan AI; bukti persetujuan bila diperlukan | Preferensi tidak otomatis menjadi bukti dasar hukum atau consent. Retrieval historis lintas entry tidak tersedia pada P0. |
| Operational | Status export/deletion dan metadata minimal | Tidak menyimpan isi arsip di log/status. Format dan retensi terbuka. |
| Transient | Audio, file export, antrean, cache, request provider | Inventaris per sistem wajib sebelum data nyata; tidak diasumsikan dihapus bersama baris database. |
| Backup / log / provider | Backup, observability, AI/STT dan subprocessors | Retensi, lokasi, penghapusan dan pengecualian harus diverifikasi dan dijelaskan. |

Goodness Tree, derived insights, semantic embeddings, community dan lampiran permanen tidak dirancang sebagai tabel MVP. Tidak ada lokasi wajib; perekaman tidak berarti audio disimpan permanen. Analytics, bila ada, harus terpisah dan minimal.

---

## 3. Proposed Conceptual Model

```text
Supabase Auth user 1 ── 0..1 profile / settings
Auth user 1 ── N entries 1 ── N continuations
Auth user 1 ── N AI reflections ── 1 entry
AI reflection ── N authorized source references (when applicable)
Auth user 1 ── N permission events / export requests / deletion requests
```

Satu entry adalah pengalaman utama; continuation adalah bagian berurutan dengan waktu sendiri, bukan graph bebas. Setiap child harus memiliki pemilik yang sama dengan parent. Referential integrity saja tidak menggantikan authorization. Nama, tipe, dan constraints adalah rancangan; `uuid` identifier acak, `timestamptz` waktu server UTC, dan semua kolom wajib kecuali ditandai nullable.

### 3.1 Data dictionary

| Entitas usulan | Field utama dan tipe | Integritas / tujuan |
|---|---|---|
| `profiles` | `user_id uuid` PK; `display_name text?`; `timezone text?`; `locale text?`; `created_at timestamptz`; `updated_at timestamptz` | `user_id` merujuk identitas Auth; satu profil per pengguna; hanya data minimum. Zona waktu valid dengan fallback terdokumentasi. |
| `user_settings` | `user_id uuid` PK; `ai_enabled boolean`; `updated_at timestamptz` | Satu per pengguna; default konservatif `false` sebagai usulan. Bukan catatan legal consent. Tidak ada field atau toggle retrieval lintas entry untuk P0; fitur mendatang memerlukan keputusan dan desain baru. |
| `entries` | `id uuid` PK; `user_id uuid`; `content text`; `source_type text`; `created_at timestamptz`; `updated_at timestamptz` | Konten non-whitespace; `source_type` dibatasi `text` atau `voice_transcript`. Waktu pembuatan tetap. Unique `(id, user_id)` untuk referensi milik pemilik. |
| `entry_continuations` | `id uuid` PK; `entry_id uuid`; `user_id uuid`; `content text`; `created_at timestamptz`; `updated_at timestamptz` | FK komposit `(entry_id, user_id)` ke entry pemilik sama; konten non-whitespace. Urutan `(created_at, id)`; update tidak mengubah waktu pembuatan. |
| `ai_reflections` | `id uuid` PK; `user_id uuid`; `entry_id uuid`; `content text`; `created_at timestamptz`; `provider text?`; `model text?` | FK komposit ke entry pemilik sama; konten terpisah dan berlabel AI. Metadata hanya jika perlu dan sesuai retensi. Lineage §3.2. |
| `permission_events` | `id uuid` PK; `user_id uuid`; `purpose text`; `action text`; `policy_version text`; `occurred_at timestamptz` | Kandidat jika bukti consent diperlukan: pemberian/penarikan dan versi informasi tanpa isi jurnal. Dasar hukum dan retensi ditinjau Privacy/Legal. |
| `export_requests` | `id uuid` PK; `user_id uuid`; `status text`; `include_ai boolean`; `created_at timestamptz`; `completed_at timestamptz?`; `expires_at timestamptz?` | Status dan transisi divalidasi; lokasi objek privat bila diperlukan. Unduh hanya pemilik; retensi dan format terbuka. |
| `deletion_requests` | `id uuid` PK; `user_id uuid?`; `status text`; `created_at timestamptz`; `completed_at timestamptz?` | Job minimal dan idempotent. Identifikasi pasca-hapus, bukti, kanal status dan retensi terbuka; jangan cascade job sebelum selesai. |

Tabel operasional adalah kandidat, bukan mandat worker terpisah. Status, batas ukuran, panjang, referensi Auth dan indeks final ditentukan setelah review. Default tidak menggantikan permintaan dan izin eksplisit untuk AI.

### 3.2 AI lineage and source changes

AI hanya menerima konteks minimum yang diizinkan. Untuk respons tersimpan, perlu diketahui sumber entry/continuation dan versi kontennya tanpa menyimpan salinan prompt atau teks sumber baru hanya untuk lineage. Usulan: referensi sumber terstruktur dengan jenis/id dan penanda versi, integritas kepemilikan, serta cakupan sumber yang dikirim. Revision counter dapat ditambahkan setelah strategi konkurensi disetujui.

Saat sumber diedit, respons terdampak ditandai sebagai dibuat sebelum perubahan terakhir tanpa regenerasi otomatis (AI-D07). Penanda versi dan mekanisme penentuan respons terdampak masih harus dirancang dan diuji. Dampak penghapusan sumber terhadap respons, lineage dan pengecualian retensi tetap terbuka (UX D-03); desain akhir harus mencegah konten terhapus tersedia melalui turunan yang bertentangan dengan kebijakan. `ON DELETE CASCADE` sederhana tidak otomatis cukup untuk sumber majemuk. Retrieval historis lintas entry tidak aktif pada P0 (AI-D02).

### 3.3 Indexing and concurrency

Indeks kandidat: `entries(user_id, created_at, id)`, `entry_continuations(entry_id, user_id, created_at, id)`, serta indeks FK/job. Pagination memakai urutan stabil dan tie-breaker; hasil selalu dibatasi owner. Optimistic concurrency/version atau alternatif, konflik lintas perangkat, dan indeks final harus diuji (UX D-07). Draft recovery P1 bukan jaminan offline; kegagalan save P0 harus diberi tahu dan teks belum disimpan tidak boleh diam-diam hilang.

---

## 4. Authorization and Security Architecture

### 4.1 Trust boundaries

Browser tidak tepercaya untuk ownership, status, atau izin; server memverifikasi session dan validasi input. Database menerapkan grants dan RLS sesuai jalur yang disetujui. Storage, worker, Auth, AI/STT provider, backup dan observability adalah batas terpisah yang memerlukan review. HTTPS, secret server-side, rate limiting, session protection, pembatasan ukuran input, dan audit perubahan konfigurasi diperlukan.

Blueprint §11.3 mengusulkan dua jalur; **belum ada role/policy final**:

- **A — user-scoped Data API:** server menggunakan session pengguna terverifikasi; Data API membawa konteks yang tepat, role/grants dan RLS yang diuji untuk setiap operasi.
- **B — trusted server / Drizzle:** koneksi PostgreSQL langsung tidak otomatis membawa identitas Supabase. Tentukan role minimum, grants, apakah RLS diterapkan, identitas terverifikasi dan mekanisme context transaction-scoped yang aman bila dipakai. Verifikasi ownership di service; jangan memakai user ID dari input sebagai bukti. Role owner, `BYPASSRLS`, service role atau fungsi berprivilege dapat melewati kontrol yang diasumsikan: inventaris dan uji secara eksplisit.

**Arah DS-01 disetujui pengguna:** gunakan jalur A sebagai default user-scoped; jalur B hanya untuk kebutuhan terinventarisasi setelah review dan pengujian. Drizzle Kit tetap untuk schema/migration. Roles, grants, RLS, worker dan pengecualian belum disetujui secara teknis; uji lintas akun dan bila relevan pool/transaction reuse serta pembersihan context. Tidak ada direct database connection dari browser atau secret ke client.

### 4.2 Authorization matrix — target, bukan policy siap pakai

| Resource / operation | Anonymous | Authenticated owner | Authenticated non-owner | Trusted worker |
|---|---|---|---|---|
| Profil, settings | Deny | Baca/update field yang diizinkan | Deny | Hanya operasi eksplisit yang diperlukan |
| Entry / continuation | Deny | Create/read/update/delete milik sendiri; parent harus milik sendiri | Deny | Hanya kebutuhan job yang terotorisasi |
| AI reflection / lineage | Deny | Baca milik sendiri; permintaan generasi sesuai izin | Deny | Buat/kelola sesuai job dan izin, tidak ada akses umum |
| Permission events | Deny | Lihat/ubah preferensi melalui alur sah; tidak memalsukan event | Deny | Catat event tervalidasi bila diperlukan |
| Export request / file | Deny | Buat, lihat status, unduh milik sendiri | Deny | Proses job yang sah, akses terbatas dan sementara |
| Deletion request | Deny | Minta dan lihat status sesuai desain, dengan autentikasi ulang | Deny | Laksanakan job; akses minimum dan dapat diaudit |

Deny by default termasuk kolom, fungsi, view, storage object, search index dan operasi turunan. Owner tidak boleh mengganti `user_id`, parent lintas akun, status job atau atribut sistem dengan input arbitrer. Penghapusan akun dapat membatasi akses saat proses berjalan sesuai kebijakan yang disetujui. Privileged operation harus punya tujuan, batasan, observability tanpa konten, dan jalur review.

### 4.3 RLS and grants verification

RLS bukan pengganti grants, autentikasi, validasi operasi, maupun isolasi storage. Tetapkan siapa yang boleh `SELECT`, `INSERT`, `UPDATE`, `DELETE`, termasuk `USING` dan `WITH CHECK` sesuai perilaku operasi yang diuji. Cek role efektif, table owner, `BYPASSRLS`, views/functions dan service credentials; RLS aktif tidak membuktikan semua jalur aman. Fungsi berprivilege hanya jika perlu, dengan search path dan hak minimal yang ditinjau. Contoh SQL/policy, jika ditambahkan pada revisi berikutnya, adalah rancangan dan wajib diuji di konfigurasi aktual; dokumen ini sengaja tidak menyajikan policy siap deploy.

---

## 5. Search P0

Cari kata atau frasa pada konten asli entry dan continuation, bukan respons AI; hanya hasil pemilik, dengan cuplikan dan penanda bagian yang cocok. PostgreSQL FTS adalah kandidat, bukan bukti bahwa frasa literal, sebagian kata, variasi bahasa Indonesia, tanda baca atau case sudah sesuai kebutuhan. Product dan Engineering menentukan perilaku kecocokan (UX D-07), lalu menguji dataset Indonesia dan variasi campuran bahasa; pertimbangkan mekanisme tambahan jika diperlukan. Indeks dan snippet adalah turunan sensitif: akses, pembaruan, deletion dan backup mengikuti sumber. Jangan log search query atau snippet.

---

## 6. Lifecycle and Workflows

### 6.1 Capture, update and voice

1. Verifikasi sesi; validasi input non-whitespace tanpa menilai makna; simpan dengan owner dari identitas terverifikasi dan waktu server.
2. Continuation harus memiliki parent pemilik yang sama dan timestamp sendiri; update menjaga `created_at` dan mengubah `updated_at`. Kegagalan diinformasikan tanpa kehilangan teks secara diam-diam.
3. Voice: jelaskan izin mikrofon dan pemrosesan; pengguna meninjau/mengedit transkrip sebelum menyimpan. Audio mentah hanya diproses minimum, tidak disimpan permanen tanpa kebutuhan, penjelasan dan izin yang relevan. Inventaris lokasi sementara, provider, cleanup termasuk gagal/batal dan TTL harus disepakati dan diuji.

### 6.2 AI processing

Simpan jurnal tidak memicu AI. P0 menghasilkan paling banyak satu respons dasar untuk setiap permintaan eksplisit dan izin berlaku; permintaan ulang memerlukan tindakan baru, tanpa thread atau riwayat chat otomatis. Server memverifikasi identitas, kepemilikan, status akun dan izin; pilih entry saat ini dan hanya continuation terkait yang relevan dan dijelaskan, lalu kirim melalui server. Respons disimpan terpisah dengan lineage minimum. Tidak ada retrieval lintas entry pada P0; refleksi mendalam adalah P1.

Jika izin ditarik, cegah request baru, upayakan pembatalan request berjalan bila memungkinkan dan periksa ulang izin, status akun serta versi sumber sebelum menyimpan atau menampilkan. Bila izin ditarik atau akun dalam deletion, jangan simpan atau tampilkan hasil yang belum ditampilkan; buang data sementara sesuai kebijakan. Pembatalan provider tidak dijamin. Rancang sinkronisasi dan uji race condition termasuk perubahan sumber; kebijakan detail sumber yang berubah selama request masih terbuka. Timeout/AI gagal tidak membatalkan entry. Dasar hukum, bukti izin, provider dan retensi harus ditinjau sebelum data nyata.

### 6.3 Entry and continuation deletion

Minta konfirmasi sesuai UX, periksa owner dan parent; hapus bagian sesuai kebijakan yang diputuskan. Tentukan dampak pada continuation saat parent dihapus, respons AI/lineage, indeks, cache dan arsip export yang masih tersedia (UX D-03). Jika deletion asinkron, sembunyikan akses sesuai desain, sediakan status dan retry yang idempotent. Jangan menyatakan penghapusan menyeluruh sebelum backup/provider dipertimbangkan. Tidak mengasumsikan soft delete atau masa pemulihan tanpa keputusan dan komunikasi.

### 6.4 Export P0

Verifikasi identitas dan owner; pilih apakah menyertakan AI. Buat arsip terstruktur yang memuat entry, continuation dan timestamp beserta relasinya; konten AI dipisah atau dikecualikan menurut pilihan pengguna. JSON adalah kandidat PRD, bukan format final (UX D-07). Tentukan konsistensi snapshot, kegagalan dan retry; file privat, unduh hanya pemilik melalui mekanisme terotorisasi, masa berlaku minimum yang disetujui dan cleanup teruji. Jangan kirim arsip lewat kanal publik atau log isinya.

### 6.5 Account deletion P0

1. Tampilkan konsekuensi dan pengecualian retensi; lakukan konfirmasi dan autentikasi ulang sesuai UX.
2. Buat permintaan idempotent; blok akses/pemrosesan baru sesuai kebijakan disetujui, batalkan atau tangani job in-flight.
3. Hapus data aplikasi, turunan AI/search, cache, objek audio/export dan identitas Auth dalam urutan yang menjaga integritas serta kemampuan retry. Tangani provider, log dan backup berdasarkan kemampuan dan kebijakan aktual.
4. Catat status minimum tanpa isi jurnal; sediakan kanal pemberitahuan selesai yang disepakati meski sesi berakhir (UX D-04). Bedakan penghapusan sistem aktif, proses provider, dan retensi backup/legal; jangan menyebut seluruh data hilang bila belum terbukti.
5. Uji partial failure, retry, permintaan ganda, akses setelah penonaktifan, expiry file, dan restore backup yang tidak menghidupkan kembali akun/data terhapus. Rancang tombstone atau mekanisme rekonsiliasi minimal hanya setelah retensi dan implikasi privasi disetujui.

### 6.6 Retention inventory — keputusan terbuka

| Data store | Aturan sementara untuk desain | Sebelum data nyata |
|---|---|---|
| Database aktif / turunan | Akses dan deletion mengikuti pemilik dan kebijakan terkait | Tentukan cakupan dan SLA yang layak. |
| Audio / export sementara | Privat; cleanup untuk sukses, gagal dan batal | Tentukan lokasi, TTL, kapasitas dan pembuktian cleanup. |
| Backup / restore | Bukan salinan yang otomatis ikut cascade | Tentukan retensi, kontrol akses, restore dan rekonsiliasi deletion. |
| Logs / telemetry | Metadata minimum; tanpa konten atau query | Audit konfigurasi dan tentukan TTL, akses, incident workflow. |
| AI/STT provider | Jangan kirim data nyata sebelum due diligence; Gemini kandidat awal evaluasi AI, bukan provider terpilih | Data pengguna tidak untuk training model pada MVP; verifikasi kontrak dan konfigurasi AI, serta tinjau lokasi, subprocessors, retensi dan deletion AI/STT. |
| Consent / deletion evidence | Minimum dan dipisahkan dari isi jurnal | Legal menentukan dasar, retensi, hak akses dan pengecualian. |

Tidak ada angka retensi, SLA atau klaim legal yang disetujui dalam draft ini.


---

## 7. Migration, Operations and Recovery

Blueprint memilih Drizzle Kit sebagai sumber utama migration schema aplikasi; perubahan grants/RLS/functions/storage harus memiliki pemilik dan urutan yang jelas dalam pipeline yang sama atau terkoordinasi, tanpa perubahan duplikat independen. Platform Auth dan konfigurasi Supabase dikelola menurut mekanisme yang divalidasi; jangan mengubah schema internal platform tanpa dukungan resmi.

1. Tinjau perubahan model, constraints, roles/policies, rollback dan risiko data; gunakan data sintetis.
2. Jalankan migration dari kondisi kosong dan upgrade versi sebelumnya pada lingkungan uji; uji grants/RLS dengan role sebenarnya.
3. Uji staging dan kompatibilitas aplikasi; gunakan expand/contract untuk perubahan yang tidak kompatibel. Tentukan prosedur rollback atau forward fix dan risiko data loss.
4. Verifikasi backup dan restore terisolasi, termasuk rekonsiliasi deletion; lindungi backup dan akses operator.
5. Sebelum deployment, periksa secret rotation, akses minimum, monitoring, incident response dan bukti release gate. Tidak ada migration produksi sebelum keputusan dan tes yang relevan selesai.

## 8. Security, Privacy and Data Test Matrix

Pengujian berikut adalah **rencana**, bukan hasil yang telah lulus. Gunakan minimal dua akun A/B, role anonymous, role worker dan konfigurasi server/database/storage aktual; gunakan data fiktif.

| ID | Skenario | Hasil yang diwajibkan |
|---|---|---|
| T01 | A CRUD entry/continuation; B mencoba baca, edit, hapus, cari dan referensi parent A melalui setiap jalur | A berhasil sesuai hak; B dan anonymous ditolak/tidak menerima data; owner tak bisa dipalsukan. |
| T02 | Insert/update dengan parent atau `user_id` lintas akun | Ditolak oleh otorisasi dan integritas; tidak ada child salah pemilik. |
| T03 | Uji Data API dan Drizzle dengan role aktual, tanpa konteks, context salah, pool reuse, view/function dan role privileged | Deny jika identitas tidak sah; tidak ada kebocoran konteks; perilaku bypass terinventaris dan dibatasi. |
| T04 | Tanpa permintaan, AI dimatikan, revoke atau account deletion selama request; uji race sebelum kirim/simpan/tampil | Entry aman; tidak ada request baru tidak sah; cancel diupayakan, hasil belum tampil tidak disimpan atau ditampilkan setelah revoke/deletion. Pembatalan provider tidak diasumsikan. |
| T05 | AI response dengan entry dan continuation sebagai sumber; edit/hapus sumber dan edit selama request | Respons terpisah; edit menandai respons terdampak tanpa regenerasi; lineage dan deletion memenuhi kebijakan D-03 setelah diputuskan. Uji race dan versi sumber. |
| T06 | Search kata/frasa pada entry dan continuation A/B, bahasa dan punctuation, sesudah update/delete | Perilaku yang disepakati terpenuhi; snippet, index dan hasil tidak membocorkan akun lain atau konten terhapus. |
| T07 | Export A dengan/tanpa AI; B mencoba file/status; expiry | Struktur dan timestamp benar; AI terpisah/dikecualikan; B ditolak; cleanup sesuai kebijakan. |
| T08 | Account delete dua kali, gagal parsial, retry, job in-flight, provider dan restore | Status jujur, retry aman, tidak ada akses tak sah/resurrection; pengecualian retensi terverifikasi. |
| T09 | Voice denied/cancel/fail/success dan cleanup | Pengguna diberi tahu; transkrip dapat diedit; objek sementara ditangani sesuai TTL yang disetujui. |
| T10 | Log, telemetry, backup, error dan object storage inspection | Tiada konten sensitif/query di log; backup privat; akses dan retensi sesuai kebijakan. |
| T11 | Konflik edit, pagination sama timestamp dan save failure | Konflik tidak diam-diam menimpa; urutan stabil; kegagalan terlihat dan konten belum tersimpan dilindungi sesuai UX. |
| T12 | Migration baru/upgrade/rollback atau forward fix dan restore | Schema, data, grants dan policies konsisten; bukti dicatat pada lingkungan target. |

## 9. Acceptance and Release Gates

- Model dan lifecycle ditinjau Product, Engineering dan Privacy/Legal; keputusan blocking §11 diselesaikan untuk tahap terkait.
- P0 PRD dan UX dipenuhi; AI dapat dimatikan dan kegagalan AI tidak menghambat jurnal.
- Matriks akses, role/grants/RLS, isolasi storage, pencarian, export, deletion dan uji lintas akun lulus pada konfigurasi aktual; tidak cukup memeriksa bahwa RLS aktif.
- Provider AI/STT dan retensi ditinjau sebelum data nyata; larangan training MVP diverifikasi pada kontrak dan konfigurasi AI. Copy privasi sesuai bukti dan implementasi.
- Sebelum AI menerima data nyata, due diligence, protokol safety, sumber bantuan terverifikasi, evaluasi perilaku serta tes isolasi, izin dan race condition selesai dan disetujui pemilik terkait; disclaimer saja tidak cukup.
- Restore dan deletion diuji, pengecualian transparan, incident response dan monitoring siap. Release tetap mengikuti semua gate PRD §26; ini bukan pengganti review legal.

## 10. Requirement Traceability

| Sumber | Kebutuhan | Desain / verifikasi |
|---|---|---|
| Constitution §3.2, §15 | Privat; pemisahan konten dan kendali pengguna | §2–4, §6; T01–T05, T07–T10 |
| Constitution §14–15; PRD FR-09, FR-12 | AI tidak dominan, konteks diizinkan dan transparan | §3.2, §4, §6.2; T04–T05; detail perilaku pada spesifikasi AI |
| PRD FR-02–04; UX capture/voice | Input alami, transkrip ditinjau, timestamp | §3, §6.1; T09, T11 |
| PRD FR-05–08; UX S-09/S-10/S-19 | Journal, detail, edit/delete dan continuation | §3, §4, §6.1/6.3; T01–T02, T05, T11 |
| PRD FR-11; UX S-11 | Search kata/frasa dalam entry dan continuation | §5; T06 |
| PRD FR-13/14; UX S-14/S-15 | Export dan account deletion | §6.4–6.6; T07–T08, T10 |
| Blueprint §11.3, PRD §26 | Authorization, RLS dan release gates | §4, §7–9; T01–T03, T12 |


## 11. Open Decisions and Dependencies

Pemilik di bawah adalah usulan peran, bukan penugasan yang telah disetujui. Status parsial UX D-01–D-09 mengikuti UX v1.3; tabel ini menambahkan sudut pandang data/security tanpa menggantikannya.

| ID | Keputusan / rekomendasi untuk dibahas | Pemilik usulan | Gate |
|---|---|---|---|
| DS-01 | Arah produk memilih Data API user-scoped sebagai default; tetapkan dan tinjau role, grants, RLS, context propagation, worker privileges, pengecualian dan pengujian sesuai §4.1. | Engineering + Security | Sebelum implementasi akses data. |
| DS-02 | Setujui model entry/continuation, parent deletion, konkurensi dan struktur lineage; terkait UX D-03/D-07. | Product + Data + Engineering | Sebelum migration final. |
| DS-03 | Scope basic AI P0, konteks L0/L1 dan perilaku revoke in-flight telah diputuskan; tentukan mekanisme atomis/sinkronisasi, bukti izin, default dan uji race. Tidak ada retrieval lintas entry P0. | Product + AI + Privacy + Engineering | Sebelum implementasi AI dan data nyata. |
| DS-04 | Gemini kandidat evaluasi AI, bukan pilihan final; data pengguna tidak untuk training MVP. Pilih provider AI/STT dan verifikasi kontrak/config, retensi, subprocessor, lokasi, deletion dan audio TTL. | Privacy/Legal + Engineering | Sebelum data nyata dikirim. |
| DS-05 | Tentukan export format/snapshot/TTL, deletion scope/SLA, status setelah logout, backup/restore dan bukti minimal; UX D-03/D-04/D-07. | Product + Operations + Privacy/Legal | Sebelum desain workflow final dan beta. |
| DS-06 | Definisikan pencocokan kata/frasa, normalisasi, zona waktu dan tes bahasa; UX D-07. | Product + Engineering | Sebelum finalisasi search. |
| DS-07 | Tentukan dasar hukum, kebutuhan consent event, kebijakan data, usia dan pengecualian retensi; UX D-09. | Privacy/Legal + Product | Sebelum penggunaan data nyata/peluncuran sesuai kebutuhan hukum. |
| DS-08 | Definisikan penanganan keamanan situasi sensitif dan hubungan dengan data yang diproses; UX D-08. | Safety + AI + Legal | Sebelum rilis AI. |

## 12. Change Control

Setiap revisi mencatat nomor versi, tanggal, ringkasan perubahan, status dan keputusan yang terdampak. Jangan menimpa keputusan Constitution/PRD/UX; eskalasi perubahan lintas dokumen dan perbarui referensi sesuai persetujuan. Contoh SQL, migration, policy, provider dan angka retensi baru harus ditandai usulan sampai ditinjau dan diuji.

| Version | Date | Status | Change |
|---|---|---|---|
| 1.0 | 2026-12-18 | Proposed | Draft pertama untuk pembahasan; belum ada implementasi, keputusan role atau hasil pengujian. |
| 1.1 | 2026-12-18 | Proposed | Menyelaraskan AI-D01–AI-D07 dengan PRD, UX dan Blueprint v1.1; persetujuan pengguna adalah keputusan produk, bukan review legal/safety atau validasi implementasi. AI Specification v1.0 belum diselaraskan saat revisi ini; v1.0 dokumen ini dipertahankan. |
| 1.2 | 2026-12-18 | Proposed | Memperbarui referensi aktif setelah AI v1.1 tersedia; tidak menyetujui model, role, lifecycle atau mengklaim validasi. Versi sebelumnya dipertahankan. |

## Catatan revisi 2026-12-18

Revisi ini menindaklanjuti semantic review SR-01–SR-09 dan menyelaraskan acuan aktif. Versi sebelumnya dan catatan historis dipertahankan. Status tetap Proposed; review domain, keputusan terbuka, pengujian dan gate tidak otomatis selesai. Lihat Semantic Review & P0 Decision Backlog v.1.0 untuk keterlacakan dan batas review.
