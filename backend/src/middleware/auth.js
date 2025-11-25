/**
 * Authentication Middleware
 * Verifies JWT token and attaches user to request
 */

const { verifyToken } = require('../config/jwt');
const { errorResponse } = require('../utils/response');

/**
 * Authenticate user with JWT token
 */
const authenticate = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'No token provided', 401);
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = verifyToken(token);
    
    // Attach user info to request
    req.user = decoded;
    
    next();
  } catch (error) {
    return errorResponse(res, 'Invalid or expired token', 401);
  }
};

/**
 * Check if user is admin
 */
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return errorResponse(res, 'Access denied. Admin only.', 403);
  }
  next();
};

/**
 * Check if user is staff or admin
 */
const isStaffOrAdmin = (req, res, next) => {
  if (req.user.role !== 'STAFF' && req.user.role !== 'ADMIN') {
    return errorResponse(res, 'Access denied', 403);
  }
  next();
};

module.exports = {
  authenticate,
  isAdmin,
  isStaffOrAdmin,
};
