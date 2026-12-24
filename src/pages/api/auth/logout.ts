import type { APIRoute } from 'astro';
import { pool } from '../../../lib/db';
import { json } from '../../../lib/http';

export const POST: APIRoute = async ({ cookies }) => {
  const token = cookies.get('sid')?.value;
  if (token) await pool.query('DELETE FROM sessions WHERE token = $1', [token]);
  cookies.delete('sid', { path: '/' });
  return json({ ok: true });
};
