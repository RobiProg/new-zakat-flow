/**
 * zakat.constants — Nisab metal enum and message strings used by the
 * zakat module.
 */

export const NISAB_METALS = Object.freeze(['gold', 'silver']);

export const DEFAULT_NISAB_METAL = 'silver';

/**
 * ZAKAT_RATE — the canonical 2.5% rate applied once Nisab is reached.
 * Centralized here so it isn't repeated as a literal in services.
 */
export const ZAKAT_RATE = 0.025;

export const ZAKAT_MESSAGES = Object.freeze({
  CALC_NOT_FOUND: 'Calculation record not found',
  CALC_FORBIDDEN: 'Access denied: You do not own this calculation record',
});