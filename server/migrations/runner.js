import * as roleExpansion from './001-role-expansion.js';
import * as eligibilityWeights from './002-eligibility-weights.js';
import * as createDonations from './003-create-donations.js';

export const runMigrations = async () => {
  try {
    console.log('Checking database migrations...');
    await roleExpansion.up();
    await eligibilityWeights.up();
    await createDonations.up();
    console.log('All migrations completed successfully.');
  } catch (error) {
    console.error('Migration execution failure:', error.message);
    throw error;
  }
};
