require('dotenv').config();
const db = require('../src/config/db');

const hasTestDatabase = Boolean(
  process.env.TEST_DATABASE_URL || process.env.TEST_DB_PASSWORD
);

const describeIfDb = hasTestDatabase ? describe : describe.skip;
const TEST_EMAIL_PREFIX = 'sweety.db.int.';

describeIfDb('PostgreSQL test database integration', () => {
  afterEach(async () => {
    await db.query('DELETE FROM users WHERE email LIKE $1', [
      `${TEST_EMAIL_PREFIX}%`,
    ]);
  });

  afterAll(async () => {
    await db.query('DELETE FROM users WHERE email LIKE $1', [
      `${TEST_EMAIL_PREFIX}%`,
    ]);
    await db.closePool();
  });

  it('connects to the configured test database', async () => {
    const connected = await db.testConnection();
    expect(connected).toBe(true);
  });

  it('normalizes user email on insert and cascades user deletion to glucose_readings', async () => {
    const email = `${TEST_EMAIL_PREFIX}cascade.${Date.now()}@Example.COM`;

    const userRes = await db.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, email`,
      ['Cascade Test', `  ${email}  `, '$2b$10$dummyhashvalueforintegrationtest']
    );

    const userId = userRes.rows[0].id;
    expect(userRes.rows[0].email).toBe(email.toLowerCase());

    await db.query(
      `INSERT INTO glucose_readings (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)`,
      [userId, '2025-03-10', 'morning', 110]
    );

    await db.query('DELETE FROM users WHERE id = $1', [userId]);

    const readingsAfterDelete = await db.query(
      'SELECT id FROM glucose_readings WHERE user_id = $1',
      [userId]
    );
    expect(readingsAfterDelete.rows).toHaveLength(0);
  });
});
