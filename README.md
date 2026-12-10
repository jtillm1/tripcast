# 🧳 TripCast

**TripCast is a trip planner that shows the weather where you're going.** Users sign up, save their upcoming trips (destination, dates and notes), and each trip shows a live day-by-day forecast pulled from the Open-Meteo weather API.

**Target users:** students and other travelers who want one place to keep track of upcoming trips and know what to pack.

**Live app:** https://YOUR-APP-NAME.onrender.com ← _replace with your Render URL_

> The app runs on Render's free tier, which sleeps after 15 minutes without traffic. The first visit can take about a minute to wake it up.

---

## Features

- **Accounts:** sign up, log in and log out. Passwords are hashed with bcrypt; the session is a JWT in an `httpOnly` cookie.
- **Trips (full CRUD):** create, view, edit and delete trips. Each user can only see and change their own trips.
- **Live weather (external API):** when you save a trip, the city is geocoded with the Open-Meteo Geocoding API. The trip page then shows Open-Meteo's daily forecast (conditions, high/low and chance of rain) for your travel days, or the current 7-day outlook if the trip is more than 16 days away.
- **Responsive, accessible UI:** a mobile-first layout that adapts from 1 to 3 columns, semantic HTML landmarks, labeled form fields with inline error messages, a skip link, visible focus outlines, screen-reader announcements and 44px touch targets.

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18 (client-side rendering) + React Router, built with Vite |
| Backend | Node.js + Express 4 (routes → controllers → models) |
| Database | PostgreSQL (`pg` driver, parameterized SQL) |
| External API | [Open-Meteo](https://open-meteo.com/) Geocoding + Forecast (free, no API key) |
| Auth | bcryptjs + jsonwebtoken in an httpOnly cookie |
| Hosting | Render (web service + managed PostgreSQL via `render.yaml`) |

## Project structure

```
tripcast/
├── package.json            # root scripts used by Render (build / start)
├── render.yaml             # Render Blueprint: web service + database
├── api.http                # ready-made requests for every route (REST Client)
├── server/
│   ├── db/schema.sql       # tables (run automatically on startup)
│   └── src/
│       ├── index.js        # Express app, middleware, serves the React build
│       ├── db.js           # PostgreSQL connection pool
│       ├── routes/         # URL → controller mapping
│       ├── controllers/    # request validation + response logic
│       ├── models/         # all SQL queries
│       ├── services/       # Open-Meteo API calls
│       ├── middleware/     # requireAuth, error handling
│       └── utils/          # HttpError class
└── client/
    └── src/
        ├── api.js          # fetch wrapper for the backend
        ├── AuthContext.jsx # logged-in user state
        ├── pages/          # Login, Trips list, Trip detail, 404
        └── components/     # Header, TripForm, Forecast
```

## API routes

All `/api/trips` and `/api/weather` routes require login (otherwise `401`).

| Method | Route | Purpose | Success |
|---|---|---|---|
| POST | `/api/auth/register` | Create account + log in | 201 |
| POST | `/api/auth/login` | Log in | 200 |
| POST | `/api/auth/logout` | Log out (clears cookie) | 204 |
| GET | `/api/auth/me` | Current user | 200 |
| GET | `/api/trips` | List my trips | 200 |
| GET | `/api/trips/:id` | Get one trip | 200 |
| POST | `/api/trips` | Create a trip (geocodes the city) | 201 |
| PUT | `/api/trips/:id` | Update a trip | 200 |
| DELETE | `/api/trips/:id` | Delete a trip | 204 |
| GET | `/api/trips/:id/forecast` | Live forecast for the trip | 200 |
| GET | `/api/weather/search?city=` | Look up a city | 200 |
| GET | `/api/health` | Health check for Render | 200 |

**Error responses** are always JSON: `{ "error": "message", "details": { "field": "message" } }`.

| Status | When |
|---|---|
| 400 | Invalid input (missing title, end date before start, unknown city, bad JSON, non-numeric id) |
| 401 | Not logged in, expired session, or wrong password |
| 404 | Trip doesn't exist or belongs to another user; unknown API route |
| 409 | Username already taken |
| 502 | Weather service unreachable |
| 500 | Unexpected server error (logged; no internals sent to the client) |

## Database schema

```sql
users (id SERIAL PK, username VARCHAR(40) UNIQUE, password_hash, created_at)

trips (id SERIAL PK,
       user_id INTEGER → users(id) ON DELETE CASCADE,
       title, city, country, latitude, longitude,
       start_date DATE, end_date DATE, notes, created_at, updated_at,
       CHECK (end_date >= start_date))
```

The full schema is in [`server/db/schema.sql`](server/db/schema.sql). The server runs it on startup with `CREATE TABLE IF NOT EXISTS`, so a fresh database needs no manual setup.

---

## Setup (run locally)

**Requirements:** Node.js 18 or newer, and PostgreSQL 14 or newer.

1. **Clone and install**
   ```bash
   git clone https://github.com/YOUR-USERNAME/tripcast.git
   cd tripcast
   npm install --prefix server
   npm install --prefix client
   ```

2. **Create the database**
   ```bash
   createdb tripcast
   # or in psql:  CREATE DATABASE tripcast;
   ```

3. **Configure the server**
   ```bash
   cp server/.env.example server/.env
   ```
   Edit `server/.env` and set `DATABASE_URL` (e.g. `postgres://postgres:yourpassword@localhost:5432/tripcast`) and `JWT_SECRET` (any long random string).

4. **Run it** (two terminals)
   ```bash
   npm run dev:server   # API on http://localhost:4000
   npm run dev:client   # React on http://localhost:5173
   ```
   Open http://localhost:5173. Vite forwards `/api` requests to Express, so no CORS setup is needed.

   _Production-style alternative:_ `npm run build && npm start`, then open http://localhost:4000. Express serves the built React app.

## Deploy to Render

1. Push this repo to GitHub.
2. In the [Render dashboard](https://dashboard.render.com): **New + → Blueprint**, connect the repo, and click **Apply**. `render.yaml` creates:
   - a free **PostgreSQL** database (`tripcast-db`)
   - a free **web service** that runs `npm run build` then `npm start`, with `DATABASE_URL` linked to the database and a generated `JWT_SECRET`
3. Wait for the deploy to finish, open the `.onrender.com` URL, and put it at the top of this README.

**Manual setup instead of a Blueprint:** create a PostgreSQL instance, then a Web Service with build command `npm run build`, start command `npm start`, and environment variables `NODE_ENV=production`, `DATABASE_URL` (the database's **Internal** URL) and `JWT_SECRET`. If you use the **External** database URL instead, also set `DB_SSL=true`.

---

## Reflection

### Design choices

**Frontend: React (client-side rendering).** TripCast is an app you use after logging in, so it doesn't need SEO or server-rendered pages. Client-side React made it easy to update the page when a trip is added, edited or deleted, without a reload. React Router handles the three screens (login, trip list, trip detail), and a small `AuthContext` keeps track of the logged-in user across the app. The form component is shared by "create" and "edit", so validation errors look the same in both places. Plain CSS with a mobile-first approach kept the bundle small and made it clear exactly what changes at each breakpoint.

**Backend: Express with routes → controllers → models.** Each layer has one job. Routes only map URLs to functions. Controllers validate input and decide on status codes. Models are the only place SQL is written. Calls to Open-Meteo live in a separate `services/` folder, so the controllers don't care where the weather comes from. Errors are thrown as an `HttpError` with a status code, and one central error handler turns every error into a consistent JSON response. I didn't need a `try/catch` in every route.

**Database: two related tables.** `users` and `trips` have a one-to-many relationship. The foreign key uses `ON DELETE CASCADE`, so deleting a user removes their trips. A `CHECK` constraint makes sure a trip can't end before it starts, even if a request bypasses the frontend. I store the latitude and longitude on each trip when it's saved. That means the geocoding API is only called when the city changes, not every time the forecast loads. Every trip query includes `WHERE user_id = $n`, so one user can't read or change another user's trips by guessing an id.

**Auth: JWT in an httpOnly cookie.** Storing the token in `localStorage` would let any injected script read it. An `httpOnly` cookie can't be read by JavaScript at all. Because Express serves the React build from the same domain in production, the cookie works without any cross-site configuration.

**One deployable service.** Express serves both the API and the built React app. That gives one URL, one Render service and no CORS problems.

### Challenges

- **Dates shifting by a day.** PostgreSQL `DATE` values came back as JavaScript `Date` objects at midnight. Once they were converted to UTC, a trip on Dec 12 could show up as Dec 11. I fixed it by telling the `pg` driver to return dates as plain `YYYY-MM-DD` strings, and by parsing them as local dates on the frontend.
- **Linking a city name to a forecast.** The forecast API needs coordinates, but users type city names. I added a geocoding step when a trip is saved. If no place matches, the API returns a `400` with a helpful message under the city field instead of saving a broken trip.
- **The 16-day forecast limit.** Open-Meteo only forecasts 16 days ahead. For trips further out, the app shows the current 7-day outlook and says why, instead of showing an empty box.
- **Keeping auth working in dev and production.** In development, React (port 5173) and Express (port 4000) are different origins. Using Vite's proxy for `/api` made both environments behave like one origin, so the same cookie code works locally and on Render.
- **Error handling in async routes.** Express 4 doesn't catch errors from `async` functions. A small `asyncHandler` wrapper sends any rejected promise to the central error handler.

### Learning outcomes

- How a request moves through a full-stack app: React form → `fetch` → Express route → controller → model → PostgreSQL, and back as JSON.
- Why separating routes, controllers and models makes code easier to test, debug and explain.
- How to use HTTP status codes meaningfully (201 vs 200, 204 for deletes, 400 vs 401 vs 404 vs 409).
- How password hashing, JWTs and cookies work together, and why `httpOnly` matters.
- How to call a third-party API from the server and handle its failures gracefully.
- How deployment works: environment variables, build vs start commands, connecting to a managed database, and serving a frontend build from the backend.

### Future work

- **Packing suggestions** based on the forecast (e.g. "rain on 2 days: bring an umbrella").
- **City autocomplete** while typing, using the geocoding API's multiple results.
- **Day-by-day itinerary items** as a second related table (trip → activities).
- **Celsius/Fahrenheit toggle** saved per user.
- **Sharing a trip** with friends by link.
- **Automated tests** (Jest + Supertest for the API, React Testing Library for components).
- **Rate limiting** on login to slow down password guessing.

---

_Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0)._
