// Small wrapper around fetch for the TripCast API.
// The auth token lives in an httpOnly cookie, so we only need
// credentials: 'include' and never touch the token in JavaScript.

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details || {};
  }
}

async function request(method, path, body) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON response (e.g. the server is down)
  }

  if (!res.ok) {
    throw new ApiError(res.status, data?.error || `Request failed (${res.status})`, data?.details);
  }
  return data;
}

export const api = {
  // Auth
  me: () => request('GET', '/auth/me'),
  login: (username, password) => request('POST', '/auth/login', { username, password }),
  register: (username, password) => request('POST', '/auth/register', { username, password }),
  logout: () => request('POST', '/auth/logout'),

  // Trips (CRUD)
  listTrips: () => request('GET', '/trips'),
  getTrip: (id) => request('GET', `/trips/${id}`),
  createTrip: (trip) => request('POST', '/trips', trip),
  updateTrip: (id, trip) => request('PUT', `/trips/${id}`, trip),
  deleteTrip: (id) => request('DELETE', `/trips/${id}`),

  // External API (Open-Meteo, proxied through our server)
  getForecast: (id) => request('GET', `/trips/${id}/forecast`),
};
