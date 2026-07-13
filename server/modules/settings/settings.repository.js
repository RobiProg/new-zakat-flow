import Settings from './settings.model.js';

/**
 * settings.repository — thin database-access layer for the settings module.
 *
 * Per `.ai/architecture.md` §Repository Rules:
 *   - "Repositories are responsible only for database operations."
 *   - "Good examples: findById, create, update, delete, findPending."
 *   - "Repositories should not contain business decisions."
 *
 * Per `.ai/coding_rules.md` §Repository Rules:
 *   - Repositories contain only CRUD-shaped accessors on the model.
 *   - Business decisions (e.g., "an update needs at least one price
 *     field") live in `settings.service.js`; this file only knows how
 *     to read and write.
 *
 * Story 1.4 introduces this layer as part of finalizing the 7-file
 * module template. The service that already existed now orchestrates
 * these accessors instead of touching `Settings` directly. Behavior
 * (timestamps, pre-save hooks, "find-or-create" semantics) is
 * preserved bit-for-bit.
 */

/**
 * findLatest — return the most recently updated settings row, or
 * `null` if the collection is empty.
 *
 * The seed/defaults path lives in `settings.service.getActiveSettings`
 * (a business rule), not here.
 */
export const findLatest = () => Settings.findOne().sort({ updatedAt: -1 });

/**
 * upsertOne — apply `fields` to the singleton settings row, creating
 * it on first use.
 *
 * Mirrors the exact behavior the service previously did inline:
 *   - on existing doc: mutate + `save()` (fires pre-save + timestamps)
 *   - on missing doc: `create()` (timestamps default to now)
 *
 * `updatedBy` is mandatory because every persisted change is the
 * product of an authenticated admin action; the service is
 * responsible for ensuring that contract (this file merely records
 * whatever the caller supplies).
 */
export const upsertOne = async ({ fields, updatedBy }) => {
  const existing = await Settings.findOne();
  if (existing) {
    if (fields.goldPricePerGram !== undefined) existing.goldPricePerGram = fields.goldPricePerGram;
    if (fields.silverPricePerGram !== undefined) existing.silverPricePerGram = fields.silverPricePerGram;
    if (fields.nisabGoldGrams !== undefined) existing.nisabGoldGrams = fields.nisabGoldGrams;
    if (fields.nisabSilverGrams !== undefined) existing.nisabSilverGrams = fields.nisabSilverGrams;
    if (fields.eligibilityWeights !== undefined) existing.eligibilityWeights = fields.eligibilityWeights;
    existing.updatedBy = updatedBy;
    await existing.save();
    return existing;
  }
  return await Settings.create({
    goldPricePerGram: fields.goldPricePerGram,
    silverPricePerGram: fields.silverPricePerGram,
    nisabGoldGrams: fields.nisabGoldGrams,
    nisabSilverGrams: fields.nisabSilverGrams,
    eligibilityWeights: fields.eligibilityWeights,
    updatedBy,
  });
};
