import jwt from 'jsonwebtoken';
import User from '../modules/auth/auth.model.js';
import { sendError } from '../shared/response.js';
import { hasPermission } from '../shared/permissions.js';

// Middleware to protect routes and verify the JWT
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'zakat_flow_secret_key_2026_local_dev');

      // Get user from database, excluding the password field
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return sendError(res, 'Not authorized, user not found', [], 401);
      }

      return next();
    } catch (error) {
      console.error('Token validation error:', error.message);
      return sendError(res, 'Not authorized, token failed', [error.message], 401);
    }
  }

  if (!token) {
    return sendError(res, 'Not authorized, no token provided', [], 401);
  }
};

// Middleware to restrict access to specific roles
export const requireRoles = (...roles) => {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) {
      return next();
    }
    return sendError(res, `Access denied: One of the following roles is required: ${roles.join(', ')}`, [], 403);
  };
};

// Middleware to restrict access to admin users only (kept for backward compatibility)
export const adminOnly = requireRoles('admin');

// Middleware to restrict access based on specific actions (forward-looking hook)
export const requirePermission = (action) => {
  return (req, res, next) => {
    if (req.user && hasPermission(req.user.role, action)) {
      return next();
    }
    return sendError(res, `Access denied: Permission '${action}' required`, [], 403);
  };
};
