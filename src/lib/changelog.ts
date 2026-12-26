// Catatan versi aplikasi. SATU-SATUNYA sumber versi: APP_VERSION diambil dari entri paling atas.
// Aturan: setiap ada perubahan, tambahkan entri baru di paling atas dan naikkan versi di package.json.
//   - MAJOR: perubahan besar yang tidak kompatibel (misalnya struktur data berubah total).
//   - MINOR: fitur baru atau perubahan perilaku yang berarti.
//   - PATCH: perbaikan kecil dan penyesuaian tampilan.

export type ChangeEntry = {
  version: string;
  date: string; // YYYY-MM-DD
  title: string;
  items: string[];
};

export const CHANGELOG: ChangeEntry[] = [
  {
    version: '1.5.20',
    date: '2026-12-26',
    title: 'Report: total nilai tanpa label',
    items: [
      'Baris total tiap transaksi di Report hanya menampilkan angkanya di kolom Keterangan, tanpa tulisan Total nilai.',
    ],
  },
  {
    version: '1.5.19',
    date: '2026-12-26',
    title: 'Report: total nilai di kolom Keterangan',
    items: [
      'Total nilai tiap transaksi (harga pokok + pendapatan) ditampilkan di kolom Keterangan, di tempat tulisan Subtotal sebelumnya. Angka harga pokok dan pendapatan tetap di kolomnya.',
    ],
  },
  {
    version: '1.5.18',
    date: '2026-12-26',
    title: 'Report: total nilai per transaksi dan total pendapatan',
    items: [
      'Baris bawah tiap transaksi sekarang berisi Total nilai, yaitu harga pokok ditambah pendapatan.',
      'Kartu ringkasan Total nilai pekerjaan diganti menjadi Total pendapatan (biaya service ditambah biaya tambahan barang).',
    ],
  },
  {
    version: '1.5.17',
    date: '2026-12-26',
    title: 'Report: status di kanan atas transaksi',
    items: [
      'Status - bayar pindah ke kanan atas transaksi, sejajar dengan tanggal - nama. Ukuran hurufnya tetap kecil.',
      'Tulisan Subtotal dihapus. Angka subtotal tetap ada.',
    ],
  },
  {
    version: '1.5.16',
    date: '2026-12-26',
    title: 'Report: lebar kartu menyesuaikan layar',
    items: [
      'Di layar yang lebih kecil, kartu laporan melebar agar jarak antar kolom tetap sama. Di layar lebar tetap setengah halaman, dan di HP selebar layar.',
    ],
  },
  {
    version: '1.5.15',
    date: '2026-12-26',
    title: 'Report: ukuran judul transaksi dikembalikan',
    items: [
      'Judul tanggal - nama customer dan deskripsi pekerjaan kembali ke ukuran semula. Yang diperkecil hanya baris status - bayar.',
    ],
  },
  {
    version: '1.5.14',
    date: '2026-12-26',
    title: 'Report: ukuran informasi transaksi dan subtotal',
    items: [
      'Teks status - bayar di tiap transaksi Report dibuat lebih kecil.',
      'Status bayar yang sudah dibayar hanya menulis TRANSFER atau TUNAI. Yang belum tetap BELUM BAYAR.',
      'Baris Subtotal diberi warna biru muda agar tidak sama dengan warna latar transaksi berikutnya.',
    ],
  },
  {
    version: '1.5.13',
    date: '2026-12-26',
    title: 'Report: kepala transaksi lebih rapat',
    items: [
      'Baris kepala tiap transaksi di Report (tanggal - nama, deskripsi, status - bayar) dibuat lebih rapat. Rincian tidak berubah.',
      'Status dan status bayar ditulis huruf kapital dan tebal. Ukurannya tidak lebih besar dari baris tanggal - nama.',
      'Status diberi warna sesuai statusnya: dijadwalkan biru, selesai hijau, problem merah.',
    ],
  },
  {
    version: '1.5.12',
    date: '2026-12-26',
    title: 'Report: kartu laporan setengah halaman',
    items: [
      'Kartu laporan di Report dilebarkan menjadi setengah lebar halaman dan berada di tengah. Di HP tetap selebar layar.',
    ],
  },
  {
    version: '1.5.11',
    date: '2026-12-26',
    title: 'Report: laporan dalam kartu sendiri',
    items: [
      'Filter dan ringkasan Report tetap dalam satu kartu selebar halaman.',
      'Laporan pekerjaan berada di kartu tersendiri di bawahnya, rata kiri dan lebarnya mengikuti isi. Area kosong di kanan laporan tidak lagi berwarna putih.',
    ],
  },
  {
    version: '1.5.10',
    date: '2026-12-26',
    title: 'Report: bagian laporan lebih kecil dan rata kiri',
    items: [
      'Judul dan filter Report kembali selebar halaman seperti halaman lain.',
      'Bagian laporan di bawah filter rata kiri dan lebarnya menyesuaikan isinya, tidak selebar layar.',
    ],
  },
  {
    version: '1.5.8',
    date: '2026-12-26',
    title: 'Report: tanggal dan status di header transaksi',
    items: [
      'Di Report, baris judul tiap transaksi sekarang berbentuk "tanggal - nama customer" (contoh: 05/12/2026 - Budi Santoso). Nomor urut dihapus.',
      'Baris di bawah deskripsi berisi status dan status bayar, contoh: selesai - Belum Bayar.',
    ],
  },
  {
    version: '1.5.7',
    date: '2026-12-26',
    title: 'Report: tampilan tabel selebar layar',
    items: [
      'Report memakai satu tabel selebar layar dengan satu header: Keterangan, Harga pokok, Pendapatan.',
      'Tiap transaksi diawali nomor dan nama customer, lalu deskripsi, lalu baris tanggal, status, dan status bayar (Lunas hijau, Belum bayar kuning).',
      'Rincian menjorok dengan garis tipis, ditutup baris Subtotal. Total ada di paling bawah dengan huruf lebih besar.',
    ],
  },
  {
    version: '1.5.6',
    date: '2026-12-26',
    title: 'Tata letak detail di Report',
    items: [
      'Di Report, informasi transaksi (tanggal, customer, deskripsi, status, bayar) sekarang berada di kepala tiap transaksi, bukan di kolom.',
      'Rincian (keterangan, harga pokok, pendapatan) dibuat dalam tabel kecil, sehingga nama barang dan harganya berdekatan.',
    ],
  },
  {
    version: '1.5.5',
    date: '2026-12-26',
    title: 'Report: default bulan ini dan garis per transaksi',
    items: [
      'Tanggal dijadwalkan di Report sekarang default ke bulan ini (sebelumnya hari ini). Dashboard tidak berubah.',
      'Di Report, garis tebal memisahkan tiap transaksi, dan garis tipis untuk tiap detail pembayaran.',
      'Transaksi di Report diberi latar selang-seling agar lebih mudah dibaca.',
    ],
  },
  {
    version: '1.5.4',
    date: '2026-12-26',
    title: 'Urutan tombol tanggal',
    items: [
      'Di popup Tanggal dijadwalkan (Dashboard dan Report), tombol Semua tanggal dipindah ke sebelah Bulan lalu.',
    ],
  },
  {
    version: '1.5.3',
    date: '2026-12-26',
    title: 'Pilihan bulan ini dan bulan lalu',
    items: [
      'Popup Tanggal dijadwalkan di Dashboard dan di Report punya tombol Bulan ini dan Bulan lalu. Tombol itu mengisi rentang tanggal awal sampai akhir bulan.',
    ],
  },
  {
    version: '1.5.2',
    date: '2026-12-26',
    title: 'Perbaikan form barang dan tata letak Report',
    items: [
      'Barang yang ditambah lewat tombol "+ Tambah barang" sekarang memakai pemisah ribuan di kolom harga dan biaya tambahan, sama seperti baris pertama.',
      'Di Report, pilihan pekerja dan tanggal dijadwalkan sejajar dengan tombol Cetak. Tombol Cetak berwarna dan memakai ikon printer.',
      'Menu Report dipindah ke bawah Dashboard Pekerjaan di sidebar.',
    ],
  },
  {
    version: '1.5.1',
    date: '2026-12-26',
    title: 'Filter report sama dengan dashboard',
    items: [
      'Pilihan pekerja di Report memakai kolom pencarian seperti di dashboard. Pekerja bisa dicari dengan mengetik nama.',
      'Rentang tanggal di Report memakai popup yang sama dengan dashboard, lengkap dengan Hari ini dan Semua tanggal. Default-nya hari ini.',
      'Laporan langsung diperbarui saat pekerja atau tanggal diganti.',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-12-26',
    title: 'Report pekerja untuk admin',
    items: [
      'Menu Report baru (khusus admin). Admin memilih pekerja dan rentang tanggal jadwal, lalu melihat ringkasan: jumlah pekerjaan, total nilai pekerjaan, dan total belum bayar.',
      'Laporan menampilkan tiap pekerjaan (tanggal dd/mm/yyyy, customer, deskripsi, status, status bayar). Di bawahnya ada rincian: biaya service dan biaya tambahan per barang, dengan kolom harga pokok dan pendapatan.',
      'Total harga pokok dan total pendapatan (biaya service + biaya tambahan barang) dihitung di baris paling bawah. Pekerjaan draft, dihapus, dan dibatalkan tidak dihitung.',
      'Tombol Cetak membuka tampilan laporan yang rapi untuk dicetak.',
      'Database: tidak ada perubahan struktur. Data lama tidak berubah.',
    ],
  },
  {
    version: '1.4.1',
    date: '2026-12-26',
    title: 'Tata letak kolom biaya tambahan',
    items: [
      'Kolom Biaya tambahan di form barang dibuat selebar kolom Harga, sehingga kolom Nama barang lebih lebar.',
      'Placeholder kolom biaya tambahan diganti menjadi "Tambahan" agar muat. Arti kolomnya tetap sama.',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-12-26',
    title: 'Biaya tambahan per barang',
    items: [
      'Setiap barang di form pekerjaan punya kolom Biaya tambahan (opsional). Contoh: barang seharga 100.000 dengan biaya tambahan 35.000 dikenakan 135.000 ke pelanggan.',
      'Total pekerjaan dan biaya barang ikut menghitung biaya tambahan. Detail pekerjaan menampilkan rincian biaya tambahan per barang.',
      'Database: kolom biaya_tambahan ditambahkan ke pekerjaan_barang dengan nilai awal 0. Data lama tidak berubah.',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-12-26',
    title: 'Bisa dipasang sebagai aplikasi (PWA)',
    items: [
      'Website bisa dipasang di layar utama HP Android (Chrome: menu ⋮ lalu Tambahkan ke layar utama, atau Pasang aplikasi). Saat dibuka dari ikon, tampilannya seperti aplikasi tanpa bar alamat.',
      'Ditambahkan manifest, ikon aplikasi, dan service worker. Service worker hanya menyimpan aset statis, tidak menyimpan halaman atau data pekerjaan.',
      'Jika tidak ada koneksi, muncul halaman "Tidak ada koneksi". Pemasangan membutuhkan HTTPS (sudah berjalan di produksi lewat Nginx Proxy Manager).',
    ],
  },
  {
    version: '1.2.1',
    date: '2026-12-26',
    title: 'Perbaikan tombol Keluar',
    items: [
      'Tombol Keluar sekarang benar-benar mengakhiri sesi. Sebelumnya permintaan logout ditolak server di balik reverse proxy, sehingga halaman login kembali ke dashboard.',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-12-26',
    title: 'Sembunyikan dan tampilkan sidebar',
    items: [
      'Sidebar di layar lebar bisa disembunyikan dengan tombol ‹ di bagian atas sidebar, sehingga konten menjadi lebih lebar.',
      'Tombol ☰ di pojok kiri atas memunculkan kembali sidebar. Pilihan ini tersimpan di browser.',
      'Di HP dan tablet, menu tetap dibuka dengan tombol ☰ seperti sebelumnya.',
    ],
  },
  {
    version: '1.1.1',
    date: '2026-12-26',
    title: 'Compose satu file untuk produksi',
    items: [
      'docker-compose.yml digabung menjadi satu file: container_name asiatekserv-web, tanpa port publik ke host.',
      'Website dihubungkan ke network web-network (external) untuk reverse proxy Nginx Proxy Manager.',
      'DEPLOY.md dan folder docs/ disesuaikan dengan konfigurasi baru.',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-12-25',
    title: 'Versi tercatat, alamat opsional, dan deploy',
    items: [
      'Ditambahkan penomoran versi dan catatan versi ini (halaman Versi, dari menu bawah sidebar).',
      'Alamat customer tidak wajib lagi, baik di form customer maupun di form pekerjaan.',
      'Panduan deploy (DEPLOY.md) berisi langkah backup database wajib sebelum migrasi.',
      'Ditambahkan Dockerfile dan docker-compose untuk menjalankan web saja (database terpisah).',
      'README dan folder docs/ diperbarui.',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-12-24',
    title: 'Rilis awal',
    items: [
      'Login, sesi, dan pembatasan akses admin dan pekerja.',
      'Dashboard pekerjaan dengan kartu ringkasan, filter, pencarian, dan tabel responsif.',
      'Master pekerja, customer, tipe pekerjaan, dan jabatan (warna acak dan urutan drag).',
      'Status pekerjaan (draft, dijadwalkan, selesai, problem, dibatalkan), hapus lunak, dan pembayaran.',
      'Popup form, konfirmasi, tema light dan dark, serta sidebar mobile.',
    ],
  },
];

export const APP_VERSION = CHANGELOG[0].version;
