const weather = require('../services/weatherService');
const HttpError = require('../utils/httpError');

// GET /api/weather/search?city=Paris
// Lets the frontend preview a place before the user saves a trip.
async function searchCity(req, res) {
  const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
  if (!city) throw new HttpError(400, 'Query parameter "city" is required.');
  const place = await weather.geocodeCity(city);
  if (!place) throw new HttpError(404, `No place found for "${city}".`);
  res.json({ place });
}

module.exports = { searchCity };
