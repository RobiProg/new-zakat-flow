import * as settingsRepository from './settings.repository.js';
import {
  DEFAULTS,
  API,
  FALLBACK_BDT_RATE,
  GRAMS_PER_TROY_OUNCE,
  SETTINGS_MESSAGES,
} from './settings.constants.js';
import { eventBus } from '../../shared/events.js';

/**
 * settings.service — business logic for the settings module.
 *
 * Per `.ai/architecture.md` §Service Rules:
 *   - Services contain business rules, validation, calculations,
 *     transactions, and coordination between repositories.
 *
 * Story 1.4 finalizes the 7-file module template by inserting the
 * repository layer. The service now orchestrates accessors on
 * `settings.repository` rather than touching the model directly.
 *
 * Public API is identical to Story 1.2/1.3: callers see the same
 * three exports with the same signatures and the same response
 * shapes. The seeded defaults, the price-conversion math, and the
 * error-wrapping behavior are preserved bit-for-bit.
 */

const throwWithStatus = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

/**
 * Retrieve active settings or create defaults if database is empty.
 *
 * The "seed initial defaults" rule is a business rule (the system
 * must always have settings), so it lives in the service, not the
 * repository.
 */
export const getActiveSettings = async () => {
  let settings = await settingsRepository.findLatest();
  if (!settings) {
    settings = await settingsRepository.upsertOne({
      fields: {
        goldPricePerGram: DEFAULTS.GOLD_PRICE_PER_GRAM,
        silverPricePerGram: DEFAULTS.SILVER_PRICE_PER_GRAM,
        nisabGoldGrams: DEFAULTS.NISAB_GOLD_GRAMS,
        nisabSilverGrams: DEFAULTS.NISAB_SILVER_GRAMS,
        eligibilityWeights: DEFAULTS.ELIGIBILITY_WEIGHTS,
      },
      // No authenticated actor during the initial seed — pass null;
      // the schema treats this as a system-generated default.
      updatedBy: null,
    });
  }
  return settings;
};

/**
 * Update settings or insert if they don't exist.
 *
 * Story 1.4 moves the "at least one price field is required" rule
 * from the controller into the service, where it belongs per
 * `coding_rules.md` §Service Rules ("validation, business rules,
 * calculations, transactions").
 */
export const updateSettings = async (data, userId) => {
  if (
    data.goldPricePerGram === undefined &&
    data.silverPricePerGram === undefined &&
    data.nisabGoldGrams === undefined &&
    data.nisabSilverGrams === undefined &&
    data.eligibilityWeights === undefined
  ) {
    throw throwWithStatus('Please provide at least one field to update (prices, Nisab parameters, or eligibility weights)', 400);
  }

  // Validate eligibilityWeights if provided
  if (data.eligibilityWeights !== undefined) {
    const weights = data.eligibilityWeights;
    const requiredKeys = ['income', 'familySize', 'employment', 'housing', 'medical', 'disability', 'vulnerability'];
    for (const key of requiredKeys) {
      if (weights[key] !== undefined) {
        const val = Number(weights[key]);
        if (isNaN(val) || val < 0) {
          throw throwWithStatus(`Eligibility weight for '${key}' must be a non-negative number`, 400);
        }
      }
    }
  }

  const updated = await settingsRepository.upsertOne({
    fields: {
      goldPricePerGram: data.goldPricePerGram,
      silverPricePerGram: data.silverPricePerGram,
      nisabGoldGrams: data.nisabGoldGrams ?? DEFAULTS.NISAB_GOLD_GRAMS,
      nisabSilverGrams: data.nisabSilverGrams ?? DEFAULTS.NISAB_SILVER_GRAMS,
      eligibilityWeights: data.eligibilityWeights,
    },
    updatedBy: userId,
  });

  if (data.eligibilityWeights !== undefined) {
    eventBus.emit('weightsUpdated', updated.eligibilityWeights);
  }

  return updated;
};

/**
 * Sync live gold and silver prices from gold-api.com and convert to BDT.
 *
 * Behavior is unchanged from Story 1.2: same URLs, same fallback
 * rate, same conversion, same rounding, same error wrapping.
 */
export const syncSettingsFromAPI = async (userId) => {
  try {
    // 1. Fetch Gold price (USD per troy ounce)
    const goldRes = await fetch(API.GOLD_PRICE);
    if (!goldRes.ok) throw new Error(`Gold API returned status ${goldRes.status}`);
    const goldData = await goldRes.json();
    const goldPricePerOunceUSD = goldData.price;

    // 2. Fetch Silver price (USD per troy ounce)
    const silverRes = await fetch(API.SILVER_PRICE);
    if (!silverRes.ok) throw new Error(`Silver API returned status ${silverRes.status}`);
    const silverData = await silverRes.json();
    const silverPricePerOunceUSD = silverData.price;

    // 3. Fetch USD to BDT exchange rate
    const exchangeRes = await fetch(API.EXCHANGE_RATES);
    let bdtRate = FALLBACK_BDT_RATE; // Sensible fallback rate
    if (exchangeRes.ok) {
      const exchangeData = await exchangeRes.json();
      if (exchangeData.rates && exchangeData.rates.BDT) {
        bdtRate = exchangeData.rates.BDT;
      }
    }

    // 4. Convert troy ounces to grams
    const goldPricePerGramUSD = goldPricePerOunceUSD / GRAMS_PER_TROY_OUNCE;
    const silverPricePerGramUSD = silverPricePerOunceUSD / GRAMS_PER_TROY_OUNCE;

    // 5. Convert to BDT per gram
    const goldPricePerGramBDT = Math.round((goldPricePerGramUSD * bdtRate) * 100) / 100;
    const silverPricePerGramBDT = Math.round((silverPricePerGramUSD * bdtRate) * 100) / 100;

    // 6. Save updated prices
    return await updateSettings({
      goldPricePerGram: goldPricePerGramBDT,
      silverPricePerGram: silverPricePerGramBDT,
    }, userId);
  } catch (error) {
    throw new Error(`${SETTINGS_MESSAGES.SYNC_FAILED_PREFIX}: ${error.message}`);
  }
};
