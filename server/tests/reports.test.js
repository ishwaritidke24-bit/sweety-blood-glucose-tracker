require('dotenv').config();
const request = require('supertest');
const db = require('../src/config/db');
const app = require('../src/app');

const TEST_EMAIL_PREFIX = 'sweety.reports.test.';

async function createTestUser(tag) {
  const email = `${TEST_EMAIL_PREFIX}${tag}.${Date.now()}.${Math.random()
    .toString(36)
    .slice(2, 7)}@example.com`;
  const res = await request(app).post('/api/auth/signup').send({
    name: `Report User ${tag}`,
    email,
    password: 'Password123',
  });
  return {
    token: res.body.data.token,
    user: res.body.data.user,
  };
}

async function addReading(token, readingDate, timeSlot, value) {
  const res = await request(app)
    .post('/api/readings')
    .set('Authorization', `Bearer ${token}`)
    .send({
      reading_date: readingDate,
      time_slot: timeSlot,
      value,
    });
  expect(res.status).toBe(201);
  return res.body.data.reading;
}

describe('Reports API (/api/reports)', () => {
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

  describe('Authentication & validation', () => {
    it('returns 401 when authentication is missing', async () => {
      const daily = await request(app).get('/api/reports/daily?date=2025-03-15');
      const mtd = await request(app).get('/api/reports/month-to-date?date=2025-03-15');
      const prev = await request(app).get('/api/reports/previous-month?date=2025-03-15');

      expect(daily.status).toBe(401);
      expect(mtd.status).toBe(401);
      expect(prev.status).toBe(401);
    });

    it('returns 400 for an invalid date parameter', async () => {
      const { token } = await createTestUser('invalid-date');

      const daily = await request(app)
        .get('/api/reports/daily?date=2025-02-30')
        .set('Authorization', `Bearer ${token}`);
      const mtd = await request(app)
        .get('/api/reports/month-to-date?date=not-a-date')
        .set('Authorization', `Bearer ${token}`);
      const prev = await request(app)
        .get('/api/reports/previous-month?date=15-03-2025')
        .set('Authorization', `Bearer ${token}`);

      expect(daily.status).toBe(400);
      expect(mtd.status).toBe(400);
      expect(prev.status).toBe(400);
    });
  });

  describe('GET /api/reports/daily', () => {
    it('returns daily readings, highest, lowest, 1-decimal average, and count', async () => {
      const { token } = await createTestUser('daily');
      const otherUser = await createTestUser('daily-other');

      await addReading(token, '2025-03-15', 'morning', 100);
      await addReading(token, '2025-03-15', 'after_breakfast', 101);
      await addReading(token, '2025-03-15', 'after_dinner', 101);
      // Different date (must not be included)
      await addReading(token, '2025-03-14', 'morning', 250);
      // Other user on same date (must not be included)
      await addReading(otherUser.token, '2025-03-15', 'morning', 400);

      const res = await request(app)
        .get('/api/reports/daily?date=2025-03-15')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.date).toBe('2025-03-15');
      expect(res.body.data.readings).toHaveLength(3);
      expect(res.body.data.readings.map((r) => r.timeSlot)).toEqual([
        'morning',
        'after_breakfast',
        'after_dinner',
      ]);
      expect(res.body.data.summary).toEqual({
        highest: 101,
        lowest: 100,
        average: 100.7,
        count: 3,
      });
    });

    it('returns null stats and 0 count when no readings exist on that date', async () => {
      const { token } = await createTestUser('daily-empty');

      const res = await request(app)
        .get('/api/reports/daily?date=2025-03-10')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.readings).toEqual([]);
      expect(res.body.data.summary).toEqual({
        highest: null,
        lowest: null,
        average: null,
        count: 0,
      });
    });
  });

  describe('GET /api/reports/month-to-date', () => {
    it('includes readings from the 1st of the month through the selected date inclusive and isolates users', async () => {
      const { token } = await createTestUser('mtd');
      const otherUser = await createTestUser('mtd-other');

      // Included: March 1..15
      await addReading(token, '2025-03-01', 'morning', 95);
      await addReading(token, '2025-03-15', 'after_lunch', 160);
      // Excluded: previous month & after selected date in March
      await addReading(token, '2025-02-28', 'morning', 300);
      await addReading(token, '2025-03-16', 'morning', 350);
      // Excluded: other user in same range
      await addReading(otherUser.token, '2025-03-10', 'morning', 500);

      const res = await request(app)
        .get('/api/reports/month-to-date?date=2025-03-15')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.startDate).toBe('2025-03-01');
      expect(res.body.data.endDate).toBe('2025-03-15');
      expect(res.body.data.readings).toHaveLength(2);
      expect(res.body.data.summary).toEqual({
        highest: 160,
        lowest: 95,
        average: 127.5,
        count: 2,
      });
    });
  });

  describe('GET /api/reports/previous-month', () => {
    it('calculates complete previous calendar month including Jan -> Dec year boundary', async () => {
      const { token } = await createTestUser('prev-month');
      const otherUser = await createTestUser('prev-other');

      // Target date in Jan 2025 -> previous month is Dec 1..31, 2024
      await addReading(token, '2024-12-01', 'morning', 90);
      await addReading(token, '2024-12-31', 'after_dinner', 175);
      // Excluded: Nov 2024 and Jan 2025
      await addReading(token, '2024-11-30', 'morning', 250);
      await addReading(token, '2025-01-01', 'morning', 260);
      // Excluded: other user in Dec 2024
      await addReading(otherUser.token, '2024-12-15', 'morning', 450);

      const res = await request(app)
        .get('/api/reports/previous-month?date=2025-01-10')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.startDate).toBe('2024-12-01');
      expect(res.body.data.endDate).toBe('2024-12-31');
      expect(res.body.data.readings).toHaveLength(2);
      expect(res.body.data.summary).toEqual({
        highest: 175,
        lowest: 90,
        average: 132.5,
        count: 2,
      });
    });
  });
});
