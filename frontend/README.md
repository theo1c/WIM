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

From Stage 9 on, the API is an Express server in `backend/`. Two terminals:

    cd backend && npm install && npm run dev     # terminal 1, API on http://localhost:3001
    cd frontend && npm install && npm run dev    # terminal 2, app on http://localhost:5173

The API address is read from `VITE_API_URL` (see `frontend/.env.example`); the allowed
origin of the browser from `CORS_ORIGIN` (see `backend/.env.example`).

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
