const AppError = require('../utils/AppError');
const { sendError } = require('../utils/apiResponse');

function notFoundHandler(req, res, next) {
  next(new AppError('Route not found', 404, 'NOT_FOUND'));
}

function errorHandler(err, req, res, _next) {
  // Handle malformed JSON request bodies cleanly
  if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
    return sendError(res, {
      statusCode: 400,
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    });
  }

  // Map PostgreSQL constraint error codes without exposing internal SQL details
  if (err && typeof err.code === 'string') {
    if (err.code === '23505') {
      const isReadingDuplicate =
        err.constraint === 'uq_glucose_readings_user_date_slot' ||
        (err.message && err.message.includes('uq_glucose_readings_user_date_slot'));

      return sendError(res, {
        statusCode: 409,
        code: isReadingDuplicate ? 'DUPLICATE_READING' : 'CONFLICT',
        message: isReadingDuplicate
          ? 'You already have a reading for this date and time slot.'
          : 'A matching record already exists.',
      });
    }

    if (err.code === '23514' && err.message && err.message.includes('Maximum of 4 glucose readings')) {
      return sendError(res, {
        statusCode: 400,
        code: 'DAILY_LIMIT_REACHED',
        message: 'You have already recorded the maximum of 4 readings for this date.',
      });
    }

    if (err.code === '23503' || err.code === '23514' || err.code === '22P02') {
      return sendError(res, {
        statusCode: 400,
        code: 'INVALID_DATA',
        message: 'The submitted data violates database constraints.',
      });
    }
  }

  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      details: err.details,
    });
  }

  const statusCode = err?.statusCode || err?.status || 500;
  if (statusCode >= 500) {
    console.error('Unhandled server error:', err?.message || err);
  }

  return sendError(res, {
    statusCode,
    code: statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR',
    message:
      statusCode >= 500
        ? 'Internal server error'
        : err?.message || 'Request failed',
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
