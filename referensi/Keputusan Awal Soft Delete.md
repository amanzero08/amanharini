# Keputusan awal: soft delete jurnal

**Tanggal:** 2026-12-18. **Sumber:** instruksi pengguna: “lakukan soft delete (hapus)”. **Status:** arah produk awal, sebagian DS-02; bukan persetujuan Security atau Privacy/Legal, keputusan lifecycle lengkap, migration final, atau gate. Pemilik dan reviewer aktual belum ditunjuk.

Penghapusan jurnal diarahkan menggunakan soft delete. Soft delete mempertahankan data sehingga tidak sama dengan penghapusan permanen atau pemenuhan permintaan penghapusan akun. Alternatif hard delete langsung belum dipilih; alasan produk terperinci belum dicatat.

## Simulasi sintetis saat ini

Contoh catatan atau lanjutan yang dihapus ditandai dalam state halaman dan tidak muncul di daftar/detail/pencarian. Menyembunyikan catatan juga menyembunyikan lanjutannya melalui parent; draf lanjutannya dibuang. Tidak ada restore, retensi lintas reload, database, atau jaminan penghapusan fisik. Ini hanya perilaku prototipe, bukan keputusan tentang cascade atau recovery produksi.

## Lanjutan untuk Product, Data, Engineering, Security, Privacy/Legal dan Operations

- Tetapkan cakupan dan waktu penghapusan permanen, retensi, kemungkinan pemulihan dan komunikasinya; jangan mengasumsikan TTL atau SLA.
- Tentukan pengaruh pada continuation, AI/lineage, permintaan AI in-flight, search/index/cache, export yang sudah dibuat, storage, provider dan backup; desain rekonsiliasi restore agar penghapusan yang wajib tidak terbalik.
- Rancang akses terotorisasi dan konsistensi pada semua jalur, termasuk akses berprivilege; tentukan konkurensi dan perilaku retry idempotent. Filter UI bukan kontrol keamanan.
- Sebelum migration final, review DS-01/DS-02 dan bukti Data T05, T07–T08, T10–T12 sesuai relevansi; sebelum data nyata penuhi G1 dan hak data yang berlaku. Catat konfigurasi, reviewer, temuan dan persetujuan aktual.

Usulan uji setelah desain disetujui: akses daftar/detail/search untuk owner, akun lain dan anonymous; penghapusan parent/bagian dan operasi berulang; edit/delete bersamaan; export sebelum/sesudah deletion; retry kegagalan; dan backup/restore termasuk data turunan. Belum ada bukti pengujian backend tersebut.
