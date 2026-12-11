# Stage 11: AI log

## Tools
- Claude (claude.ai)

## Key requests
### 1. Authentication on the backend
- Asked: to bring the project to the state of Stage 11 (accounts, hashed passwords, JWT).
- Got: `routes/auth.js` (register, login, me with bcryptjs and jsonwebtoken), `middleware/auth.js`
  (`requireAuth`), `/items` protected in `app.js`, the JWT_SECRET check in `server.js`, new variables in
  `backend/.env.example`, and two demo users with hashed passwords in `schema.sql`.

### 2. Ownership rule
- Asked: that every item belongs to the logged-in user.
- Got: `DEMO_USER_ID` replaced by `req.user.id` in all queries of `routes/items.js`; no route reads
  `user_id` from the body or the query.

### 3. React authentication
- Asked: login, register, private routes, logout.
- Got: `AuthContext`, `ProtectedRoute`, `LoginPage`, `RegisterPage`, the token in `api.js`
  (automatic header, sign-out on 401), user name and logout button in the `Layout`.

### 4. Problems found in Stage 10
- The real database password was written in `backend/.env.example` (it would have been published
  on GitHub) and `backend/.env` had a different password than the root `.env`. Fixed: the example
  has a placeholder and the two `.env` files match.
- An outdated error message (`npm run api`) and the About page still mentioned json-server.

## What I checked by hand
(fill in after running: wrong password -> 401, other user's item -> 404, refresh keeps the session)
