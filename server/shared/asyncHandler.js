/**
 * asyncHandler — wraps an async route handler so that any rejected promise
 * is forwarded to the Express error middleware via `next(err)`.
 *
 * Express 5 already handles async errors automatically, so this wrapper
 * is a safety net for Express 4 compatibility and for explicit clarity.
 * It is exported as a placeholder in Story 1.2 and will be adopted by
 * controllers in a later Story (1.7 or alongside validation wiring).
 *
 * Usage (future):
 *   router.post('/x', asyncHandler(async (req, res) => { ... }));
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};