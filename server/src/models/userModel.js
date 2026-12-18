const db = require('../config/db');
const { normalizeEmail } = require('../utils/validation');

function toSafeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function findByEmail(email) {
  const normalized = normalizeEmail(email);
  const result = await db.query(
    `SELECT id, name, email, password_hash, created_at, updated_at
       FROM users
      WHERE email = $1`,
    [normalized]
  );
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await db.query(
    `SELECT id, name, email, created_at, updated_at
       FROM users
      WHERE id = $1`,
    [id]
  );
  return toSafeUser(result.rows[0]);
}

async function createUser({ name, email, passwordHash }) {
  const normalizedEmail = normalizeEmail(email);
  const cleanName = name.trim();

  const result = await db.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at, updated_at`,
    [cleanName, normalizedEmail, passwordHash]
  );

  return toSafeUser(result.rows[0]);
}

module.exports = {
  toSafeUser,
  findByEmail,
  findById,
  createUser,
};
