import type { APIRoute } from 'astro';
import { listJabatan, createJabatan } from '../../../lib/jabatan';

export const GET: APIRoute = () => listJabatan();
export const POST: APIRoute = (ctx) => createJabatan(ctx);
