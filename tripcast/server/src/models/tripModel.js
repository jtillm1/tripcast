const db = require('../db');

// Every query is scoped by user_id so one user can never read or change
// another user's trips.

async function findAllByUser(userId) {
  const { rows } = await db.query(
    'SELECT * FROM trips WHERE user_id = $1 ORDER BY start_date ASC, id ASC',
    [userId]
  );
  return rows;
}

async function findById(id, userId) {
  const { rows } = await db.query(
    'SELECT * FROM trips WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return rows[0] || null;
}

async function create(userId, trip) {
  const { rows } = await db.query(
    `INSERT INTO trips
       (user_id, title, city, country, latitude, longitude, start_date, end_date, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      userId,
      trip.title,
      trip.city,
      trip.country,
      trip.latitude,
      trip.longitude,
      trip.start_date,
      trip.end_date,
      trip.notes,
    ]
  );
  return rows[0];
}

async function update(id, userId, trip) {
  const { rows } = await db.query(
    `UPDATE trips
        SET title = $1, city = $2, country = $3, latitude = $4, longitude = $5,
            start_date = $6, end_date = $7, notes = $8, updated_at = NOW()
      WHERE id = $9 AND user_id = $10
      RETURNING *`,
    [
      trip.title,
      trip.city,
      trip.country,
      trip.latitude,
      trip.longitude,
      trip.start_date,
      trip.end_date,
      trip.notes,
      id,
      userId,
    ]
  );
  return rows[0] || null;
}

async function remove(id, userId) {
  const { rows } = await db.query(
    'DELETE FROM trips WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  return rows[0] || null;
}

module.exports = { findAllByUser, findById, create, update, remove };
