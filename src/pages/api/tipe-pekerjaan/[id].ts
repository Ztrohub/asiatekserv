import type { APIRoute } from 'astro';
import { tipeCrud } from '../../../lib/cruds';

export const PUT: APIRoute = (ctx) => tipeCrud.update(ctx);
export const DELETE: APIRoute = (ctx) => tipeCrud.remove(ctx);
