# 7. Status, keputusan, dan backlog

## Versi

- Versi saat ini **1.4.1** (26 Desember 2026). Catatan lengkap ada di halaman Versi dan `src/lib/changelog.ts`.
- Setiap perubahan baru wajib menaikkan versi dan mencatat di `changelog.ts`.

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

- Alamat customer tidak wajib (keputusan Kas, berlaku di form dan server).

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

1. **Sesi kedaluwarsa**: sesi kedaluwarsa tidak dibersihkan dari tabel (hanya diabaikan saat cek).
2. **Ganti password pekerja sendiri**: belum ada menu bagi pekerja non-admin untuk ganti password.
3. **Laporan**: menu Report (admin) sudah ada sejak v1.5.0, dengan filter pekerja dan rentang tanggal. Belum ada ekspor file (PDF/Excel).
4. **Hosting produksi**: belum dijalankan. Kas menunda keputusan HTTPS dan domain.

## Riwayat revisi penting

Lihat daftar revisi di [01-produk-dan-kebutuhan.md](01-produk-dan-kebutuhan.md). Urutan kerja berikutnya: uji item "belum diuji" di atas, lalu ikuti backlog sesuai arahan Kas.
