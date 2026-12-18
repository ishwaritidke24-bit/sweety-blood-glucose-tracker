const readingModel = require('../models/readingModel');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');
const {
  findMissingFields,
  isFutureDate,
  isValidDateString,
  isValidGlucoseValue,
  isValidTimeSlot,
  isValidUUID,
} = require('../utils/validation');

function validateReadingPayload(body) {
  const { reading_date: readingDate, time_slot: timeSlot, value } = body || {};

  const missing = findMissingFields(
    { reading_date: readingDate, time_slot: timeSlot, value },
    ['reading_date', 'time_slot', 'value']
  );

  if (missing.length > 0) {
    throw new AppError(
      'Reading date, time slot, and glucose value are required.',
      400,
      'VALIDATION_ERROR',
      { missingFields: missing }
    );
  }

  if (!isValidDateString(readingDate)) {
    throw new AppError(
      'Please provide a valid date in YYYY-MM-DD format.',
      400,
      'VALIDATION_ERROR'
    );
  }

  if (isFutureDate(readingDate)) {
    throw new AppError(
      'Reading date cannot be in the future.',
      400,
      'VALIDATION_ERROR'
    );
  }

  if (!isValidTimeSlot(timeSlot)) {
    throw new AppError(
      'Time slot must be morning, after_breakfast, after_lunch, or after_dinner.',
      400,
      'VALIDATION_ERROR'
    );
  }

  if (typeof value !== 'number' || !isValidGlucoseValue(value)) {
    throw new AppError(
      'Glucose value must be a whole number between 40 and 600 mg/dL.',
      400,
      'VALIDATION_ERROR'
    );
  }

  return { readingDate, timeSlot, value };
}

async function createReading(req, res, next) {
  try {
    const validated = validateReadingPayload(req.body);
    const reading = await readingModel.createReading({
      userId: req.user.id,
      ...validated,
    });

    return sendSuccess(res, { reading }, 201);
  } catch (err) {
    return next(err);
  }
}

async function listReadings(req, res, next) {
  try {
    const { date } = req.query;

    if (date !== undefined) {
      if (!isValidDateString(date)) {
        throw new AppError(
          'Date filter must be a valid date in YYYY-MM-DD format.',
          400,
          'VALIDATION_ERROR'
        );
      }
    }

    const readings = await readingModel.findByUser({
      userId: req.user.id,
      date: date || undefined,
    });

    return sendSuccess(res, { readings }, 200);
  } catch (err) {
    return next(err);
  }
}

async function getReading(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUUID(id)) {
      throw new AppError('Reading not found.', 404, 'NOT_FOUND');
    }

    const reading = await readingModel.findByIdForUser({
      id,
      userId: req.user.id,
    });

    if (!reading) {
      throw new AppError('Reading not found.', 404, 'NOT_FOUND');
    }

    return sendSuccess(res, { reading }, 200);
  } catch (err) {
    return next(err);
  }
}

async function updateReading(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUUID(id)) {
      throw new AppError('Reading not found.', 404, 'NOT_FOUND');
    }

    const validated = validateReadingPayload(req.body);
    const reading = await readingModel.updateReadingForUser({
      id,
      userId: req.user.id,
      ...validated,
    });

    if (!reading) {
      throw new AppError('Reading not found.', 404, 'NOT_FOUND');
    }

    return sendSuccess(res, { reading }, 200);
  } catch (err) {
    return next(err);
  }
}

async function deleteReading(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUUID(id)) {
      throw new AppError('Reading not found.', 404, 'NOT_FOUND');
    }

    const deleted = await readingModel.deleteReadingForUser({
      id,
      userId: req.user.id,
    });

    if (!deleted) {
      throw new AppError('Reading not found.', 404, 'NOT_FOUND');
    }

    return sendSuccess(res, { deleted: true }, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createReading,
  listReadings,
  getReading,
  updateReading,
  deleteReading,
};
