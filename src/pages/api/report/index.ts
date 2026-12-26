import type { APIRoute } from 'astro';
import { listReport } from '../../../lib/report';

export const GET: APIRoute = (ctx) => listReport(ctx);
