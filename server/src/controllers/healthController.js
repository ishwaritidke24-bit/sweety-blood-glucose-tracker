const db = require('../config/db');

async function getHealth(req, res) {
  const timestamp = new Date().toISOString();

  if (!db.isDatabaseConfigured()) {
    return res.status(200).json({
      status: 'ok',
      service: 'sweety-api',
      database: 'not_configured',
      timestamp,
    });
  }

  try {
    await db.testConnection();
    return res.status(200).json({
      status: 'ok',
      service: 'sweety-api',
      database: 'connected',
      timestamp,
    });
  } catch {
    return res.status(503).json({
      status: 'degraded',
      service: 'sweety-api',
      database: 'disconnected',
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database connection is currently unavailable.',
      },
      timestamp,
    });
  }
}

module.exports = { getHealth };
