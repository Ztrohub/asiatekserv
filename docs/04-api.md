# 4. API

Semua endpoint memakai cookie `sid` (dari login). Tanpa login: 401 `{"error":"Belum login"}`. Non-admin mengakses endpoint admin: 403.

## Auth

| Method | Path | Akses | Catatan |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | publik | Body `{username, password}`. Set cookie `sid` (httpOnly, sameSite lax, 7 hari, `secure` jika `COOKIE_SECURE=1`). 401 jika salah. |
| POST | `/api/auth/logout` | login | Hapus sesi dan cookie. Kirim dengan header `content-type: application/json` agar lolos cek origin Astro di balik reverse proxy. |

Halaman: `/login` (publik). Halaman lain redirect ke `/login` jika belum login. Halaman master (`/pekerja`, `/customer`, `/tipe-pekerjaan`, `/jabatan`) redirect ke `/` jika non-admin.

## Jabatan (admin)

| Method | Path | Catatan |
| --- | --- | --- |
| GET | `/api/jabatan` | Urut `urutan`, `nama`. Field: `id, nama, is_admin, warna, urutan`. |
| POST | `/api/jabatan` | Body `{nama, is_admin}`. Warna acak (admin: `#ef4444`). Urutan = terakhir + 1. Balas 201 `{id}`. Nama unik: 409. |
| PUT | `/api/jabatan/:id` | Body `{nama, is_admin}`. Admin selalu merah. |
| DELETE | `/api/jabatan/:id` | 409 jika masih dipakai pekerja. |
| POST | `/api/jabatan/reorder` | Body `{ids: [...]}`. Semua jabatan dinomori ulang 1..n. Yang ada di `ids` mengikuti urutan itu, sisanya di belakang. |

## Pekerja (admin)

| Method | Path | Catatan |
| --- | --- | --- |
| GET | `/api/pekerja` | Urut `urutan jabatan`, `nama`. Field: `id, nama, username, jabatan_id, jabatan_nama, is_admin, warna, urutan`. |
| GET | `/api/pekerja?non_admin=1` | Hanya jabatan bukan admin. Dipakai form pekerjaan dan filter dashboard. |
| POST | `/api/pekerja` | Body `{nama, username, password (min 6), jabatan_id}`. |
| PUT | `/api/pekerja/:id` | Password boleh kosong (tidak diubah). |
| DELETE | `/api/pekerja/:id` | |

## Customer (admin)

| Method | Path | Catatan |
| --- | --- | --- |
| GET, POST | `/api/customer` | Body `{nama, alamat, no_telp}`. Nama wajib. Alamat opsional. |
| PUT, DELETE | `/api/customer/:id` | DELETE 409 jika masih dipakai pekerjaan. |

## Tipe pekerjaan (admin)

| Method | Path | Catatan |
| --- | --- | --- |
| GET, POST | `/api/tipe-pekerjaan` | Body `{nama}`. Nama unik. |
| PUT, DELETE | `/api/tipe-pekerjaan/:id` | |

## Pekerjaan

| Method | Path | Akses | Catatan |
| --- | --- | --- | --- |
| GET | `/api/pekerjaan` | admin: semua termasuk `dihapus`. Pekerja: hanya yang ditugaskan, bukan `draft` atau `dihapus`. | Urut `id` menurun. Setiap baris: field pekerjaan, `customer_nama, customer_alamat, customer_telp, tipe_nama`, `pekerja` (array `{id, nama, warna}`), `barang` (array), `pekerja_ids`, `pekerja_nama`, `biaya_barang`, `total`. |
| POST | `/api/pekerjaan` | admin | Body penuh (lihat di bawah). 201 `{id}`. |
| PUT | `/api/pekerjaan/:id` | admin: penuh. Pekerja: hanya field tertentu, dan hanya pekerjaan yang ditugaskan. | 404 jika tidak ditemukan. 400 jika pekerjaan `dihapus`. |
| DELETE | `/api/pekerjaan/:id` | admin | Hapus lunak: status menjadi `dihapus`. |

### Body pekerjaan (admin, POST dan PUT)

```json
{
  "customer_id": 1, "tipe_pekerjaan_id": 1, "deskripsi": "…",
  "status": "dijadwalkan", "status_pembayaran": "belum_bayar",
  "jadwal_at": "2026-12-24T10:00", "selesai_at": null,
  "pekerja_ids": [2, 3], "biaya_service": 250000,
  "barang": [{"nama": "Freon", "harga": 150000, "biaya_tambahan": 35000}],
  "keterangan_pekerja": null, "ref_pekerjaan_id": null
}
```

Validasi di server: customer dan tipe wajib, deskripsi wajib, status dan pembayaran harus dari daftar, `selesai` atau `problem` wajib punya pekerja dan jadwal (400). Aturan status otomatis ada di [03-database.md](03-database.md).

### Body pekerja (PUT pekerjaan oleh non-admin)

`{status, status_pembayaran, biaya_service, barang, selesai_at, keterangan_pekerja}`.
- `status` tidak boleh `draft`.
- `selesai` atau `problem` tanpa jadwal: 400.

## Format error

Semua error berbentuk `{"error": "pesan"}` dengan status HTTP yang sesuai.

## Report (admin, sejak v1.5.0)

| Method | Path | Catatan |
| --- | --- | --- |
| GET | `/api/report?pekerja_id=&dari=YYYY-MM-DD&sampai=YYYY-MM-DD` | Pekerjaan pekerja pada rentang `jadwal_at` (inklusif). `dari` dan `sampai` boleh kosong (tanpa batas, seperti "Semua tanggal"). Tanpa `draft`, `dihapus`, dan `dibatalkan`. 400 jika parameter tidak valid, 404 jika pekerja tidak ada. |

Balasan: `pekerja {id, nama}`, `dari`, `sampai`, `ringkasan {jumlah_pekerjaan, total_nilai, total_pendapatan, total_belum_bayar}`, `baris` (tiap pekerjaan: `tanggal, customer_nama, deskripsi, status, status_pembayaran, biaya_service, barang[], pokok, pendapatan, nilai`), dan `total {pokok, pendapatan}`.
- `total_pendapatan` = jumlah `pendapatan` semua pekerjaan (biaya service + biaya tambahan barang).
- `pokok` = jumlah harga barang. `pendapatan` = biaya service + biaya tambahan per barang. `nilai` = yang dibayar pelanggan (service + harga + biaya tambahan barang).
- `total_belum_bayar` = jumlah `nilai` pekerjaan berstatus `belum_bayar`.
