const jwt = require('jsonwebtoken');
const HttpError = require('../utils/httpError');
const { COOKIE_NAME } = require('../controllers/authController');

// Reads the JWT from the httpOnly cookie and puts the user on req.user.
function requireAuth(req, res, next) {
  const token = req.cookies[COOKIE_NAME];
  if (!token) return next(new HttpError(401, 'Please log in to continue.'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, username: payload.username };
    next();
  } catch {
    next(new HttpError(401, 'Your session has expired. Please log in again.'));
  }
}

module.exports = requireAuth;
