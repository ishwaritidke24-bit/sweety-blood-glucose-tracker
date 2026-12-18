require('dotenv').config();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const db = require('../src/config/db');
const app = require('../src/app');

const TEST_EMAIL_PREFIX = 'sweety.auth.test.';

function uniqueEmail(tag) {
  return `${TEST_EMAIL_PREFIX}${tag}.${Date.now()}@example.com`;
}

describe('Authentication API (/api/auth)', () => {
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

  describe('POST /api/auth/signup', () => {
    it('creates a user, hashes password with bcrypt, and returns JWT + safe user', async () => {
      const rawEmail = `  ${uniqueEmail('Signup').toUpperCase()}  `;
      const password = 'Password123';

      const res = await request(app).post('/api/auth/signup').send({
        name: '  Maya Patel  ',
        email: rawEmail,
        password,
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user).toMatchObject({
        name: 'Maya Patel',
        email: rawEmail.trim().toLowerCase(),
      });
      expect(res.body.data.user.password_hash).toBeUndefined();
      expect(res.body.data.user.password).toBeUndefined();

      const dbRes = await db.query(
        'SELECT password_hash FROM users WHERE id = $1',
        [res.body.data.user.id]
      );
      expect(dbRes.rows).toHaveLength(1);
      const storedHash = dbRes.rows[0].password_hash;
      expect(storedHash).not.toBe(password);
      expect(storedHash.startsWith('$2')).toBe(true);
      expect(await bcrypt.compare(password, storedHash)).toBe(true);
    });

    it('returns 400 when required fields are missing', async () => {
      const res = await request(app).post('/api/auth/signup').send({
        email: uniqueEmail('missing'),
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 for an invalid email format', async () => {
      const res = await request(app).post('/api/auth/signup').send({
        name: 'Maya Patel',
        email: 'not-an-email',
        password: 'Password123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 for a weak or invalid password', async () => {
      const res = await request(app).post('/api/auth/signup').send({
        name: 'Maya Patel',
        email: uniqueEmail('weak'),
        password: 'short',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 409 for duplicate email regardless of casing', async () => {
      const email = uniqueEmail('dup');

      const first = await request(app).post('/api/auth/signup').send({
        name: 'Maya Patel',
        email,
        password: 'Password123',
      });
      expect(first.status).toBe(201);

      const second = await request(app).post('/api/auth/signup').send({
        name: 'Maya Patel',
        email: email.toUpperCase(),
        password: 'Password123',
      });

      expect(second.status).toBe(409);
      expect(second.body.success).toBe(false);
      expect(second.body.error.code).toBe('EMAIL_EXISTS');
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in with valid credentials and returns JWT + safe user', async () => {
      const email = uniqueEmail('login');
      const password = 'Password123';

      await request(app).post('/api/auth/signup').send({
        name: 'Maya Patel',
        email,
        password,
      });

      const res = await request(app).post('/api/auth/login').send({
        email: ` ${email.toUpperCase()} `,
        password,
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user).toMatchObject({
        name: 'Maya Patel',
        email,
      });
      expect(res.body.data.user.password_hash).toBeUndefined();
    });

    it('returns 401 for incorrect password with generic message', async () => {
      const email = uniqueEmail('badpass');

      await request(app).post('/api/auth/signup').send({
        name: 'Maya Patel',
        email,
        password: 'Password123',
      });

      const res = await request(app).post('/api/auth/login').send({
        email,
        password: 'WrongPassword99',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
      expect(res.body.error.message).toBe('Invalid email or password.');
    });

    it('returns 401 for unknown email with the same generic message', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: uniqueEmail('unknown'),
        password: 'Password123',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
      expect(res.body.error.message).toBe('Invalid email or password.');
    });

    it('returns 400 when login fields are missing', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: uniqueEmail('missinglogin'),
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/auth/me & JWT middleware', () => {
    it('returns current user profile for a valid JWT', async () => {
      const email = uniqueEmail('me');
      const signupRes = await request(app).post('/api/auth/signup').send({
        name: 'Maya Patel',
        email,
        password: 'Password123',
      });

      const { token, user } = signupRes.body.data;

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.success).toBe(true);
      expect(meRes.body.data.user).toMatchObject({
        id: user.id,
        name: 'Maya Patel',
        email,
      });
      expect(meRes.body.data.user.password_hash).toBeUndefined();
    });

    it('returns 401 when Authorization header is missing', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    it('returns 401 for an invalid JWT', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INVALID_TOKEN');
    });

    it('returns 401 for an expired JWT', async () => {
      const expiredToken = jwt.sign(
        { sub: '00000000-0000-0000-0000-000000000000' },
        process.env.JWT_SECRET,
        { expiresIn: -10 }
      );

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('TOKEN_EXPIRED');
    });
  });
});
