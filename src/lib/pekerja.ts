// Handler master Pekerja (hanya admin, dicek di middleware)
import type { APIContext } from 'astro';
import { pool } from './db';
import { json, errJson, readBody, str, toId, handleError } from './http';
import { hashPassword } from './auth';

export async function listPekerja(ctx: APIContext) {
  const nonAdmin = ctx.url.searchParams.get('non_admin') === '1';
  const r = await pool.query(
    `SELECT p.id, p.nama, p.username, p.jabatan_id, j.nama AS jabatan_nama, j.is_admin, j.warna, j.urutan
     FROM pekerja p JOIN jabatan j ON j.id = p.jabatan_id
     ${nonAdmin ? 'WHERE j.is_admin = FALSE' : ''}
     ORDER BY j.urutan, p.nama`
  );
  return json(r.rows);
}

export async function createPekerja(ctx: APIContext) {
  const b = (await readBody(ctx.request)) ?? {};
  const nama = str(b.nama);
  const username = str(b.username);
  const password = typeof b.password === 'string' ? b.password : '';
  const jabatanId = toId(b.jabatan_id);
  if (!nama || !username || !jabatanId) return errJson('Nama, username, dan jabatan wajib diisi');
  if (password.length < 6) return errJson('Password minimal 6 karakter');
  try {
    const hash = await hashPassword(password);
    const r = await pool.query(
      `INSERT INTO pekerja (nama, username, password_hash, jabatan_id) VALUES ($1, $2, $3, $4) RETURNING id`,
      [nama, username, hash, jabatanId]
    );
    return json({ id: r.rows[0].id }, 201);
  } catch (e) {
    return handleError(e);
  }
}

export async function updatePekerja(ctx: APIContext) {
  const id = toId(ctx.params.id);
  if (!id) return errJson('ID tidak valid');
  const b = (await readBody(ctx.request)) ?? {};
  const nama = str(b.nama);
  const username = str(b.username);
  const password = typeof b.password === 'string' ? b.password : '';
  const jabatanId = toId(b.jabatan_id);
  if (!nama || !username || !jabatanId) return errJson('Nama, username, dan jabatan wajib diisi');
  if (password && password.length < 6) return errJson('Password minimal 6 karakter');
  try {
    let r;
    if (password) {
      const hash = await hashPassword(password);
      r = await pool.query(
        `UPDATE pekerja SET nama = $1, username = $2, jabatan_id = $3, password_hash = $4 WHERE id = $5`,
        [nama, username, jabatanId, hash, id]
      );
    } else {
      r = await pool.query(`UPDATE pekerja SET nama = $1, username = $2, jabatan_id = $3 WHERE id = $4`, [
        nama,
        username,
        jabatanId,
        id,
      ]);
    }
    if (r.rowCount === 0) return errJson('Data tidak ditemukan', 404);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}

export async function removePekerja(ctx: APIContext) {
  const id = toId(ctx.params.id);
  if (!id) return errJson('ID tidak valid');
  try {
    const r = await pool.query(`DELETE FROM pekerja WHERE id = $1`, [id]);
    if (r.rowCount === 0) return errJson('Data tidak ditemukan', 404);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
