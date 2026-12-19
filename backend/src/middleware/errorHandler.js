import multer from 'multer';

export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded image exceeds the maximum allowed size (5 MB)'
        : err.message;
    return res.status(400).json({ error: message });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // PostgreSQL constraint errors
  if (err?.code === '23505') {
    return res.status(409).json({ error: 'A record with this unique value already exists' });
  }
  if (err?.code === '23503') {
    return res.status(400).json({ error: 'Referenced record does not exist' });
  }
  if (err?.code === '23514') {
    return res.status(400).json({ error: 'Data violates database constraint' });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({
    error: 'Internal server error',
  });
}
