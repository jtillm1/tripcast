const db = require('../db');

async function findByUsername(username) {
  const { rows } = await db.query('SELECT * FROM users WHERE username = $1', [username]);
  return rows[0] || null;
}

async function findById(id) {
  const { rows } = await db.query(
    'SELECT id, username, created_at FROM users WHERE id = $1',
    [id]
  );
  return rows[0] || null;
}

async function create(username, passwordHash) {
  const { rows } = await db.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $2)
     RETURNING id, username, created_at`,
    [username, passwordHash]
  );
  return rows[0];
}

module.exports = { findByUsername, findById, create };
