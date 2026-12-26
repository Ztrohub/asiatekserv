# 6. Deploy dan operasional

## Environment

| Variabel | Dipakai di | Isi |
| --- | --- | --- |
| `DATABASE_URL` | semua | `postgres://USER:PASSWORD@HOST:5432/asiatekserv`. Wajib. |
| `COOKIE_SECURE` | server | `1` jika lewat HTTPS. Dengan `1`, login gagal lewat HTTP biasa. |
| `HOST` | server | `0.0.0.0` di Docker. Default Astro standalone. |
| `PORT` | server | Default `4321`. |

File: `.env` (dev, di-ignore git), `.env.production` (produksi, di-ignore git). Contoh: `.env.example` dan `.env.production.example`.

## Perintah dev

```powershell
npm install
npm run db:migrate      # node --env-file-if-exists=.env scripts/migrate.mjs
npm run dev             # http://localhost:4321
npm run build           # cek kompilasi, harus exit 0
npm run start           # jalankan hasil build (dist/server/entry.mjs)
```

Database dev: container Docker `asiatek-pg` (`postgres:16-alpine`, port 5432, user/password `postgres`). Ini hanya untuk dev.

## Deploy produksi (Docker Compose, web saja)

Database PostgreSQL **tidak** dijalankan oleh compose. Panduan lengkap ada di `DEPLOY.md`.

```powershell
git pull
docker compose build
docker compose run --rm web node scripts/migrate.mjs
docker compose up -d
```

- Urutan ini wajib: image harus di-build ulang sebelum migrasi, karena `schema.sql` dan `migrate.mjs` ikut tersalin ke image.
- `Dockerfile` multi-stage (deps, build, prod-deps, runtime). Runtime berjalan sebagai user `node`.
- `docker-compose.yml` membaca `.env.production`, memakai `container_name` `asiatekserv-web`, dan tidak membuka port ke host. Ada `extra_hosts` untuk `host.docker.internal`.
- Container ikut network `web-network` (external). Reverse proxy (Nginx Proxy Manager) meneruskan ke `asiatekserv-web:4321`. Network ini harus sudah ada di server.
- Tidak ada file override di server. Jika ada `docker-compose.override.yml` sisa, hapus dulu.
- HTTPS lewat reverse proxy, dan `COOKIE_SECURE=1`. HTTPS juga wajib agar PWA (service worker dan pemasangan di Android) berfungsi.
- Setelah deploy versi PWA, buka website di Chrome Android sekali. Service worker didaftarkan saat halaman dimuat. Cek `https://<domain>/manifest.webmanifest` dan `https://<domain>/sw.js` bisa dibuka tanpa login.

## Backup dan pemulihan

- Backup database sebelum migrasi produksi, lewat `pg_dump -F c` (lihat `DEPLOY.md` bagian 4). Langkah ini wajib dan sudah masuk urutan deploy.

## Akun awal

- Dibuat oleh `migrate.mjs` hanya jika tabel `pekerja` kosong: username `admin`, password `admin123`.
- Wajib diganti setelah login pertama (menu Pekerja, admin).

## Pemecahan masalah umum

- `DATABASE_URL belum diatur`: `.env.production` belum ada atau belum diisi.
- `ECONNREFUSED`: database tidak bisa dijangkau. Untuk database di host, pakai `host.docker.internal`.
- Login gagal lewat HTTP: `COOKIE_SECURE=1`. Akses lewat HTTPS.
- `port is already allocated`: ganti `WEB_PORT`.
- Tabel atau kolom tidak ditemukan: migrasi belum dijalankan.
