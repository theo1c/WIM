# WeldStock

A mini-ERP for auto repair shops and metal fabrication workshops. It tracks fast-consuming welding materials (electrodes, wire spools, contact tips) and warns visually, in red, when an item is close to running out. Gas cylinders (Argon, Corgon) get their own section in a later stage, with supplier, pick-up date and rental/pressure-test expiry.

## Data model

| Field      | Type         | Notes                                                    |
| ---------- | ------------ | -------------------------------------------------------- |
| name       | text         | required, max 100 chars                                  |
| reordered  | boolean      | toggled from the list, default false                     |
| level      | fixed values | low, medium, high (low is shown in red)                  |
| category   | relation     | Electrodes, Wire, Nozzles, Gas cylinders                 |
| quantity   | number       | integer >= 0 (extra field)                               |
| user       | relation     | the owner of the item (from week 11)                     |

Planned extra fields for gas cylinders: supplier, date taken, contract/pressure-test expiry date.

Sample data used across all stages:

1. E6013 electrodes 2.5 mm, active (needs reorder), low
2. ER70S-6 MIG wire 0.8 mm, done (reordered), medium
3. Corgon cylinder 18 L, active (needs reorder), high

## How to run

Stage 2 (plain JavaScript): open `mockup/index.html` in a browser and check the console (F12).

From Stage 10 on, the data lives in MariaDB, which runs in Docker (Docker Desktop must be running):

    cp .env.example .env                         # once, then change the passwords
    docker compose up -d                         # MariaDB on port 3306 (wait for "healthy": docker compose ps)
    cd backend && cp .env.example .env           # once; DB_* values must match the root .env
    cd backend && npm install && npm run dev     # terminal 1, API on http://localhost:3001
    cd frontend && npm install && npm run dev    # terminal 2, app on http://localhost:5173

Reset the database to the test data: `docker compose down -v`, then `docker compose up -d`.
The API address is read from `VITE_API_URL` (see `frontend/.env.example`).

## Stage 2: data logic
Plain JavaScript, no DOM. `inventory.js` holds the array and the functions that read and change it (list, count, search, add with validation, toggle, delete). None of them modify the input array. Results are printed in the browser console (F12).

## Stage 4: components
The list is rendered from the data, through two components:
- `ItemList` receives the whole array and renders one card per item
- `ItemCard` receives a single item through props and displays it

## Stage 5: local state and events
The list lives in React state. Checking and deleting items works from the page,
and the counters in the header follow automatically. A button in the
header switches between light and dark mode. Changes are lost on refresh,
which is what stage 6 and stage 10 fix.

## Stage 6: data from a mock API
The list is served by json-server 0.17.4 from `frontend/db.json` (resource `items`).
The app fetches it on load (`useEffect`) and shows three states: loading, success and
an error message that says what to do when the API is down. All HTTP calls live in
`src/api.js`, and the API address comes from `VITE_API_URL`.

## Stage 7: form and validation
Items can be added from the page with a controlled form (`ItemForm`): name (required,
max 100 characters), stock level, category and quantity (integer >= 0). The form
validates before sending and shows errors next to the fields, not with `alert`. Every
change (add, toggle reordered, delete) goes to the API first (POST, PATCH, DELETE), and
the list is updated with what the server returned. The button is disabled while saving,
and the typed text is kept if saving fails. `tw.json` and the `data-testid` attributes
are the hooks for the automatic checks.

## Stage 8: routing and detail page
Three pages behind React Router, inside a shared `Layout` (header, `NavLink` navigation,
theme toggle, footer): the inventory list at `/`, a detail page at `/items/:id` that reads
the id with `useParams` and fetches exactly that item, and an about page at `/despre`,
plus a 404 page for unknown addresses. A missing item shows an error message and a link
back. Component styles moved to CSS Modules (`*.module.css` next to each component);
`src/index.css` only holds the color variables and the shared classes.

## Stage 9: own backend
json-server is gone. The API is an Express server in `backend/`, with REST routes for all five
operations (`GET /items`, `GET /items/:id`, `POST`, `PATCH`, `DELETE`), server side validation
(with a whitelist of fields), correct HTTP codes (200, 201, 204, 400, 404, 500), a central error
handler and CORS. `app.js` (middleware and routes) is separate from `server.js` (starts the
server). Data is still kept in memory and resets on restart.

## Stage 10: MariaDB and full CRUD
MariaDB runs in Docker (`docker-compose.yml`, schema in `database/schema.sql`). Data lives in three
tables, `users`, `categories` and `items`, with foreign keys (`ON DELETE CASCADE` for the user,
`ON DELETE SET NULL` for the category), an `ENUM` for the stock level and a `BOOLEAN` for
`reordered`. The backend uses a connection pool, only parameterized queries (no SQL built from
client values) and a `LEFT JOIN` that brings the category name with every item. The item can now
be edited and deleted from its detail page, with the same form used for adding. Data survives
server and container restarts.

## Stage 11: authentication with JWT
Register and login with hashed passwords (bcrypt) and JWT. Every item belongs to a user, and the
user id always comes from the token (`req.user.id`), never from the request body or the address.
`POST /auth/register`, `POST /auth/login` and `GET /auth/me` are public or token-checked; everything
under `/items` goes through the `requireAuth` middleware. A wrong login gives the same 401 message
for a wrong password and for an unknown email, and another user's item answers 404 (not 403).
The server refuses to start without a `JWT_SECRET` of at least 32 characters (set it in `backend/.env`,
generate it with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
In React, `AuthContext` keeps the current user, `ProtectedRoute` guards the private pages and sends
visitors to `/login` (remembering the requested page), and `api.js` adds the token to every request
and signs the user out on a 401. The token is kept in `localStorage` for simplicity (an `httpOnly`
cookie would be safer against XSS). Demo accounts: ana@weldstock.local and bogdan@weldstock.local,
password parola123 (run `docker compose down -v` then `docker compose up -d` to load them).

## AI usage

| Tool       | Used for                                                  |
| ---------- | --------------------------------------------------------- |
| Claude     | Overall program integrity, data manipulation for visual interfaces|

## Status

- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [ ] Stage 12: Docker Compose

## Checklists

Line ranges refer to the commit of the stage; replace them with GitHub permalinks after pushing.

### Stage 9: checklist

| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S9-R1 | `npm run dev` in `backend/` starts the API on 3001 | backend/package.json, backend/src/server.js | run it, open /health |
| S9-R2 | all five routes answer with the right codes | backend/src/routes/items.js#L28-L69 | curl commands below |
| S9-R3 | invalid data returns 400 with a clear message | backend/src/validation.js#L9-L60 | POST with empty name |
| S9-R4 | React app works with json-server removed | frontend/package.json, frontend/src/api.js#L6-L17 | stop everything but the backend |
| S9-R5 | no CORS errors in the browser console | backend/src/app.js#L7-L9 (cors) | open the console |
| S9-R6 | README Stage 9 section + AI log | README.md, AI-Log/etapa-09.md | read |
| S9-R7 | commit "Stage 9" pushed | link to the commit | commit history |

    curl -s -w ' -> %{http_code}\n' http://localhost:3001/items
    curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/items -H "Content-Type: application/json" -d '{"name":"From curl","level":"low","category":"Wire","quantity":5}'
    curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/items -H "Content-Type: application/json" -d '{"name":""}'
    curl -s -w ' -> %{http_code}\n' http://localhost:3001/items/999
    curl -s -w ' -> %{http_code}\n' -X DELETE http://localhost:3001/items/4

### Stage 10: checklist

| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S10-R1 | three tables with primary and foreign keys | database/schema.sql#L17-L44 | read |
| S10-R2 | data survives server and container restart | docker-compose.yml (volume `db_data`) | restart, refresh |
| S10-R3 | list shows the category name via JOIN | backend/src/routes/items.js#L10-L16 (`SELECT_ITEM`) | open the list |
| S10-R4 | add, edit, toggle, delete from the UI | frontend/src/pages/ItemDetailPage.jsx#L39-L53, frontend/src/components/ItemForm.jsx | try each |
| S10-R5 | no SQL built from client values | backend/src/routes/items.js, backend/src/routes/categories.js (all queries use `?`) | search for `${` in queries |
| S10-R6 | `.env` not on GitHub, app user is not root | .gitignore, backend/.gitignore, backend/.env.example | repo file list |
| S10-R7 | `compose up` starts the DB, `down -v` resets it | docker-compose.yml, database/schema.sql | run both |
| S10-R8 | README Stage 10 section + AI log | README.md, AI-Log/etapa-10.md | read |
| S10-R9 | commit "Stage 10" pushed | link to the commit | commit history |

### Stage 11: checklist

Line ranges refer to the commit of the stage; replace them with GitHub permalinks after pushing.

| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S11-R1 | register creates an account; password stored only as a bcrypt hash | backend/src/routes/auth.js | `SELECT password_hash FROM users` |
| S11-R2 | wrong login returns 401 with a message that does not say what was wrong | backend/src/routes/auth.js | wrong password, unknown email |
| S11-R3 | protected route returns 401 without token | backend/src/app.js, backend/src/middleware/auth.js | curl without header |
| S11-R4 | two users see different lists | backend/src/routes/items.js (req.user.id) | log in as Ana, then Bogdan |
| S11-R5 | another user's item gives 404 on read, update and delete | backend/src/routes/items.js (loadItem) | curl with Ana's token on Bogdan's id |
| S11-R6 | user_id comes only from req.user.id | backend/src/routes/items.js | search for DEMO_USER_ID, req.body.user_id |
| S11-R7 | refresh keeps the session, logout closes it | frontend/src/auth/AuthContext.jsx | refresh, then Ieșire |
| S11-R8 | README Stage 11 section + AI log | README.md, AI-Log/etapa-11.md | read |
| S11-R9 | commit "Stage 11" pushed | link to the commit | commit history |
