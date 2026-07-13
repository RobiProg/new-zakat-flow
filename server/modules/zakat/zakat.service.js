import * as zakatRepository from './zakat.repository.js';
import { service as settingsService } from '../settings/index.js';
import { ZAKAT_MESSAGES } from './zakat.constants.js';

/**
 * zakat.service — business logic for the zakat module.
 *
 * Per `.ai/architecture.md` §Service Rules:
 *   - Services contain business rules, validation, calculations,
 *     transactions, and coordination between repositories.
 *
 * Per `.ai/coding_rules.md` §Controller Rules:
 *   - Controllers should NOT "contain business rules".
 *
 * Story 1.2 added `calculateZakatRaw` (pure formula).
 * Story 1.4 finalizes the 7-file module template by:
 *   - inserting the repository layer,
 *   - exposing save / list / findById methods that orchestrate the
 *     repository,
 *   - moving the per-document authorization check (owner-or-admin)
 *     from the controller into the service, where it belongs.
 *
 * Cross-module dependency: `zakat` reads from `settings.service` (a
 * service-level edge) — never from `settings.repository` or
 * `settings.model`. This is the only legal cross-module access.
 */

const throwWithStatus = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

/**
 * calculateZakatRaw — pure formula function. No DB writes.
 *
 * Behavior is preserved from Story 1.2: same defaults, same
 * thresholds, same rounding, same return shape (including the
 * `metalPricesUsed` envelope added later).
 */
export const calculateZakatRaw = async (assets = {}, liabilities = {}, nisabMetal = 'silver') => {
  const settings = await settingsService.getActiveSettings();

  // Calculate local currency equivalent of Nisab
  const goldNisabThreshold = settings.goldPricePerGram * settings.nisabGoldGrams;
  const silverNisabThreshold = settings.silverPricePerGram * settings.nisabSilverGrams;

  // Select which threshold the user wants to use (silver is standard/recommended)
  const selectedNisabThreshold = nisabMetal === 'gold' ? goldNisabThreshold : silverNisabThreshold;

  // Coerce inputs to numbers with fallback to 0
  const cash = Number(assets.cash || 0);
  const gold = Number(assets.gold || 0);
  const silver = Number(assets.silver || 0);
  const investments = Number(assets.investments || 0);
  const receivables = Number(assets.receivables || 0);
  const businessAssets = Number(assets.businessAssets || 0);

  const debts = Number(liabilities.debts || 0);
  const bills = Number(liabilities.bills || 0);

  // Math totals
  const totalAssets = cash + gold + silver + investments + receivables + businessAssets;
  const totalLiabilities = debts + bills;
  const netWealth = totalAssets - totalLiabilities;

  // Determine eligibility (Nisab threshold met)
  const isEligible = netWealth >= selectedNisabThreshold;

  // Zakat is 2.5% of net wealth if threshold is met
  const zakatDue = isEligible ? Math.round((netWealth * 0.025) * 100) / 100 : 0;

  return {
    assets: { cash, gold, silver, investments, receivables, businessAssets },
    liabilities: { debts, bills },
    netWealth,
    nisabThreshold: selectedNisabThreshold,
    nisabMetalUsed: nisabMetal,
    zakatDue,
    isEligible,
    metalPricesUsed: {
      goldPrice: settings.goldPricePerGram,
      silverPrice: settings.silverPricePerGram,
    },
  };
};

/**
 * saveCalculationFor — persist a `calculateZakatRaw` result under a
 * user. Re-spreads the result exactly as the inline controller used
 * to do (no field is added, no field is dropped).
 *
 * Public API: returns the persisted Mongoose document (so the
 * controller can `res.status(201).json(doc)`).
 */
export const saveCalculationFor = async ({ userId, rawResult }) => {
  return await zakatRepository.create({
    userId,
    assets: rawResult.assets,
    liabilities: rawResult.liabilities,
    netWealth: rawResult.netWealth,
    nisabThreshold: rawResult.nisabThreshold,
    nisabMetalUsed: rawResult.nisabMetalUsed,
    zakatDue: rawResult.zakatDue,
    isEligible: rawResult.isEligible,
  });
};

/**
 * listCalculationsForUser — history sorted most-recent first.
 */
export const listCalculationsForUser = async (userId) => {
  return await zakatRepository.findByUser(userId);
};

/**
 * findCalculationForUser — read a single calculation by id, applying
 * the owner-or-admin business rule (Story 1.4 migration of inline
 * ownership check from the controller).
 *
 * Errors:
 *   - 404 if the document does not exist
 *   - 403 if it exists but the requester is neither the owner nor an
 *     admin
 *
 * These `statusCode`-tagged Errors are translated by the existing
 * `error.middleware.js` into the same JSON responses the controller
 * emitted inline before the refactor.
 */
export const findCalculationForUser = async ({ id, requester }) => {
  const calculation = await zakatRepository.findById(id);

  if (!calculation) {
    throw throwWithStatus(ZAKAT_MESSAGES.CALC_NOT_FOUND, 404);
  }

  if (
    calculation.userId.toString() !== requester._id.toString() &&
    requester.role !== 'admin'
  ) {
    throw throwWithStatus(ZAKAT_MESSAGES.CALC_FORBIDDEN, 403);
  }

  return calculation;
};
