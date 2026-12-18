const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');
const { signToken } = require('../utils/jwt');
const {
  findMissingFields,
  isValidEmail,
  normalizeEmail,
} = require('../utils/validation');

function getSaltRounds() {
  const rounds = Number(process.env.BCRYPT_SALT_ROUNDS);
  return Number.isInteger(rounds) && rounds >= 4 && rounds <= 14 ? rounds : 10;
}

function isStrongEnoughPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128 &&
    /(?=.*[A-Za-z])(?=.*\d)/.test(password)
  );
}

async function signup(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    const missing = findMissingFields({ name, email, password }, [
      'name',
      'email',
      'password',
    ]);
    if (missing.length > 0) {
      throw new AppError(
        'Name, email, and password are required.',
        400,
        'VALIDATION_ERROR',
        { missingFields: missing }
      );
    }

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 120) {
      throw new AppError(
        'Name must be between 2 and 120 characters.',
        400,
        'VALIDATION_ERROR'
      );
    }

    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      throw new AppError(
        'Please provide a valid email address.',
        400,
        'VALIDATION_ERROR'
      );
    }

    if (!isStrongEnoughPassword(password)) {
      throw new AppError(
        'Password must be 8–128 characters and include at least one letter and one number.',
        400,
        'VALIDATION_ERROR'
      );
    }

    const existingUser = await userModel.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new AppError(
        'An account with this email already exists.',
        409,
        'EMAIL_EXISTS'
      );
    }

    const passwordHash = await bcrypt.hash(password, getSaltRounds());
    const user = await userModel.createUser({
      name,
      email: normalizedEmail,
      passwordHash,
    });

    const token = signToken(user);

    return sendSuccess(res, { token, user }, 201);
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    const missing = findMissingFields({ email, password }, ['email', 'password']);
    if (missing.length > 0) {
      throw new AppError(
        'Email and password are required.',
        400,
        'VALIDATION_ERROR',
        { missingFields: missing }
      );
    }

    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      throw new AppError(
        'Please provide a valid email address.',
        400,
        'VALIDATION_ERROR'
      );
    }

    const userRow = await userModel.findByEmail(normalizedEmail);
    if (!userRow || typeof password !== 'string') {
      throw new AppError(
        'Invalid email or password.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    const passwordMatches = await bcrypt.compare(password, userRow.password_hash);
    if (!passwordMatches) {
      throw new AppError(
        'Invalid email or password.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    const safeUser = userModel.toSafeUser(userRow);
    const token = signToken(safeUser);

    return sendSuccess(res, { token, user: safeUser }, 200);
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id);
    if (!user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    return sendSuccess(res, { user }, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  signup,
  login,
  getMe,
};
