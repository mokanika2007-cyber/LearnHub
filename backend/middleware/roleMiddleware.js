/**
 * Role-based access control (RBAC) middleware.
 * Usage: authorize('admin') or authorize('instructor', 'admin')
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      const err = new Error(
        `Forbidden: role '${req.user ? req.user.role : 'unknown'}' cannot access this resource`
      );
      err.statusCode = 403;
      return next(err);
    }
    next();
  };
};

module.exports = { authorize };
