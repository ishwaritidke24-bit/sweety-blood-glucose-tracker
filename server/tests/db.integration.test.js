require('dotenv').config();
const db = require('../src/config/db');

const hasTestDatabase = Boolean(
  process.env.TEST_DATABASE_URL || process.env.TEST_DB_PASSWORD
);

const describeIfDb = hasTestDatabase ? describe : describe.skip;

describeIfDb('PostgreSQL test database integration', () => {
  afterAll(async () => {
    await db.closePool();
  });

  it('connects to the configured test database', async () => {
    const connected = await db.testConnection();
    expect(connected).toBe(true);
  });
});
