const { testConnection } = require('../config/db');

async function getHealth(req, res) {
  let dbStatus = 'not_configured';

  if (process.env.DB_PASSWORD || process.env.DB_HOST) {
    try {
      await testConnection();
      dbStatus = 'connected';
    } catch {
      dbStatus = 'disconnected';
    }
  }

  res.status(200).json({
    status: 'ok',
    service: 'sweety-api',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}

module.exports = { getHealth };
