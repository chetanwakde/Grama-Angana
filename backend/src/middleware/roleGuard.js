import { ROLES } from '../utils/constants.js';

/**
 * roleGuard(...roles) — ensures req.user.role is in the allowed list
 */
export const roleGuard = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Unauthenticated' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, error: 'Insufficient permissions' });
  }
  next();
};

export const adminOnly = roleGuard(ROLES.ADMIN);
export const adminOrKeyholder = roleGuard(ROLES.ADMIN, ROLES.KEYHOLDER);
