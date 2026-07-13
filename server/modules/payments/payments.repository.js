import ZakatPayment from './payments.model.js';

/**
 * payments.repository — thin database-access layer for the payments module.
 *
 * Per `.ai/architecture.md` §Repository Rules:
 *   - "Repositories are responsible only for database operations."
 *   - "Good examples: findById, create, update, delete, findPending."
 *   - "Repositories should not contain business decisions."
 *
 * In Story 1.2, the repository is intentionally narrow: the model has
 * only two access patterns (create, find-by-user). New repository
 * methods are added when the service layer needs them (e.g.,
 * aggregations for EPIC 11 reports).
 */

export const create = (docData) => ZakatPayment.create(docData);

export const findByUser = (userId) =>
  ZakatPayment.find({ userId }).sort({ paymentDate: -1 });