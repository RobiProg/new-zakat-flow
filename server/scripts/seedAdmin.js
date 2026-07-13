// Bootstrap script — mint (or update) a single admin account.
//
// Usage (from `server/`):
//   node scripts/seedAdmin.js
//
// Reads the admin's credentials from environment variables:
//   ADMIN_NAME      (required)
//   ADMIN_EMAIL     (required)
//   ADMIN_PASSWORD  (required)
//
// Production guard:
//   Refuses to run when `NODE_ENV=production` unless
//   `ALLOW_PROD_SEED=1` is also set. This prevents an operator from
//   accidentally elevating an account against a live database.
//
// Idempotency:
//   If a user with `ADMIN_EMAIL` already exists, the script updates
//   their `name`, resets their `password`, and forces `role='admin'`.
//   Exits 0 either way.
//
// Public surface:
//   This file also exports `seedAdmin({ name, email, password })` so
//   `test-integration.js` can bootstrap an admin without spawning a
//   child process. The HTTP layer never exposes this path.

import dotenv from 'dotenv';
import mongoose from 'mongoose';

import connectDB from '../config/db.js';
import * as authService from '../modules/auth/auth.service.js';

dotenv.config();

/**
 * seedAdmin — exported so test-integration.js can require it directly.
 *
 * Connects to MongoDB if no connection is currently open (matches the
 * pattern in `server/server.js`), then delegates to the service.
 */
export const seedAdmin = async ({ name, email, password }) => {
  if (mongoose.connection.readyState === 0) {
    await connectDB();
  }
  return await authService.upsertAdmin({ name, email, password });
};

// CLI entrypoint. Detect via `import.meta.url` to avoid running
// `seedAdmin` automatically on `require()`.
const isMain = (() => {
  try {
    return import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`;
  } catch {
    return false;
  }
})();

if (isMain) {
  (async () => {
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PROD_SEED !== '1') {
      console.error('Refusing to seed admin in production.');
      console.error('Set ALLOW_PROD_SEED=1 to override this guard.');
      process.exit(2);
    }

    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      console.error('Missing required env vars: ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD');
      process.exit(2);
    }

    try {
      const admin = await seedAdmin({ name, email, password });
      console.log(`Admin account ready: ${admin.email} (role=${admin.role})`);
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error('seedAdmin failed:', err.message);
      try { await mongoose.disconnect(); } catch { /* noop */ }
      process.exit(1);
    }
  })();
}
