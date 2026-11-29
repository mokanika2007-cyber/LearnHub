const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verifies the Bearer JWT access token and attaches req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const err = new Error('Not authorized: missing access token');
      err.statusCode = 401;
      return next(err);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      const err = new Error('Not authorized: user no longer exists');
      err.statusCode = 401;
      return next(err);
    }

    req.user = user;
    next();
  } catch (error) {
    error.statusCode = 401;
    error.message = 'Not authorized: invalid or expired access token';
    next(error);
  }
};


/**
 * Attaches req.user when a valid Bearer token is supplied, but permits
 * anonymous requests. Used for public course pages that also allow an
 * instructor to preview their own pending course.
 */
const optionalProtect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return next();
  return protect(req, res, next);
};

module.exports = { protect, optionalProtect };

