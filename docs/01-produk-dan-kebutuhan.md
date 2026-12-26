# 1. Produk dan kebutuhan

## Tujuan

Website untuk mencatat pekerjaan service di Asia Teknik Service: siapa customer-nya, jenis pekerjaan, siapa pekerjanya, kapan dijadwalkan dan selesai, biaya, dan status pembayaran. Harus responsif (HP dan desktop). Bahasa antarmuka: Indonesia.

Pemilik: **Kas**. Hosting produksi: belum berjalan. Kas meminta deploy memakai Docker dengan database PostgreSQL yang sudah ada dan terpisah.

## Peran

- **Admin**: jabatan dengan `is_admin = true`. Akses penuh: kelola pekerja, customer, tipe pekerjaan, jabatan, dan semua pekerjaan.
- **Pekerja non-admin**: hanya melihat pekerjaan yang ditugaskan kepadanya (dan bukan draft atau dihapus). Hanya bisa mengubah status, status pembayaran, biaya service, barang, waktu selesai, dan keterangan pekerja.

## Kebutuhan awal (ringkas)

- Login username dan password.
- Dashboard pekerjaan (tabel, pencarian, filter).
- Master: pekerja (nama, jabatan, username, password), customer (nama, alamat opsional, no telp), tipe pekerjaan (nama), jabatan (nama, checkbox admin, default bukan admin).
- Pekerjaan: customer, jenis, deskripsi, pekerja (banyak), status, tanggal dan jam dijadwalkan, tanggal dan jam selesai, keterangan pekerja, biaya service (satu), biaya barang (daftar nama, harga, dan biaya tambahan opsional), status pembayaran.
- Status: dijadwalkan, dibatalkan, selesai, problem. Status problem memunculkan tombol untuk membuat pekerjaan lanjutan yang merujuk ke pekerjaan itu.
- Status pembayaran: belum bayar, transfer, tunai.
- Light dan dark mode, disimpan di browser, default dark.
- Form dan detail tampil sebagai popup.
- Tabel tanpa scrollbar horizontal. Di layar kecil, kolom penting tampil dan kolom lain muncul saat baris diklik.

## Revisi penting (urut kronologis, untuk konteks keputusan)

1. Semua tabel memakai DataTables (termasuk desktop).
2. Form pekerjaan: status dan pembayaran bisa dipilih, default dijadwalkan dan belum bayar. Tanggal dan jam saja (tanpa menit). Jam dijadwalkan 09 sampai 16. Jam selesai 00 sampai 23. Keterangan pekerja di bawah.
3. Tambah pekerjaan dan ubah harus berfungsi. Ringkasan dashboard tidak mengikuti filter: dijadwalkan (semua data), belum bayar (semua data), total (jadwal hari ini).
4. Pencarian tanpa hasil menampilkan "Tidak ada data yang cocok".
5. Popup peringatan (pengganti alert browser) untuk konfirmasi hapus dan data belum disimpan.
6. Alamat customer awalnya wajib, lalu diubah menjadi tidak wajib atas permintaan Kas. Di form pekerjaan, alamat dan no telp customer tampil setelah dipilih.
7. Setiap jabatan punya warna acak yang tersimpan (admin selalu merah). Nama pekerja tampil berwarna sesuai jabatannya. Pekerja terpilih di form diberi border tebal berwarna.
8. Jabatan bisa diurutkan dengan drag. Daftar pekerja di form dan filter diurutkan menurut urutan jabatan, lalu abjad.
9. Filter pekerja di dashboard bisa dicari.
10. Ikon bulan dan matahari di tombol tema. Tombol Keluar merah dengan ikon. Kata "Master" dihapus dari menu.
11. Pekerjaan tanpa pekerja otomatis draft. Pekerjaan tanpa tanggal tampil peringatan "Belum dijadwalkan" dan tetap muncul pada filter tanggal berapa pun. Status selesai atau problem wajib punya pekerja dan tanggal.
12. Hapus pekerjaan adalah hapus lunak: status menjadi Dihapus, hanya bisa dilihat, tidak bisa diubah. Status Dihapus hanya tampil saat filter Dihapus dipilih.
13. Aksi tabel: mobile hanya Ubah (dan Hapus di dalam form). Desktop: Ubah, Hapus (admin), Selesai (jika dijadwalkan, popup status default selesai, jam selesai, biaya service, barang, keterangan), Bayar (jika selesai dan belum bayar, pilihan transfer atau tunai).
14. Urutan tabel: draft, dijadwalkan, problem, selesai belum bayar, selesai sudah bayar, dibatalkan (dihapus paling bawah).
15. Pembayaran untuk pekerjaan dibatalkan tampil "-" dan tidak dihitung di summary.
16. Klik kartu Belum bayar: filter belum bayar dan semua tanggal. Klik kartu Total hari ini: semua status, hari ini saja.
17. Tombol aksi desktop lebih besar. Deskripsi di tabel desktop dipotong dengan "...". Alamat dan telp diperbesar. Chip pekerja di mobile berbentuk kotak.
18. Form tambah customer, jika ditutup tanpa simpan, kembali ke form pekerjaan.
19. Di form pekerjaan, kolom cari pekerja dihapus.
20. Urutan menu: Dashboard Pekerjaan, Customer, Tipe Pekerjaan, Jabatan, Pekerja.
21. Deploy: docker compose untuk web saja, panduan DEPLOY.md, git dan push ke GitHub.
22. **Aturan database**: perubahan struktur tidak boleh menghapus data lama. Jika berpotensi, tahan dan minta konfirmasi Kas. Lihat [03-database.md](03-database.md).
23. Alamat customer dibuat tidak wajib (di form dan di server). Data lama tidak berubah.
24. Backup database (`pg_dump`) ditambahkan sebagai langkah wajib sebelum migrasi di `DEPLOY.md`.
25. Penomoran versi dan catatan versi di website (halaman Versi). Setiap perubahan wajib menaikkan versi dan mencatatnya. Lihat [08-aturan-kerja.md](08-aturan-kerja.md).

Revisi yang sudah dikerjakan tercatat di [07-status-dan-backlog.md](07-status-dan-backlog.md).
