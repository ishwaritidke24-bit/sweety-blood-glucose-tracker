const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/jwt');

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(
      new AppError('Authentication required.', 401, 'UNAUTHORIZED')
    );
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(
      new AppError('Authentication required.', 401, 'UNAUTHORIZED')
    );
  }

  try {
    const payload = verifyToken(token);
    if (!payload || !payload.sub) {
      return next(
        new AppError('Invalid authentication token.', 401, 'INVALID_TOKEN')
      );
    }

    req.user = { id: payload.sub };
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireAuth };
