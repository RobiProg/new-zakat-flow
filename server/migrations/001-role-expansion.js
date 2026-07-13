import User from '../modules/auth/auth.model.js';

export const up = async () => {
  console.log('Running migration: 001-role-expansion (user -> donor)...');
  const res = await User.updateMany({ role: 'user' }, { $set: { role: 'donor' } });
  console.log(`Migration 001-role-expansion complete. Modified ${res.modifiedCount} records.`);
};
