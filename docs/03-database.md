# 3. Database

Skema lengkap ada di `db/schema.sql`. Semua `CREATE TABLE` memakai `IF NOT EXISTS`.

## Tabel

| Tabel | Kolom penting | Catatan |
| --- | --- | --- |
| `jabatan` | `id`, `nama` (UNIQUE), `is_admin` (default false), `warna` (TEXT), `urutan` (INT default 0) | Warna dan urutan ditambahkan belakangan. Admin selalu `#ef4444`. |
| `pekerja` | `id`, `nama`, `username` (UNIQUE), `password_hash`, `jabatan_id` (FK RESTRICT) | Jabatan tidak bisa dihapus jika masih dipakai. |
| `customer` | `id`, `nama`, `alamat`, `no_telp` | Alamat opsional (boleh kosong). |
| `tipe_pekerjaan` | `id`, `nama` (UNIQUE) | |
| `pekerjaan` | `id`, `customer_id` (RESTRICT), `tipe_pekerjaan_id` (RESTRICT), `deskripsi`, `status`, `ref_pekerjaan_id` (SET NULL), `jadwal_at` (TIMESTAMP, boleh NULL), `selesai_at`, `keterangan_pekerja`, `biaya_service` (NUMERIC 14,2), `status_pembayaran`, `created_at` | `ref_pekerjaan_id` merujuk pekerjaan asal (lanjutan dari problem). |
| `pekerjaan_pekerja` | `pekerjaan_id`, `pekerja_id` (PK gabungan) | CASCADE dari pekerjaan. |
| `pekerjaan_barang` | `id`, `pekerjaan_id`, `nama`, `harga`, `biaya_tambahan` (opsional, default 0), `jumlah` (selalu 1) | CASCADE dari pekerjaan. |
| `sessions` | `token` (PK), `pekerja_id`, `expires_at` (TIMESTAMPTZ) | Sesi login, 7 hari. |

## Nilai status

- `pekerjaan.status`: `draft`, `dijadwalkan`, `dibatalkan`, `selesai`, `problem`, `dihapus`.
  - `dihapus` hanya dipakai oleh hapus lunak. Tidak bisa dipilih dari form.
- `pekerjaan.status_pembayaran`: `belum_bayar`, `transfer`, `tunai`.
  - Untuk pekerjaan `dibatalkan` atau `dihapus`, tampilan dan hitungan memperlakukannya sebagai "-" (tidak dihitung).

## Aturan status (di `lib/pekerjaan.ts`, `parseFull`)

- Input `selesai` atau `problem` tanpa pekerja atau tanpa jadwal: **ditolak** (400).
- Input `dijadwalkan` atau `draft`:
  - Jika ada pekerja **dan** jadwal, hasilnya `dijadwalkan`.
  - Jika tidak, hasilnya `draft`.
- Input `dibatalkan`: tidak diubah.
- Pekerja non-admin: tidak boleh set `draft`. Jika set `selesai` atau `problem` pada pekerjaan tanpa jadwal, ditolak.
- Total = `biaya_service` + jumlah semua barang, dengan tiap barang = (`harga` + `biaya_tambahan`) × `jumlah`.
- Migrasi `biaya_tambahan` memakai `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, jadi tidak menghapus data lama.

## Hapus lunak

- Admin menghapus dengan `DELETE /api/pekerjaan/:id`. Server menjalankan `UPDATE ... SET status = 'dihapus'`. Baris tidak dihapus dari tabel.
- Pekerjaan `dihapus` tidak bisa diubah (400).
- Pekerja non-admin tidak melihat status `draft` atau `dihapus`.

## Migrasi dan aturan keamanan data

- `scripts/migrate.mjs` menjalankan seluruh `schema.sql`, mengisi warna jabatan yang masih NULL dengan warna acak, mengatur admin ke merah, dan membuat akun admin awal **hanya jika belum ada satu pun pekerja**.
- Akun awal: username `admin`, password `admin123`. Wajib diganti.
- Multi-statement dalam satu `pool.query` berjalan dalam satu transaksi implisit. Jika satu perintah gagal, semuanya dibatalkan.
- **Aturan dari Kas (wajib diikuti):**
  - Perubahan struktur harus **aman**: hanya menambah tabel, kolom (dengan default), atau nilai CHECK. Gunakan `IF NOT EXISTS` dan `ADD COLUMN IF NOT EXISTS`.
  - Jika perubahan berpotensi menghapus data lama, **tahan dulu dan minta konfirmasi Kas**. Yang termasuk: `DROP TABLE`, `DROP COLUMN`, `TRUNCATE`, `DELETE` massal, ubah tipe atau nama kolom, `NOT NULL` tanpa default pada tabel berisi data, UPDATE yang menimpa data pengguna.
  - Backup `pg_dump` sebelum migrasi produksi (lihat `DEPLOY.md` bagian 4).
  - Migrasi harus idempoten.
- Catatan kecil: `migrate.mjs` mengubah admin jabatan ke merah setiap dijalankan. Ini disengaja.

## Contoh data dev (tidak berlaku di produksi)

Database dev di Docker (`asiatek-pg`, port 5432, user `postgres`). Dibuat dengan `docker run` di README. Data uji bukan data nyata.
