const HttpError = require('../utils/httpError');

// Open-Meteo (https://open-meteo.com) is free and needs no API key.
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

async function fetchJson(url) {
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch (err) {
    throw new HttpError(502, 'Could not reach the weather service. Try again in a moment.');
  }
  if (!res.ok) {
    throw new HttpError(502, `Weather service responded with status ${res.status}.`);
  }
  return res.json();
}

// Look up a city name and return its best match, or null if none.
async function geocodeCity(city) {
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const data = await fetchJson(url);
  const match = data.results && data.results[0];
  if (!match) return null;
  return {
    city: match.name,
    country: [match.admin1, match.country].filter(Boolean).join(', '),
    latitude: match.latitude,
    longitude: match.longitude,
  };
}

// Up to 16 days of daily forecast for a coordinate.
async function getDailyForecast(latitude, longitude, days = 16) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    temperature_unit: 'fahrenheit',
    timezone: 'auto',
    forecast_days: String(days),
  });
  const data = await fetchJson(`${FORECAST_URL}?${params}`);
  const d = data.daily;
  return d.time.map((date, i) => ({
    date,
    code: d.weather_code[i],
    high: d.temperature_2m_max[i],
    low: d.temperature_2m_min[i],
    precipChance: d.precipitation_probability_max[i],
  }));
}

module.exports = { geocodeCity, getDailyForecast };
