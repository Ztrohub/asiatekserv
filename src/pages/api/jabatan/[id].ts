import type { APIRoute } from 'astro';
import { updateJabatan, removeJabatan } from '../../../lib/jabatan';

export const PUT: APIRoute = (ctx) => updateJabatan(ctx);
export const DELETE: APIRoute = (ctx) => removeJabatan(ctx);
