# Dokumentasi Asia Teknik Service

Folder ini berisi seluruh konteks proyek, agar AI atau developer lain bisa langsung melanjutkan pekerjaan.
Baca berurutan jika belum pernah membuka proyek ini.

| File | Isi |
| --- | --- |
| [01-produk-dan-kebutuhan.md](01-produk-dan-kebutuhan.md) | Tujuan produk, peran pengguna, dan seluruh kebutuhan dari Kas (termasuk revisi) |
| [02-arsitektur.md](02-arsitektur.md) | Stack, struktur folder, dan peran tiap file |
| [03-database.md](03-database.md) | Tabel, relasi, aturan status, dan aturan migrasi |
| [04-api.md](04-api.md) | Endpoint, hak akses, dan aturan validasi di server |
| [05-ui-dan-perilaku.md](05-ui-dan-perilaku.md) | Perilaku layar: popup, combobox, tabel, filter, warna, tema |
| [06-deploy-dan-operasional.md](06-deploy-dan-operasional.md) | Environment, perintah, deploy produksi, dan backup |
| [07-status-dan-backlog.md](07-status-dan-backlog.md) | Yang sudah jadi, yang belum diuji, keputusan asumsi, dan pekerjaan berikutnya |
| [08-aturan-kerja.md](08-aturan-kerja.md) | Aturan kerja dari Kas (bahasa, commit, dan keamanan data) |

## Ringkasan 30 detik

- Web pencatatan service: **Astro 5 (SSR, Node)** + **PostgreSQL** + DataTables. Tidak memakai framework UI.
- Login username dan password. Admin (jabatan `is_admin`) mengelola semua. Pekerja non-admin hanya melihat pekerjaan yang ditugaskan kepadanya.
- Versi saat ini: **1.2.0**. Setiap perubahan wajib menaikkan versi dan mencatat di `src/lib/changelog.ts` (lihat `08-aturan-kerja.md`).
- Repo: https://github.com/Ztrohub/asiatekserv (branch `main`).
- Jalankan dev: `npm install`, `npm run db:migrate`, `npm run dev` (port 4321).
- Deploy: Docker Compose untuk web saja. Database terpisah. Lihat `DEPLOY.md`.
- **Aturan utama:** perubahan struktur database tidak boleh menghapus data lama. Jika berpotensi, tahan dan minta konfirmasi Kas dulu.
