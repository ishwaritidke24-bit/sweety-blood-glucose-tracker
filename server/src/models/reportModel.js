const db = require('../config/db');

function toReadingDto(row) {
  return {
    id: row.id,
    userId: row.user_id,
    readingDate: row.reading_date,
    timeSlot: row.time_slot,
    value: row.value,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getMonthToDateBounds(dateString) {
  const [year, month] = dateString.split('-').map(Number);
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  return { startDate, endDate: dateString };
}

function getPreviousMonthBounds(dateString) {
  const [year, month] = dateString.split('-').map(Number);
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const lastDay = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();

  const monthPadded = String(prevMonth).padStart(2, '0');
  return {
    startDate: `${prevYear}-${monthPadded}-01`,
    endDate: `${prevYear}-${monthPadded}-${String(lastDay).padStart(2, '0')}`,
  };
}

async function getReportForRange({ userId, startDate, endDate }) {
  const [readingsRes, statsRes] = await Promise.all([
    db.query(
      `SELECT
         id,
         user_id,
         TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
         time_slot,
         value,
         created_at,
         updated_at
       FROM glucose_readings
       WHERE user_id = $1
         AND reading_date >= $2::date
         AND reading_date <= $3::date
       ORDER BY reading_date DESC,
         CASE time_slot
           WHEN 'morning' THEN 1
           WHEN 'after_breakfast' THEN 2
           WHEN 'after_lunch' THEN 3
           WHEN 'after_dinner' THEN 4
           ELSE 5
         END ASC`,
      [userId, startDate, endDate]
    ),
    db.query(
      `SELECT
         MAX(value)::int AS highest,
         MIN(value)::int AS lowest,
         ROUND(AVG(value), 1)::float8 AS average,
         COUNT(*)::int AS count
       FROM glucose_readings
       WHERE user_id = $1
         AND reading_date >= $2::date
         AND reading_date <= $3::date`,
      [userId, startDate, endDate]
    ),
  ]);

  const statsRow = statsRes.rows[0] || {};

  return {
    startDate,
    endDate,
    readings: readingsRes.rows.map(toReadingDto),
    summary: {
      highest: statsRow.highest ?? null,
      lowest: statsRow.lowest ?? null,
      average: statsRow.average ?? null,
      count: statsRow.count ?? 0,
    },
  };
}

module.exports = {
  getMonthToDateBounds,
  getPreviousMonthBounds,
  getReportForRange,
};
