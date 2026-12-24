import type { APIRoute } from 'astro';
import { updatePekerjaan, removePekerjaan } from '../../../lib/pekerjaan';

export const PUT: APIRoute = (ctx) => updatePekerjaan(ctx);
export const DELETE: APIRoute = (ctx) => removePekerjaan(ctx);
