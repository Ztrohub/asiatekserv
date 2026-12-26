# Panduan Deploy ke Produksi

Panduan ini menjelaskan cara menjalankan website Asia Teknik Service di server produksi memakai Docker.
Database PostgreSQL sudah ada dan terpisah dari website ini. Docker hanya menjalankan web.

## 1. Yang harus sudah siap

- Server dengan **Docker** dan **Docker Compose** (`docker compose version` harus berjalan).
- Database **PostgreSQL** yang sudah berjalan dan bisa dijangkau dari server ini (alamat, port, user, dan password).
- Disarankan memakai **HTTPS** lewat reverse proxy (misalnya Caddy atau Nginx) dengan nama domain.
  Login memakai cookie yang hanya aman lewat HTTPS, jadi pengaturan `COOKIE_SECURE=1` membutuhkan HTTPS.

## 2. Ambil kode dan siapkan konfigurasi

Jalankan di folder project:

```powershell
git pull
copy .env.production.example .env.production
```

Buka `.env.production` lalu isi `DATABASE_URL`:

```
DATABASE_URL=postgres://USER:PASSWORD@HOST:5432/asiatekserv
COOKIE_SECURE=1
```

- `USER` dan `PASSWORD` adalah akun database.
- `HOST` adalah alamat database. Jika database ada di mesin yang sama dengan Docker, pakai `host.docker.internal`.
- `asiatekserv` adalah nama database. Ganti jika nama database di server berbeda.
- File `.env.production` berisi password. Jangan di-commit ke git dan jangan dikirim lewat chat.

Jika database dengan nama itu belum ada, buat dulu di server database:

```sql
CREATE DATABASE asiatekserv;
```

## 3. Build image

```powershell
docker compose build
```

## 4. Backup database (wajib sebelum migrasi)

Lakukan backup **setiap kali** akan menjalankan migrasi, termasuk saat update kecil. Backup adalah pengaman jika ada hal yang tidak terduga.

Jika `pg_dump` sudah terpasang di server, jalankan:

```powershell
pg_dump -h HOST -U USER -d asiatekserv -F c -f asiatekserv-YYYYMMDD-HHMM.dump
```

Jika belum ada `pg_dump`, pakai Docker (folder saat ini ikut dipetakan ke dalam container):

```powershell
$env:PGPASSWORD = "PASSWORD"
docker run --rm -e PGPASSWORD -v "${PWD}:/backup" postgres:16-alpine pg_dump -h HOST -U USER -d asiatekserv -F c -f /backup/asiatekserv-YYYYMMDD-HHMM.dump
Remove-Item Env:PGPASSWORD
```

Ganti `HOST`, `USER`, dan `PASSWORD` sesuai `DATABASE_URL`. Jika database ada di mesin host, pakai `host.docker.internal` sebagai HOST.

Periksa file backup:

```powershell
docker run --rm -v "${PWD}:/backup" postgres:16-alpine pg_restore --list /backup/asiatekserv-YYYYMMDD-HHMM.dump
```

Jika daftar isi tampil tanpa error, file backup valid. Simpan file backup di luar server ini juga (misalnya di drive lain atau cloud pribadi), karena file di server ikut hilang jika server rusak.

Pemulihan (hanya jika diperlukan, dan sebaiknya ke database kosong atau setelah konsultasi dengan Kas):

```powershell
pg_restore -h HOST -U USER -d asiatekserv --clean --if-exists asiatekserv-YYYYMMDD-HHMM.dump
```

## 5. Migrasi database (wajib sebelum web pertama kali jalan dan setiap ada perubahan struktur)

```powershell
docker compose run --rm web node scripts/migrate.mjs
```

Yang dilakukan migrasi:

- Membuat semua tabel dan kolom (`db/schema.sql`). Aman dijalankan ulang, data tidak hilang.
- Memberi warna acak pada jabatan yang belum punya warna. Jabatan Admin selalu merah.
- Jika belum ada pekerja sama sekali, membuat akun admin awal:
  - Username: `admin`
  - Password: `admin123`

**Segera ganti password admin** setelah login pertama (lihat langkah 7).

Jika muncul pesan `Skema database siap.`, migrasi berhasil.

## 6. Jalankan website

```powershell
docker compose up -d
docker compose logs -f web
```

Website tidak membuka port ke server. Container bernama `asiatekserv-web` ikut network `web-network`, dan diakses lewat reverse proxy (Nginx Proxy Manager) pada domain. Lihat bagian 9.
Log yang normal menampilkan alamat `http://0.0.0.0:4321`. Tekan Ctrl+C untuk berhenti melihat log (website tetap berjalan).

Pastikan network `web-network` sudah ada: `docker network create web-network` (jika belum).
Jika ada file `docker-compose.override.yml` sisa di server, hapus dulu agar tidak bentrok.

## 7. Ganti password admin

1. Login sebagai `admin` / `admin123`.
2. Buka menu **Pekerja**, lalu ubah akun admin dan isi password baru (minimal 6 karakter).
3. Buat akun pekerja dan jabatan sesuai kebutuhan lewat menu **Jabatan** dan **Pekerja**.

## 8. Memperbarui aplikasi

Setiap ada perubahan kode baru:

```powershell
git pull
docker compose build
docker compose run --rm web node scripts/migrate.mjs
docker compose up -d
```

Urutan ini wajib. Image harus di-build ulang sebelum migrasi, karena `schema.sql` dan `migrate.mjs` ikut tersalin ke dalam image.
Lakukan backup (bagian 4) sebelum migrasi.

## 9. HTTPS dengan reverse proxy (disarankan)

`docker-compose.yml` sudah tidak membuka port ke server. Website hanya bisa dijangkau lewat reverse proxy di network `web-network`.

Di Nginx Proxy Manager, buat Proxy Host dengan:
- Domain: nama domain Anda
- Forward Hostname / IP: `asiatekserv-web`
- Forward Port: `4321`
- SSL: aktifkan Let's Encrypt dan Force SSL

Setelah itu buka `https://domain-anda`. Pastikan `COOKIE_SECURE=1` sudah diisi.

## 10. Masalah yang sering terjadi

| Gejala | Penyebab dan solusi |
| --- | --- |
| `DATABASE_URL belum diatur` atau web langsung berhenti | `.env.production` belum ada atau belum diisi. Ulangi langkah 2. |
| Log berisi `ECONNREFUSED` atau `getaddrinfo` | Alamat database salah, atau database tidak bisa dijangkau dari server. Coba `host.docker.internal` jika database di mesin yang sama. |
| `password authentication failed` | User atau password database salah. |
| Login selalu gagal walau password benar, lewat `http://` | `COOKIE_SECURE=1` memakai cookie aman. Akses lewat HTTPS, atau sementara isi `COOKIE_SECURE=0` (hanya untuk uji). |
| `port is already allocated` | Port 4321 sudah dipakai. Ganti dengan `WEB_PORT=4330 docker compose up -d`. |
| Tabel tidak ditemukan saat dibuka | Migrasi belum dijalankan. Ulangi langkah 5. |
| Migrasi gagal | Jangan lanjut ke `up -d`. Baca pesan errornya, dan pastikan backup (langkah 4) sudah ada. |

Perintah berguna:

```powershell
docker compose ps
docker compose logs --tail 100 web
docker compose restart web
docker compose down
```

`docker compose down` menghentikan web. Database tidak ikut berhenti karena tidak dikelola di sini.
