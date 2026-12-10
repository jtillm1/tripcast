const Trip = require('../models/tripModel');
const weather = require('../services/weatherService');
const HttpError = require('../utils/httpError');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Trip id must be a positive integer.');
  return id;
}

// Validate the request body. Returns clean values or throws a 400.
function validateTrip(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const city = typeof body.city === 'string' ? body.city.trim() : '';
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  const start_date = body.start_date;
  const end_date = body.end_date;
  const errors = {};

  if (!title || title.length > 100) errors.title = 'Title is required (max 100 characters).';
  if (!city || city.length > 100) errors.city = 'City is required (max 100 characters).';
  if (notes.length > 2000) errors.notes = 'Notes can be at most 2000 characters.';
  if (!DATE_RE.test(start_date || '') || isNaN(Date.parse(start_date))) {
    errors.start_date = 'Start date must be a valid date (YYYY-MM-DD).';
  }
  if (!DATE_RE.test(end_date || '') || isNaN(Date.parse(end_date))) {
    errors.end_date = 'End date must be a valid date (YYYY-MM-DD).';
  }
  if (!errors.start_date && !errors.end_date && end_date < start_date) {
    errors.end_date = 'End date cannot be before the start date.';
  }

  if (Object.keys(errors).length) throw new HttpError(400, 'Invalid trip data.', errors);
  return { title, city, notes, start_date, end_date };
}

// Turn the city the user typed into coordinates with the Open-Meteo geocoder.
async function locate(city) {
  const place = await weather.geocodeCity(city);
  if (!place) {
    throw new HttpError(400, 'Invalid trip data.', {
      city: `We couldn't find a place called "${city}". Try a nearby larger city.`,
    });
  }
  return place;
}

// GET /api/trips
async function listTrips(req, res) {
  const trips = await Trip.findAllByUser(req.user.id);
  res.json({ trips });
}

// GET /api/trips/:id
async function getTrip(req, res) {
  const trip = await Trip.findById(parseId(req.params.id), req.user.id);
  if (!trip) throw new HttpError(404, 'Trip not found.');
  res.json({ trip });
}

// POST /api/trips
async function createTrip(req, res) {
  const data = validateTrip(req.body);
  const place = await locate(data.city);
  const trip = await Trip.create(req.user.id, { ...data, ...place });
  res.status(201).json({ trip });
}

// PUT /api/trips/:id
async function updateTrip(req, res) {
  const id = parseId(req.params.id);
  const existing = await Trip.findById(id, req.user.id);
  if (!existing) throw new HttpError(404, 'Trip not found.');

  const data = validateTrip(req.body);
  // Only call the geocoder again if the city actually changed.
  const place =
    data.city.toLowerCase() === existing.city.toLowerCase()
      ? {
          city: existing.city,
          country: existing.country,
          latitude: existing.latitude,
          longitude: existing.longitude,
        }
      : await locate(data.city);

  const trip = await Trip.update(id, req.user.id, { ...data, ...place });
  res.json({ trip });
}

// DELETE /api/trips/:id
async function deleteTrip(req, res) {
  const deleted = await Trip.remove(parseId(req.params.id), req.user.id);
  if (!deleted) throw new HttpError(404, 'Trip not found.');
  res.status(204).end();
}

// GET /api/trips/:id/forecast
// Combines the saved trip with live data from the Open-Meteo forecast API.
async function getTripForecast(req, res) {
  const trip = await Trip.findById(parseId(req.params.id), req.user.id);
  if (!trip) throw new HttpError(404, 'Trip not found.');

  const days = await weather.getDailyForecast(trip.latitude, trip.longitude);
  const start = toIsoDate(trip.start_date);
  const end = toIsoDate(trip.end_date);
  const tripDays = days.filter((d) => d.date >= start && d.date <= end);

  res.json({
    tripId: trip.id,
    location: { city: trip.city, country: trip.country },
    // If the trip is within the 16-day forecast window, show those days;
    // otherwise show the next 7 days so the user still sees current weather.
    inRange: tripDays.length > 0,
    days: tripDays.length > 0 ? tripDays : days.slice(0, 7),
  });
}

// pg returns DATE columns as JS Dates at local midnight; format as YYYY-MM-DD.
function toIsoDate(value) {
  if (typeof value === 'string') return value.slice(0, 10);
  const y = value.getFullYear();
  const m = String(value.getMonth() + 1).padStart(2, '0');
  const d = String(value.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

module.exports = { listTrips, getTrip, createTrip, updateTrip, deleteTrip, getTripForecast };
