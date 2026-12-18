require('dotenv').config();
const request = require('supertest');
const db = require('../src/config/db');
const app = require('../src/app');

const TEST_EMAIL_PREFIX = 'sweety.readings.test.';

function localDateOffsetISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function createTestUser(tag) {
  const email = `${TEST_EMAIL_PREFIX}${tag}.${Date.now()}.${Math.random()
    .toString(36)
    .slice(2, 7)}@example.com`;
  const res = await request(app).post('/api/auth/signup').send({
    name: `Test User ${tag}`,
    email,
    password: 'Password123',
  });
  return {
    token: res.body.data.token,
    user: res.body.data.user,
  };
}

describe('Glucose Readings API (/api/readings)', () => {
  const today = localDateOffsetISO(0);
  const yesterday = localDateOffsetISO(-1);
  const twoDaysAgo = localDateOffsetISO(-2);
  const tomorrow = localDateOffsetISO(1);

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

  describe('POST /api/readings', () => {
    it('creates a valid reading and returns 201', async () => {
      const { token, user } = await createTestUser('create-valid');

      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          reading_date: today,
          time_slot: 'morning',
          value: 108,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.reading).toMatchObject({
        userId: user.id,
        readingDate: today,
        timeSlot: 'morning',
        value: 108,
      });
    });

    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/readings').send({
        reading_date: today,
        time_slot: 'morning',
        value: 108,
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns 400 for missing fields', async () => {
      const { token } = await createTestUser('missing');

      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ reading_date: today });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 for invalid date format or nonexistent calendar date', async () => {
      const { token } = await createTestUser('baddate');

      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          reading_date: '2026-02-30',
          time_slot: 'morning',
          value: 110,
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 for a future date', async () => {
      const { token } = await createTestUser('futuredate');

      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          reading_date: tomorrow,
          time_slot: 'morning',
          value: 110,
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 for an invalid time slot', async () => {
      const { token } = await createTestUser('badslot');

      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          reading_date: today,
          time_slot: 'bedtime',
          value: 110,
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 for decimal, below-40, and above-600 glucose values', async () => {
      const { token } = await createTestUser('badvalues');

      const decimalRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 110.5 });
      expect(decimalRes.status).toBe(400);

      const lowRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 39 });
      expect(lowRes.status).toBe(400);

      const highRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 601 });
      expect(highRes.status).toBe(400);
    });

    it('returns 409 for duplicate user/date/time_slot', async () => {
      const { token } = await createTestUser('dup');

      const first = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 105 });
      expect(first.status).toBe(201);

      const second = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 115 });
      expect(second.status).toBe(409);
      expect(second.body.error.code).toBe('DUPLICATE_READING');
    });

    it('enforces maximum 4 readings per user per day', async () => {
      const { token } = await createTestUser('max4');
      const slots = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'];

      for (const slot of slots) {
        const res = await request(app)
          .post('/api/readings')
          .set('Authorization', `Bearer ${token}`)
          .send({ reading_date: today, time_slot: slot, value: 120 });
        expect(res.status).toBe(201);
      }

      const fifth = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 130 });

      expect([400, 409]).toContain(fifth.status);
      expect(fifth.body.success).toBe(false);
    });
  });

  describe('GET /api/readings & GET /api/readings/:id', () => {
    it('lists only the authenticated user readings, ordered and filterable by date', async () => {
      const userA = await createTestUser('read-a');
      const userB = await createTestUser('read-b');

      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: yesterday, time_slot: 'after_dinner', value: 155 });

      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: today, time_slot: 'after_lunch', value: 142 });

      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 102 });

      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${userB.token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 199 });

      const listRes = await request(app)
        .get('/api/readings')
        .set('Authorization', `Bearer ${userA.token}`);

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.readings).toHaveLength(3);
      expect(listRes.body.data.readings.map((r) => r.timeSlot)).toEqual([
        'morning',
        'after_lunch',
        'after_dinner',
      ]);

      const filteredRes = await request(app)
        .get(`/api/readings?date=${yesterday}`)
        .set('Authorization', `Bearer ${userA.token}`);

      expect(filteredRes.status).toBe(200);
      expect(filteredRes.body.data.readings).toHaveLength(1);
      expect(filteredRes.body.data.readings[0].readingDate).toBe(yesterday);
    });

    it('retrieves own reading by ID and blocks access to another user reading with 404', async () => {
      const userA = await createTestUser('owner-a');
      const userB = await createTestUser('owner-b');

      const created = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 104 });

      const readingId = created.body.data.reading.id;

      const ownRes = await request(app)
        .get(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${userA.token}`);
      expect(ownRes.status).toBe(200);
      expect(ownRes.body.data.reading.id).toBe(readingId);

      const otherRes = await request(app)
        .get(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${userB.token}`);
      expect(otherRes.status).toBe(404);
    });
  });

  describe('PUT /api/readings/:id', () => {
    it('updates own reading even when 4 readings exist on that date', async () => {
      const { token } = await createTestUser('update-full-day');
      const slots = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'];
      let targetId = null;

      for (const slot of slots) {
        const res = await request(app)
          .post('/api/readings')
          .set('Authorization', `Bearer ${token}`)
          .send({ reading_date: today, time_slot: slot, value: 120 });
        if (slot === 'morning') {
          targetId = res.body.data.reading.id;
        }
      }

      const updateRes = await request(app)
        .put(`/api/readings/${targetId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          reading_date: today,
          time_slot: 'morning',
          value: 112,
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.reading.value).toBe(112);
    });

    it('rejects invalid updated values, duplicate slots, and cross-user updates', async () => {
      const userA = await createTestUser('upd-a');
      const userB = await createTestUser('upd-b');

      const r1 = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: twoDaysAgo, time_slot: 'morning', value: 100 });

      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: twoDaysAgo, time_slot: 'after_lunch', value: 145 });

      const id1 = r1.body.data.reading.id;

      const invalidValRes = await request(app)
        .put(`/api/readings/${id1}`)
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: twoDaysAgo, time_slot: 'morning', value: 650 });
      expect(invalidValRes.status).toBe(400);

      const dupRes = await request(app)
        .put(`/api/readings/${id1}`)
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: twoDaysAgo, time_slot: 'after_lunch', value: 130 });
      expect(dupRes.status).toBe(409);

      const crossUserRes = await request(app)
        .put(`/api/readings/${id1}`)
        .set('Authorization', `Bearer ${userB.token}`)
        .send({ reading_date: twoDaysAgo, time_slot: 'morning', value: 110 });
      expect(crossUserRes.status).toBe(404);
    });
  });

  describe('DELETE /api/readings/:id', () => {
    it('deletes own reading, blocks deleting another user reading, and returns 404 for nonexistent ID', async () => {
      const userA = await createTestUser('del-a');
      const userB = await createTestUser('del-b');

      const created = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ reading_date: today, time_slot: 'morning', value: 109 });

      const readingId = created.body.data.reading.id;

      const otherDel = await request(app)
        .delete(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${userB.token}`);
      expect(otherDel.status).toBe(404);

      const ownDel = await request(app)
        .delete(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${userA.token}`);
      expect(ownDel.status).toBe(200);
      expect(ownDel.body.data.deleted).toBe(true);

      const missingDel = await request(app)
        .delete(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${userA.token}`);
      expect(missingDel.status).toBe(404);
    });
  });
});
