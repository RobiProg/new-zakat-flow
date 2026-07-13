import User from './auth.model.js';

/**
 * auth.repository — thin database-access layer for the auth module.
 *
 * Per `.ai/architecture.md` §Repository Rules:
 *   - "Repositories are responsible only for database operations."
 *   - "Good examples: findById, create, update, delete, findPending."
 *   - "Repositories should not contain business decisions."
 *
 * Per `.ai/coding_rules.md` §Repository Rules:
 *   - Repositories contain only CRUD-shaped accessors on the model.
 *   - Business decisions (e.g. "this user may self-assign admin") live
 *     in `auth.service.js`; this file only knows how to read and write.
 *
 * Story 1.3 introduces this layer as part of removing the
 * self-service admin assignment bug. The new bootstrap script
 * (`server/scripts/seedAdmin.js`) also imports `upsertByEmail` to
 * keep its writes funneled through the same accessors.
 */

export const findByEmail = (email) => User.findOne({ email });

export const findById = (id) => User.findById(id).select('-password');

export const create = (docData) => User.create(docData);

/**
 * upsertByEmail — used by `server/scripts/seedAdmin.js` only. Finds a
 * user by email and either updates them in place or creates a new one.
 *
 * Not part of the public HTTP surface; called via the script's
 * `seedAdmin(...)` exported function. Keeping it in the repository
 * (rather than the service) because no business rule is applied —
 * the script already knows the exact role/password it wants to set.
 */
export const upsertByEmail = async ({ email, defaults, role, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    existing.name = defaults.name ?? existing.name;
    existing.role = role ?? existing.role;
    if (password) {
      existing.password = password; // pre-save hook re-hashes
    }
    await existing.save();
    return existing;
  }
  return await User.create({
    name: defaults.name,
    email,
    password: password || defaults.password, // pre-save hook hashes
    role,
  });
};
