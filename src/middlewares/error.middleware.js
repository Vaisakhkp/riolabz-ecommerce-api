const AppError = require('../utils/AppError');

// Handles unknown routes (404)
const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// Centralized error handler (Express recognizes it by its 4 parameters)
const errorHandler = (err, req, res, next) => {
  let error = {
    message: err.message || 'Internal Server Error',
    statusCode: err.statusCode || 500,
  };

  // 1. Invalid MongoDB ObjectId (e.g. /api/products/123)
  if (err.name === 'CastError') {
    error = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  // 2. Duplicate unique field in MongoDB (e.g. email or SKU already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = new AppError(`Duplicate value for '${field}'. Please use another value.`, 409);
  }

  // 3. Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    error = new AppError(`Validation error: ${messages.join('. ')}`, 400);
  }

  // 4. JWT authentication errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token. Please log in again.', 401);
  }
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Token expired. Please log in again.', 401);
  }

  const response = {
    success: false,
    message: error.message,
  };

  // Only show full error stack trace during development (never in production)
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(error.statusCode || 500).json(response);
};

module.exports = { notFound, errorHandler };