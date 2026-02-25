const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);

  let statusCode = 500;
  let message = err.message || 'Internal server error.';

  if (message.includes('not configured')) statusCode = 500;
  if (message.includes('Too many requests')) statusCode = 429;
  if (message.includes('is required')) statusCode = 400;

  res.status(statusCode).json({
    error: message,
    status: statusCode,
    timestamp: new Date().toISOString(),
  });
};

module.exports = { errorHandler };