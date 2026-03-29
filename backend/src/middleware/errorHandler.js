// src/middleware/errorHandler.js
// ------------------------------
// Any error thrown anywhere in the app lands here.
// We send a clean JSON response instead of crashing or leaking stack traces.

const errorHandler = (err, req, res, next) => {
  // Log the error internally (never expose stack traces to clients)
  console.error(`[ERROR] ${req.method} ${req.url} →`, err.message);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    // Only show stack trace in development — never in production
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;