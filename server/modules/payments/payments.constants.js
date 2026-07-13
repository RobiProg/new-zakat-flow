/**
 * payments.constants — re-exports the Asnaf category list for module-local
 * use, and supplies additional module-local message strings.
 *
 * The single source of truth for the Asnaf categories lives in
 * `server/shared/constants/asnaf.constants.js`. This file re-exports it
 * so consumers inside the payments module can import from a sibling file
 * rather than reaching two directories up.
 */
export {
  ASNAF_CATEGORIES,
  ASNAF_VALUES,
  getAsnafLabel,
} from '../../shared/constants/asnaf.constants.js';

export const PAYMENTS_MESSAGES = Object.freeze({
  REQUIRED_FIELDS: 'Please fill in required fields (amount, category, recipientDetails)',
});