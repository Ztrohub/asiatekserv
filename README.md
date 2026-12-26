# Asia Teknik Service: Pencatatan Service

Website untuk mencatat pekerjaan service. Dibangun dengan **Astro 5** (SSR, adapter Node), **PostgreSQL**, dan **DataTables**. Responsif untuk HP dan desktop. Antarmuka berbahasa Indonesia.

## Fitur

- **Login** dengan username dan password. Sesi 7 hari.
- **Peran**: admin (jabatan dengan akses admin) mengelola semua data. Pekerja non-admin hanya melihat pekerjaan yang ditugaskan kepadanya.
- **Dashboard pekerjaan**: kartu ringkasan (dijadwalkan, belum bayar, total hari ini), filter status, pembayaran, pekerja, dan tanggal, serta pencarian.
- **Pekerjaan**: customer, jenis, deskripsi, beberapa pekerja, tanggal dan jam dijadwalkan dan selesai, keterangan pekerja, biaya service, daftar biaya barang (harga dan biaya tambahan opsional), dan status pembayaran (belum bayar, transfer, tunai).
- **Status**: draft, dijadwalkan, selesai, problem, dibatalkan, dan dihapus. Status `problem` memunculkan tombol **Buat lanjutan**. Hapus bersifat lunak: data tidak hilang, hanya bisa dilihat.
- **Master** (admin): pekerja, customer, tipe pekerjaan, dan jabatan. Jabatan punya warna acak yang tersimpan dan urutan yang bisa di-drag.
- **Tema** light dan dark, default dark, disimpan di browser.
- **Popup** untuk form, detail, dan konfirmasi.

Dokumentasi lengkap (kebutuhan, arsitektur, database, API, UI, deploy, dan backlog) ada di folder [`docs/`](docs/README.md).

## Versi

Versi saat ini tertulis di `package.json` dan `src/lib/changelog.ts`. Riwayat perubahan tampil di website, menu **Versi** di bagian bawah sidebar.

## Persiapan (pengembangan)

1. Node.js 22 (atau 20 ke atas).
2. PostgreSQL 14 ke atas. Contoh lewat Docker:

```powershell
docker run -d --name asiatek-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=asiatekserv -p 5432:5432 postgres:16-alpine
```

## Instalasi dan menjalankan (pengembangan)

```powershell
copy .env.example .env
npm install
npm run db:migrate
npm run dev
```

Buka http://localhost:4321 lalu masuk dengan username `admin` dan password `admin123`.
**Segera ganti password admin** lewat menu **Pekerja**.

Perintah lain:

```powershell
npm run build   # build produksi, harus selesai tanpa error
npm run start   # menjalankan hasil build (dist/server/entry.mjs)
```

## Konfigurasi

| Variabel | Fungsi |
| --- | --- |
| `DATABASE_URL` | Koneksi PostgreSQL. Wajib. |
| `COOKIE_SECURE` | `1` jika lewat HTTPS. `0` untuk pengembangan. |
| `HOST`, `PORT` | Alamat dan port server (default `4321`). |

## Migrasi database

`npm run db:migrate` menjalankan `db/schema.sql`, memberi warna jabatan, dan membuat akun admin awal jika belum ada pekerja. Aman dijalankan ulang. Perubahan struktur tidak menghapus data lama (aturan ini wajib diikuti).

## Deploy ke produksi

Web dijalankan dengan Docker Compose. Database PostgreSQL berjalan terpisah.

```powershell
git pull
docker compose build
docker compose run --rm web node scripts/migrate.mjs
docker compose up -d
```

Sebelum migrasi, **backup database wajib dilakukan**. Langkah lengkap, termasuk backup, HTTPS, dan pemecahan masalah, ada di [DEPLOY.md](DEPLOY.md).

## Struktur singkat

```
db/schema.sql          skema database
scripts/migrate.mjs    migrasi dan akun admin awal
src/lib/               logika server (pekerjaan, pekerja, jabatan, auth, http)
src/scripts/           logika klien (ui, crud, pekerjaan)
src/pages/             halaman dan endpoint API
src/styles/global.css  seluruh gaya
docs/                  dokumentasi proyek
```
