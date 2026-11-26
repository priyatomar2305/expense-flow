export function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

export function errorHandler(error, _req, res, _next) {
  let status = error.status || 500;
  let message = error.message || 'Something went wrong.';
  if (error.name === 'ValidationError') {
    status = 400;
    message = Object.values(error.errors).map((item) => item.message).join(', ');
  } else if (error.code === 11000) {
    status = 409;
    message = 'An account with this email already exists.';
  } else if (error.name === 'CastError') {
    status = 400;
    message = 'The provided ID or value is invalid.';
  }
  if (status >= 500) {
    console.error(error);
    message = process.env.NODE_ENV === 'production' ? 'Internal server error.' : message;
  }
  res.status(status).json({ success: false, message });
}
