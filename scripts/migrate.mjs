// Menjalankan skema database, memberi warna jabatan, dan membuat akun admin awal (jika belum ada pekerja sama sekali)
import { readFileSync } from 'node:fs';
import { randomBytes, scrypt } from 'node:crypto';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL belum diatur. Isi file .env terlebih dahulu.');
  process.exit(1);
}

function hashPassword(pw) {
  const salt = randomBytes(16);
  return new Promise((resolve, reject) =>
    scrypt(pw, salt, 64, (err, key) =>
      err ? reject(err) : resolve(`scrypt$${salt.toString('hex')}$${key.toString('hex')}`)
    )
  );
}

// Warna acak untuk jabatan. Disimpan di database, jadi tidak berubah lagi.
const PALETTE = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#84cc16', '#06b6d4', '#a855f7', '#eab308', '#22c55e'];
const randomWarna = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

const pool = new pg.Pool({ connectionString: url });

try {
  const sql = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  console.log('Skema database siap.');

  // Jabatan admin selalu merah. Jabatan lain yang belum punya warna diberi warna acak.
  await pool.query("UPDATE jabatan SET warna = '#ef4444' WHERE is_admin = TRUE");
  const noColor = await pool.query('SELECT id FROM jabatan WHERE warna IS NULL');
  for (const row of noColor.rows) {
    await pool.query('UPDATE jabatan SET warna = $1 WHERE id = $2', [randomWarna(), row.id]);
  }

  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM pekerja');
  if (rows[0].n === 0) {
    const jab = await pool.query(
      `INSERT INTO jabatan (nama, is_admin, warna, urutan) VALUES ('Admin', TRUE, '#ef4444', 0)
       ON CONFLICT (nama) DO UPDATE SET is_admin = TRUE
       RETURNING id`
    );
    const hash = await hashPassword('admin123');
    await pool.query(
      `INSERT INTO pekerja (nama, username, password_hash, jabatan_id)
       VALUES ('Administrator', 'admin', $1, $2)`,
      [hash, jab.rows[0].id]
    );
    console.log('Akun admin dibuat: username "admin", password "admin123". Segera ganti passwordnya.');
  }
} catch (err) {
  console.error('Migrasi gagal:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
