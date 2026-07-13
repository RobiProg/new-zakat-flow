import * as authService from './auth.service.js';
import { sendSuccess } from '../../shared/response.js';
import { getPermissionsForRole } from '../../shared/permissions.js';

/**
 * auth.controller — HTTP transport layer for the auth module.
 *
 * Per `.ai/coding_rules.md` §Controller Rules:
 *   - Controllers parse the request, call the service, and shape the
 *     response. They must not contain business rules.
 *
 * Story 1.2 shipped the barrel re-export. Story 1.3 (a) makes every
 * handler a thin call into `auth.service`, and (b) removes the only
 * piece of business logic that still lived here — the line that
 * trusted a client-supplied `role` field and wrote
 * `role: ['user','admin'].includes(...) ? role : 'user'` into the
 * database.
 *
 * The role is now assigned server-side in `auth.service.register`,
 * with no possibility of client influence.
 */

// @desc    Register a new public-account user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const user = await authService.register({ name, email, password });

    sendSuccess(res, {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: getPermissionsForRole(user.role),
      token: authService.generateToken(user._id),
    }, 201, 'User registered successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { user, token } = await authService.login({ email, password });

    sendSuccess(res, {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: getPermissionsForRole(user.role),
      token,
    }, 200, 'User logged in successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user._id);
    const userObj = user.toObject();
    userObj.permissions = getPermissionsForRole(user.role);
    sendSuccess(res, userObj, 200, 'User profile retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Log out current user / invalidate session
// @route   POST /api/auth/logout
// @access  Public
export const logoutUser = async (req, res, next) => {
  try {
    sendSuccess(res, null, 200, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};
