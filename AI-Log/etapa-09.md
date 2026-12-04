# Stage 9: AI log

## Tools
- Claude (claude.ai)

## Key requests
### 1. Express backend for WeldStock
- Asked: to replace json-server with my own Express API, adapted to my project (items, level, category, quantity, reordered).
- Got: backend/ with app.js separate from server.js, a Router for /items with the five routes, express.json(), cors() with the origin from CORS_ORIGIN, a 404 route, a central error handler and /health.

### 2. Server-side validation
- Asked: validation on the server, not only in the form.
- Got: validateItem() with errors and a whitelist of fields (id and unknown fields are ignored), a partial mode for PATCH, parseId() for the id from the address, and 400 / 404 / 201 / 204 codes.

### 3. Connecting the frontend and removing json-server
- Asked: what changes in the React app and what must be deleted.
- Got: api.js reads { error } from failed responses; db.json, the api script and the json-server package were removed, and the old App.css was deleted.
