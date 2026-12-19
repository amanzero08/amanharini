AMANHARINI

Experience Architecture & UX Specification

Document: Experience Architecture & UX Specification
Version: 1.3
Status: Proposed — Awaiting UX Validation
Product: amanharini
Tagline: A little good, every day.
Primary Platform: Responsive Web Application / PWA (mobile-first)
Document Language: Indonesian, with English product terminology
Parent Documents:
1. AMANHARINI — Product Philosophy & Experience Constitution v1.0
2. AMANHARINI — Product Strategy & MVP PRD v1.3

Governing Principle: Human before technology.
Design Principle: The interface should disappear; the experience should remain.
Position in Document Hierarchy: Level 3 (below Constitution and PRD); hierarki lengkap, termasuk AI Behavior, Data & Privacy, Technical Architecture, dan Design System, mengikuti PRD §30. UX menetapkan pengalaman, bukan detail implementasi atau kebijakan legal final.

---

PART I — PURPOSE, SCOPE & UX FOUNDATION

1. Purpose of This Document

Dokumen ini menerjemahkan Product Strategy & MVP PRD v1.3 menjadi rancangan pengalaman yang operasional:

- Struktur navigasi dan arsitektur informasi MVP.
- Spesifikasi layar demi layar (screen-by-screen specification).
- User flows, termasuk cabang kegagalan dan pemulihan.
- Interaction states untuk setiap permukaan utama.
- UX writing dan kosakata produk yang konsisten.
- Perilaku komponen antarmuka bersama.
- Perilaku interaksi Thoughtful Companion pada tingkat pengalaman.
- Ketentuan aksesibilitas dan responsivitas.
- Matriks keterlacakan dari Functional Requirement menuju layar dan alur.

Dokumen ini belum berisi visual design final, token desain, atau implementasi teknis. Ketiganya menjadi tanggung jawab dokumen Design System dan Technical Architecture.

2. Scope Boundary

2.1 In Scope — MVP (P0)

- Authentication experience: welcome, sign up, sign in, sign out, email verification, password recovery, session expiry.
- Natural text capture.
- Voice-to-text capture.
- Timestamp behavior.
- Personal journal timeline.
- Entry detail.
- Edit and delete entries.
- Entry continuation.
- Thoughtful Companion basic response beserta kontrol interaksinya.
- Basic search.
- Privacy and AI controls.
- Data export.
- Account deletion workflow.
- Empty, loading, error, dan success states untuk seluruh permukaan tersebut.

2.2 Referenced but Deferred — P1

- AI reflection on demand (framing UX disiapkan; implementasi menyusul stabilisasi P0).
- Optional voice playback.
- Simple entry filtering dan date navigation.
- Draft recovery lintas sesi.
- Optional gentle reminders.
- Basic AI preference controls tambahan.
- Pencarian dan temu-kembali yang lebih baik.

2.3 Referenced but Deferred — P2 / Future

- Optional location metadata, labels, related entries, memory resurfacing, reflection summary.
- Goodness Tree, komunitas, sharing publik, streak, gamification, dan seluruh daftar Won't Have pada PRD.

Aturan batas:

Seluruh bagian P1/P2/Future dalam dokumen ini bersifat arah pengalaman. Tidak ada di antaranya yang boleh menambah kompleksitas navigasi, layout, atau copy pada pengalaman P0.

2.4 Interpretation Note — AI P0 vs Reflection On Demand

PRD v1.3 menetapkan Thoughtful Companion basic response sebagai P0 dan refleksi mendalam on demand sebagai P1:

- P0: setelah menyimpan catatan, pengguna dapat secara eksplisit memilih untuk mendapat tanggapan pendek dari Thoughtful Companion. Tanggapan tidak pernah muncul secara otomatis tanpa permintaan.
- P1: permintaan refleksi yang lebih dalam dengan pilihan intensi (memahami, memperluas perspektif, membahas lebih lanjut).

Keputusan AI-D01 / D-01 disetujui pengguna: satu respons dasar per permintaan eksplisit; pengguna dapat meminta lagi melalui tindakan baru, tanpa thread atau konteks chat otomatis. Lanjutan catatan bukan percakapan AI. Pengalaman percakapan yang lebih luas memerlukan keputusan scope tersendiri.

3. UX Tenets

Seluruh keputusan pengalaman dalam dokumen ini tunduk pada tujuh tenet berikut.

3.1 One Primary Action

Layar Today memiliki satu fokus: menangkap sesuatu yang ingin disimpan. Semua elemen lain mendukung tindakan itu, bukan bersaing dengannya.

3.2 No Obligation Presence

Tidak ada elemen visual yang menghitung aktivitas, menagih catatan harian, atau menampilkan konsekuensi ketidakhadiran. Pengguna boleh membuka aplikasi, tidak melakukan apa pun, dan menutupnya tanpa rasa gagal.

3.3 Capture Never Depends on AI

Menyimpan catatan tidak pernah bergantung pada ketersediaan AI. Kegagalan AI tidak boleh memblokir, menunda, atau menghapus catatan.

3.4 User Content and AI Content Are Visually Separate

Tulisan pengguna dan AI Reflection selalu tampil sebagai dua jenis konten yang berbeda dan dapat dibedakan tanpa bergantung pada warna semata.

3.5 Silence Is a Valid State

Tidak ada layar yang memaksa respons. Keheningan setelah menyimpan adalah pengalaman yang sah, bukan kegagalan sistem.

3.6 Recoverable by Default

Teks yang telah diketik pengguna tidak hilang karena navigasi, kegagalan jaringan, atau kegagalan penyimpanan tanpa peringatan dan jalur pemulihan.

3.7 Plain Language Trust

Setiap penggunaan data dan AI dijelaskan dalam kalimat Bahasa Indonesia yang sederhana pada titik keputusan, bukan hanya di halaman kebijakan.

4. Audience

Pengalaman dirancang terutama untuk Everyday Seeker dan Reflective Individual, serta mendukung Life Navigator dan Meaningful Living Seeker tanpa optimasi khusus.

Konsekuensi desain:

- Capture harus dapat diselesaikan dalam hitungan detik, tanpa metadata wajib.
- Bahasa tidak mengasumsikan agama, keyakinan, kondisi psikologis, atau tingkat kemampuan menulis.
- Tidak ada penyebutan diagnosis, penilaian moral, atau target aktivitas pada antarmuka.

---

PART II — EXPERIENCE ARCHITECTURE

5. Experience Model

Core journey: Enter → Notice → Capture → Save → Reflect → Continue → Remember. Setiap tahap opsional kecuali autentikasi untuk mengakses arsip. Pengguna boleh berhenti setelah menyimpan, membaca saja, atau keluar. Capture adalah tindakan utama; AI adalah dukungan kontekstual, bukan tujuan navigasi.

6. Information Architecture

```text
Publik
├── Selamat datang → Daftar → Verifikasi email → Masuk
├── Masuk → Lupa kata sandi → Atur kata sandi baru
└── Kebijakan privasi dan ketentuan
Aplikasi terautentikasi
├── Hari Ini / Today
│   ├── Tulis catatan → Simpan → Detail
│   ├── Suara → Izin → Rekam → Tinjau transkripsi → Simpan
│   └── Lanjutkan catatan → pilih dari Jurnal → Detail
├── Jurnal / My Journal
│   ├── Timeline → Detail → Edit / Hapus / Tambah lanjutan
│   ├── Cari → Hasil → Detail, termasuk kecocokan lanjutan
│   └── Detail → Minta tanggapan AI / lihat tanggapan tersimpan
└── Saya / Me
    ├── Profil dan akun → Keluar
    ├── Privasi dan AI
    ├── Ekspor data
    └── Hapus akun → autentikasi ulang → status
```

7. Navigation Rules

- Label antarmuka MVP: **Hari Ini**, **Jurnal**, **Saya**. Nama konseptual PRD tetap Today, My Journal, dan Me; validasi label Indonesia dengan pengguna.
- Mobile: navigasi utama di bawah; desktop/tablet: navigasi samping atau atas. Tiga tujuan sama pada semua ukuran. Area aman perangkat dan keyboard virtual tidak boleh menutupi editor atau tombol utama.
- Layar turunan menampilkan kembali ke asal. Back browser mengikuti riwayat; perubahan belum disimpan memicu dialog kehilangan perubahan (§15). Tidak ada navigasi utama pada welcome/auth.
- Tab aktif memiliki label dan indikator selain warna. Pindah tab tidak menyimpan otomatis. Tab membuka akar tujuan; saat kembali dari detail/search, pertahankan query, posisi daftar, dan fokus bila masih dalam sesi.
- URL detail tidak membuktikan kepemilikan: sistem memeriksa akses. Tautan kedaluwarsa/tidak berhak menampilkan pesan netral tanpa isi, dengan jalan kembali ke Jurnal.
- Tidak ada tab AI, Goodness Tree, angka aktivitas, atau placeholder fitur mendatang.

8. Content and Time Model

Satu **catatan** adalah pengalaman utama; satu atau lebih **lanjutan** melekat padanya. Tampilkan catatan utama dahulu, kemudian lanjutan menurut waktu pembuatan menaik. Masing-masing memiliki waktu dibuat dan, bila berubah, waktu diperbarui; edit tidak menimpa waktu dibuat. Detail menampilkan tanggal dan jam lokal perangkat, dengan format bahasa terpilih; timeline dikelompokkan berdasarkan tanggal lokal dan diurutkan berdasarkan waktu pembuatan catatan utama terbaru. Penambahan lanjutan tidak memindahkan posisi catatan utama pada timeline. Penanganan perubahan zona waktu dan format final divalidasi lintas perangkat.

Tanggapan AI diberi label dan waktu tersendiri, melekat pada sumbernya; tidak ditampilkan sebagai kutipan pengguna. Insight turunan bukan bagian MVP dan tidak dicampurkan ke catatan.

---

PART III — SCREEN INVENTORY AND SPECIFICATION

9. Conventions

ID S-01–S-15 mengikuti inventaris PRD; layar pendukung diberi ID tambahan. Setiap spesifikasi mewarisi state global dan aturan keselamatan di §15–18. **Aksi utama** berarti satu fokus visual, bukan satu-satunya tindakan yang tersedia. Semua pesan contoh adalah usulan UX writing, bukan janji legal atau teknis.

10. Onboarding and Authentication

### S-01 — Selamat datang / Welcome (P0)

- **Tujuan / masuk:** menjelaskan nilai produk sebelum akun; pintu masuk publik.
- **Isi:** identitas, “Ruang pribadi untuk menyimpan dan kembali menemukan pengalamanmu.” Penjelasan singkat: tidak harus mencatat setiap hari; catatan pribadi; AI opsional. Tautan kebijakan privasi dan ketentuan yang benar-benar tersedia.
- **Aksi:** utama “Buat akun”; sekunder “Masuk”. Tidak ada pertanyaan profil atau asumsi agama.
- **State:** halaman tidak termuat → “Halaman belum dapat dimuat. Coba lagi.”; tautan dapat diakses tanpa akun.
- **Terima:** pengguna dapat memahami tujuan dan memilih daftar/masuk tanpa tutorial wajib.

### S-02 — Daftar / Sign Up (P0)

- **Masuk:** S-01 atau S-03. **Isi:** email, kata sandi jika metode password dipilih, tautan kebijakan dan ketentuan; syarat yang berlaku dijelaskan sebelum komitmen. Nama tampilan tidak wajib.
- **Aksi:** “Buat akun”; sekunder “Masuk”. Validasi email dan persyaratan kata sandi terlihat sebelum pengiriman; tampilkan kontrol tampilkan/sembunyikan kata sandi berlabel.
- **State:** kosong/tidak valid → kesalahan di field; mengirim → cegah submit berulang; gagal → pertahankan email, jelaskan tindakan berikutnya tanpa membocorkan apakah email terdaftar; berhasil → S-16 verifikasi.
- **Terima:** akun belum digunakan sebelum verifikasi yang diwajibkan berhasil; tidak ada informasi profil yang menghalangi pendaftaran.

### S-03 — Masuk / Sign In (P0)

- **Masuk:** S-01, verifikasi, sesi berakhir. **Isi:** email, kata sandi, tautan lupa kata sandi, daftar.
- **Aksi:** “Masuk”; sekunder “Lupa kata sandi?”. **State:** validasi inline; proses nonduplikat; gagal dengan pesan umum “Email atau kata sandi belum sesuai.”; akun belum terverifikasi → instruksi verifikasi tanpa mengungkap informasi akun secara tidak semestinya; berhasil → Hari Ini atau kembali ke tujuan terautorisasi.
- **Terima:** sign in aman, kesalahan tidak menghapus field selain rahasia sesuai kebijakan keamanan.

### S-16 — Verifikasi email (P0)

- **Masuk:** setelah pendaftaran atau dari alur verifikasi. **Isi:** instruksi memeriksa email; alamat ditampilkan sesuai konteks aman; tombol “Kirim ulang email” dan “Kembali ke masuk”.
- **State:** terkirim, menunggu, gagal, pembatasan kirim ulang dengan waktu tunggu jika diketahui; tautan valid → verifikasi sukses dan lanjut masuk; tautan kedaluwarsa/tidak valid → minta tautan baru. Tidak menganggap email terkirim berarti terverifikasi.
- **Terima:** pengguna dapat menyelesaikan atau mengulang alur tanpa kehilangan akses ke sign in.

### S-17 — Pemulihan kata sandi (P0 bila menggunakan password)

- **Masuk:** S-03. **Isi/aksi:** email → “Kirim tautan”; jawaban netral “Jika alamat ini terdaftar, petunjuk akan dikirim.” Tautan valid membuka formulir kata sandi baru; tampilkan aturan, konfirmasi, dan “Simpan kata sandi”.
- **State:** email tidak valid, pengiriman gagal, tautan kedaluwarsa, kata sandi tidak memenuhi aturan, sedang memproses, berhasil → kembali masuk. Jangan mengungkap keberadaan akun.
- **Terima:** tautan kedaluwarsa memiliki jalan meminta ulang; proses tidak menampilkan atau mengirim kata sandi lewat pesan.

### S-18 — Sesi berakhir (P0)

- **Masuk:** sesi tidak lagi valid. Jelaskan “Sesi berakhir. Masuk kembali untuk melanjutkan.” Jangan tampilkan isi milik akun lain. Jika ada teks belum tersimpan, pertahankan di memori halaman selama memungkinkan dan tawarkan salin sebelum pindah; jangan menjanjikan pemulihan setelah reload. Setelah autentikasi ulang, hanya pulihkan tujuan dan teks bila aman, akun sama, dan masih tersedia.
- **Terima:** pengguna memahami status dan risiko teks; sesi lama tidak dapat mengakses data.

11. Capture, Voice, and Companion

### S-04 — Hari Ini / Today (P0)

- **Tujuan / masuk:** beranda setelah masuk; ruang tenang untuk menangkap pikiran. Konten: sapaan netral, satu area “Ada sesuatu yang ingin kamu simpan?”, penjelasan singkat “Catatanmu pribadi.”
- **Aksi:** utama “Tulis catatan” membuka S-05; sekunder “Gunakan suara” membuka S-06 dan “Lanjutkan catatan” membuka Jurnal untuk memilih catatan. Tidak menampilkan ringkasan catatan sensitif secara otomatis.
- **State:** baru dan kembali menggunakan layout yang sama; kegagalan memuat bagian non-esensial tidak memblokir akses capture. Tidak ada streak, paksaan harian atau AI otomatis.
- **Terima:** pengguna dapat mulai menulis, merekam, atau membuka jurnal tanpa onboarding tambahan.

### S-05 — Tulis catatan / Capture (P0)

- **Masuk:** Hari Ini. **Isi:** editor teks bebas berlabel “Catatan”, placeholder “Ada sesuatu yang ingin kamu simpan?”; teks privasi ringkas; tombol mikrofon menuju S-06.
- **Aksi:** utama “Simpan”; sekunder “Batal”. Tidak ada judul, mood, kategori, lokasi, atau jumlah kata minimum semantik. Validasi hanya menolak kosong atau whitespace; jangan menilai isi sebagai bermakna/tidak bermakna.
- **State:** kosong → tombol simpan tidak aktif dengan penjelasan yang dapat diakses; mengetik → aktif; menyimpan → status terlihat, cegah pengiriman ganda; berhasil setelah konfirmasi penyimpanan → S-09 dan pesan “Catatan tersimpan.”; gagal/timeout → tetap di editor dengan teks utuh, “Belum dapat menyimpan. Periksa koneksi dan coba lagi.” dan “Coba lagi”. Status tidak pasti → periksa hasil sebelum retry untuk mencegah duplikasi; jangan mengklaim sukses.
- **Keluar:** perubahan belum disimpan → dialog §15. Draft lintas sesi P1; P0 tidak menjanjikan pemulihan setelah tab ditutup, crash, atau reload.
- **Terima:** simpan tanpa metadata, catatan muncul di Jurnal dan tidak ada permintaan AI pada save saja.

### S-06 — Suara / Voice Capture (P0)

- **Masuk:** Hari Ini atau editor. Sebelum izin jelaskan mikrofon dipakai untuk transkripsi, apakah audio dikirim ke penyedia, dan penanganan aktualnya; rincian harus disetujui legal/privasi sebelum rilis. Audio mentah tidak disimpan permanen tanpa kebutuhan, penjelasan, dan izin.
- **State/aksi:** siap → “Mulai merekam” → prompt izin browser → merekam dengan indikator visual dan teks “Mikrofon aktif” serta “Hentikan rekaman” → memproses → transkripsi di editor untuk ditinjau dan diedit → “Simpan” melalui alur S-05. Tambahkan hasil pada posisi kursor; jangan menimpa teks yang sudah ada.
- **Cabang:** izin ditolak → jelaskan cara mengubah izin browser dan tawarkan “Tulis saja”; perangkat/browser tidak mendukung → tulis saja; rekaman terputus → jelaskan dan tawarkan coba lagi; transkripsi gagal → coba lagi hanya jika audio sementara masih tersedia, atau rekam ulang/tulis. Jelaskan sebelum audio sementara dibuang. Tidak ada playback P0.
- **Keluar:** hentikan mikrofon ketika keluar atau setelah stop; bila audio atau teks belum tersimpan akan hilang, minta konfirmasi. Tidak menyimpan otomatis hasil transkripsi.
- **Terima:** pengguna dapat mengenali mikrofon aktif tanpa warna/suara saja, menghentikan rekaman, memeriksa dan mengedit teks sebelum menyimpan.

### S-07 — Thoughtful Companion (P0; refleksi mendalam P1)

- **Masuk:** setelah tersimpan dari S-09, melalui “Minta tanggapan”. Bukan tab terpisah; panel di detail atau layar turunan pada mobile.
- **Sebelum pemrosesan pertama:** jelaskan bahwa teks catatan dan bagian lanjutan terkait yang diperlukan dikirim ke penyedia AI; sebut penyedia, retensi dan kebijakan aktual yang telah diverifikasi. P0 tidak mengambil riwayat lintas catatan. Aksi eksplisit “Setuju dan minta tanggapan” atau “Tidak sekarang”. Persetujuan dapat ditarik di S-13; pemrosesan provider yang sudah terjadi tidak dapat dibatalkan secara retrospektif.
- **State:** tidak diminta → tanpa respons; izin belum diberikan → penjelasan; memproses → “Menyiapkan tanggapan…” dan akses kembali ke catatan; sukses → label “Tanggapan AI” dan timestamp terpisah; kosong/tidak layak/gagal → pesan netral, “Coba lagi” dan “Kembali ke catatan”; batas layanan → jelaskan bila diketahui. Permintaan ulang hanya atas tindakan pengguna; tidak memicu duplikasi.
- **Aksi:** abaikan/tutup, minta tanggapan dasar lagi dengan tindakan eksplisit baru, atau ubah pengaturan. Setiap permintaan menghasilkan paling banyak satu respons dasar; tidak ada thread atau konteks chat otomatis. Tidak mengedit catatan otomatis. Setelah edit sumber, tandai respons sebelumnya “Dibuat sebelum perubahan terakhir”; jangan regenerasi otomatis.
- **Terima:** penyimpanan selesai sebelum AI berjalan; tidak ada transfer ke AI pada “Simpan” saja; respons pendek dan dapat diabaikan. P1 dapat menambahkan pilihan refleksi mendalam, bukan prasyarat P0.

12. Journal and Continuity

### S-08 — Jurnal / Timeline (P0)

- **Masuk:** navigasi Jurnal atau “Lanjutkan catatan” dari Hari Ini. **Isi:** judul, pencarian, kelompok tanggal dan kartu pratinjau dari catatan utama; indikator “Ada lanjutan” bila relevan tanpa menghitung atau menilai.
- **Aksi:** utama buka catatan; sekunder cari atau “Tulis catatan”. Muat berikutnya dengan tombol yang dapat diakses; simpan posisi saat kembali.
- **State:** kosong → “Belum ada cerita yang tersimpan. Ketika ada sesuatu yang ingin kamu ingat, ruang ini tersedia.”; loading; gagal dengan “Coba lagi”; sebagian termuat dengan kontrol muat lebih; selesai tanpa pesan mendesak.
- **Terima:** urutan dan kepemilikan benar; setiap kartu dapat dibuka keyboard/screen reader; tidak ada konten pengguna lain.

### S-09 — Detail catatan (P0)

- **Masuk:** selesai simpan, timeline atau hasil cari. **Isi:** catatan lengkap, waktu dibuat dan diperbarui jika relevan, lanjutan berurutan, tanggapan AI terpisah. Teks mempertahankan paragraf.
- **Aksi:** utama “Tambah lanjutan”; sekunder “Minta tanggapan”, “Edit” dan “Hapus” untuk bagian masing-masing. Pengguna dapat membaca tanpa berinteraksi dengan AI.
- **State:** loading; tidak tersedia/tidak berhak → pesan netral “Catatan ini tidak tersedia.” dan kembali ke Jurnal; gagal muat → coba lagi; setelah simpan, edit atau hapus → konfirmasi sesuai hasil sebenarnya.
- **Perubahan sumber:** edit menandai respons AI yang bersumber dari bagian tersebut sebagai dibuat sebelum perubahan terakhir, tanpa regenerasi otomatis. Cakupan penghapusan bagian, rangkaian dan respons turunan masih usulan dan harus diputuskan bersama tim data/legal sebelum rilis; dialog harus menjelaskan kebijakan yang benar-benar diterapkan dan pengecualian retensi.
- **Terima:** tidak ada konten asli berubah tanpa tindakan pengguna; pengguna dapat membedakan bagian, waktu, dan AI tanpa mengandalkan warna.

### S-10 — Tambah lanjutan (P0)

- **Masuk:** S-09. **Isi:** konteks judul “Lanjutan catatan”, editor bebas, penanda bahwa bagian awal tetap utuh. **Aksi:** “Simpan lanjutan” dan “Batal”.
- **State:** validasi non-whitespace, sedang menyimpan, sukses kembali ke detail dan fokus bagian baru, gagal pertahankan teks dan retry sesuai S-05. Keluar saat kotor → konfirmasi.
- **Terima:** lanjutan bertimestamp sendiri, tidak menimpa catatan awal, dapat diulang; penghapusan/edit mengikuti S-09.

### S-11 — Cari (P0)

- **Masuk:** kolom Jurnal. **Isi:** label “Cari catatan”, kata/frasa dan hasil milik pengguna; setiap hasil menampilkan cuplikan kecocokan serta penanda “Catatan” atau “Lanjutan”.
- **Aksi:** cari dengan submit atau pembaruan yang diumumkan secara tidak mengganggu; hapus query; buka hasil ke detail dan arahkan fokus ke bagian cocok. Hanya mencari teks asli dan lanjutan, bukan konten AI.
- **State:** query kosong → instruksi dan timeline; mencari; hasil; tidak ada → “Belum menemukan catatan yang cocok. Coba kata lain.”; gagal → pertahankan query dan coba lagi.
- **Terima:** pencarian kata/frasa pada catatan dan lanjutan ditemukan sesuai perilaku pencocokan yang didokumentasikan; hasil hanya milik pengguna. Semantic search dan filter bukan P0.

### S-19 — Edit dan hapus bagian (P0)

- **Masuk:** menu bagian di S-09. Edit menampilkan teks lengkap dalam editor, “Simpan perubahan” dan “Batal”; menolak kosong/whitespace, mempertahankan timestamp dibuat, menambah waktu pembaruan. Gagal → teks edit tetap ada; batal/keluar dengan perubahan → dialog §15.
- Hapus → dialog menyebut bagian dan cakupan terkait (§12 S-09), konsekuensi dan tombol “Hapus” serta “Batal”. Selama proses cegah duplikasi; gagal tetap di detail dengan retry; sukses hanya setelah server mengonfirmasi. Tidak menawarkan undo kecuali benar-benar didukung.
- **Terima:** pembatalan tidak mengubah konten; tidak ada klaim penghapusan total pada backup/provider di luar kebijakan yang telah diverifikasi.

13. Settings, Privacy, and Data

### S-12 — Saya / Profil dan pengaturan (P0)

- **Masuk:** navigasi Saya. **Isi:** email akun, nama tampilan opsional, akses ke Privasi dan AI, Ekspor, Hapus akun, kebijakan, dan “Keluar”. Preferensi dasar hanya bila benar-benar didukung; bahasa utama Indonesia.
- **Aksi:** buka pengaturan atau edit nama; simpan/batal dengan peringatan perubahan. Keluar memeriksa teks belum tersimpan; setelah sukses sesi berakhir dan konten pribadi tidak terlihat lagi pada tampilan yang dapat diakses kembali.
- **State:** loading; gagal memuat/simpan dengan retry; sign-out gagal dijelaskan tanpa klaim sesi sudah berakhir.
- **Terima:** ekspor, hapus, dan kontrol AI dapat ditemukan tanpa perlu menghubungi dukungan.

### S-13 — Privasi dan AI (P0)

- **Masuk:** S-12 atau penjelasan S-07. **Isi:** catatan privat secara default; tidak ada publikasi otomatis; bagaimana data dikirim ke AI/transkripsi, penerima, tujuan, retensi dan akses kebijakan aktual. Jangan menjanjikan enkripsi, tidak melatih model, atau retensi tertentu tanpa bukti.
- **Kontrol:** izin pemrosesan AI untuk tanggapan default nonaktif sampai persetujuan. Identifikasi catatan saat ini dan bagian lanjutan relevan sebagai konteks S-07. Retrieval lintas catatan tidak tersedia pada P0; jangan tampilkan toggle izin yang memberi kesan fitur aktif. Penggunaan mendatang memerlukan fitur, kontrol dan izin yang sesuai.
- **Aksi/state:** perubahan izin disimpan secara eksplisit, tampilkan proses, sukses atau gagal dengan nilai terakhir yang benar. Menonaktifkan AI menghentikan permintaan baru; untuk request berjalan, upayakan pembatalan bila memungkinkan dan jangan simpan atau tampilkan hasil bila izin sudah ditarik. Pembatalan pemrosesan provider tidak dijamin. Respons yang sudah tersimpan tidak otomatis dihapus; jelaskan kebijakan penghapusan yang benar. Izin mikrofon dikelola browser/perangkat; sediakan petunjuk, bukan sakelar palsu.
- **Terima:** izin AI dapat diubah, efeknya jelas dan pemrosesan berikutnya menghormatinya; mekanisme menghapus tanggapan dan retensi harus ditentukan dalam arsitektur data sebelum rilis.

### S-14 — Ekspor data (P0)

- **Masuk:** S-12. **Isi:** jelaskan arsip terstruktur berisi catatan, lanjutan, timestamp dan struktur hubungan; JSON adalah arah yang direkomendasikan, bukan janji sebelum format final ditinjau. Opsi “Sertakan tanggapan AI” tidak dicentang secara default; bila dipilih AI dipisahkan dan diberi label. Jelaskan file hasil unduhan bersifat sensitif dan menjadi tanggung jawab pengelolaan perangkat pengguna.
- **Aksi:** “Siapkan ekspor”; setelah siap “Unduh”; kembali ke Saya. Pengiriman hanya melalui mekanisme terautentikasi dan sesuai kebijakan keamanan yang ditentukan; tidak menjanjikan tautan email atau masa berlaku tertentu.
- **State:** belum diminta, sedang disiapkan, siap, kedaluwarsa jika berlaku, gagal dan coba lagi. Setelah meninggalkan halaman tampilkan status saat kembali jika layanan mendukung; jangan mengklaim selesai sebelum siap.
- **Terima:** unduhan milik akun yang tepat, struktur dapat dipahami, konten AI tidak menyamar sebagai konten asli. Sumber lain yang termasuk/pengecualian harus dijelaskan berdasarkan implementasi.

### S-15 — Hapus akun dan data (P0)

- **Masuk:** S-12. **Isi:** konsekuensi hilangnya akses, cakupan catatan, lanjutan dan AI; tawarkan ekspor tanpa mewajibkan; jelaskan backup, pihak ketiga, pengecualian hukum, tahapan dan estimasi hanya berdasarkan kebijakan nyata.
- **Aksi:** “Lanjutkan penghapusan” → autentikasi ulang yang sesuai → konfirmasi final spesifik “Hapus akun dan data” atau “Batal”. Jangan menempatkan tombol destruktif sebagai default fokus.
- **State:** reautentikasi gagal → tetap aman, coba lagi; permintaan diterima → status “Penghapusan sedang diproses” dan instruksi memeriksa status/dukungan yang benar-benar tersedia; gagal → jelaskan dan sediakan retry/dukungan; selesai → konfirmasi melalui kanal terverifikasi yang tetap dapat diakses setelah sesi ditutup. Mekanisme kanal dan status harus ditetapkan sebelum rilis.
- **Terima:** permintaan tidak dipicu secara tidak sengaja; diterima tidak disamakan dengan selesai; pengguna menerima konfirmasi penyelesaian dan pengecualian retensi sesuai kebijakan teruji.

---

PART IV — USER FLOWS

14. Flows and Decision Points

| ID | Alur dan keberhasilan | Cabang penting / pemulihan |
|---|---|---|
| F-01 | S-01 → S-02 → S-16 verifikasi → S-03 → S-04. | Verifikasi kedaluwarsa: kirim ulang; gagal masuk: pesan netral; pemulihan S-17. |
| F-02 | S-04 → S-05 → isi → Simpan → konfirmasi penyimpanan → S-09 → S-08. | Kosong tidak dikirim; gagal/status tidak pasti: pertahankan teks dan periksa sebelum retry; batal: dialog. |
| F-03 | S-04/S-05 → S-06 → izin → rekam → stop → transkripsi → tinjau/edit → simpan F-02. | Ditolak/tidak didukung: tulis; gagal: retry bila audio tersedia, atau rekam ulang; tidak menyimpan audio diam-diam. |
| F-04 | S-08 → cari S-11 → pilih hasil → S-09 → S-10 → simpan → bagian baru. | Tidak ada hasil: ubah query; gagal: pertahankan query/teks; original tetap utuh. |
| F-05 | S-09 → S-19 edit → simpan → detail diperbarui; atau hapus → konfirmasi → status. | Batal tanpa perubahan; gagal tetap tersedia; hapus utama menjelaskan cakupan seluruh rangkaian. |
| F-06 | S-09 tersimpan → minta tanggapan → penjelasan/izin → AI memproses → tanggapan terpisah. | Tolak → tetap baca; gagal/timeout → retry atau tutup; AI tidak memblokir penyimpanan. |
| F-07 | S-12 → S-13 → ubah izin AI → simpan → status benar. | Simpan gagal → pertahankan pengaturan terakhir di server dan jelaskan; retrieval lintas catatan tidak tersedia pada P0. |
| F-08 | S-12 → S-14 → pilih cakupan AI → siapkan → siap → unduh aman. | Gagal/kedaluwarsa → coba lagi; tanpa AI tetap mencakup original, lanjutan dan timestamp. |
| F-09 | S-12 → S-15 → pahami cakupan/opsi ekspor → autentikasi ulang → konfirmasi → proses → konfirmasi selesai. | Batal tidak menghapus; autentikasi/gagal proses → retry atau dukungan; pengecualian retensi dijelaskan. |
| F-10 | S-12 → Keluar → sesi berakhir → S-01/S-03. | Editor kotor → peringatan terlebih dahulu; sesi kedaluwarsa → S-18. |

---

PART V — INTERACTION STATES AND COMPONENTS

15. Shared State Rules

| State | Perilaku yang diwajibkan |
|---|---|
| Empty | Jelaskan konteks dan pilihan tanpa menilai pengguna; jangan memakai angka atau ilustrasi menghukum. |
| Loading | Pertahankan layout dan konteks, tampilkan label proses; umumkan perubahan penting secara sopan. |
| Saving / pending | Bedakan “menyimpan” dari “tersimpan”; cegah submit ganda tanpa menyembunyikan teks. |
| Success | Konfirmasi singkat setelah hasil diverifikasi; status tidak hanya berupa warna atau toast yang hilang terlalu cepat. |
| Error / offline | Jelaskan apa yang gagal dan tindakan berikutnya; jangan menjanjikan offline sync. Teks dalam editor tetap tersedia selama halaman aktif. |
| Unknown outcome | Jangan otomatis mengulang operasi destruktif atau membuat duplikat; periksa status, lalu tawarkan tindakan yang aman. |
| Unauthorized / expired | Tampilkan pesan netral tanpa data; autentikasi ulang bila relevan. |
| Unsaved changes | Saat back, pindah tab, batal, keluar, atau reload bila browser mendukung: jelaskan “Perubahan belum disimpan. Jika keluar, perubahan ini akan hilang.” Pilihan “Tetap di sini” dan “Buang perubahan”. Pada penutupan browser, gunakan peringatan standar yang didukung browser; jangan menjamin intersepsi crash. |
| Conflict | Jika konten berubah di sesi/perangkat lain, jangan menimpa diam-diam. Pertahankan teks lokal dan beri pilihan meninjau versi terbaru atau menyalin teks; kebijakan penggabungan belum dijanjikan. |

16. Component Contracts

| Komponen | Anatomi dan perilaku | Aksesibilitas / state |
|---|---|---|
| Navigasi utama | Tiga label; ikon opsional; satu lokasi aktif. | Landmark navigasi, nama jelas, status current, fokus terlihat. |
| Primary/secondary button | Kata kerja spesifik; satu primary per konteks; destruktif hanya pada konfirmasi. | Loading/disabled dijelaskan; target sentuh memadai. |
| Editor teks | Label menetap, placeholder pelengkap, paragraf bebas, karakter khusus dipertahankan. | Keyboard, pembesaran dan pembaca layar; kesalahan terhubung ke field. |
| Mikrofon | Tombol mulai/stop berlabel, indikator aktif dan proses transkripsi. | State diumumkan; tidak bergantung warna atau audio; hentikan perangkat saat keluar. |
| Entry card | Tanggal, cuplikan asli, indikator lanjutan; satu target menuju detail. | Nama bermakna, urutan baca logis; tidak menampilkan AI sebagai isi asli. |
| Bagian lanjutan | Label “Lanjutan”, waktu, teks dan menu tindakannya. | Heading/struktur semantik; menu bernama sesuai bagian. |
| Panel AI | Label “Tanggapan AI”, waktu, teks, status dan kontrol sesuai konteks. | Bedakan dengan label dan struktur, bukan warna saja; perubahan diumumkan tanpa merebut fokus. |
| Search | Input berlabel, submit/hapus, daftar hasil dan asal kecocokan. | Status jumlah hasil diumumkan bila tersedia; query tidak hilang saat error. |
| Dialog | Judul, dampak, pilihan spesifik; tanpa afirmasi ambigu “Ya/Tidak”. | Fokus masuk ke dialog, terperangkap selama terbuka, Escape membatalkan bila aman, fokus kembali ke pemicu. |
| Pesan status | Dekat konteks; jelaskan hasil dan langkah. | Live region sesuai urgensi; error kritis tidak hanya toast sementara. |
| Toggle/checkbox izin | Label tindakan, deskripsi cakupan dan status saat ini. | Nama, status dan instruksi terbaca; tidak dicentang terlebih dahulu untuk persetujuan opsional. |

17. Visual and Responsive Direction

- Modern Organic Minimalism; metafora Human + Tree + Light tidak berarti menampilkan Goodness Tree di MVP.
- Referensi warna: Forest Hope `#2F5D50`, Growing Leaf `#7FA75A`, Morning Light `#E6B84A`, Soft Paper `#F7F3EB`, Deep Reflection `#22312B`. Ini palet identitas, bukan jaminan semua kombinasi lolos kontras; pilih pasangan setelah pengujian.
- Plus Jakarta Sans untuk heading/UI, Inter untuk body, Cormorant Garamond hanya kutipan/refleksi terpilih; sediakan fallback. Jangan memakai tipografi dekoratif untuk isi utama atau pesan kritis.
- Mobile-first satu kolom; tablet/desktop dapat memperlebar ruang atau menggunakan sidebar, tetapi batasi lebar baris agar terbaca. Tanpa pemotongan konten saat zoom atau orientasi berubah; editor dan kontrol utama tetap terjangkau ketika keyboard muncul.
- Animasi hanya untuk menjelaskan perubahan; hormati prefers-reduced-motion, tanpa indikator pertumbuhan atau peringatan yang menarik perhatian terus-menerus.

18. Accessibility Baseline and Safety

- Target desain dan QA: WCAG 2.2 AA sebagai baseline usulan; lakukan audit, bukan klaim kepatuhan otomatis. Kontras teks normal minimal 4.5:1, teks besar 3:1 dan komponen/grafik penting 3:1. Pastikan state fokus terlihat dan tidak tertutup.
- Semua fungsi dapat digunakan keyboard, urutan fokus logis, landmark dan heading semantik, label input permanen, pesan error terasosiasi, dan perubahan status diumumkan secukupnya. Jangan memindahkan fokus tanpa alasan; setelah navigasi arahkan ke judul, setelah dialog tutup kembalikan ke pemicu.
- Target sentuh minimal 24 × 24 CSS px atau pengecualian WCAG yang berlaku; sasaran desain 44 × 44 CSS px bila memungkinkan. Uji 200% pembesaran teks dan reflow pada lebar CSS 320 px tanpa scroll horizontal untuk konten biasa.
- AI bukan terapi dan tidak membuat diagnosis. Pada indikasi bahaya langsung, alih-alih refleksi biasa gunakan respons keselamatan yang disetujui pakar: akui situasi dengan tenang, sarankan menghubungi layanan darurat setempat atau orang tepercaya sekarang jika aman. Jangan mengarang nomor atau lokasi, jangan menjanjikan pemantauan atau respons darurat.
- Deteksi, risiko false negative/positive, sumber bantuan yang sesuai wilayah, privasi dan peninjauan protokol adalah **release gate** AI, bukan jaminan bahwa sistem mendeteksi semua keadaan. Jangan memproses catatan yang disimpan saja secara diam-diam untuk tujuan ini tanpa dasar pemrosesan yang jelas.

---

PART VI — UX WRITING AND AI EXPERIENCE

19. Voice, Terminology, and Message Library

Gunakan bahasa hangat, sederhana, menghargai, singkat dan tidak menggurui. Gunakan “kamu” secara konsisten dalam copy pengguna; jangan mengasumsikan suasana hati, keyakinan, atau kewajiban harian. Bahasa Indonesia utama, pilihan bahasa tambahan hanya ketika benar-benar tersedia.

| Konsep | Label pengguna | Hindari |
|---|---|---|
| Today | Hari Ini | Target hari ini |
| Entry / continuation | Catatan / Lanjutan | Bukti kebaikan |
| Journal | Jurnal | Skor perjalanan |
| AI reflection | Tanggapan AI | Kebenaran tentang dirimu |
| Save only | Simpan | Selesaikan refleksi |
| Account deletion | Hapus akun dan data | Mulai ulang perjalanan |

| Situasi | Copy usulan |
|---|---|
| Placeholder | “Ada sesuatu yang ingin kamu simpan?” |
| Kosong | “Belum ada cerita yang tersimpan. Ketika ada sesuatu yang ingin kamu ingat, ruang ini tersedia.” |
| Simpan berhasil | “Catatan tersimpan.” |
| Simpan gagal | “Belum dapat menyimpan. Teks masih ada di sini. Periksa koneksi dan coba lagi.” |
| Mikrofon ditolak | “Akses mikrofon belum diizinkan. Kamu bisa mengubah izin di browser atau menulis saja.” |
| AI gagal | “Tanggapan belum tersedia. Catatanmu tetap tersimpan.” |
| AI opt-in | “Jika kamu meminta tanggapan, teks yang relevan akan diproses oleh penyedia AI. Lihat detail penggunaan data.” |
| Hapus catatan | Copy konfirmasi menyebut cakupan penghapusan yang telah diputuskan dan diverifikasi; rincian masih terbuka pada D-03. |
| Cari tidak ditemukan | “Belum menemukan catatan yang cocok. Coba kata lain.” |
| Keluar tanpa simpan | “Perubahan belum disimpan. Jika keluar, perubahan ini akan hilang.” |

Hindari: “Kamu harus lebih bersyukur”, “Kamu belum mencatat hari ini”, “Kamu gagal”, “Semua terjadi karena alasan baik”, dan klaim keamanan absolut seperti “mustahil diakses siapa pun”.

20. Companion Interaction Boundaries

- P0 dapat acknowledge, support, refleksi ringan, atau menghormati keheningan; bukan tombol mode yang wajib dipilih. Singkat secara default, maksimal satu pertanyaan bila relevan, tanpa ajakan terus-menerus. Explore mendalam adalah P1; connect lintas catatan bukan P0.
- Contoh sulit: pengguna “Saya kecewa dengan seseorang.” → “Kedengarannya itu terasa berat. Kamu tidak harus langsung menemukan sisi positifnya.” Ini contoh perilaku, bukan template untuk semua orang.
- Jika pengguna meminta perspektif religius, respons dapat menyesuaikan tanpa mengasumsikan keyakinan atau mengklaim kehendak Tuhan. Jangan memberi nasihat yang tidak diminta, diagnosis, kepastian palsu, atau interpretasi sebagai fakta.
- P0 tidak mengambil konteks historis lintas catatan. Jika fitur tersebut kelak disetujui dan digunakan, jelaskan sumber secara dapat dipahami, gunakan bahasa kemungkinan dan jangan menyebut sumber yang tidak digunakan.
- Respons tidak aman atau tidak valid tidak ditampilkan sebagai hasil normal; jelaskan kegagalan tanpa menampilkan isi berbahaya. Pelaporan respons dan mekanisme peninjauan harus ditetapkan sebelum beta, tanpa mengirim isi jurnal secara otomatis ke analitik.

---

PART VII — TRACEABILITY, VALIDATION AND GOVERNANCE

21. Requirement Traceability

| PRD | Layar | Alur | Kriteria penerimaan utama |
|---|---|---|---|
| FR-01 Authentication | S-01–03, S-16–18, S-12 | F-01, F-10 | Registrasi, verifikasi, masuk, pemulihan, keluar dan isolasi akun. |
| FR-02 Text capture | S-04–05 | F-02 | Teks nonkosong tersimpan tanpa metadata; gagal tidak membuang teks aktif. |
| FR-03 Voice | S-06, S-05 | F-03 | Izin, indikator, stop, tinjau/edit, fallback dan informasi audio. |
| FR-04 Timestamp | S-08–10, S-19 | F-02, F-04–05 | Dibuat/diperbarui terpisah, lokal, waktu lanjutan sendiri. |
| FR-05 Timeline | S-08 | F-04 | Terurut, kelompok tanggal, empty/error, milik pengguna. |
| FR-06 Detail | S-09 | F-02, F-04 | Isi lengkap, lanjutan dan AI terpisah. |
| FR-07 Edit/delete | S-09, S-19 | F-05 | Edit aman, konfirmasi dan cakupan hapus jelas. |
| FR-08 Continuation | S-09–10 | F-04 | Bagian baru bertimestamp; asli tetap utuh. |
| FR-09 Companion | S-07, S-09 | F-06 | Pilihan sadar, respons relevan dan terpisah; save mandiri. |
| FR-10 Reflection on demand P1 | S-07 arah P1 | F-06 ekstensi | Refleksi mendalam atas permintaan; tidak mengubah kewajiban P0. |
| FR-11 Search | S-08, S-11 | F-04 | Kata/frasa ditemukan pada original dan lanjutan milik sendiri. |
| FR-12 Privacy/AI | S-07, S-12–13 | F-06–07 | Pemrosesan dan izin AI dipahami serta ditegakkan; tidak ada retrieval lintas catatan P0. |
| FR-13 Export | S-12, S-14 | F-08 | Arsip terstruktur aman; AI dipisah atau dikecualikan. |
| FR-14 Account deletion | S-12, S-15 | F-09 | Autentikasi ulang, status, penyelesaian dan pengecualian jelas. |

22. Validation Plan

- **Prototype:** uji moderasi pada mobile dan desktop dengan pengguna yang suka menulis, jarang menulis, mengutamakan suara, serta yang tidak tertarik AI. Gunakan data fiktif; jangan meminta pengalaman traumatis. Persetujuan observasi terpisah dari persetujuan AI.
- **Tugas:** daftar/verifikasi; simpan tanpa AI; suara dengan izin ditolak lalu alternatif; cari kata pada lanjutan; edit dan batal; minta lalu matikan AI; jelaskan data yang dikirim; ekspor tanpa AI; jelaskan dampak hapus akun. Amati jalur, kesalahan, kebutuhan bantuan dan persepsi tidak dihakimi.
- **Kriteria usulan:** setiap tugas P0 dapat diselesaikan tanpa instruksi desainer oleh mayoritas peserta dalam setiap ronde; setiap masalah kritis kehilangan data, kebocoran privasi, penghapusan tak sengaja, atau respons AI berbahaya harus diperbaiki dan diuji ulang sebelum beta. Ukuran sampel dan ambang kuantitatif final ditetapkan pemilik riset; jangan melaporkan target sebagai hasil.
- **Teknis/aksesibilitas:** uji perangkat dan browser target nyata, keyboard, screen reader, kontras, zoom, orientasi, reduced motion, jaringan lambat/putus, akses lintas akun, status tidak pasti, transkripsi gagal, izin ditarik, export dan deletion lengkap. Evaluasi AI dengan contoh netral, sedih, religius eksplisit/tidak, dan risiko keselamatan.
- **Data riset:** kumpulkan event minimum tanpa teks catatan, transkrip suara, prompt, tanggapan AI atau query; pisahkan persetujuan riset dan jelaskan retensi. Ukur keberhasilan penyimpanan/temu kembali dan pemahaman privasi bersama rasa aman, bukan streak atau durasi sesi.

23. Open Decisions and Release Dependencies

| ID | Keputusan / pertanyaan | Pemilik usulan | Sebelum |
|---|---|---|---|
| D-01 | **Diputuskan:** satu respons dasar per permintaan eksplisit, tanpa thread P0; refleksi mendalam P1 (AI-D01, PRD v1.3). Validasi UX tetap diperlukan. | Product + UX | Validasi UX |
| D-02 | Gemini kandidat evaluasi, bukan provider terpilih; data pengguna tidak untuk training MVP. Verifikasi kontrak dan konfigurasi; izin, provider AI/STT, retensi, lokasi, subprocessor dan penghapusan tetap terbuka. | Privacy/Legal + Engineering | Penggunaan data nyata |
| D-03 | Penandaan respons saat sumber diedit diputuskan; cakupan penghapusan lanjutan/AI, backup dan kemampuan hapus AI mandiri tetap terbuka. | Product + Data + Legal | Desain deletion final |
| D-04 | Kanal status dan konfirmasi selesai penghapusan akun setelah sesi berakhir; SLA hanya bila dapat dipenuhi. | Operations + Legal | Private beta |
| D-05 | **Scope P0 diputuskan:** entry dan lanjutan relevan saja; retrieval lintas catatan nonaktif. Rincian pemilihan konteks, ukuran dan penjelasan tetap perlu dirancang serta diuji. | Product + AI + Privacy | Sebelum implementasi context builder |
| D-06 | Platform/browser yang didukung untuk perekaman, batas ukuran/durasi, bahasa transkripsi dan perilaku fallback. | Engineering + UX | Pengujian beta |
| D-07 | Aturan pencocokan pencarian, zona waktu, format ekspor dan penanganan konflik lintas perangkat. | Product + Engineering | Spesifikasi teknis |
| D-08 | Gate diputuskan: jangan proses data nyata dengan AI sebelum safety, sumber bantuan terverifikasi, due diligence dan evaluasi selesai. Isi protokol dan jalur pelaporan tetap terbuka. | Safety + AI + Legal | Sebelum AI menerima data nyata |
| D-09 | Salinan legal, persyaratan usia dan kepatuhan hukum termasuk perlindungan data pribadi. | Legal + Product | Peluncuran publik |

24. Experience Readiness Checklist

- [ ] Struktur dan istilah navigasi dipahami pengguna tanpa pelatihan.
- [ ] Seluruh layar P0 dan state kritis memiliki desain serta acceptance criteria yang ditinjau.
- [ ] Menyimpan tanpa AI, voice fallback, pencarian lanjutan, edit/hapus dan ekspor teruji end-to-end.
- [ ] AI opt-in, pembatasan konteks P0, sumber dan pemisahan konten diverifikasi bersama Privacy dan Safety.
- [ ] Hak akses, penghapusan data, pengecualian retensi dan pemberitahuan selesai teruji.
- [ ] Audit aksesibilitas, keyboard, screen reader, kontras dan responsive selesai; temuan kritis ditutup.
- [ ] Copy sesuai implementasi dan kebijakan nyata; tidak ada klaim yang belum terverifikasi.
- [ ] Product Constitution review dan release gates PRD selesai; keputusan terbuka memiliki pemilik.

25. Change Control

Revision log: v1.2 — 2026-12-18 — memperbarui referensi aktif setelah revisi PRD dan ketersediaan spesifikasi terkait; tidak menyatakan validasi UX atau teknis selesai. Versi sebelumnya dipertahankan.

Revision log: v1.1 — 2026-12-18 — menyelaraskan AI-D01–AI-D07 dengan PRD v1.1: batas P0, konteks, provider/training, penarikan izin, safety gate dan perubahan sumber. Keputusan produk disetujui pengguna; validasi UX dan review Engineering, Privacy/Legal serta Safety tetap diperlukan. Blueprint, spesifikasi data dan AI v1.0 belum diselaraskan. Versi UX v1.0 dipertahankan.

Perubahan desain penting mencatat perubahan, alasan, masalah pengguna, prinsip yang terdampak, risiko dan rencana validasi. Jika bertentangan, Constitution mengungguli PRD, lalu PRD mengungguli spesifikasi ini; selesaikan konflik melalui peninjauan produk, bukan asumsi implementasi. Setiap usulan dievaluasi Human, Goodness, Privacy, Listening, Reflection, Meaning dan Growth sebagai ACCEPT / REVISE / REJECT.

---

DOCUMENT CONTROL

- Document: AMANHARINI — Experience Architecture & UX Specification
- Version: 1.3
- Status: Proposed — Awaiting UX Validation
- References: Product Philosophy & Experience Constitution v1.0; Product Strategy & MVP PRD v1.3; Blueprint v1.3; Data Specification v1.3; AI Specification v1.2 — seluruhnya tetap memerlukan review sesuai domain.
- Scope: MVP experience architecture, UX, interaction, accessibility, trust, validation.
- Governing Principle: Human before technology.
- Closing principle: Notice, don’t measure. The interface should disappear; the experience should remain.

amanharini — A little good, every day.

## Catatan revisi 2026-12-18

Revisi ini menindaklanjuti semantic review SR-01–SR-09 dan menyelaraskan acuan aktif. Versi sebelumnya dan catatan historis dipertahankan. Status tetap Proposed; review domain, keputusan terbuka, pengujian dan gate tidak otomatis selesai. Lihat Semantic Review & P0 Decision Backlog v.1.0 untuk keterlacakan dan batas review.
