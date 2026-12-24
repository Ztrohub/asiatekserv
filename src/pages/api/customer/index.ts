import type { APIRoute } from 'astro';
import { customerCrud } from '../../../lib/cruds';

export const GET: APIRoute = () => customerCrud.list();
export const POST: APIRoute = (ctx) => customerCrud.create(ctx);
