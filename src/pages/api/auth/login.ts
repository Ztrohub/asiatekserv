import type { APIRoute } from 'astro';
import { pool } from '../../../lib/db';
import { json, errJson, readBody, str } from '../../../lib/http';
import { verifyPassword, newSessionToken } from '../../../lib/auth';

const WEEK = 60 * 60 * 24 * 7;

export const POST: APIRoute = async ({ request, cookies }) => {
  const b = (await readBody(request)) ?? {};
  const username = str(b.username);
  const password = typeof b.password === 'string' ? b.password : '';
  if (!username || !password) return errJson('Username dan password wajib diisi', 400);

  const r = await pool.query('SELECT id, password_hash FROM pekerja WHERE username = $1', [username]);
  const row = r.rows[0];
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    return errJson('Username atau password salah', 401);
  }

  const token = newSessionToken();
  await pool.query(`INSERT INTO sessions (token, pekerja_id, expires_at) VALUES ($1, $2, now() + interval '7 days')`, [
    token,
    row.id,
  ]);
  cookies.set('sid', token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === '1',
    maxAge: WEEK,
  });
  return json({ ok: true });
};
