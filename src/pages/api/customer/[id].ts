import type { APIRoute } from 'astro';
import { customerCrud } from '../../../lib/cruds';

export const PUT: APIRoute = (ctx) => customerCrud.update(ctx);
export const DELETE: APIRoute = (ctx) => customerCrud.remove(ctx);
