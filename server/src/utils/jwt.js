const jwt = require('jsonwebtoken');
const AppError = require('./AppError');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'replace_with_a_long_random_secret_in_production') {
    throw new AppError(
      'Server authentication is not properly configured.',
      500,
      'AUTH_CONFIG_ERROR'
    );
  }
  return secret;
}

function signToken(user) {
  const secret = getJwtSecret();
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign({ sub: user.id }, secret, { expiresIn });
}

function verifyToken(token) {
  const secret = getJwtSecret();

  try {
    return jwt.verify(token, secret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError(
        'Your session has expired. Please sign in again.',
        401,
        'TOKEN_EXPIRED'
      );
    }

    throw new AppError(
      'Invalid authentication token.',
      401,
      'INVALID_TOKEN'
    );
  }
}

module.exports = {
  signToken,
  verifyToken,
};
