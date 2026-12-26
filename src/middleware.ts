import { defineMiddleware } from 'astro:middleware';
import { pool } from './lib/db';
import { errJson } from './lib/http';

// Halaman dan API master: hanya untuk jabatan admin
const ADMIN_PREFIXES = [
  '/pekerja',
  '/customer',
  '/tipe-pekerjaan',
  '/jabatan',
  '/report',
  '/api/pekerja',
  '/api/customer',
  '/api/tipe-pekerjaan',
  '/api/jabatan',
  '/api/report',
];

const isUnder = (path: string, prefix: string) => path === prefix || path.startsWith(prefix + '/');

export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname;

  // Lewati file statis
  if (path.startsWith('/_astro/') || path === '/favicon.ico') return next();
  // File PWA harus bisa diambil tanpa login (browser memintanya saat memasang aplikasi)
  if (path === '/sw.js' || path === '/manifest.webmanifest' || path.startsWith('/icons/')) return next();

  const token = ctx.cookies.get('sid')?.value;
  let user: App.Locals['user'] = null;
  if (token) {
    const r = await pool.query(
      `SELECT p.id, p.nama, p.username, j.nama AS jabatan_nama, j.is_admin
       FROM sessions s
       JOIN pekerja p ON p.id = s.pekerja_id
       JOIN jabatan j ON j.id = p.jabatan_id
       WHERE s.token = $1 AND s.expires_at > now()`,
      [token]
    );
    user = r.rows[0] ?? null;
  }
  ctx.locals.user = user;

  const isApi = path.startsWith('/api/');

  // Belum login
  if (!user) {
    if (path === '/login' || path === '/api/auth/login') return next();
    if (isApi) return errJson('Belum login', 401);
    return ctx.redirect('/login');
  }

  if (path === '/login') return ctx.redirect('/');

  const adminOnly = ADMIN_PREFIXES.some((p) => isUnder(path, p));
  if (adminOnly && !user.is_admin) {
    return isApi ? errJson('Hanya admin yang dapat mengakses ini', 403) : ctx.redirect('/');
  }

  return next();
});
