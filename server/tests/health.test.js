const request = require('supertest');
const db = require('../src/config/db');
const app = require('../src/app');

describe('Health endpoint and API error handling', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns 200 with not_configured when database env vars are absent', async () => {
    jest.spyOn(db, 'isDatabaseConfigured').mockReturnValue(false);

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('sweety-api');
    expect(res.body.database).toBe('not_configured');
    expect(res.body).toHaveProperty('timestamp');
  });

  it('returns 200 with connected when database check succeeds', async () => {
    jest.spyOn(db, 'isDatabaseConfigured').mockReturnValue(true);
    jest.spyOn(db, 'testConnection').mockResolvedValue(true);

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('returns 503 with safe error payload when database is unavailable', async () => {
    jest.spyOn(db, 'isDatabaseConfigured').mockReturnValue(true);
    jest
      .spyOn(db, 'testConnection')
      .mockRejectedValue(new Error('ECONNREFUSED postgres://secret:pass@localhost:5432'));

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.database).toBe('disconnected');
    expect(res.body.error).toEqual({
      code: 'DATABASE_UNAVAILABLE',
      message: 'Database connection is currently unavailable.',
    });
    expect(JSON.stringify(res.body)).not.toContain('secret');
    expect(JSON.stringify(res.body)).not.toContain('ECONNREFUSED');
  });

  it('returns standardized 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/unknown-route');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
    });
  });

  it('returns 400 JSON for malformed JSON request bodies', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"invalid": ');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON.',
      },
    });
  });

  it('sets security-conscious response headers', async () => {
    jest.spyOn(db, 'isDatabaseConfigured').mockReturnValue(false);

    const res = await request(app).get('/api/health');

    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
  });
});
