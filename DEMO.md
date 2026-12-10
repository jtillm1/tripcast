# TripCast: 5-minute presentation script

## Before you present (do this 10 minutes ahead)

- [ ] **Open the live Render URL** so the free service wakes up (the first load can take about a minute).
- [ ] Have these tabs ready: **(1)** the live app, **(2)** the GitHub repo, **(3)** VS Code with `api.http` open and `@host` set to your Render URL, **(4)** the Render dashboard (optional).
- [ ] Log out of the app so you can show the login flow.
- [ ] Pre-create a demo account (e.g. `demo` / `secret123`) so you don't fumble typing during the demo.
- [ ] Pick a trip with dates **within the next 16 days** so the forecast shows your travel days.
- [ ] Zoom the browser to about 125% so the room can read it.

---

## 0:00–0:30 · Introduce (30 s)

> "This is **TripCast**, a trip planner that shows you the weather where you're going. It's for students and travelers who want their upcoming trips in one place and want to know whether to pack a raincoat or sunscreen. It's built with React, Express and PostgreSQL, uses the Open-Meteo weather API, and it's deployed on Render."

## 0:30–1:15 · Authentication + live deployment (45 s)

1. Show the **live Render URL** in the address bar: "This is running live on Render."
2. Go to `/` while logged out; you're redirected to the login page.
3. Try a wrong password → "Incorrect username or password."
4. Log in → land on **My trips**.
5. Point out: "Passwords are hashed with bcrypt, and the session is a JWT in an httpOnly cookie, so JavaScript can't read the token."

## 1:15–2:30 · Frontend + CRUD (75 s)

1. **Create:** click **+ New trip** → "Winter break", "Charleston", dates within 16 days → **Save**. "That's a POST, and the server just geocoded Charleston using Open-Meteo."
2. Show **validation**: try an end date before the start date → red inline error. "That's a 400 response from the server with field-level details."
3. **Read:** click the trip → detail page.
4. **Update:** **Edit trip** → change the end date or notes → **Save changes**. "That's a PUT."
5. **Delete:** go back to the list → delete a second trip → confirm. "That's a DELETE, and it returns 204."
6. **Responsive:** open DevTools device mode (Ctrl/Cmd+Shift+M) → iPhone → the layout goes from 3 columns to 1.

## 2:30–3:15 · External API (45 s)

On the trip detail page:

> "This forecast comes live from Open-Meteo. The frontend never calls Open-Meteo directly. It calls my backend at `/api/trips/:id/forecast`. The server looks up the trip's saved coordinates, calls the forecast API, and returns only the days of my trip. If the trip is more than 16 days out, it shows the 7-day outlook instead."

## 3:15–4:15 · Backend routes in action (60 s)

Switch to **VS Code → `api.http`** (REST Client) pointed at the live URL and click through:

1. `POST /api/auth/login` → 200
2. `GET /api/trips` → 200 with JSON
3. `POST /api/trips` → **201**
4. `PUT /api/trips/:id` → 200 (use the id returned by the POST)
5. `DELETE /api/trips/:id` → **204**
6. `GET /api/trips/9999` → **404**, and the invalid POST → **400** with details

Then briefly show the code structure in the repo:

> "Routes map URLs, controllers validate input and choose status codes, models hold all the SQL, and one error middleware turns every error into a JSON response."

## 4:15–5:00 · Reflection (45 s)

- **Challenge:** "Dates were shifting by a day because of time zones. I fixed it by returning DATE columns as plain strings."
- **Challenge:** "The forecast API needs coordinates, not city names, so I geocode when a trip is saved and store the latitude and longitude."
- **Success:** "Full CRUD with per-user security. Every query is scoped to the logged-in user."
- **Future:** "Packing suggestions from the forecast, city autocomplete, and automated tests."

Finally, **log out** to end the demo.

> "Thanks! Happy to take questions."

---

## Likely questions

- **Why React and not Next.js?** "It's an app behind a login, so it doesn't need SEO or server rendering. A React SPA plus a separate Express API kept the frontend and backend clearly separated, which is what the project asked me to show."
- **Why a cookie instead of localStorage?** "An httpOnly cookie can't be read by JavaScript, so an XSS bug can't steal the token."
- **What stops me from editing someone else's trip?** "Every query includes `WHERE user_id = $n` using the id from the verified token. Another user's trip simply returns 404."
- **What if the weather API is down?** "The service has an 8-second timeout. The server returns a 502 with a friendly message, and the rest of the app keeps working."
