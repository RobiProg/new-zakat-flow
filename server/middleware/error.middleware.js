import { sendError } from '../shared/response.js';

// Global error handler middleware
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  
  // Extract mongoose/schema validation errors if present
  let errors = [];
  if (err.errors) {
    errors = Object.values(err.errors).map(val => val.message);
  }
  
  // Under development, add stack trace to errors list for ease of debugging
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    errors.push(err.stack);
  }

  sendError(res, err.message || 'Server Error', errors, statusCode);
};

// 404 handler middleware
export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};
