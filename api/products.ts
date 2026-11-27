import type { IncomingMessage, ServerResponse } from 'node:http';
import { getCatalogResponse } from '../src/server/catalog';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const params = new URL(req.url ?? '/', 'http://localhost').searchParams;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(getCatalogResponse(params)));
}
