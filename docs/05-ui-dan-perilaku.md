# 5. UI dan perilaku layar

## Umum

- **Pasang aplikasi (PWA)**: di Android (Chrome), buka menu ⋮ lalu pilih "Tambahkan ke layar utama" atau "Pasang aplikasi". Ikon aplikasi muncul di layar utama dan terbuka tanpa bar alamat. Pemasangan membutuhkan HTTPS. Detail file ada di `02-arsitektur.md` bagian PWA.
- **Tema**: default dark. Pilihan disimpan di `localStorage` kunci `theme`. Tombol di sidebar memakai ikon bulan (dark) dan matahari (light), dengan label "Mode terang" atau "Mode gelap".
- **Versi**: di bagian bawah sidebar tampil "Versi vX.Y.Z". Klik membuka halaman **Versi** (`/versi`) yang berisi catatan semua versi.
- **Sidebar** (admin dan pekerja): Dashboard Pekerjaan, Customer, Tipe Pekerjaan, Jabatan, Pekerja. Menu master hanya untuk admin. Di layar lebar (≥901px) sidebar bisa disembunyikan dengan tombol ‹ di bagian atas sidebar; konten menjadi lebih lebar. Saat tersembunyi, tombol ☰ di pojok kiri atas memunculkannya lagi. Pilihan ini disimpan di `localStorage` kunci `sidebar` (`hidden` atau `shown`). Di layar sempit (≤900px) sidebar berupa drawer. Dibuka dengan tombol ☰. Ditutup dengan klik di luar sidebar. Sidebar bisa di-scroll di layar pendek. Tombol **Keluar** berwarna merah dengan ikon.
- **Popup** (`openModal`): overlay dengan judul, body, dan footer. Footer berisi "← Kembali ke tabel" (menutup popup). Escape juga menutup.
- **Konfirmasi** (`confirmDialog`): pengganti `confirm()` bawaan browser. Dipakai untuk hapus dan data belum disimpan.

## Form (`openForm`)

- Field `select` dengan opsi statis: `<select>` biasa.
- Field `select` dengan opsi dari API (customer, tipe pekerjaan, jabatan): **combobox**.
  - Klik atau fokus: pencarian dikosongkan dan semua opsi tampil.
  - Ketik untuk mencari (nama, dan alamat untuk customer).
  - Keluar dari kolom tanpa memilih: nilai semula kembali.
  - Customer: setelah dipilih, alamat dan no telp tampil di bawah kolom.
  - Customer: opsi "+ Tambah baru" membuka form customer. Jika form itu ditutup tanpa simpan, kembali ke form pekerjaan dengan data yang sudah diisi.
- `multiselect` (pekerja): checklist dengan warna jabatan. Pilihan terpilih punya border tebal berwarna. Tanpa kolom cari.
- `barang`: daftar baris nama, harga, dan biaya tambahan (opsional). Tombol "+ Tambah barang" dan "Hapus" per baris.
- `money`: pemisah ribuan saat mengetik. Saat diklik atau disentuh, seluruh angka terseleksi (ketikan pertama mengganti isi).
- `datehour`: tanggal (input date) dan jam (select, tanpa menit). Setelah tanggal dipilih dan jam masih kosong, jam otomatis 09:00. Rentang jam: jadwal 09 sampai 16, selesai 00 sampai 23.
- Validasi wajib isi: pesan di bawah form, fokus ke field yang kosong.
- Form ubah punya tombol **Hapus** (admin, di desktop maupun mobile). Hapus pekerjaan memakai konfirmasi lalu soft delete.
- Dirty check: menutup form yang sudah berubah meminta konfirmasi "Keluar tanpa menyimpan?".

## Tabel (`mountTable`, DataTables + Responsive)

- Semua tabel memakai DataTables. Tanpa paging, tanpa sorting, tanpa pencarian bawaan (pencarian pakai kotak di atas tabel).
- Kolom ditandai `mobile: true` (prioritas tinggi). Kolom lain tersembunyi di layar kecil dan muncul saat baris diklik (baris "child").
- Baris kosong: "Belum ada data". Pencarian tanpa hasil: "Tidak ada data yang cocok".
- Aksi: tombol kecil dengan ikon dan label. Label disembunyikan di mobile. Desktop memakai tombol lebih besar.
- Klik baris (desktop, tanpa kolom tersembunyi): buka popup detail.
- Halaman master (`mountCrud`) mendukung drag urutan (dipakai di Jabatan). Drag ditolak jika sedang ada pencarian.

## Dashboard pekerjaan (`mountPekerjaan`)

- **Kartu ringkasan** (selalu dari semua data, tidak mengikuti filter):
  - Dijadwalkan: jumlah status `dijadwalkan`. Klik untuk filter status.
  - Belum bayar: jumlah pekerjaan (tidak dibatalkan dan tidak dihapus) dengan pembayaran `belum_bayar`. Klik: filter belum bayar dan semua tanggal. Klik lagi untuk lepas filter.
  - Total pekerjaan: jumlah pekerjaan hari ini (tidak dibatalkan dan tidak dihapus). Klik: semua status, hanya hari ini.
  - Di mobile, ketiga kartu berjejer.
- **Filter**: status, status pembayaran (memakai pembayaran efektif: "-" untuk dibatalkan atau dihapus), pekerja (combobox dengan "Semua pekerja", admin), dan tanggal dijadwalkan (popup dengan dua tanggal dan preset Hari ini atau Semua tanggal). Default tanggal: hari ini.
- **Aturan tanggal**: pekerjaan tanpa jadwal tidak difilter tanggal, jadi selalu tampil.
- **Dihapus**: hanya tampil saat filter status Dihapus dipilih.
- **Pencarian**: mencari di semua field termasuk nama pekerja dan customer.
- **Urutan tampilan**: draft, dijadwalkan, problem, selesai belum bayar, selesai sudah bayar, dibatalkan, lalu dihapus.
- **Kolom tabel**: No, Customer (nama, alamat, telp; mobile), Status & pekerja (badge status, chip pekerja berwarna; "⚠ Belum ada pekerja" jika kosong; mobile), Jenis, Deskripsi (dipotong "..." di desktop; tersembunyi di mobile), Dijadwalkan (atau "⚠ Belum dijadwalkan"), Total, Bayar.
- **Aksi per baris**:
  - Mobile: hanya Ubah. Pekerjaan `problem` juga punya "Buat lanjutan" (admin).
  - Desktop: Ubah, Hapus (admin), Selesai (jika `dijadwalkan`), Bayar (jika `selesai` dan belum bayar). "Buat lanjutan" untuk `problem` (admin).
  - Pekerjaan `dihapus`: tidak ada aksi (hanya lihat).
- **Popup Selesai**: status (selesai, problem, dibatalkan; default selesai), tanggal dan jam selesai (default sekarang), biaya service, barang, keterangan pekerja. Tombol simpan memakai PUT dengan data lengkap.
- **Popup Bayar**: pilih transfer atau tunai (default transfer).
- **Buat lanjutan**: membuka form tambah dengan customer, jenis, dan pekerja dari problem asal. Isi `ref_pekerjaan_id` dan deskripsi "Lanjutan dari pekerjaan #…".

## Halaman master

- **Pekerja**: kolom nama (chip warna jabatan), username, jabatan (chip warna dan badge Admin).
- **Customer**: kolom nama, alamat, no telp. Alamat opsional di form.
- **Tipe pekerjaan**: satu kolom nama.
- **Jabatan**: kolom nama (chip warna), Admin, aksi. Baris bisa di-drag untuk mengatur urutan. Hint "Geser baris untuk mengatur urutan."

## Warna

- Setiap jabatan punya warna acak tersimpan (palet 12 warna di `migrate.mjs` dan `jabatan.ts`). Admin selalu `#ef4444`.
- Chip pekerja: `background: color-mix(var(--c) 22%)`, border `var(--c)`. Di mobile berbentuk kotak kecil (radius 4px).

## Report (admin, sejak v1.5.0)

- Halaman `/report`, hanya admin (menu Report di sidebar). Non-admin yang membuka akan diarahkan ke dashboard.
- Filter sama dengan dashboard: pekerja lewat kolom pencarian (wajib dipilih), dan tanggal lewat popup Tanggal dijadwalkan (Hari ini, Bulan ini, Bulan lalu, Semua tanggal, Terapkan). Default: bulan ini. Laporan langsung diperbarui saat filter diganti.
- Ringkasan di atas: jumlah pekerjaan, total nilai pekerjaan, dan total belum bayar.
- Judul, filter, dan ringkasan Report selebar halaman seperti halaman lain, dalam satu kartu. Laporan berada di kartu sendiri di bawahnya, di tengah. Lebarnya setengah halaman di layar lebar, dan melebar saat layar menyempit (minimal 46rem) agar jarak kolom tetap. Di HP selebar layar.
- Laporan: satu tabel dengan satu header (Keterangan, Harga pokok, Pendapatan). Tiap transaksi: baris judul berisi "tanggal - nama customer" di kiri dan "STATUS - BAYAR" (huruf kapital tebal, kecil) di kanan. Lalu deskripsi, rincian menjorok, dan baris subtotal berwarna biru muda tanpa tulisan Subtotal. Baris TOTAL di paling bawah.
- Pilihan pekerja dan tanggal ada dalam satu baris bersama tombol Cetak (biru, ikon printer). Tombol Cetak menyembunyikan sidebar dan filter, lalu membuka dialog cetak.
- Menu Report ada di sidebar tepat di bawah Dashboard Pekerjaan.
