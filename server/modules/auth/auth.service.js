import jwt from 'jsonwebtoken';

import * as authRepository from './auth.repository.js';
import {
  AUTH_MESSAGES,
  DEFAULT_ROLE,
} from './auth.constants.js';

/**
 * auth.service — business logic for the auth module.
 *
 * Per `.ai/architecture.md` §Service Rules:
 *   - Services contain business rules, validation, calculations,
 *     transactions, and coordination between repositories.
 *
 * Per `.ai/coding_rules.md` §Controller Rules:
 *   - Controllers should NOT "contain business rules".
 *
 * Story 1.2 added `generateToken`. Story 1.3 extends this file with
 * `register`, `login`, `getProfile`, and `upsertAdmin`. The controller
 * (`auth.controller.js`) becomes a thin wrapper that parses
 * `req.body`/`req.user`, calls one of these functions, and returns.
 *
 * The HTTP layer no longer reads `body.role`; the role is assigned
 * here, server-side, from `DEFAULT_ROLE`. Privileged roles
 * (`admin`) are created only via `server/scripts/seedAdmin.js`'s
 * `upsertAdmin` exported function, which is not exposed over HTTP.
 */

const throwWithStatus = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

/**
 * register — create a new public-account user.
 *
 * Story 1.3 change: `role` is no longer accepted from the caller. The
 * role is always `DEFAULT_ROLE` (today: `'user'`; renamed to
 * `'donor'` in EPIC 02). Public registration can never produce an
 * admin or any other privileged role.
 *
 * Behavior preserved for callers who do pass `role` in the body: the
 * field is silently ignored. Status code remains 201 on success.
 */
export const register = async ({ name, email, password }) => {
  if (!name || !email || !password) {
    throw throwWithStatus(AUTH_MESSAGES.REGISTER_MISSING_FIELDS, 400);
  }

  const existing = await authRepository.findByEmail(email);
  if (existing) {
    throw throwWithStatus(AUTH_MESSAGES.USER_EXISTS, 400);
  }

  return await authRepository.create({
    name,
    email,
    password,
    role: DEFAULT_ROLE,
  });
};

/**
 * login — validate credentials and return the canonical auth payload.
 *
 * Returns `{ user, token }` so the controller can shape the HTTP
 * response without reaching back into Mongoose.
 */
export const login = async ({ email, password }) => {
  if (!email || !password) {
    throw throwWithStatus(AUTH_MESSAGES.LOGIN_MISSING_FIELDS, 400);
  }

  const user = await authRepository.findByEmail(email);
  if (!user || !(await user.matchPassword(password))) {
    throw throwWithStatus(AUTH_MESSAGES.INVALID_CREDENTIALS, 401);
  }

  return {
    user,
    token: generateToken(user._id),
  };
};

/**
 * getProfile — return the current authenticated user (sans password).
 */
export const getProfile = async (userId) => {
  const user = await authRepository.findById(userId);
  if (!user) {
    throw throwWithStatus(AUTH_MESSAGES.USER_NOT_FOUND, 404);
  }
  return user;
};

/**
 * upsertAdmin — operator-only path used by `scripts/seedAdmin.js` and
 * (via direct require) by `test-integration.js`. Not exposed over
 * HTTP. The script enforces `NODE_ENV` + `ALLOW_PROD_SEED` guards.
 */
export const upsertAdmin = async ({ name, email, password }) => {
  if (!name || !email || !password) {
    throw throwWithStatus(AUTH_MESSAGES.REGISTER_MISSING_FIELDS, 400);
  }
  return await authRepository.upsertByEmail({
    email,
    defaults: { name, password },
    role: 'admin',
    password,
  });
};

/**
 * Helper: sign a JWT containing only the user id. The role is read
 * fresh on each request by `protect` middleware, so the token itself
 * remains narrow.
 *
 * Story 1.2a will replace the literal fallback with a thrown error
 * when `JWT_SECRET` is missing.
 */
export const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'zakat_flow_secret_key_2026_local_dev',
    { expiresIn: '30d' }
  );
};
