import ZakatCalculation from './zakat.model.js';

/**
 * zakat.repository — thin database-access layer for the zakat module.
 *
 * Per `.ai/architecture.md` §Repository Rules:
 *   - "Repositories are responsible only for database operations."
 *   - "Repositories should not contain business decisions."
 *
 * Per `.ai/coding_rules.md` §Repository Rules:
 *   - Repositories contain only CRUD-shaped accessors on the model.
 *   - Ownership/admin authorization (which user may read a given
 *     calculation) lives in `zakat.service.js`; this file only knows
 *     how to read and write.
 *
 * Story 1.4 introduces this layer as part of finalizing the 7-file
 * module template. The service that already exposed `calculateZakatRaw`
 * is extended with save/list/findById methods that orchestrate the
 * accessors below. Response shapes and sort orders are preserved.
 */

export const create = (docData) => ZakatCalculation.create(docData);

export const findByUser = (userId) =>
  ZakatCalculation.find({ userId }).sort({ calculationDate: -1 });

export const findById = (id) => ZakatCalculation.findById(id);
