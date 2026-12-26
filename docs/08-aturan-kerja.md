# 8. Aturan kerja (dari Kas)

## Bahasa dan gaya balasan

- Balas dalam Bahasa Indonesia yang sederhana dan langsung ke inti.
- Kalimat utuh. Hindari potongan kalimat dan tanda panah. Hindari tanda hubung panjang (em dash).
- Waktu dalam zona waktu Kas (WIB) bila memberi tahu jam.
- Hasil dulu, lalu apa yang perlu dilakukan Kas. Satu pertanyaan jelas, bukan daftar pertanyaan.

## Perubahan database (WAJIB)

- Perubahan struktur database sebisa mungkin **tidak menghapus data lama**.
- Jika ada perubahan yang berpotensi menghapus data lama, **tahan dulu dan minta konfirmasi Kas** sebelum dijalankan atau di-push.
- Backup `pg_dump` sebelum migrasi produksi.
- Lebih detail: [03-database.md](03-database.md).

## Versi aplikasi (WAJIB, setiap perubahan)

- Setiap ada perubahan, **naikkan versi** dan **catat** di `src/lib/changelog.ts` (entri baru di paling atas, judul singkat, daftar item).
- Samakan `version` di `package.json` dengan entri teratas di `changelog.ts`.
- Aturan naik versi: **MAJOR** untuk perubahan besar yang tidak kompatibel, **MINOR** untuk fitur atau perubahan perilaku yang berarti, **PATCH** untuk perbaikan kecil dan penyesuaian tampilan.
- Catatan tampil di website: menu **Versi** di bagian bawah sidebar (`/versi`). Versi di sidebar diambil otomatis dari `changelog.ts`.
- Versi saat ini: **1.2.1** (versi 1.0.0 adalah rilis awal, commit `63ce8ad`).

## Pemeliharaan dokumentasi (WAJIB)

- Setiap selesai satu perubahan (kode, struktur database, deploy, atau perilaku), **perbarui folder `docs/` pada bagian yang terdampak**: `01` (kebutuhan dan revisi), `02` (struktur), `03` (database), `04` (API), `05` (UI), `06` (deploy), `07` (status dan backlog), `08` (aturan).
- Tambahkan catatan revisi baru di `01` dan perbarui status di `07`.
- Jika ada keputusan baru dari Kas, catat di `07` pada bagian keputusan.

## Git dan GitHub

- Repo: https://github.com/Ztrohub/asiatekserv.git, branch `main`.
- Commit dan push hanya jika Kas meminta. Kas sudah menyetujui commit dan push kode pada 24 Desember 2026.
- Jangan commit file rahasia: `.env`, `.env.production`, dump database.
- Pesan commit tidak menyebut nama model AI.

## Keamanan dan rahasia

- Password database dan password admin tidak dikirim lewat chat atau dicatat di repo.
- `admin123` hanya untuk akun awal. Harus diganti sebelum produksi.

## Cara melanjutkan pekerjaan

1. Baca `docs/README.md` dan berkas yang relevan dengan tugas.
2. Sebelum mengubah struktur database, periksa aturan di atas.
3. Setelah mengubah kode: jalankan `npm run build` (harus exit 0). Jika mengubah API, uji endpoint dengan `curl`. Jika mengubah UI, uji di browser bila memungkinkan.
4. Perbarui docs ini bila ada perubahan perilaku.
