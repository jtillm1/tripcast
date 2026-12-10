require('dotenv').config();

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const { initDb } = require('./db');
const authRoutes = require('./routes/authRoutes');
const tripRoutes = require('./routes/tripRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Copy server/.env.example to server/.env and fill it in.');
}

const app = express();
const PORT = process.env.PORT || 4000;

// Render sits behind a proxy; needed so secure cookies work over HTTPS.
app.set('trust proxy', 1);

// In development the React dev server runs on another port (5173).
// In production React is served by this same Express app, so CORS isn't needed.
if (process.env.CLIENT_ORIGIN) {
  app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
}

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Health check (Render pings this)
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api', notFound);

// Serve the built React app in production.
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Any non-API route returns index.html so React Router can handle it.
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(errorHandler);

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`TripCast API listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to initialize the database:', err.message);
    process.exit(1);
  });

module.exports = app;
