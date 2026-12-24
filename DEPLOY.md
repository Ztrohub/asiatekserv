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

## 4. Migrasi database (wajib dijalankan sebelum web pertama kali jalan)

```powershell
docker compose run --rm web node scripts/migrate.mjs
```

Yang dilakukan migrasi:

- Membuat semua tabel dan kolom (`db/schema.sql`). Aman dijalankan ulang, data tidak hilang.
- Memberi warna acak pada jabatan yang belum punya warna. Jabatan Admin selalu merah.
- Jika belum ada pekerja sama sekali, membuat akun admin awal:
  - Username: `admin`
  - Password: `admin123`

**Segera ganti password admin** setelah login pertama (lihat langkah 6).

Jika muncul pesan `Skema database siap.`, migrasi berhasil.

## 5. Jalankan website

```powershell
docker compose up -d
docker compose logs -f web
```

Website berjalan di port 4321 server. Cek dengan membuka `http://IP-SERVER:4321/login` dari browser.
Log yang normal menampilkan alamat `http://0.0.0.0:4321`. Tekan Ctrl+C untuk berhenti melihat log (website tetap berjalan).

Untuk membuka website lewat domain dengan HTTPS, lihat bagian 8.

## 6. Ganti password admin

1. Login sebagai `admin` / `admin123`.
2. Buka menu **Pekerja**, lalu ubah akun admin dan isi password baru (minimal 6 karakter).
3. Buat akun pekerja dan jabatan sesuai kebutuhan lewat menu **Jabatan** dan **Pekerja**.

## 7. Memperbarui aplikasi

Setiap ada perubahan kode baru:

```powershell
git pull
docker compose build
docker compose run --rm web node scripts/migrate.mjs
docker compose up -d
```

Migrasi tetap dijalankan setiap update, karena bisa ada kolom atau status baru.

## 8. HTTPS dengan reverse proxy (disarankan)

Ubah port di `docker-compose.yml` agar hanya bisa diakses dari server itu sendiri:

```yaml
ports:
  - "127.0.0.1:4321:4321"
```

Lalu jalankan ulang: `docker compose up -d`.

Contoh `Caddyfile` (Caddy otomatis mengurus sertifikat HTTPS):

```
asiatek.contoh.com {
  reverse_proxy 127.0.0.1:4321
}
```

Setelah itu buka `https://asiatek.contoh.com`. Pastikan `COOKIE_SECURE=1` sudah diisi.

## 9. Backup database

Backup dilakukan di server database (bukan di Docker), misalnya:

```powershell
pg_dump -h HOST -U USER -d asiatekserv -F c -f asiatekserv-YYYYMMDD.dump
```

Lakukan backup rutin, terutama sebelum update besar.

## 10. Masalah yang sering terjadi

| Gejala | Penyebab dan solusi |
| --- | --- |
| `DATABASE_URL belum diatur` atau web langsung berhenti | `.env.production` belum ada atau belum diisi. Ulangi langkah 2. |
| Log berisi `ECONNREFUSED` atau `getaddrinfo` | Alamat database salah, atau database tidak bisa dijangkau dari server. Coba `host.docker.internal` jika database di mesin yang sama. |
| `password authentication failed` | User atau password database salah. |
| Login selalu gagal walau password benar, lewat `http://` | `COOKIE_SECURE=1` memakai cookie aman. Akses lewat HTTPS, atau sementara isi `COOKIE_SECURE=0` (hanya untuk uji). |
| `port is already allocated` | Port 4321 sudah dipakai. Ganti dengan `WEB_PORT=4330 docker compose up -d`. |
| Tabel tidak ditemukan saat dibuka | Migrasi belum dijalankan. Ulangi langkah 4. |

Perintah berguna:

```powershell
docker compose ps
docker compose logs --tail 100 web
docker compose restart web
docker compose down
```

`docker compose down` menghentikan web. Database tidak ikut berhenti karena tidak dikelola di sini.
