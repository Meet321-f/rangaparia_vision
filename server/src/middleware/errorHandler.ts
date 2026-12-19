import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { logger } from '../lib/logger.js';

export class HttpError extends Error {
  constructor(public statusCode: number, message: string, public code = 'error') {
    super(message);
  }
}

export const notFoundMiddleware = (req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found.', code: 'not_found', requestId: req.id });
};

export const errorHandler = (error: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: 'Invalid request data.',
      code: 'validation_error',
      issues: error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      requestId: req.id
    });
  }

  // Malformed JSON body / payload too large from express.json()
  const status = (error as { status?: number; statusCode?: number })?.statusCode
    ?? (error as { status?: number })?.status;
  const type = (error as { type?: string })?.type;
  if (type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON body.', code: 'bad_json', requestId: req.id });
  }
  if (type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body too large.', code: 'payload_too_large', requestId: req.id });
  }

  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ error: error.message, code: error.code, requestId: req.id });
  }

  const statusCode = typeof status === 'number' && status >= 400 && status < 500 ? status : 500;
  logger.error('Unhandled error', { requestId: req.id, path: req.path, message: (error as Error)?.message });

  return res.status(statusCode).json({
    error: statusCode === 500 ? 'Internal server error.' : 'Request failed.',
    code: statusCode === 500 ? 'internal_error' : 'request_failed',
    requestId: req.id
  });
};
