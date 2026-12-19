# amanharini

Fondasi awal prototipe Next.js App Router, TypeScript, Tailwind CSS dan pnpm. Dokumen produk dan gate berada di `referensi/`; status kerja dan dependensi dicatat di `referensi/Backlog Implementasi dan Bukti.md`.

## Menjalankan lokal

Gunakan Node.js yang kompatibel dengan Next.js dan pnpm versi pada `package.json`.

```bash
pnpm install
pnpm dev
```

Buka http://localhost:3000. Pemeriksaan: `pnpm lint` dan `pnpm build`.

Untuk pengujian end-to-end, instal browser sekali dengan `pnpm exec playwright install chromium`, lalu jalankan `pnpm test:e2e`. Perintah ini membangun aplikasi terlebih dahulu dan menjalankan tes terhadap build tersebut melalui server lokal terpisah di port 3100; pastikan port tersedia. Tes hanya menggunakan data fiktif. Jika memakai Google Chrome yang sudah terpasang, atur `PLAYWRIGHT_CHANNEL=chrome` di lingkungan sebelum menjalankan tes.

Pencarian prototipe hanya mencari substring literal pada catatan dan lanjutan yang ada di memori, tanpa membedakan huruf besar/kecil; spasi di awal dan akhir query diabaikan. Hasil menampilkan cuplikan di sekitar kecocokan pertama, dengan hingga 60 karakter konteks di setiap sisi. Ini bukan spesifikasi pencarian produksi, dan belum mencakup normalisasi bahasa atau akses lintas akun.

## Eksperimen isolasi database lokal

Supabase lokal dikonfigurasi di `D:\projects\amanharini_newconcept\supabase\config.toml`. Eksperimen `D:\projects\amanharini_newconcept\supabase\experiments\owner_isolation.sql` menggunakan transaksi yang di-rollback, hanya data fiktif, dan bukan migration atau policy produksi. Dengan instance lokal `supabase_db_amanharini_newconcept` berjalan, jalankan dari PowerShell:

```powershell
Get-Content -Raw 'D:\projects\amanharini_newconcept\supabase\experiments\owner_isolation.sql' | docker exec -i supabase_db_amanharini_newconcept psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres
```

Eksperimen SQL memalsukan konteks role database untuk pengujian lokal. Untuk uji terpisah melalui Auth dan Data API lokal, dari direktori proyek jalankan `node supabase/experiments/data-api-test.mjs`. Skrip membuat dua akun sintetis dan tabel sementara di schema `public`, lalu mencoba menghapusnya pada akhir tes; penghentian paksa atau kegagalan jaringan dapat meninggalkan artefak yang perlu diperiksa manual. Jangan jalankan bersamaan, pada database yang berisi data nyata, atau di lingkungan bersama. Skrip menggunakan service-role lokal hanya untuk membuat dan menghapus akun sintetis; jangan mencatat atau membagikan kredensial.

Untuk percobaan fresh dan upgrade SQL terpisah, jalankan `node supabase/experiments/migration-test.mjs`. Skrip membuat dan menghapus dua database sintetis bernama acak di container proyek; interupsi atau kegagalan cleanup dapat meninggalkannya dan memerlukan pemeriksaan manual. Gunakan hanya instance lokal terisolasi. SQL berada di direktori eksperimen, bukan migration Supabase/Drizzle. Fungsi `auth.uid()` pada database tes adalah stub, bukan implementasi Auth aktual. Kolom `deleted_at` yang ditambahkan hanya contoh upgrade; baris bertanda tetap terbaca dan tidak ada lifecycle soft delete.

Eksperimen bukan migration atau policy produksi dan tidak menguji jalur server aplikasi, semua jalur privileged, atau lingkungan target. Supabase lokal menggunakan kredensial pengembangan dan dapat terekspos ke jaringan; gunakan hanya jaringan tepercaya.

## Batas saat ini

Prototipe interaktif hanya menyimpan contoh di memori halaman; semua isi hilang saat halaman dimuat ulang atau ditutup. Penghapusan catatan dan lanjutan menyimulasikan soft delete: konten disembunyikan dari daftar dan pencarian tetapi tetap dalam memori halaman, tanpa fitur pemulihan. Ini bukan penghapusan permanen atau implementasi lifecycle produksi. Simulasi transkrip dan tanggapan menggunakan contoh tetap lokal; tidak mengakses mikrofon atau memanggil AI, dan bukan consent produksi. Contoh transkrip yang sedang ditinjau tetap ada saat berpindah navigasi, tetapi hilang saat halaman dimuat ulang atau ditutup. Jika contoh berisi teks, aplikasi meminta browser memperingatkan sebelum meninggalkan halaman; tampilnya peringatan bergantung pada browser dan bukan jaminan pemulihan. Belum ada autentikasi, database, penyimpanan jurnal permanen, voice, AI, export, deletion akun atau pengujian keamanan. Gunakan hanya data sintetis. Jangan deploy untuk pengguna atau memasukkan data pribadi. Status gate G0–G4 tetap belum dinilai; penggunaan data nyata membutuhkan review dan bukti sesuai `referensi/Implementation & Release Plan v.1.2.md`.
