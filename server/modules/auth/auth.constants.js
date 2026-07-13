/**
 * auth.constants — role enums and message strings for the auth module.
 *
 * NOTE on role values:
 *   The current Mongoose schema (`auth.model.js`) constrains `role` to
 *   `['user', 'admin']` to preserve existing behavior. The full
 *   four-role set required by `.ai/srs.md` §FR-002 is defined below
 *   as `ROLES` for use in EPIC 02 (Authentication & RBAC), at which
 *   point the schema enum will be expanded and a database migration
 *   (`migrations/001-role-expansion.js`) will map `user` → `donor`.
 *
 * Until then, this constants file serves as the documented source of
 * truth for the target role set, so that any future Story that needs
 * to refer to a role imports the constant rather than introducing a
 * string literal.
 */

export const ROLES = Object.freeze({
  ADMIN: 'admin',
  FIELD_OFFICER: 'fieldOfficer',
  DONOR: 'donor',
  BENEFICIARY: 'beneficiary',
});

/**
 * CURRENT_ROLES — the role set the running schema enforces.
 */
export const CURRENT_ROLES = Object.freeze(Object.values(ROLES));

export const DEFAULT_ROLE = ROLES.DONOR;

export const AUTH_MESSAGES = Object.freeze({
  REGISTER_MISSING_FIELDS: 'Please fill in all required fields (name, email, password)',
  USER_EXISTS: 'User already exists with this email',
  LOGIN_MISSING_FIELDS: 'Please provide email and password',
  INVALID_CREDENTIALS: 'Invalid email or password',
  INVALID_USER_DATA: 'Invalid user data',
  USER_NOT_FOUND: 'User not found',
  NOT_AUTHORIZED: 'Not authorized, token failed',
  NO_TOKEN: 'Not authorized, no token provided',
  ADMIN_REQUIRED: 'Access denied: Administrator role required',
});