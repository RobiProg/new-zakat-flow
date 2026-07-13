import * as zakatService from './zakat.service.js';
import { sendSuccess } from '../../shared/response.js';

/**
 * zakat.controller — HTTP transport layer for the zakat module.
 *
 * Per `.ai/coding_rules.md` §Controller Rules:
 *   - Controllers parse the request, call the service, and shape the
 *     response. They must not contain business rules.
 *
 * Per `.ai/architecture.md` §API Layer:
 *   - "Validation, calculations, transactions, and database access
 *     must all happen in lower layers."
 *
 * Story 1.4 moves the previously-inline Mongoose calls out of this
 * file and into `zakat.service.js` / `zakat.repository.js`. The
 * per-document authorization check (owner or admin) also moves
 * into the service, where it is now expressed as `statusCode`-tagged
 * Errors that the global error middleware translates to the same
 * JSON envelopes the controller emitted inline.
 *
 * Response shapes and status codes are preserved.
 */

// @desc    Perform ad-hoc Zakat calculation (doesn't save to DB)
// @route   POST /api/zakat/calculate
// @access  Public
export const calculateZakat = async (req, res, next) => {
  try {
    const { assets, liabilities, nisabMetal } = req.body;
    const result = await zakatService.calculateZakatRaw(assets, liabilities, nisabMetal);
    sendSuccess(res, result, 200, 'Zakat calculation completed successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Calculate and save Zakat calculation to user history
// @route   POST /api/zakat/history
// @access  Private
export const saveZakatCalculation = async (req, res, next) => {
  try {
    const { assets, liabilities, nisabMetal } = req.body;
    const rawResult = await zakatService.calculateZakatRaw(assets, liabilities, nisabMetal);
    const calculation = await zakatService.saveCalculationFor({
      userId: req.user._id,
      rawResult,
    });
    sendSuccess(res, calculation, 201, 'Zakat calculation saved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's Zakat calculation history
// @route   GET /api/zakat/history
// @access  Private
export const getZakatHistory = async (req, res, next) => {
  try {
    const history = await zakatService.listCalculationsForUser(req.user._id);
    sendSuccess(res, history, 200, 'Zakat calculation history retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get specific Zakat calculation by ID (with owner/admin authz)
// @route   GET /api/zakat/history/:id
// @access  Private
//
// The 404/403 throws used to live here. They now live in
// `zakatService.findCalculationForUser`, where business authorization
// belongs. This controller is pure HTTP transport.
export const getZakatCalculationById = async (req, res, next) => {
  try {
    const calculation = await zakatService.findCalculationForUser({
      id: req.params.id,
      requester: req.user,
    });
    sendSuccess(res, calculation, 200, 'Zakat calculation details retrieved successfully');
  } catch (error) {
    next(error);
  }
};
