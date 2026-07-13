/**
 * settings.constants — defaults and external API endpoints used by the
 * settings service. Extracted from `settings.service.js` so that the
 * service file no longer carries magic numbers/strings inline.
 */

/**
 * DEFAULTS — values used the first time the settings collection is empty.
 * Note: these are currency-per-gram values, NOT Nisab thresholds.
 */
export const DEFAULTS = Object.freeze({
  GOLD_PRICE_PER_GRAM: 75.0,
  SILVER_PRICE_PER_GRAM: 0.9,
  NISAB_GOLD_GRAMS: 87.48,
  NISAB_SILVER_GRAMS: 612.36,
  ELIGIBILITY_WEIGHTS: {
    income: 20,
    familySize: 20,
    employment: 15,
    housing: 15,
    medical: 10,
    disability: 10,
    vulnerability: 10,
  },
});

/**
 * API — external endpoints used by `syncSettingsFromAPI()`.
 * Centralized here so the same URLs aren't repeated inline in the service.
 */
export const API = Object.freeze({
  GOLD_PRICE: 'https://api.gold-api.com/price/XAU',
  SILVER_PRICE: 'https://api.gold-api.com/price/XAG',
  EXCHANGE_RATES: 'https://open.er-api.com/v6/latest/USD',
});

/**
 * FALLBACK_BDT_RATE — used when the exchange-rate API is unreachable.
 * 118.0 BDT per USD is a sensible local-dev fallback.
 */
export const FALLBACK_BDT_RATE = 118.0;

/**
 * GRAMS_PER_TROY_OUNCE — conversion factor used to translate spot prices
 * (USD per troy ounce) into USD per gram.
 */
export const GRAMS_PER_TROY_OUNCE = 31.1034768;

export const SETTINGS_MESSAGES = Object.freeze({
  NO_PRICE_PROVIDED: 'Please provide at least one price to update (goldPricePerGram or silverPricePerGram)',
  SYNC_FAILED_PREFIX: 'Failed to sync market rates',
});