/**
 * AppError — operational error class used across the backend.
 *
 * Controllers and services throw (or return) AppError instances when an
 * expected error condition occurs (validation failure, unauthorized access,
 * not-found, conflict, etc.). The centralized error middleware reads
 * `statusCode`, `message`, and `errors` to produce the response envelope.
 *
 * Distinguishing `isOperational = true` lets the error middleware decide
 * whether to leak details to the client. Non-operational errors (bugs)
 * are surfaced as 500 with a generic message.
 *
 * NOTE: This file ships in Story 1.2 as a structural placeholder. Wiring
 * it into controllers/services and adopting it inside `error.middleware.js`
 * is part of Story 1.7 (Centralized response envelope). Until then, the
 * existing `throw new Error('...')` style inside controllers continues to
 * work unchanged.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace?.(this, AppError);
  }
}