-- Skema database Asia Teknik Service (aman dijalankan berulang)

CREATE TABLE IF NOT EXISTS jabatan (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS pekerja (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  jabatan_id INTEGER NOT NULL REFERENCES jabatan(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS customer (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  alamat TEXT,
  no_telp TEXT
);

CREATE TABLE IF NOT EXISTS tipe_pekerjaan (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS pekerjaan (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer(id) ON DELETE RESTRICT,
  tipe_pekerjaan_id INTEGER NOT NULL REFERENCES tipe_pekerjaan(id) ON DELETE RESTRICT,
  deskripsi TEXT,
  status TEXT NOT NULL DEFAULT 'dijadwalkan'
    CHECK (status IN ('dijadwalkan', 'dibatalkan', 'selesai', 'problem')),
  ref_pekerjaan_id INTEGER REFERENCES pekerjaan(id) ON DELETE SET NULL,
  jadwal_at TIMESTAMP,
  selesai_at TIMESTAMP,
  keterangan_pekerja TEXT,
  biaya_service NUMERIC(14, 2) NOT NULL DEFAULT 0,
  status_pembayaran TEXT NOT NULL DEFAULT 'belum_bayar'
    CHECK (status_pembayaran IN ('belum_bayar', 'transfer', 'tunai')),
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pekerjaan_pekerja (
  pekerjaan_id INTEGER NOT NULL REFERENCES pekerjaan(id) ON DELETE CASCADE,
  pekerja_id INTEGER NOT NULL REFERENCES pekerja(id) ON DELETE RESTRICT,
  PRIMARY KEY (pekerjaan_id, pekerja_id)
);

CREATE TABLE IF NOT EXISTS pekerjaan_barang (
  id SERIAL PRIMARY KEY,
  pekerjaan_id INTEGER NOT NULL REFERENCES pekerjaan(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  harga NUMERIC(14, 2) NOT NULL DEFAULT 0,
  jumlah INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  pekerja_id INTEGER NOT NULL REFERENCES pekerja(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

-- Status draft (ditambahkan kemudian): constraint dibuat ulang agar aman dijalankan berulang
ALTER TABLE pekerjaan DROP CONSTRAINT IF EXISTS pekerjaan_status_check;
ALTER TABLE pekerjaan ADD CONSTRAINT pekerjaan_status_check
  CHECK (status IN ('draft', 'dijadwalkan', 'dibatalkan', 'selesai', 'problem', 'dihapus'));

-- Warna dan urutan jabatan (ditambahkan kemudian)
ALTER TABLE jabatan ADD COLUMN IF NOT EXISTS warna TEXT;
ALTER TABLE jabatan ADD COLUMN IF NOT EXISTS urutan INTEGER NOT NULL DEFAULT 0;

-- Biaya tambahan per barang (opsional, default 0). Kolom baru, tidak menghapus data lama.
ALTER TABLE pekerjaan_barang ADD COLUMN IF NOT EXISTS biaya_tambahan NUMERIC(14, 2) NOT NULL DEFAULT 0;
