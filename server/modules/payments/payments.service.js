import * as paymentsRepository from './payments.repository.js';
import { PAYMENTS_MESSAGES } from './payments.constants.js';

/**
 * payments.service — business logic for the payments module.
 *
 * Per `.ai/architecture.md` §Service Rules:
 *   - Services contain business rules, validation, calculations,
 *     transactions, and coordination between repositories.
 *
 * Per `.ai/coding_rules.md` §Controller Rules:
 *   - Controllers should NOT "contain business rules".
 *
 * Story 1.2 extracts the previously-inline logic from
 * `payments.controller.js`. Behavior is preserved exactly: same status
 * codes, same response shapes, same error messages, same DB calls.
 */

/**
 * logPayment — validate inputs and persist a payment record.
 *
 * Returns the created Mongoose document (same shape the controller
 * returned before this refactor).
 *
 * Throws an Error (forwarded by the controller to `error.middleware`)
 * if any required field is missing.
 */
export const logPayment = async ({
  userId,
  calculationId,
  amount,
  category,
  recipientDetails,
  notes,
  paymentDate,
}) => {
  if (!amount || !category || !recipientDetails) {
    const err = new Error(PAYMENTS_MESSAGES.REQUIRED_FIELDS);
    err.statusCode = 400;
    throw err;
  }

  return await paymentsRepository.create({
    userId,
    calculationId: calculationId || null,
    amount,
    category,
    recipientDetails,
    notes: notes || '',
    paymentDate: paymentDate || Date.now(),
  });
};

/**
 * listPaymentsForUser — return all payments belonging to the given user,
 * most-recent first. Pure pass-through to the repository today; isolated
 * here so the controller never reaches the database directly.
 */
export const listPaymentsForUser = async (userId) => {
  return await paymentsRepository.findByUser(userId);
};