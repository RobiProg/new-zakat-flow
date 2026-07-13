/**
 * validate — request validation middleware factory.
 *
 * Usage (future):
 *   import { validate } from './validate.middleware.js';
 *   import { registerSchema } from '../modules/auth/auth.validation.js';
 *   router.post('/register', validate(registerSchema), registerUser);
 *
 * Story 1.2 ships this as a structural placeholder only. The underlying
 * validator library (zod / joi / express-validator) has NOT been chosen
 * yet — that decision lands with the first Story that introduces real
 * validators (likely EPIC 02 or EPIC 03).
 *
 * The current body is a no-op pass-through so that this file can be
 * imported and used without locking in a library. Real schemas and
 * validation logic will be added alongside the modules that need them.
 *
 * When wired, the middleware should:
 *   1. Run the schema against `req.body` (and optionally `req.params`,
 *      `req.query`).
 *   2. On success, replace `req.body/params/query` with the parsed/coerced
 *      values and call `next()`.
 *   3. On failure, throw or forward an AppError(400, 'Validation failed', errors).
 */
export const validate = (_schema) => (req, res, next) => {
  // Placeholder pass-through. Real validation is added in a later Story.
  void _schema;
  return next();
};