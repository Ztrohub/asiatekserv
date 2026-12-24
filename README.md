# Asia Teknik Service – Pencatatan Service

Website untuk mencatat pekerjaan service. Dibangun dengan **Astro** (SSR, Node adapter) dan **PostgreSQL**.

## Fitur

- Login dengan username dan password
- Dashboard pekerjaan (admin melihat semua, pekerja lain hanya pekerjaan yang ditugaskan kepadanya)
- Master pekerja, customer, tipe pekerjaan, dan jabatan (hanya admin)
- Pekerjaan: customer, jenis, deskripsi, pekerja (multi), status, jadwal, selesai, keterangan pekerja, biaya service, biaya barang (daftar), status pembayaran
- Status `problem` memunculkan tombol **Buat pekerjaan lanjutan** yang merujuk ke pekerjaan tersebut
- Light mode dan dark mode (default dark, pilihan disimpan di browser)
- Form dan detail tampil sebagai popup; tabel di layar kecil memakai panah ◀ ▶ dan tombol **Lihat**, tanpa scrollbar horizontal

## Persiapan

1. Node.js 20 atau lebih baru (sudah ada di komputer ini: v22).
2. PostgreSQL 14 atau lebih baru. Bisa lewat installer resmi, atau Docker:

```powershell
docker run -d --name asiatek-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=asiatekserv -p 5432:5432 postgres:16-alpine
```

## Instalasi

```powershell
cd "C:\WKWK\Asia Teknik\asiatekserv"
copy .env.example .env
npm install
npm run db:migrate
npm run dev
```

Buka http://localhost:4321 lalu masuk dengan:

- Username: `admin`
- Password: `admin123`

**Segera ganti password admin** lewat menu Master Pekerja.

`npm run db:migrate` aman dijalankan ulang. Akun admin hanya dibuat jika belum ada pekerja sama sekali.

## Menjalankan untuk produksi

```powershell
npm run build
npm start
```

Server berjalan di port 4321. Jika diakses lewat HTTPS, isi `COOKIE_SECURE=1` di `.env`.

## Struktur singkat

- `db/schema.sql` – skema tabel
- `scripts/migrate.mjs` – migrasi dan akun admin awal
- `src/lib/` – koneksi database, autentikasi, handler API
- `src/middleware.ts` – cek login dan hak akses (admin / pekerja)
- `src/pages/api/` – endpoint JSON
- `src/scripts/` – logika halaman di browser (tabel, popup, form)
- `src/pages/` – halaman (login, dashboard, master)

## Deploy ke produksi

Lihat [DEPLOY.md](DEPLOY.md) untuk menjalankan web dengan Docker Compose, termasuk langkah migrasi.
