import type { APIRoute } from 'astro';
import { updatePekerja, removePekerja } from '../../../lib/pekerja';

export const PUT: APIRoute = (ctx) => updatePekerja(ctx);
export const DELETE: APIRoute = (ctx) => removePekerja(ctx);
