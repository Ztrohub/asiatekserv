import type { APIRoute } from 'astro';
import { listPekerjaan, createPekerjaan } from '../../../lib/pekerjaan';

export const GET: APIRoute = (ctx) => listPekerjaan(ctx);
export const POST: APIRoute = (ctx) => createPekerjaan(ctx);
