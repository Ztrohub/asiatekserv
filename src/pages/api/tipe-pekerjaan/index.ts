import type { APIRoute } from 'astro';
import { tipeCrud } from '../../../lib/cruds';

export const GET: APIRoute = () => tipeCrud.list();
export const POST: APIRoute = (ctx) => tipeCrud.create(ctx);
