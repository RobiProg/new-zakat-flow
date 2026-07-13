/**
 * ASNAF_CATEGORIES — single source of truth (server-side) for the eight
 * canonical Quranic Zakat distribution categories.
 *
 * NOTE on duplication:
 *   The frontend mirrors this list at `frontend/src/lib/asnaf.js`. The
 *   two lists must remain identical in values. They are intentionally
 *   not consolidated across the server/client boundary because they
 *   live in separate packages and there is no generated contract yet.
 *   A future Story (likely in EPIC 11/14) will introduce a typed/shared
 *   contract or code generation to eliminate this duplication.
 *
 * The labels are the human-readable names used in API responses and
 * (today) duplicated on the frontend for UI rendering.
 */
export const ASNAF_CATEGORIES = Object.freeze([
  { value: 'poor',             label: 'Al-Fuqara (The Poor)' },
  { value: 'needy',            label: 'Al-Masakin (The Needy)' },
  { value: 'administrators',   label: "Al-Amilina 'Alayha (Zakat Collectors)" },
  { value: 'reconciliation',   label: "Al-Mu'allafah Qulubuhum (Reconciliation)" },
  { value: 'slaves',           label: 'Fir-Riqab (Freeing Captives)' },
  { value: 'debtors',          label: 'Al-Gharimin (Those in Debt)' },
  { value: 'cause-of-allah',   label: 'Fi-Sabilillah (In the path of Allah)' },
  { value: 'wayfarer',          label: 'Ibnus-Sabil (Stranded Travelers)' },
]);

/**
 * ASNAF_VALUES — the raw enum values extracted for use in Mongoose schemas.
 * Iterating this list guarantees the schema enum and the constants array
 * cannot drift.
 */
export const ASNAF_VALUES = Object.freeze(ASNAF_CATEGORIES.map((c) => c.value));

export const getAsnafLabel = (val) =>
  ASNAF_CATEGORIES.find((c) => c.value === val)?.label || val;