const reportModel = require('../models/reportModel');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');
const { isValidDateString } = require('../utils/validation');

function getTodayLocalISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function resolveTargetDate(rawDate) {
  if (rawDate === undefined || rawDate === '') {
    return getTodayLocalISO();
  }

  if (!isValidDateString(rawDate)) {
    throw new AppError(
      'Please provide a valid date in YYYY-MM-DD format.',
      400,
      'VALIDATION_ERROR'
    );
  }

  return rawDate;
}

async function getDailyReport(req, res, next) {
  try {
    const date = resolveTargetDate(req.query.date);
    const report = await reportModel.getReportForRange({
      userId: req.user.id,
      startDate: date,
      endDate: date,
    });

    return sendSuccess(res, { date, ...report }, 200);
  } catch (err) {
    return next(err);
  }
}

async function getMonthToDateReport(req, res, next) {
  try {
    const date = resolveTargetDate(req.query.date);
    const bounds = reportModel.getMonthToDateBounds(date);
    const report = await reportModel.getReportForRange({
      userId: req.user.id,
      ...bounds,
    });

    return sendSuccess(res, { date, ...report }, 200);
  } catch (err) {
    return next(err);
  }
}

async function getPreviousMonthReport(req, res, next) {
  try {
    const date = resolveTargetDate(req.query.date);
    const bounds = reportModel.getPreviousMonthBounds(date);
    const report = await reportModel.getReportForRange({
      userId: req.user.id,
      ...bounds,
    });

    return sendSuccess(res, { date, ...report }, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
};
