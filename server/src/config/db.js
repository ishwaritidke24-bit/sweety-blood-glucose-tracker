const { Pool } = require('pg');

function buildPoolConfig() {
  const isTest = process.env.NODE_ENV === 'test';
  const connectionString = isTest
    ? process.env.TEST_DATABASE_URL
    : process.env.DATABASE_URL;

  const baseOptions = {
    max: Number(process.env.DB_POOL_MAX) || 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  };

  if (connectionString) {
    return {
      ...baseOptions,
      connectionString,
    };
  }

  return {
    ...baseOptions,
    host: (isTest ? process.env.TEST_DB_HOST : process.env.DB_HOST) || 'localhost',
    port: Number(isTest ? process.env.TEST_DB_PORT : process.env.DB_PORT) || 5432,
    database:
      (isTest ? process.env.TEST_DB_NAME : process.env.DB_NAME) ||
      (isTest ? 'sweety_test_db' : 'sweety_db'),
    user: (isTest ? process.env.TEST_DB_USER : process.env.DB_USER) || 'postgres',
    password: (isTest ? process.env.TEST_DB_PASSWORD : process.env.DB_PASSWORD) || '',
  };
}

const pool = new Pool(buildPoolConfig());

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

function isDatabaseConfigured() {
  if (process.env.NODE_ENV === 'test') {
    return Boolean(
      process.env.TEST_DATABASE_URL ||
        process.env.TEST_DB_HOST ||
        process.env.TEST_DB_NAME ||
        process.env.TEST_DB_PASSWORD
    );
  }

  return Boolean(
    process.env.DATABASE_URL ||
      process.env.DB_HOST ||
      process.env.DB_NAME ||
      process.env.DB_PASSWORD
  );
}

async function query(text, params) {
  return pool.query(text, params);
}

async function getClient() {
  return pool.connect();
}

async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function testConnection() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
}

async function closePool() {
  await pool.end();
}

module.exports = {
  pool,
  query,
  getClient,
  withTransaction,
  testConnection,
  isDatabaseConfigured,
  closePool,
};
