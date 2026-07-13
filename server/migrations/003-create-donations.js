import Donation from '../modules/donation/donation.model.js';

export const up = async () => {
  console.log('Running migration: 003-create-donations (building Donation indexes)...');
  await Donation.createIndexes();
  console.log('Migration 003-create-donations complete.');
};
