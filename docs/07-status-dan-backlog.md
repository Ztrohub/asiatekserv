# 7. Status, keputusan, dan backlog

## Sudah selesai (per 24 Desember 2026)

- Skema, migrasi, dan akun awal.
- Login, sesi, dan batas akses admin.
- Master: pekerja, customer, tipe pekerjaan, jabatan (dengan warna dan urutan drag).
- Dashboard pekerjaan: ringkasan, filter, pencarian, tabel responsif (DataTables), popup form, aksi per mode.
- Status otomatis (draft, dijadwalkan), validasi selesai dan problem, hapus lunak, urutan tampilan, pembayaran "-" untuk dibatalkan.
- Tema dark dan light, sidebar mobile, tombol Keluar merah, ikon tema.
- Docker: `Dockerfile`, `docker-compose.yml`, `DEPLOY.md`. Build dan migrasi di container sudah diuji, dan login di container juga berhasil.
- Git: repo di GitHub `Ztrohub/asiatekserv`, commit `63ce8ad` di `main`.

## Sudah diuji di browser

- Dashboard desktop dan mobile, tombol Tambah dan Ubah membuka form, combobox customer dan "+ Tambah baru", kembali ke form pekerjaan setelah batal tambah customer.
- Sidebar mobile: tombol Keluar terlihat di 375x812.
- Child row tabel mobile.

## Belum diuji langsung (perlu dicek)

- Popup Selesai dan Bayar (tombol di tabel desktop).
- Tombol Hapus di form ubah (mobile dan desktop).
- Drag urutan jabatan (klik nyata, bukan API).
- Seleksi penuh angka di kolom biaya service saat disentuh di HP.
- Tampilan chip pekerja di HP (bentuk kotak).
- Klik kartu Belum bayar dan Total hari ini.
- Sidebar mobile tertutup saat klik di luar.
- Light mode.

## Keputusan dan asumsi (bisa diubah Kas)

- Warna jabatan acak dari 12 warna. Admin selalu merah.
- Pekerjaan tanpa pekerja atau tanpa jadwal menjadi draft (bukan ditolak). Selesai dan problem tetap ditolak jika tanpa keduanya.
- Pekerjaan dibatalkan tidak diubah statusnya walau tanpa pekerja atau jadwal (diasumsikan).
- Pekerja non-admin tidak bisa set status draft.
- Jam default setelah tanggal dipilih: 09:00.
- Popup Selesai: default status selesai dan jam selesai sekarang.
- Tombol Hapus di form ubah tampil di desktop dan mobile.
- Akun admin awal `admin/admin123` (wajib diganti).
- Migrasi membuat jabatan "Admin" dan mengubah jabatan bernama itu menjadi admin hanya saat belum ada pekerja sama sekali (edge case).

## Backlog dan pertanyaan terbuka

1. **Backup di DEPLOY.md**: Kas belum menjawab apakah langkah `pg_dump` ditambahkan ke urutan deploy dan di-push.
2. **Validasi alamat customer di server**: di UI wajib, tetapi `POST/PUT /api/customer` belum mengecek alamat. Perlu ditambahkan jika Kas setuju.
3. **Sesi kedaluwarsa**: sesi kedaluwarsa tidak dibersihkan dari tabel (hanya diabaikan saat cek).
4. **Ganti password pekerja sendiri**: belum ada menu bagi pekerja non-admin untuk ganti password.
5. **Laporan**: belum ada. Hanya dashboard.
6. **Hosting produksi**: belum dijalankan. Kas menunda keputusan HTTPS dan domain.
7. **Commit dokumentasi ini**: menunggu Kas (lihat catatan di bawah).

## Riwayat revisi penting

Lihat daftar revisi di [01-produk-dan-kebutuhan.md](01-produk-dan-kebutuhan.md). Urutan kerja berikutnya: uji item "belum diuji" di atas, lalu ikuti backlog sesuai arahan Kas.
