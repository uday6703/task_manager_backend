// middleware/authorize.js
// Usage: authorize('admin') or authorize('admin', 'manager')
module.exports = function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ status: 'error', message: 'Not authenticated' });
    }

    if (allowedRoles.length === 0) return next();

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: insufficient permissions' });
    }

    next();
  };
};
