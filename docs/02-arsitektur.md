# 2. Arsitektur dan struktur

## Stack

- **Astro 5**, `output: 'server'`, adapter `@astrojs/node` mode `standalone`. Halaman `.astro` (SSR) dan endpoint API di `src/pages/api`.
- **PostgreSQL** lewat paket `pg` (pool). Tidak ada ORM.
- Klien: TypeScript modul di `src/scripts/` yang dibundel Astro (`<script>` di halaman). Tidak ada React atau Vue.
- Tabel: **DataTables v3** (`datatables.net-dt` 3.1.8, `datatables.net-responsive-dt` 4.1.1).
- Styling: satu file `src/styles/global.css` dengan variabel CSS (tema dark default, `:root[data-theme='light']`).
- Hash password: `crypto.scrypt` bawaan Node. Format `scrypt$salt$key`.
- Node 22 (image Docker juga Node 22 alpine).

## Struktur folder

```
asiatekserv/
├─ db/schema.sql              Skema database (idempoten, aman dijalankan ulang)
├─ scripts/migrate.mjs        Menjalankan schema, memberi warna jabatan, membuat admin awal
├─ src/
│  ├─ middleware.ts           Cek login (cookie sid), redirect, dan batas akses admin
│  ├─ env.d.ts                Tipe App.Locals.user
│  ├─ layouts/Layout.astro    Sidebar (bisa disembunyikan di layar lebar), tombol tema, tombol keluar, drawer mobile
│  ├─ styles/global.css       Semua gaya
│  ├─ lib/                    Logika server (lihat tabel di bawah), termasuk changelog.ts (versi)
│  ├─ scripts/                Logika klien (ui.ts, crud.ts, pekerjaan.ts)
│  └─ pages/
│     ├─ login.astro, index.astro (dashboard), pekerja.astro, customer.astro,
│     │  tipe-pekerjaan.astro, jabatan.astro, versi.astro (catatan versi)
│     └─ api/                 Endpoint JSON (lihat 04-api.md)
├─ public/                    Aset statis langsung dari root: manifest.webmanifest, sw.js (service worker), icons/ (ikon PWA)
├─ Dockerfile, docker-compose.yml, .dockerignore
├─ .env.example (dev), .env.production.example (produksi)
├─ DEPLOY.md, README.md, docs/
└─ astro.config.mjs, tsconfig.json, package.json
```

## Peran file server (src/lib)

| File | Isi |
| --- | --- |
| `db.ts` | Pool pg dari `DATABASE_URL`. Error jika belum diatur. |
| `auth.ts` | `hashPassword`, `verifyPassword` (scrypt), `newSessionToken` (32 byte hex). |
| `http.ts` | `json`, `errJson`, `readBody`, `toId`, `str`, `nullIfEmpty`, `HttpError`, `handleError` (23505 jadi 409, 23503 jadi 409, 22P02/22007/22008/23514 jadi 400, lainnya 500). |
| `cruds.ts` | `makeCrud(table, fields, orderBy)` untuk master generik. Dipakai `customerCrud` dan `tipeCrud`. |
| `jabatan.ts` | Jabatan: list, create (warna acak, urutan terakhir), update, remove, reorder. |
| `pekerja.ts` | Pekerja: list (`?non_admin=1`, urut urutan jabatan lalu nama), create, update, remove. |
| `pekerjaan.ts` | Pekerjaan: parse, aturan status, list, create, update, soft delete. |
| `changelog.ts` | Sumber tunggal versi (`APP_VERSION`) dan catatan versi yang tampil di halaman Versi. |

## PWA (bisa dipasang di Android)

- `public/manifest.webmanifest`: nama, warna, `display: standalone`, dan ikon 192, 512, serta maskable 512.
- `public/sw.js`: service worker. Hanya meng-cache aset `/_astro/`, `/icons/`, dan manifest. Halaman HTML dan `/api/` tidak pernah di-cache. Jika offline, navigasi menampilkan halaman "Tidak ada koneksi".
- `Layout.astro`: `<link rel="manifest">`, ikon, `theme-color`, dan skrip inline yang mendaftarkan `/sw.js`.
- `middleware.ts`: `/sw.js`, `/manifest.webmanifest`, dan `/icons/*` boleh diakses tanpa login. Tanpa ini browser menerima redirect ke `/login` dan pemasangan gagal.
- Ikon dibuat dari skrip sementara (teks "AT" di atas gradien indigo-cyan). Ganti file di `public/icons/` bila Kas punya logo sendiri.

`middleware.ts` menaruh `ctx.locals.user` berisi `id, nama, username, jabatan_nama, is_admin`.

## Alur request

1. Browser ke halaman `.astro`. Middleware cek cookie `sid` di tabel `sessions`.
2. Halaman memuat `<script>` yang memanggil `mountCrud` atau `mountPekerjaan`.
3. Klien memanggil `/api/...` lewat `api()` di `ui.ts`. Error 401 mengarahkan ke `/login`.
4. Server memvalidasi di `lib/*.ts`, menulis ke Postgres dalam transaksi bila perlu, lalu membalas JSON.

## Konvensi

- Bahasa kode: identifier Inggris atau Indonesia (sudah campur). Pesan untuk user: Indonesia.
- Field database memakai snake_case (`jadwal_at`, `status_pembayaran`). Klien memakai nama yang sama.
- Tanggal dan jam disimpan sebagai `TIMESTAMP` tanpa zona. Format di API `YYYY-MM-DDTHH:MI`.
- Uang: `NUMERIC(14,2)`. Ditampilkan dengan pemisah ribuan `id-ID`, dan diisi lewat `money-input`.
- Komentar kode dalam Bahasa Indonesia.
