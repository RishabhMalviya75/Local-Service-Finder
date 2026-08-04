import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { store } from '../db/store.js';

/**
 * Middleware to authenticate JWT Bearer tokens
 */
export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') 
    ? authHeader.split(' ')[1] 
    : req.headers['x-access-token'];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = store.users.find(u => u.id === decoded.id);

    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid authentication token or user account inactive.' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      avatar_url: user.avatar_url
    };

    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired authentication token.' });
  }
}

/**
 * Middleware to authorize specific user roles
 * @param  {...string} allowedRoles - e.g. 'admin', 'provider', 'customer'
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Action requires one of the following roles: [${allowedRoles.join(', ')}]. Your role is '${req.user.role}'.`
      });
    }

    next();
  };
}

/**
 * Optional authentication middleware (populates req.user if token present)
 */
export function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      const user = store.users.find(u => u.id === decoded.id);
      if (user && user.is_active) {
        req.user = {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          avatar_url: user.avatar_url
        };
      }
    } catch (err) {
      // Ignore invalid optional tokens
    }
  }
  next();
}
