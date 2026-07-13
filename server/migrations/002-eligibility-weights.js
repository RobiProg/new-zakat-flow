import Settings from '../modules/settings/settings.model.js';
import { DEFAULTS } from '../modules/settings/settings.constants.js';

export const up = async () => {
  console.log('Running migration: 002-eligibility-weights (adding default eligibility weights)...');
  const res = await Settings.updateMany(
    { eligibilityWeights: { $exists: false } },
    { $set: { eligibilityWeights: DEFAULTS.ELIGIBILITY_WEIGHTS } }
  );
  console.log(`Migration 002-eligibility-weights complete. Modified ${res.modifiedCount} records.`);
};
