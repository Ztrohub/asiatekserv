// Helper untuk respons JSON dan validasi input sederhana

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });

export const errJson = (message: string, status = 400) => json({ error: message }, status);

// Body JSON; mengembalikan null jika bukan JSON valid
export async function readBody(request: Request): Promise<any> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function toId(v: unknown): number | null {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

export function nullIfEmpty(v: unknown): string | null {
  const s = str(v);
  return s === '' ? null : s;
}

// Mengubah error database / error aplikasi menjadi respons JSON
export function handleError(e: unknown): Response {
  if (e instanceof HttpError) return errJson(e.message, e.status);
  const code = (e as { code?: string })?.code;
  if (code === '23505') return errJson('Data sudah ada (duplikat), misalnya username sudah dipakai', 409);
  if (code === '23503') return errJson('Data tidak bisa dihapus/diubah karena masih dipakai di data lain', 409);
  if (code === '22P02' || code === '22007' || code === '22008' || code === '23514')
    return errJson('Format data tidak valid', 400);
  console.error(e);
  return errJson('Terjadi kesalahan di server', 500);
}
