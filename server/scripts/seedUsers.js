import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { upsertByEmail } from '../modules/auth/auth.repository.js';

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@zakatflow.com',
    role: 'admin',
    password: 'Password123!',
  },
  {
    name: 'Field Officer User',
    email: 'officer@zakatflow.com',
    role: 'fieldOfficer',
    password: 'Password123!',
  },
  {
    name: 'Donor User One',
    email: 'donor1@zakatflow.com',
    role: 'donor',
    password: 'Password123!',
  },
  {
    name: 'Donor User Two',
    email: 'donor2@zakatflow.com',
    role: 'donor',
    password: 'Password123!',
  },
  {
    name: 'Beneficiary User',
    email: 'beneficiary@zakatflow.com',
    role: 'beneficiary',
    password: 'Password123!',
  },
];

export const seedUsers = async () => {
  if (mongoose.connection.readyState === 0) {
    await connectDB();
  }

  console.log('Seeding 5 users of different roles...');

  for (const user of users) {
    try {
      const result = await upsertByEmail({
        email: user.email,
        defaults: { name: user.name, password: user.password },
        role: user.role,
        password: user.password,
      });
      console.log(`Upserted: ${result.email} (role: ${result.role})`);
    } catch (error) {
      console.error(`Failed to seed user ${user.email}:`, error.message);
    }
  }

  try {
    await mongoose.disconnect();
  } catch {
    /* noop */
  }
  console.log('User seeding completed.');
};

// CLI entrypoint
const isMain = (() => {
  try {
    return import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`;
  } catch {
    return false;
  }
})();

if (isMain) {
  (async () => {
    try {
      await seedUsers();
      process.exit(0);
    } catch (err) {
      console.error('seedUsers failed:', err.message);
      process.exit(1);
    }
  })();
}
