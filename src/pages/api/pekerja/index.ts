import type { APIRoute } from 'astro';
import { listPekerja, createPekerja } from '../../../lib/pekerja';

export const GET: APIRoute = (ctx) => listPekerja(ctx);
export const POST: APIRoute = (ctx) => createPekerja(ctx);
