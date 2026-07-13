import * as paymentsService from './payments.service.js';
import { sendSuccess } from '../../shared/response.js';

/**
 * payments.controller — HTTP transport layer for the payments module.
 *
 * Per `.ai/coding_rules.md` §Controller Rules:
 *   - Controllers parse the request, call the service, and shape the
 *     response. They must not contain business rules.
 *
 * Per `.ai/architecture.md` §Controller Rules:
 *   - "Controllers are responsible only for HTTP-related concerns."
 *   - "Validation, calculations, transactions, and database access
 *     must all happen in lower layers."
 *
 * Story 1.2 moves the previously-inline validation and DB calls into
 * `payments.service.js` / `payments.repository.js`. Response shapes
 * and status codes are preserved.
 */

// @desc    Log a new Zakat payment/distribution
// @route   POST /api/payments
// @access  Private
export const logPayment = async (req, res, next) => {
  try {
    const { calculationId, amount, category, recipientDetails, notes, paymentDate } = req.body;

    const payment = await paymentsService.logPayment({
      userId: req.user._id,
      calculationId,
      amount,
      category,
      recipientDetails,
      notes,
      paymentDate,
    });

    sendSuccess(res, payment, 201, 'Payment logged successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's logged payments
// @route   GET /api/payments
// @access  Private
export const getPayments = async (req, res, next) => {
  try {
    const payments = await paymentsService.listPaymentsForUser(req.user._id);
    sendSuccess(res, payments, 200, 'Payments retrieved successfully');
  } catch (error) {
    next(error);
  }
};
