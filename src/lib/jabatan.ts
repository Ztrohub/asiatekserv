// Handler master Jabatan: warna (disimpan sekali, acak) dan urutan (bisa di-drag)
import type { APIContext } from 'astro';
import { pool } from './db';
import { json, errJson, readBody, str, toId, handleError } from './http';

const PALETTE = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#84cc16', '#06b6d4', '#a855f7', '#eab308', '#22c55e'];
const ADMIN_WARNA = '#ef4444';
const randomWarna = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

export async function listJabatan() {
  const r = await pool.query('SELECT id, nama, is_admin, warna, urutan FROM jabatan ORDER BY urutan, nama');
  return json(r.rows);
}

export async function createJabatan(ctx: APIContext) {
  const b = (await readBody(ctx.request)) ?? {};
  const nama = str(b.nama);
  if (!nama) return errJson('Nama jabatan wajib diisi');
  const isAdmin = b.is_admin === true || b.is_admin === 'true' || b.is_admin === 'on';
  try {
    const next = await pool.query('SELECT COALESCE(MAX(urutan), 0) + 1 AS n FROM jabatan');
    const r = await pool.query(
      'INSERT INTO jabatan (nama, is_admin, warna, urutan) VALUES ($1, $2, $3, $4) RETURNING id',
      [nama, isAdmin, isAdmin ? ADMIN_WARNA : randomWarna(), next.rows[0].n]
    );
    return json({ id: r.rows[0].id }, 201);
  } catch (e) {
    return handleError(e);
  }
}

export async function updateJabatan(ctx: APIContext) {
  const id = toId(ctx.params.id);
  if (!id) return errJson('ID tidak valid');
  const b = (await readBody(ctx.request)) ?? {};
  const nama = str(b.nama);
  if (!nama) return errJson('Nama jabatan wajib diisi');
  const isAdmin = b.is_admin === true || b.is_admin === 'true' || b.is_admin === 'on';
  try {
    // Warna jabatan admin selalu merah; jabatan lain mempertahankan warnanya
    const r = await pool.query(
      `UPDATE jabatan SET nama = $1, is_admin = $2, warna = CASE WHEN $2 THEN $3 ELSE COALESCE(warna, $4) END WHERE id = $5`,
      [nama, isAdmin, ADMIN_WARNA, randomWarna(), id]
    );
    if (r.rowCount === 0) return errJson('Data tidak ditemukan', 404);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}

export async function removeJabatan(ctx: APIContext) {
  const id = toId(ctx.params.id);
  if (!id) return errJson('ID tidak valid');
  try {
    const r = await pool.query('DELETE FROM jabatan WHERE id = $1', [id]);
    if (r.rowCount === 0) return errJson('Data tidak ditemukan', 404);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}

// Menyimpan urutan jabatan dari daftar id (urutan pertama = paling atas)
export async function reorderJabatan(ctx: APIContext) {
  const b = (await readBody(ctx.request)) ?? {};
  const ids: number[] = Array.isArray(b.ids) ? b.ids.map(toId).filter((x: number | null): x is number => x !== null) : [];
  // Semua jabatan dinomori ulang 1..n: yang ada di `ids` mengikuti urutan itu, sisanya di belakang
  try {
    await pool.query(
      `UPDATE jabatan j SET urutan = s.rn
       FROM (SELECT id, ROW_NUMBER() OVER (ORDER BY COALESCE(array_position($1::int[], id), 2147483647), urutan, id) AS rn
             FROM jabatan) s
       WHERE j.id = s.id`,
      [ids]
    );
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
