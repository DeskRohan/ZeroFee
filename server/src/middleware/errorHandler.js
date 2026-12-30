import { ZodError } from 'zod';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    data: null,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      data: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
      message: err.errors[0]?.message || 'Validation error',
    });
  }

  const status = err.statusCode || err.status || 500;
  const message = status >= 500 ? 'Internal server error' : err.message;

  if (status >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(status).json({
    success: false,
    data: null,
    message,
  });
}
