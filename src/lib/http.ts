import type { NextFunction, Request, Response, RequestHandler } from 'express';
import { ZodError, type ZodType } from 'zod';

/** Error shape returned by every endpoint: { error: { code, message, details? } } */
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) {
    super(message);
  }
}

export const notFound = (what = 'Resource') => new ApiError(404, 'not_found', `${what} not found`);
export const forbidden = (msg = 'You do not have permission to do this') => new ApiError(403, 'forbidden', msg);
export const badRequest = (msg: string, details?: unknown) => new ApiError(400, 'bad_request', msg, details);
export const conflict = (msg: string) => new ApiError(409, 'conflict', msg);

export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => { fn(req, res, next).catch(next); };

export function parse<T>(schema: ZodType<T>, data: unknown): T {
  const r = schema.safeParse(data);
  if (!r.success) {
    throw new ApiError(422, 'validation_failed', 'Some fields are invalid', r.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  }
  return r.data;
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  void _next;
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
    return;
  }
  if (err instanceof ZodError) {
    res.status(422).json({ error: { code: 'validation_failed', message: 'Some fields are invalid', details: err.issues } });
    return;
  }
  const raw = err as { code?: string; type?: string; cause?: { code?: string } };
  const e = { ...raw, code: raw?.code ?? raw?.cause?.code };
  if (e?.code === '23505') {
    res.status(409).json({ error: { code: 'conflict', message: 'A record with this unique value already exists' } });
    return;
  }
  if (e?.code === 'LIMIT_FILE_SIZE') {
    res.status(413).json({ error: { code: 'file_too_large', message: 'The uploaded file is larger than allowed' } });
    return;
  }
  if (e?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'bad_json', message: 'Request body is not valid JSON' } });
    return;
  }
  req.log?.error({ err }, 'Unhandled error');
  res.status(500).json({ error: { code: 'internal_error', message: 'Something went wrong on our side' } });
}

export function paginate(q: { page?: unknown; pageSize?: unknown }, max = 100) {
  const page = Math.max(1, Number.parseInt(String(q.page ?? '1'), 10) || 1);
  const pageSize = Math.min(max, Math.max(1, Number.parseInt(String(q.pageSize ?? '24'), 10) || 24));
  return { page, pageSize, offset: (page - 1) * pageSize };
}

export const pageMeta = (page: number, pageSize: number, total: number) => ({ page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
