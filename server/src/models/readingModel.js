const db = require('../config/db');
const AppError = require('../utils/AppError');

const READING_SELECT = `
  id,
  user_id,
  TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
  time_slot,
  value,
  created_at,
  updated_at
`;

function toReadingDto(row) {
  if (!row) return null;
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

async function createReading({ userId, readingDate, timeSlot, value }) {
  return db.withTransaction(async (client) => {
    await client.query(
      "SELECT pg_advisory_xact_lock(hashtext($1 || ':' || $2))",
      [String(userId), String(readingDate)]
    );

    const dupResult = await client.query(
      `SELECT id
         FROM glucose_readings
        WHERE user_id = $1
          AND reading_date = $2
          AND time_slot = $3`,
      [userId, readingDate, timeSlot]
    );

    if (dupResult.rows.length > 0) {
      throw new AppError(
        'You already have a reading for this date and time slot.',
        409,
        'DUPLICATE_READING'
      );
    }

    const countResult = await client.query(
      `SELECT COUNT(*)::int AS total
         FROM glucose_readings
        WHERE user_id = $1
          AND reading_date = $2`,
      [userId, readingDate]
    );

    if (countResult.rows[0].total >= 4) {
      throw new AppError(
        'You have already recorded the maximum of 4 readings for this date.',
        400,
        'DAILY_LIMIT_REACHED'
      );
    }

    const insertResult = await client.query(
      `INSERT INTO glucose_readings (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING ${READING_SELECT}`,
      [userId, readingDate, timeSlot, value]
    );

    return toReadingDto(insertResult.rows[0]);
  });
}

async function findByUser({ userId, date }) {
  const params = [userId];
  let dateClause = '';

  if (date) {
    params.push(date);
    dateClause = 'AND reading_date = $2';
  }

  const result = await db.query(
    `SELECT ${READING_SELECT}
       FROM glucose_readings
      WHERE user_id = $1
        ${dateClause}
      ORDER BY reading_date DESC,
        CASE time_slot
          WHEN 'morning' THEN 1
          WHEN 'after_breakfast' THEN 2
          WHEN 'after_lunch' THEN 3
          WHEN 'after_dinner' THEN 4
          ELSE 5
        END ASC`,
    params
  );

  return result.rows.map(toReadingDto);
}

async function findByIdForUser({ id, userId }) {
  const result = await db.query(
    `SELECT ${READING_SELECT}
       FROM glucose_readings
      WHERE id = $1
        AND user_id = $2`,
    [id, userId]
  );

  return toReadingDto(result.rows[0]);
}

async function updateReadingForUser({ id, userId, readingDate, timeSlot, value }) {
  return db.withTransaction(async (client) => {
    const existingResult = await client.query(
      `SELECT id
         FROM glucose_readings
        WHERE id = $1
          AND user_id = $2`,
      [id, userId]
    );

    if (existingResult.rows.length === 0) {
      return null;
    }

    await client.query(
      "SELECT pg_advisory_xact_lock(hashtext($1 || ':' || $2))",
      [String(userId), String(readingDate)]
    );

    const dupResult = await client.query(
      `SELECT id
         FROM glucose_readings
        WHERE user_id = $1
          AND reading_date = $2
          AND time_slot = $3
          AND id <> $4`,
      [userId, readingDate, timeSlot, id]
    );

    if (dupResult.rows.length > 0) {
      throw new AppError(
        'You already have a reading for this date and time slot.',
        409,
        'DUPLICATE_READING'
      );
    }

    const countResult = await client.query(
      `SELECT COUNT(*)::int AS total
         FROM glucose_readings
        WHERE user_id = $1
          AND reading_date = $2
          AND id <> $3`,
      [userId, readingDate, id]
    );

    if (countResult.rows[0].total >= 4) {
      throw new AppError(
        'You have already recorded the maximum of 4 readings for this date.',
        400,
        'DAILY_LIMIT_REACHED'
      );
    }

    const updateResult = await client.query(
      `UPDATE glucose_readings
          SET reading_date = $1,
              time_slot = $2,
              value = $3
        WHERE id = $4
          AND user_id = $5
      RETURNING ${READING_SELECT}`,
      [readingDate, timeSlot, value, id, userId]
    );

    return toReadingDto(updateResult.rows[0]);
  });
}

async function deleteReadingForUser({ id, userId }) {
  const result = await db.query(
    `DELETE FROM glucose_readings
      WHERE id = $1
        AND user_id = $2
      RETURNING id`,
    [id, userId]
  );

  return result.rowCount > 0;
}

module.exports = {
  createReading,
  findByUser,
  findByIdForUser,
  updateReadingForUser,
  deleteReadingForUser,
};
