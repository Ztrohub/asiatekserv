import type { APIRoute } from 'astro';
import { reorderJabatan } from '../../../lib/jabatan';

export const POST: APIRoute = (ctx) => reorderJabatan(ctx);
