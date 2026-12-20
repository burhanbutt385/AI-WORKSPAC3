import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';
import { sendError } from '../utils/apiResponse.js';
import { env } from '../config/env.js';

/**
 * Handles unmatched API routes with a consistent 404 response.
 */
export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND',
  });
}

/**
 * Centralized Express error-handling middleware.
 */
export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    return sendError(res, {
      statusCode: 400,
      message: 'Request validation failed',
      code: 'VALIDATION_ERROR',
      details,
    });
  }

  if (err?.name === 'MulterError') {
    return sendError(res, {
      statusCode: 400,
      message: err.message || 'File upload failed',
      code: 'UPLOAD_ERROR',
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid JSON payload',
      code: 'INVALID_JSON',
    });
  }

  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      code: err.code,
      details: err.details,
    });
  }

  if (env.nodeEnv !== 'test') {
    console.error('[Unhandled Error]', err);
  }

  return sendError(res, {
    statusCode: 500,
    message: env.nodeEnv === 'production' ? 'Internal server error' : err?.message || 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
}
